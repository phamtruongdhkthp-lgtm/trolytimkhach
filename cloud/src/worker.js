// Milky Way — máy chủ đồng bộ + dashboard của Trợ Lý Tìm Khách (Cloudflare Worker)
// - Đăng nhập bằng Google (ID token), chỉ email trong danh sách cho phép
// - Đồng bộ NỘI DUNG theo từng mục (bài, nhóm, cụm, ngành, khách, đối thủ, đã liên hệ); CÀI ĐẶT ở lại từng máy
// - Ảnh/video của bài lưu KV theo mã SHA-256
// - Durable Object "Hub": WebSocket giữa các máy cài tool và dashboard (báo có dữ liệu mới, trạng thái máy, lệnh từ web)

const KINDS = new Set(['post', 'group', 'cluster', 'prof', 'lead', 'comp', 'ct', 'cfg', 'ar', 'chat']);   // fix184: ar = cài đặt tự trả lời tin nhắn, chat = cuộc trò chuyện Messenger
const MAX_MEDIA = 25 * 1024 * 1024;
const WEB_IDLE = 30 * 86400e3;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,HEAD,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-Device',
  'Access-Control-Max-Age': '86400',
};
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });
const bad = (msg, s = 400) => J({ ok: false, error: msg }, s);
const now = () => Date.now();

function rnd(n = 32) { const a = new Uint8Array(n); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function code8() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const a = new Uint8Array(8); crypto.getRandomValues(a); return [...a].map(x => A[x % A.length]).join(''); }
async function sha256hex(buf) { const h = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const hashTok = t => sha256hex(new TextEncoder().encode(t));
const normEmail = e => String(e || '').trim().toLowerCase();

async function ensureOwner(env) {
  const o = normEmail(env.OWNER_EMAIL); if (!o) return;
  await env.DB.prepare("INSERT OR IGNORE INTO users (email, role, added_at, added_by) VALUES (?, 'owner', ?, 'system')").bind(o, now()).run();
}
async function userOf(env, email) {
  await ensureOwner(env);
  return env.DB.prepare('SELECT email, role FROM users WHERE email = ?').bind(normEmail(email)).first();
}
async function newSession(env, email, kind, device) {
  const t = rnd(32);
  await env.DB.prepare('INSERT INTO sessions (hash, email, kind, device, created, last) VALUES (?, ?, ?, ?, ?, ?)').bind(await hashTok(t), email, kind, device || null, now(), now()).run();
  return t;
}
async function auth(env, req, url) {
  let t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!t && url) t = url.searchParams.get('token') || '';
  if (!t) return null;
  const h = await hashTok(t);
  const s = await env.DB.prepare('SELECT s.hash, s.email, s.kind, s.device, s.last, u.role FROM sessions s JOIN users u ON u.email = s.email WHERE s.hash = ?').bind(h).first();
  if (!s) return null;
  if (s.kind === 'web' && now() - s.last > WEB_IDLE) { await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(h).run(); return null; }
  if (now() - s.last > 3600e3) await env.DB.prepare('UPDATE sessions SET last = ? WHERE hash = ?').bind(now(), h).run();
  if (s.device && now() - s.last > 3600e3) await env.DB.prepare('UPDATE devices SET last = ? WHERE id = ?').bind(now(), s.device).run();
  return s;
}
async function verifyGoogle(env, idToken) {
  if (!env.GOOGLE_CLIENT_ID) throw new Error('Máy chủ chưa cấu hình đăng nhập Google.');
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken));
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.aud !== env.GOOGLE_CLIENT_ID) throw new Error('Đăng nhập Google không hợp lệ.');
  if (!(j.email_verified === true || j.email_verified === 'true')) throw new Error('Email Google chưa xác minh.');
  if (+j.exp * 1000 < now()) throw new Error('Phiên Google đã hết hạn, đăng nhập lại.');
  return { email: normEmail(j.email), name: j.name || '', picture: j.picture || '' };
}
const hub = env => env.HUB.get(env.HUB.idFromName('hub'));

