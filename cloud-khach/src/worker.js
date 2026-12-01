// Trợ lý Tìm Khách — máy chủ bản quyền (Cloudflare Worker, timkhach.phamtruong.pro.vn)
// - Khách tải tool, bấm "Đăng nhập Google" trong tool -> tool mở trang này (giống đăng nhập TV) -> khách đăng nhập Google
// - Khách mới = "chờ duyệt". Chủ tool (OWNER_EMAIL) đăng nhập trang này để duyệt, đặt hạn dùng, khóa, gỡ máy
// - Tool hỏi /api/license định kỳ; chỉ "đang dùng" + còn hạn mới mở các tính năng
// Tách riêng khỏi máy chủ đồng bộ milkyway-sync: khách không chạm vào dữ liệu đồng bộ của chủ tool.

const WEB_IDLE = 30 * 86400e3;
const CODE_TTL = 900e3;
const DAY = 86400e3;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization,Content-Type,X-Ver',
  'Access-Control-Max-Age': '86400',
};
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });
const bad = (msg, s = 400, extra) => J({ ok: false, error: msg, ...(extra || {}) }, s);
const now = () => Date.now();

function rnd(n = 32) { const a = new Uint8Array(n); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function code8() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const a = new Uint8Array(8); crypto.getRandomValues(a); return [...a].map(x => A[x % A.length]).join(''); }
async function sha256hex(buf) { const h = await crypto.subtle.digest('SHA-256', buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
const hashTok = t => sha256hex(new TextEncoder().encode(t));
const normEmail = e => String(e || '').trim().toLowerCase();
const isOwner = (env, e) => !!env.OWNER_EMAIL && normEmail(e) === normEmail(env.OWNER_EMAIL);
const clip = (s, n) => String(s == null ? '' : s).slice(0, n);

async function setting(env, k, dflt = '') { const r = await env.DB.prepare('SELECT v FROM settings WHERE k = ?').bind(k).first(); return r ? r.v : dflt; }
async function customer(env, email) { return env.DB.prepare('SELECT * FROM customers WHERE email = ?').bind(normEmail(email)).first(); }
// khách đăng nhập lần đầu -> "chờ duyệt"; chủ tool luôn "đang dùng", không hạn
async function upsertCustomer(env, g) {
  const own = isOwner(env, g.email);
  await env.DB.prepare("INSERT INTO customers (email, name, picture, status, exp, maxdev, created, approved_at) VALUES (?, ?, ?, ?, 0, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name = excluded.name, picture = excluded.picture")
    .bind(g.email, clip(g.name, 80), clip(g.picture, 400), own ? 'approved' : 'pending', own ? 999 : 2, now(), own ? now() : null).run();
  if (own) await env.DB.prepare("UPDATE customers SET status = 'approved', exp = 0, maxdev = 999 WHERE email = ?").bind(g.email).run();
  return customer(env, g.email);
}
// trạng thái thật (đã tính hạn) — 'approved' quá hạn -> 'expired'
function state(c) {
  if (!c) return 'none';
  if (c.status === 'approved' && c.exp && c.exp < now()) return 'expired';
  return c.status;
}
async function newSession(env, email, kind, device) {
  const t = rnd(32);
  await env.DB.prepare('INSERT INTO sessions (hash, email, kind, device, created, last) VALUES (?, ?, ?, ?, ?, ?)').bind(await hashTok(t), email, kind, device || null, now(), now()).run();
  return t;
}
async function auth(env, req) {
  const t = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!t) return null;
  const h = await hashTok(t);
  const s = await env.DB.prepare('SELECT hash, email, kind, device, last FROM sessions WHERE hash = ?').bind(h).first();
  if (!s) return null;
  if (s.kind === 'web' && now() - s.last > WEB_IDLE) { await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(h).run(); return null; }
  if (now() - s.last > 600e3) await env.DB.prepare('UPDATE sessions SET last = ? WHERE hash = ?').bind(now(), h).run();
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
const pub = c => c && ({ email: c.email, name: c.name || '', picture: c.picture || '', status: state(c), exp: c.exp || 0, maxdev: c.maxdev, created: c.created, approved_at: c.approved_at });

// ---------- đăng nhập trong tool (giống đăng nhập TV) ----------
async function deviceStart(env, body, origin) {
  const name = clip(body.name || 'Máy tính', 60), dev = /^[A-Za-z0-9_-]{8,64}$/.test(body.dev || '') ? body.dev : rnd(12);
  await env.DB.prepare('DELETE FROM device_codes WHERE created < ?').bind(now() - 3600e3).run();
  const code = code8(), poll = rnd(24);
  await env.DB.prepare('INSERT INTO device_codes (code, poll, name, dev, ver, created, email, err) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL)').bind(code, await hashTok(poll), name, dev, clip(body.ver, 40), now()).run();
  return J({ ok: true, code, poll, dev, url: origin + '/?code=' + code, expiresIn: CODE_TTL / 1000 });
}
async function devicePoll(env, body) {
  const row = await env.DB.prepare('SELECT * FROM device_codes WHERE poll = ?').bind(await hashTok(String(body.poll || ''))).first();
  if (!row) return J({ ok: false, error: 'Mã đăng nhập không còn, bấm đăng nhập lại.', gone: true });
  if (now() - row.created > CODE_TTL) { await env.DB.prepare('DELETE FROM device_codes WHERE code = ?').bind(row.code).run(); return J({ ok: false, error: 'Hết 15 phút chờ, bấm đăng nhập lại.', gone: true }); }
  if (row.err) { await env.DB.prepare('DELETE FROM device_codes WHERE code = ?').bind(row.code).run(); return J({ ok: false, error: row.err, gone: true }); }
  if (!row.email) return J({ ok: true, pending: true });
  await env.DB.prepare('DELETE FROM device_codes WHERE code = ?').bind(row.code).run();
  await env.DB.prepare('INSERT INTO devices (id, email, name, ver, created, last) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET email = excluded.email, name = excluded.name, ver = excluded.ver, last = excluded.last').bind(row.dev, row.email, row.name, row.ver, now(), now()).run();
  await env.DB.prepare("DELETE FROM sessions WHERE device = ? AND kind = 'device'").bind(row.dev).run();   // 1 máy chỉ giữ phiên mới nhất
  const token = await newSession(env, row.email, 'device', row.dev);
  return J({ ok: true, token, email: row.email, dev: row.dev });
}
// trang web: khách đăng nhập Google; có ?code= thì gắn luôn máy đang chờ
async function googleLogin(env, body) {
  let g; try { g = await verifyGoogle(env, String(body.credential || '')); } catch (e) { return bad(e.message, 401); }
  const c = await upsertCustomer(env, g);
  const out = { ok: true, token: await newSession(env, g.email, 'web'), me: pub(c), owner: isOwner(env, g.email), contact: await setting(env, 'contact') };
  const code = String(body.code || '').toUpperCase();
  if (code) {
    const row = await env.DB.prepare('SELECT * FROM device_codes WHERE code = ?').bind(code).first();
    if (!row || now() - row.created > CODE_TTL) { out.device = { ok: false, error: 'Mã đăng nhập trên tool đã hết hạn. Bấm đăng nhập lại trong tool.' }; return J(out); }
    if (state(c) === 'blocked') {
      await env.DB.prepare('UPDATE device_codes SET err = ? WHERE code = ?').bind('Gmail ' + g.email + ' đã bị khóa.', code).run();
      out.device = { ok: false, error: 'Gmail này đã bị khóa, không đăng nhập được vào tool.' }; return J(out);
    }
    if (!isOwner(env, g.email)) {
      const n = await env.DB.prepare('SELECT COUNT(*) n FROM devices WHERE email = ? AND id != ?').bind(g.email, row.dev).first();
      if (n && n.n >= (c.maxdev || 2)) {
        const msg = 'Gmail này đã dùng trên ' + n.n + ' máy (tối đa ' + (c.maxdev || 2) + '). Nhờ người bán gỡ bớt máy cũ rồi đăng nhập lại.';
        await env.DB.prepare('UPDATE device_codes SET err = ? WHERE code = ?').bind(msg, code).run();
        out.device = { ok: false, error: msg }; return J(out);
      }
    }
    await env.DB.prepare('UPDATE device_codes SET email = ? WHERE code = ?').bind(g.email, code).run();
    out.device = { ok: true, name: row.name };
  }
  return J(out);
}

// ---------- tool hỏi bản quyền ----------
async function license(env, s, req) {
  const c = await customer(env, s.email);
  if (!c) return bad('Không thấy tài khoản.', 401);
  const ver = clip(req.headers.get('X-Ver'), 40);
  await env.DB.batch([
    env.DB.prepare('UPDATE customers SET last_seen = ?, last_ver = ? WHERE email = ?').bind(now(), ver || c.last_ver || null, c.email),
    env.DB.prepare('UPDATE devices SET last = ?, ver = COALESCE(NULLIF(?, \'\'), ver) WHERE id = ?').bind(now(), ver, s.device || ''),
  ]);
  return J({ ok: true, ...pub(c), owner: isOwner(env, c.email), contact: await setting(env, 'contact'), now: now() });
}

// ---------- quản trị (chỉ chủ tool) ----------
async function adminList(env) {
  const [cs, ds] = await env.DB.batch([
    env.DB.prepare('SELECT * FROM customers ORDER BY created DESC'),
    env.DB.prepare('SELECT id, email, name, ver, created, last FROM devices ORDER BY last DESC'),
  ]);
  const by = {}; for (const d of ds.results || []) (by[d.email] = by[d.email] || []).push(d);
  return J({ ok: true, customers: (cs.results || []).map(c => ({ ...pub(c), note: c.note || '', last_seen: c.last_seen, last_ver: c.last_ver, owner: isOwner(env, c.email), devices: by[c.email] || [] })), contact: await setting(env, 'contact'), now: now() });
}
async function adminCustomer(env, b) {
  const e = normEmail(b.email); const c = await customer(env, e);
  if (!c) return bad('Không thấy khách ' + e + '.', 404);
  if (isOwner(env, e) && b.op !== 'note') return bad('Không đổi trạng thái của chủ tool.');
  const q = (sql, ...a) => env.DB.prepare(sql).bind(...a);
  switch (b.op) {
    case 'approve': {   // days: số ngày tính từ hạn cũ (nếu còn) hoặc từ hôm nay; 0 = không hạn; until: ngày cụ thể (ms)
      let exp = 0;
      if (b.until) exp = +b.until;
      else if (+b.days > 0) { const base = c.status === 'approved' && c.exp > now() ? c.exp : now(); exp = base + Math.round(+b.days) * DAY; }
      await q("UPDATE customers SET status = 'approved', exp = ?, approved_at = COALESCE(approved_at, ?) WHERE email = ?", exp, now(), e).run();
      break;
    }
    case 'block': await env.DB.batch([q("UPDATE customers SET status = 'blocked' WHERE email = ?", e)]); break;
    case 'pending': await q("UPDATE customers SET status = 'pending' WHERE email = ?", e).run(); break;
    case 'note': await q('UPDATE customers SET note = ? WHERE email = ?', clip(b.note, 500), e).run(); break;
    case 'maxdev': await q('UPDATE customers SET maxdev = ? WHERE email = ?', Math.max(1, Math.min(50, parseInt(b.maxdev, 10) || 1)), e).run(); break;
    case 'removedev': await env.DB.batch([q('DELETE FROM sessions WHERE device = ? AND email = ?', String(b.dev || ''), e), q('DELETE FROM devices WHERE id = ? AND email = ?', String(b.dev || ''), e)]); break;
    case 'delete': await env.DB.batch([q('DELETE FROM sessions WHERE email = ?', e), q('DELETE FROM devices WHERE email = ?', e), q('DELETE FROM customers WHERE email = ?', e)]); break;
    default: return bad('Thao tác không hợp lệ.');
  }
  return J({ ok: true });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      if (p === '/api/config') return J({ ok: true, googleClientId: env.GOOGLE_CLIENT_ID || '', contact: await setting(env, 'contact') });
      if (p === '/api/auth/google' && req.method === 'POST') return googleLogin(env, await req.json().catch(() => ({})));
      if (p === '/api/device/start' && req.method === 'POST') return deviceStart(env, await req.json().catch(() => ({})), url.origin);
      if (p === '/api/device/poll' && req.method === 'POST') return devicePoll(env, await req.json().catch(() => ({})));
      if (p === '/api/device/info') {
        const row = await env.DB.prepare('SELECT name, created, email FROM device_codes WHERE code = ?').bind(String(url.searchParams.get('code') || '').toUpperCase()).first();
        if (!row || now() - row.created > CODE_TTL) return bad('Mã đăng nhập đã hết hạn. Bấm đăng nhập lại trong tool.', 404);
        return J({ ok: true, name: row.name, done: !!row.email });
      }

      const s = await auth(env, req);
      if (!s) return bad('Chưa đăng nhập hoặc phiên đã hết.', 401);
      if (p === '/api/license') return license(env, s, req);
      if (p === '/api/me') { const c = await customer(env, s.email); return J({ ok: true, me: pub(c), owner: isOwner(env, s.email), contact: await setting(env, 'contact') }); }
      if (p === '/api/logout' && req.method === 'POST') {
        await env.DB.prepare('DELETE FROM sessions WHERE hash = ?').bind(s.hash).run();
        if (s.kind === 'device' && s.device) await env.DB.prepare('DELETE FROM devices WHERE id = ?').bind(s.device).run();   // tool đăng xuất -> trả lại 1 suất máy
        return J({ ok: true });
      }
      if (p.startsWith('/api/admin/')) {
        if (s.kind !== 'web' || !isOwner(env, s.email)) return bad('Chỉ chủ tool mới vào được phần quản lý.', 403);
        if (p === '/api/admin/customers') return adminList(env);
        if (p === '/api/admin/customer' && req.method === 'POST') return adminCustomer(env, await req.json().catch(() => ({})));
        if (p === '/api/admin/settings' && req.method === 'POST') {
          const b = await req.json().catch(() => ({}));
          await env.DB.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('contact', clip(b.contact, 500)).run();
          return J({ ok: true });
        }
      }
      return bad('Không có API này.', 404);
    } catch (e) {
      return bad('Lỗi máy chủ: ' + (e && e.message || e), 500);
    }
  },
};