// ---------- đồng bộ ----------
async function push(env, s, body) {
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) return J({ ok: true, rev: await curRev(env) });
  if (items.length > 300) return bad('Tối đa 300 mục mỗi lần.');
  for (const it of items) {
    if (!KINDS.has(it.k) || typeof it.id !== 'string' || !it.id || it.id.length > 600) return bad('Mục không hợp lệ: ' + String(it.k) + '/' + String(it.id).slice(0, 40));
  }
  const n = items.length, by = s.device || ('web:' + s.email), t = now();
  const st = [env.DB.prepare("UPDATE meta SET v = v + ? WHERE k = 'rev'").bind(n)];
  items.forEach((it, i) => {
    const del = it.d === null || it.d === undefined ? 1 : 0;
    st.push(env.DB.prepare("INSERT INTO items (k, id, d, rev, del, by, at) VALUES (?, ?, ?, (SELECT v FROM meta WHERE k = 'rev') - ?, ?, ?, ?) ON CONFLICT(k, id) DO UPDATE SET d = excluded.d, rev = excluded.rev, del = excluded.del, by = excluded.by, at = excluded.at")
      .bind(it.k, it.id, del ? null : JSON.stringify(it.d), n - 1 - i, del, by, t));
  });
  await env.DB.batch(st);
  const rev = await curRev(env);
  try { await hub(env).fetch('https://hub/rev', { method: 'POST', body: JSON.stringify({ rev, from: s.device || '' }) }); } catch (e) { /* các máy vẫn kéo định kỳ */ }
  return J({ ok: true, rev });
}
async function curRev(env) { const r = await env.DB.prepare("SELECT v FROM meta WHERE k = 'rev'").first(); return r ? r.v : 0; }
async function pull(env, url) {
  const since = Math.max(0, parseInt(url.searchParams.get('since') || '0', 10) || 0);
  const lim = Math.min(800, Math.max(1, parseInt(url.searchParams.get('limit') || '400', 10) || 400));
  const r = await env.DB.prepare('SELECT k, id, d, rev, del, by FROM items WHERE rev > ? ORDER BY rev LIMIT ?').bind(since, lim).all();
  const rows = r.results || [];
  return J({ ok: true, items: rows.map(x => ({ k: x.k, id: x.id, rev: x.rev, del: x.del, by: x.by, d: x.d ? JSON.parse(x.d) : null })), rev: rows.length ? rows[rows.length - 1].rev : since, more: rows.length === lim, head: await curRev(env) });
}

// ---------- số liệu cho dashboard ----------
function vnDayStart(daysAgo = 0) { const d = new Date(now() + 7 * 3600e3); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 7 * 3600e3 - daysAgo * 86400e3; }
async function stats(env) {
  const q = (sql, ...b) => env.DB.prepare(sql).bind(...b);
  const [kinds, tiers, today, week, perDay] = await env.DB.batch([
    q('SELECT k, COUNT(*) n FROM items WHERE del = 0 GROUP BY k'),
    q("SELECT COALESCE(json_extract(d, '$.tier'), '?') t, COUNT(*) n FROM items WHERE k = 'lead' AND del = 0 GROUP BY t"),
    q("SELECT COUNT(*) n FROM items WHERE k = 'lead' AND del = 0 AND json_extract(d, '$.createdAt') >= ?", vnDayStart(0)),
    q("SELECT COUNT(*) n FROM items WHERE k = 'lead' AND del = 0 AND json_extract(d, '$.createdAt') >= ?", vnDayStart(6)),
    q("SELECT CAST((json_extract(d, '$.createdAt') - ?) / 86400000 AS INTEGER) day, COUNT(*) n FROM items WHERE k = 'lead' AND del = 0 AND json_extract(d, '$.createdAt') >= ? GROUP BY day", vnDayStart(13), vnDayStart(13)),
  ]);
  const by = {}; for (const r of kinds.results) by[r.k] = r.n;
  const tier = {}; for (const r of tiers.results) tier[r.t] = r.n;
  const days = Array(14).fill(0); for (const r of perDay.results) if (r.day >= 0 && r.day < 14) days[r.day] = r.n;
  return J({ ok: true, counts: by, tiers: tier, today: today.results[0].n, week: week.results[0].n, days, dayStart: vnDayStart(13), rev: await curRev(env) });
}
async function listItems(env, url) {
  const k = url.searchParams.get('k') || 'lead'; if (!KINDS.has(k)) return bad('Loại không hợp lệ.');
  const lim = Math.min(500, Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10) || 100));
  const off = Math.max(0, parseInt(url.searchParams.get('offset') || '0', 10) || 0);
  const qs = (url.searchParams.get('q') || '').trim().toLowerCase(), tier = url.searchParams.get('tier') || '';
  let sql = 'SELECT id, d, rev FROM items WHERE k = ? AND del = 0', b = [k];
  if (qs) { sql += ' AND lower(d) LIKE ?'; b.push('%' + qs.replace(/[%_]/g, '') + '%'); }
  if (tier && k === 'lead') { sql += " AND json_extract(d, '$.tier') = ?"; b.push(tier); }
  sql += " ORDER BY COALESCE(json_extract(d, '$.createdAt'), json_extract(d, '$.at'), 0) DESC, rev DESC LIMIT ? OFFSET ?"; b.push(lim, off);
  const r = await env.DB.prepare(sql).bind(...b).all();
  return J({ ok: true, items: (r.results || []).map(x => ({ id: x.id, rev: x.rev, d: JSON.parse(x.d) })) });
}

// ---------- ảnh / video ----------
async function media(env, req, sha) {
  if (!/^[0-9a-f]{64}$/.test(sha)) return bad('Mã file không hợp lệ.');
  if (req.method === 'PUT') {
    const buf = await req.arrayBuffer();
    if (buf.byteLength > MAX_MEDIA) return bad('File lớn hơn 25 MB, không đồng bộ được.', 413);
    if (await sha256hex(buf) !== sha) return bad('File tải lên bị lỗi (sai mã).');
    const ex = await env.MEDIA.get('m:' + sha, { type: 'stream' }); if (ex) { await ex.cancel(); return J({ ok: true, exists: true }); }
    await env.MEDIA.put('m:' + sha, buf, { metadata: { type: req.headers.get('Content-Type') || 'application/octet-stream', size: buf.byteLength } });
    return J({ ok: true });
  }
  const o = await env.MEDIA.getWithMetadata('m:' + sha, { type: 'stream' });
  if (!o || !o.value) return new Response('not found', { status: 404, headers: cors });
  if (req.method === 'HEAD') { await o.value.cancel(); return new Response(null, { status: 200, headers: cors }); }
  return new Response(o.value, { headers: { 'Content-Type': (o.metadata && o.metadata.type) || 'application/octet-stream', 'Cache-Control': 'private, max-age=31536000, immutable', ...cors } });
}

// ---------- đăng nhập máy cài tool (giống đăng nhập TV: tool mở trình duyệt, anh đăng nhập Google trên web rồi bấm Cho phép) ----------
async function deviceStart(env, body, origin) {
  const name = String(body.name || 'Máy tính').slice(0, 60), dev = /^[A-Za-z0-9_-]{8,64}$/.test(body.dev || '') ? body.dev : rnd(12);
  await env.DB.prepare('DELETE FROM device_codes WHERE created < ?').bind(now() - 3600e3).run();
  const code = code8(), poll = rnd(24);
  await env.DB.prepare('INSERT INTO device_codes (code, poll, name, dev, created, email) VALUES (?, ?, ?, ?, ?, NULL)').bind(code, await hashTok(poll), name, dev, now()).run();
  return J({ ok: true, code, poll, dev, url: origin + '/?device=' + code, expiresIn: 900 });
}
async function devicePoll(env, body) {
  const row = await env.DB.prepare('SELECT * FROM device_codes WHERE poll = ?').bind(await hashTok(String(body.poll || ''))).first();
  if (!row) return J({ ok: false, error: 'Mã đăng nhập không còn, bấm đăng nhập lại.', gone: true });
  if (now() - row.created > 900e3) { await env.DB.prepare('DELETE FROM device_codes WHERE code = ?').bind(row.code).run(); return J({ ok: false, error: 'Hết 15 phút chờ, bấm đăng nhập lại.', gone: true }); }
  if (!row.email) return J({ ok: true, pending: true });
  await env.DB.prepare('DELETE FROM device_codes WHERE code = ?').bind(row.code).run();
  await env.DB.prepare('INSERT INTO devices (id, name, email, created, last) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, email = excluded.email, last = excluded.last').bind(row.dev, row.name, row.email, now(), now()).run();
  const token = await newSession(env, row.email, 'device', row.dev);
  return J({ ok: true, token, email: row.email, dev: row.dev, name: row.name });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (p === '/api/config') return J({ ok: true, googleClientId: env.GOOGLE_CLIENT_ID || '' });
      if (p === '/api/auth/google' && req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        let g; try { g = await verifyGoogle(env, String(b.credential || '')); } catch (e) { return bad(e.message, 401); }
        const u = await userOf(env, g.email);
        if (!u) return J({ ok: false, denied: true, email: g.email, error: 'Gmail ' + g.email + ' chưa được cấp quyền. Nhờ chủ tool thêm Gmail này trong mục Người dùng.' }, 403);
        return J({ ok: true, token: await newSession(env, u.email, 'web'), email: u.email, role: u.role, name: g.name, picture: g.picture });
      }
      if (p === '/api/device/start' && req.method === 'POST') return deviceStart(env, await req.json().catch(() => ({})), url.origin);
      if (p === '/api/device/poll' && req.method === 'POST') return devicePoll(env, await req.json().catch(() => ({})));

      const s = await auth(env, req, p === '/api/ws' ? url : null);
      if (!s) return bad('Chưa đăng nhập hoặc phiên đã hết.', 401);

      if (p === '/api/ws') {
        if (req.headers.get('Upgrade') !== 'websocket') return bad('Cần WebSocket.', 426);
        const h = new Headers(req.headers); h.set('X-Role', s.kind === 'device' ? 'device' : 'web'); h.set('X-Device', s.device || ''); h.set('X-Email', s.email);
        return hub(env).fetch(new Request('https://hub/ws', { headers: h }));
      }
      if (p === '/api/me') return J({ ok: true, email: s.email, role: s.role, kind: s.kind, device: s.device });
      if (p === '/api/logout' && req.method === 'POST') { await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(s.hash).run(); return J({ ok: true }); }
      if (p === '/api/sync/push' && req.method === 'POST') return push(env, s, await req.json());
      if (p === '/api/sync/pull') return pull(env, url);
      if (p === '/api/stats') return stats(env);
      if (p === '/api/items') return listItems(env, url);
      if (p.startsWith('/api/media/')) return media(env, req, p.slice(11));
      if (p === '/api/device/approve' && req.method === 'POST') {
        if (s.kind !== 'web') return bad('Chỉ duyệt trên dashboard.', 403);
        const b = await req.json().catch(() => ({})); const code = String(b.code || '').toUpperCase();
        const row = await env.DB.prepare('SELECT * FROM device_codes WHERE code = ?').bind(code).first();
        if (!row || now() - row.created > 900e3) return bad('Mã đăng nhập đã hết hạn, bấm đăng nhập lại trên tool.', 404);
        await env.DB.prepare('UPDATE device_codes SET email = ? WHERE code = ?').bind(s.email, code).run();
        return J({ ok: true, name: row.name });
      }
      if (p === '/api/device/info') {
        const row = await env.DB.prepare('SELECT name, created, email FROM device_codes WHERE code = ?').bind(String(url.searchParams.get('code') || '').toUpperCase()).first();
        if (!row || now() - row.created > 900e3) return bad('Mã đăng nhập đã hết hạn.', 404);
        return J({ ok: true, name: row.name, approved: !!row.email });
      }
      if (p === '/api/devices') {
        if (req.method === 'POST') {
          const b = await req.json().catch(() => ({}));
          if (b.op === 'rename') await env.DB.prepare('UPDATE devices SET name = ? WHERE id = ?').bind(String(b.name || '').slice(0, 60), String(b.id)).run();
          else if (b.op === 'remove') { await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE device = ?').bind(String(b.id)), env.DB.prepare('DELETE FROM devices WHERE id = ?').bind(String(b.id))]); try { await hub(env).fetch('https://hub/kick', { method: 'POST', body: JSON.stringify({ device: String(b.id) }) }); } catch (e) {} }
          return J({ ok: true });
        }
        const r = await env.DB.prepare('SELECT id, name, email, created, last FROM devices ORDER BY created').all();
        let live = {}; try { live = await (await hub(env).fetch('https://hub/live')).json(); } catch (e) {}
        return J({ ok: true, devices: (r.results || []).map(d => ({ ...d, online: !!(live.online || {})[d.id], status: (live.status || {})[d.id] || null })) });
      }
      if (p === '/api/users') {
        if (req.method === 'GET') { const r = await env.DB.prepare('SELECT email, role, added_at, added_by FROM users ORDER BY added_at').all(); return J({ ok: true, users: r.results || [] }); }
        if (s.role !== 'owner') return bad('Chỉ chủ tool mới thêm / bớt người dùng.', 403);
        const b = await req.json().catch(() => ({})); const e = normEmail(b.email);
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return bad('Gmail không hợp lệ.');
        if (b.op === 'remove') {
          if (e === s.email) return bad('Không tự xoá chính mình.');
          await env.DB.batch([env.DB.prepare("DELETE FROM users WHERE email = ? AND role != 'owner'").bind(e), env.DB.prepare('DELETE FROM sessions WHERE email = ?').bind(e)]);
        } else await env.DB.prepare("INSERT OR IGNORE INTO users (email, role, added_at, added_by) VALUES (?, 'member', ?, ?)").bind(e, now(), s.email).run();
        return J({ ok: true });
      }
      return bad('Không có API này.', 404);
    } catch (e) {
      return bad('Lỗi máy chủ: ' + (e && e.message || e), 500);
    }
  },
};

// ---------- Hub: kết nối trực tiếp giữa máy cài tool và dashboard ----------
export class Hub {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env;
    try { this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); } catch (e) {}
  }
  socks(filter) { return this.ctx.getWebSockets().filter(ws => { const a = ws.deserializeAttachment() || {}; return !filter || filter(a); }); }
  send(ws, o) { try { ws.send(JSON.stringify(o)); } catch (e) {} }
  toWeb(o) { for (const ws of this.socks(a => a.role === 'web')) this.send(ws, o); }
  online() { const o = {}; for (const ws of this.socks(a => a.role === 'device')) o[(ws.deserializeAttachment() || {}).device] = 1; return o; }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/ws') {
      const pair = new WebSocketPair(); const [c, s] = Object.values(pair);
      const a = { role: req.headers.get('X-Role'), device: req.headers.get('X-Device') || '', email: req.headers.get('X-Email') || '', id: crypto.randomUUID() };
      this.ctx.acceptWebSocket(s, [a.role, a.device || 'web']); s.serializeAttachment(a);
      if (a.role === 'device') this.toWeb({ t: 'online', device: a.device });
      else this.send(s, { t: 'hello', online: this.online(), status: (await this.ctx.storage.get('status')) || {} });
      return new Response(null, { status: 101, webSocket: c });
    }
    if (u.pathname === '/rev') { const b = await req.json(); for (const ws of this.socks()) { const a = ws.deserializeAttachment() || {}; if (a.role === 'web' || a.device !== b.from) this.send(ws, { t: 'rev', rev: b.rev }); } return new Response('ok'); }
    if (u.pathname === '/live') return new Response(JSON.stringify({ online: this.online(), status: (await this.ctx.storage.get('status')) || {} }));
    if (u.pathname === '/kick') { const b = await req.json(); for (const ws of this.socks(a => a.device === b.device)) { this.send(ws, { t: 'logout' }); try { ws.close(4001, 'removed'); } catch (e) {} } return new Response('ok'); }
    return new Response('not found', { status: 404 });
  }
  async webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 200000) return;
    let m; try { m = JSON.parse(msg); } catch (e) { return; }
    const a = ws.deserializeAttachment() || {};
    if (a.role === 'device') {
      if (m.t === 'status') {
        const st = (await this.ctx.storage.get('status')) || {}; st[a.device] = { ...m.s, at: Date.now() };
        await this.ctx.storage.put('status', st); this.toWeb({ t: 'status', device: a.device, s: st[a.device] });
      } else if (m.t === 'reply') this.toWeb({ t: 'reply', device: a.device, who: m.who, text: String(m.text || '').slice(0, 8000), btns: Array.isArray(m.btns) ? m.btns.slice(0, 8) : null, at: Date.now() });
      return;
    }
    if (m.t === 'cmd' || m.t === 'act') {
      const dv = this.socks(x => x.role === 'device' && x.device === m.device);
      if (!dv.length) { this.send(ws, { t: 'reply', device: m.device, who: 'tool', text: 'Máy này đang tắt hoặc mất mạng, chưa nhận lệnh được.', at: Date.now() }); return; }
      for (const d of dv) this.send(d, { t: m.t, text: String(m.text || '').slice(0, 4000), act: String(m.act || '').slice(0, 200), by: a.email });
      this.toWeb({ t: 'echo', device: m.device, text: m.t === 'cmd' ? String(m.text || '') : '', by: a.email, at: Date.now() });
    } else if (m.t === 'hello') this.send(ws, { t: 'hello', online: this.online(), status: (await this.ctx.storage.get('status')) || {} });
  }
  async webSocketClose(ws) {
    const a = ws.deserializeAttachment() || {};
    if (a.role === 'device' && !this.socks(x => x.role === 'device' && x.device === a.device && x.id !== a.id).length) this.toWeb({ t: 'offline', device: a.device });
  }
  async webSocketError(ws) { return this.webSocketClose(ws); }
}
