'use strict';
// Milky Way dashboard — đăng nhập Google, xem số liệu, kho bài, điều khiển tool trên từng máy
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
let TOKEN = LS.get('mw_token'), ME = null, ws = null, wsTry = 0, devices = [], status = {}, online = {}, curTab = 'home';
const devCode = new URLSearchParams(location.search).get('device');

function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 3200); }
async function api(path, opt = {}) {
  const r = await fetch(path, { ...opt, headers: { ...(opt.json ? { 'Content-Type': 'application/json' } : {}), ...(TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}), ...(opt.headers || {}) }, body: opt.json ? JSON.stringify(opt.json) : opt.body });
  const j = await r.json().catch(() => ({ ok: false, error: 'Máy chủ trả lời lạ (' + r.status + ').' }));
  if (r.status === 401 && TOKEN) { logout(true); throw new Error(j.error || 'Phiên đăng nhập đã hết.'); }
  if (!j.ok) throw new Error(j.error || 'Lỗi');
  return j;
}
const ago = t => { if (!t) return '—'; const s = (Date.now() - t) / 1000; if (s < 60) return 'vừa xong'; if (s < 3600) return Math.floor(s / 60) + ' phút trước'; if (s < 86400) return Math.floor(s / 3600) + ' giờ trước'; return new Date(t).toLocaleDateString('vi-VN'); };
const fmt = n => (n || 0).toLocaleString('vi-VN');
const show = v => { for (const x of ['vLogin', 'vDevice', 'vApp']) $(x).hidden = x !== v; };

// ---------- trời sao (chỉ chế độ tối) ----------
(function sky() {
  const c = $('sky'), g = c.getContext('2d'); let W, H, st = [];
  const dark = () => getComputedStyle(document.documentElement).getPropertyValue('--stars').trim() === '1';
  const size = () => { W = c.width = innerWidth * devicePixelRatio; H = c.height = innerHeight * devicePixelRatio; st = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 * devicePixelRatio + .2, p: Math.random() * 6.28, b: Math.random() < .25 })); };
  size(); addEventListener('resize', size);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function f(t) {
    g.clearRect(0, 0, W, H);
    if (dark()) {
      const band = g.createLinearGradient(0, H * .9, W, H * .1); band.addColorStop(0, 'rgba(139,92,246,0)'); band.addColorStop(.5, 'rgba(139,92,246,.10)'); band.addColorStop(1, 'rgba(45,212,191,0)');
      g.fillStyle = band; g.fillRect(0, 0, W, H);
      for (const s of st) { const a = .35 + .35 * Math.sin(s.p + (still ? 0 : t / 900)); g.fillStyle = s.b ? `rgba(167,139,250,${a})` : `rgba(230,235,255,${a})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.28); g.fill(); }
    }
    if (!still) requestAnimationFrame(f);
  })(0);
})();
function applyTheme() { const t = LS.get('mw_theme'); if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }
applyTheme();
$('btnTheme').onclick = () => { const dark = getComputedStyle(document.documentElement).getPropertyValue('--stars').trim() === '1'; LS.set('mw_theme', dark ? 'light' : 'dark'); applyTheme(); renderHome(); };

// ---------- đăng nhập Google ----------
async function initGoogle() {
  const cfg = await api('/api/config').catch(e => ({ googleClientId: '' }));
  if (!cfg.googleClientId) { $('loginErr').textContent = 'Máy chủ chưa cài đăng nhập Google.'; $('loginErr').hidden = false; return; }
  const wait = () => new Promise(r => { const f = () => window.google && google.accounts ? r() : setTimeout(f, 100); f(); });
  await wait();
  google.accounts.id.initialize({ client_id: cfg.googleClientId, callback: onGoogle, ux_mode: 'popup', auto_select: true });
  google.accounts.id.renderButton($('gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 300 });
}
async function onGoogle(resp) {
  $('loginErr').hidden = true;
  try {
    const r = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: resp.credential }) }).then(x => x.json());
    if (!r.ok) throw new Error(r.error || 'Không đăng nhập được.');
    TOKEN = r.token; LS.set('mw_token', TOKEN); ME = r; start();
  } catch (e) { $('loginErr').textContent = e.message; $('loginErr').hidden = false; }
}
function logout(silent) {
  if (!silent && TOKEN) fetch('/api/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN } }).catch(() => {});
  TOKEN = null; ME = null; LS.set('mw_token', null); try { ws && ws.close(); } catch (e) {} ws = null;
  try { google.accounts.id.disableAutoSelect(); } catch (e) {}
  show('vLogin'); initGoogle();
}
$('btnOut').onclick = () => logout(false);

async function start() {
  if (!TOKEN) { show('vLogin'); return initGoogle(); }
  try { ME = { ...(ME || {}), ...(await api('/api/me')) }; } catch (e) { return; }
  if (devCode) return showDevice();
  show('vApp'); $('meEmail').textContent = ME.email; $('tabs').querySelector('[data-t="users"]').hidden = false;
  connect(); go(location.hash.slice(1) || 'home');
}
async function showDevice() {
  show('vDevice'); $('devEmail').textContent = ME.email;
  try { const r = await api('/api/device/info?code=' + encodeURIComponent(devCode)); $('devName').textContent = r.name; if (r.approved) { $('devMsg').textContent = 'Máy này đã được cho phép. Anh quay lại tool nhé.'; $('devOk').hidden = $('devNo').hidden = true; } }
  catch (e) { $('devMsg').textContent = e.message; $('devOk').hidden = $('devNo').hidden = true; return; }
  $('devOk').onclick = async () => { $('devOk').disabled = true; try { await api('/api/device/approve', { method: 'POST', json: { code: devCode } }); $('devMsg').innerHTML = '✓ Đã cho phép. Anh quay lại tool, vài giây nữa tool tự đăng nhập và đồng bộ dữ liệu.'; $('devOk').hidden = $('devNo').hidden = true; setTimeout(() => { history.replaceState(null, '', '/'); location.reload(); }, 5000); } catch (e) { $('devErr').textContent = e.message; $('devErr').hidden = false; $('devOk').disabled = false; } };
  $('devNo').onclick = () => { history.replaceState(null, '', '/'); location.reload(); };
}

// ---------- kết nối trực tiếp ----------
function connect() {
  if (!TOKEN) return;
  try { ws && ws.close(); } catch (e) {}
  const u = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/api/ws?token=' + encodeURIComponent(TOKEN);
  ws = new WebSocket(u);
  ws.onopen = () => { wsTry = 0; $('wsDot').classList.add('on'); ws.send(JSON.stringify({ t: 'hello' })); };
  ws.onclose = () => { $('wsDot').classList.remove('on'); if (TOKEN) setTimeout(connect, Math.min(30000, 1000 * 2 ** wsTry++)); };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } onWs(m); };
  clearInterval(connect.p); connect.p = setInterval(() => { try { ws.readyState === 1 && ws.send('ping'); } catch (e) {} }, 25000);
}
function onWs(m) {
  if (m.t === 'hello') { online = m.online || {}; status = m.status || {}; refreshDevices(); }
  else if (m.t === 'online') { online[m.device] = 1; refreshDevices(); }
  else if (m.t === 'offline') { delete online[m.device]; refreshDevices(); }
  else if (m.t === 'status') { status[m.device] = m.s; renderDevs(); }
  else if (m.t === 'rev') { clearTimeout(onWs.r); onWs.r = setTimeout(() => go(curTab, true), 1500); }
  else if (m.t === 'reply' || m.t === 'echo') addChat(m);
}

// ---------- điều hướng ----------
$('tabs').onclick = e => { const b = e.target.closest('button[data-t]'); if (b) go(b.dataset.t); };
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (ME && t && t !== curTab) go(t); });
function go(t, soft) {
  if (!$('t-' + t)) t = 'home';
  curTab = t; if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t);
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  document.querySelectorAll('.tab').forEach(s => s.classList.toggle('on', s.id === 't-' + t));
  ({ home: loadHome, leads: () => loadLeads(false), posts: loadPosts, groups: loadGroups, ctrl: loadCtrl, users: loadUsers })[t](soft);
}

// ---------- tổng quan ----------
let ST = null;
async function loadHome() { try { ST = await api('/api/stats'); renderHome(); } catch (e) { toast(e.message); } refreshDevices(); }
function renderHome() {
  if (!ST) return;
  const c = ST.counts || {}, t = ST.tiers || {};
  const tiles = [['Khách mới hôm nay', ST.today, 'tính theo giờ Việt Nam'], ['Khách 7 ngày', ST.week, ''], ['Tổng khách', c.lead, 'S ' + fmt(t.S) + ' · A ' + fmt(t.A) + ' · B ' + fmt(t.B)], ['Bài trong kho', c.post, ''], ['Nhóm', c.group, fmt(c.cluster) + ' cụm']];
  $('tiles').innerHTML = tiles.map(x => `<div class="card tile"><div class="lab">${x[0]}</div><div class="num">${fmt(x[1])}</div><div class="sub">${x[2] || '&nbsp;'}</div></div>`).join('');
  drawChart();
}
function drawChart() {
  const el = $('chart'), d = ST.days || [], W = el.clientWidth || 600, H = 210, pl = 30, pb = 26, pt = 10;
  const max = Math.max(4, ...d), step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
  const bw = (W - pl) / d.length, label = i => { const t = new Date(ST.dayStart + i * 86400e3 + 7 * 3600e3); return t.getUTCDate() + '/' + (t.getUTCMonth() + 1); };
  const y = v => pt + (H - pt - pb) * (1 - v / top);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Khách mới mỗi ngày trong 14 ngày">`;
  for (const v of [0, top / 2, top]) s += `<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--grid)" stroke-width="1"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${fmt(v)}</text>`;
  d.forEach((v, i) => {
    const x = pl + i * bw + 1, w = Math.max(2, bw - 2), h = Math.max(0, y(0) - y(v)), r = Math.min(4, w / 2, h);
    if (v > 0) s += `<path d="M${x},${y(0)} V${y(v) + r} Q${x},${y(v)} ${x + r},${y(v)} H${x + w - r} Q${x + w},${y(v)} ${x + w},${y(v) + r} V${y(0)} Z" fill="var(--bar)"/>`;
    s += `<rect x="${pl + i * bw}" y="${pt}" width="${bw}" height="${H - pt - pb}" fill="transparent" data-i="${i}"/>`;
    if (i % 2 === (d.length - 1) % 2) s += `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">${label(i)}</text>`;
  });
  const last = d.length - 1; if (d[last] > 0) s += `<text x="${pl + last * bw + bw / 2}" y="${y(d[last]) - 5}" text-anchor="middle" font-size="11" font-weight="600" fill="var(--ink)">${d[last]}</text>`;
  el.innerHTML = s + '</svg><div class="tip" hidden></div>';
  const tip = el.querySelector('.tip');
  el.querySelector('svg').onmousemove = e => { const i = e.target.dataset && e.target.dataset.i; if (i == null) { tip.hidden = true; return; } const r = el.getBoundingClientRect(); tip.hidden = false; tip.textContent = label(+i) + ': ' + d[i] + ' khách'; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (y(d[i]) * r.height / H) + 'px'; };
  el.querySelector('svg').onmouseleave = () => tip.hidden = true;
  $('chartTbl').innerHTML = '<table>' + d.map((v, i) => `<tr><td>${label(i)}</td><td>${v}</td></tr>`).join('') + '</table>';
}
addEventListener('resize', () => { if (curTab === 'home' && ST) drawChart(); });
async function refreshDevices() { try { const r = await api('/api/devices'); devices = r.devices || []; for (const d of devices) { if (d.online) online[d.id] = 1; if (d.status && !status[d.id]) status[d.id] = d.status; } } catch (e) {} renderDevs(); }
function renderDevs() {
  const h = devices.map(d => { const s = status[d.id] || {}, on = !!online[d.id]; return `<div class="dev"><div class="h"><span class="dot ${on ? 'on' : ''}"></span>${esc(d.name)}<span class="muted small" style="font-weight:400">${on ? 'đang mở tool' : 'tắt · ' + ago(d.last)}${s.ver ? ' · ' + esc(s.ver) : ''}</span></div>${s.text ? `<pre>${esc(s.text)}</pre>` : ''}</div>`; }).join('');
  $('devList').innerHTML = h || '<p class="muted">Chưa có máy nào đăng nhập. Mở tool trên máy tính, bấm ☁ Đăng nhập Google.</p>';
  const sel = $('cDev'), cur = sel.value;
  sel.innerHTML = devices.map(d => `<option value="${esc(d.id)}">${online[d.id] ? '● ' : '○ '}${esc(d.name)}</option>`).join('');
  if (cur && devices.some(d => d.id === cur)) sel.value = cur; else { const o = devices.find(d => online[d.id]); if (o) sel.value = o.id; }
  $('cDevState').textContent = sel.value ? (online[sel.value] ? 'đang mở tool' : 'máy đang tắt — lệnh sẽ không tới') : '';
  if (curTab === 'users') renderDevAdmin();
}

// ---------- khách ----------
let leadOff = 0;
async function loadLeads(more) {
  if (!more) leadOff = 0;
  const q = $('lq').value.trim(), t = $('lt').value;
  try {
    const r = await api(`/api/items?k=lead&limit=60&offset=${leadOff}&q=${encodeURIComponent(q)}&tier=${encodeURIComponent(t)}`);
    const h = r.items.map(({ d }) => `<div class="item"><div class="h">${d.tier ? `<span class="tier ${esc(d.tier)}">${esc(d.tier)}${d.score ? ' · ' + esc(d.score) : ''}</span>` : ''}<b>${esc(d.author || d.postAuthor || 'Ẩn danh')}</b>${d.status ? `<span class="muted small">${esc(d.status)}</span>` : ''}</div><p class="t">${esc(String(d.text || d.postText || '').slice(0, 400))}</p><div class="meta"><span>${ago(d.createdAt)}</span>${d.group ? `<span>Nhóm ${esc(d.group)}</span>` : ''}${d.postUrl ? `<a href="${esc(d.postUrl)}" target="_blank" rel="noopener">Mở bài ↗</a>` : ''}${d.profileUrl ? `<a href="${esc(d.profileUrl)}" target="_blank" rel="noopener">Trang cá nhân ↗</a>` : ''}</div></div>`).join('');
    if (more) $('leadList').insertAdjacentHTML('beforeend', h); else $('leadList').innerHTML = h || '<p class="muted">Chưa có khách.</p>';
    leadOff += r.items.length; $('leadMore').hidden = r.items.length < 60;
  } catch (e) { toast(e.message); }
}
let lqT; $('lq').oninput = () => { clearTimeout(lqT); lqT = setTimeout(() => loadLeads(false), 350); }; $('lt').onchange = () => loadLeads(false); $('leadMore').onclick = () => loadLeads(true);

// ---------- ảnh từ máy chủ (cần đăng nhập) ----------
const blobs = new Map();
async function mediaUrl(sha) {
  if (blobs.has(sha)) return blobs.get(sha);
  const p = fetch('/api/media/' + sha, { headers: { Authorization: 'Bearer ' + TOKEN } }).then(r => r.ok ? r.blob() : null).then(b => b ? URL.createObjectURL(b) : '');
  blobs.set(sha, p); return p;
}
const isImg = f => /\.(jpe?g|png|gif|webp|bmp)$/i.test(f.name || '') || /^image\//.test(f.type || '');

// ---------- kho bài ----------
let POSTS = [];
async function loadPosts() {
  try { POSTS = (await api('/api/items?k=post&limit=500')).items.map(x => x.d); } catch (e) { return toast(e.message); }
  renderPosts();
}
function postName(p) { return p.name || String(p.text || '').split('\n').find(Boolean)?.slice(0, 60) || 'Bài chưa đặt tên'; }
function renderPosts() {
  const q = $('pq').value.trim().toLowerCase();
  const L = POSTS.filter(p => !q || (postName(p) + ' ' + (p.text || '')).toLowerCase().includes(q));
  $('postList').innerHTML = L.map(p => { const f = (p.files || []).find(isImg); return `<div class="card post" data-id="${esc(p.id)}"><div class="img" ${f && f.sha ? `data-sha="${f.sha}"` : ''}>${f ? '' : 'ẢNH BÀI ĐĂNG'}</div><div class="b"><b>${esc(postName(p))}</b><p>${esc(p.text || '')}</p><div class="muted small">${(p.files || []).length} file · ${ago(p.updatedAt || p.createdAt)}</div></div></div>`; }).join('') || '<p class="muted">Kho bài trống.</p>';
  $('postList').querySelectorAll('.img[data-sha]').forEach(async el => { const u = await mediaUrl(el.dataset.sha); if (u) el.style.backgroundImage = `url("${u}")`; else el.textContent = 'ẢNH BÀI ĐĂNG'; });
}
$('pq').oninput = renderPosts;
$('postList').onclick = e => { const c = e.target.closest('.post'); if (c) editPost(POSTS.find(p => p.id === c.dataset.id)); };
$('btnNewPost').onclick = () => editPost(null);
let EDIT = null;
function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function editPost(p) {
  EDIT = p ? JSON.parse(JSON.stringify(p)) : { id: newId(), text: '', files: [], createdAt: Date.now() };
  $('postTitle').textContent = p ? 'Sửa bài' : 'Thêm bài'; $('fName').value = EDIT.name || ''; $('fText').value = EDIT.text || '';
  $('postDel').hidden = !p; $('postErr').hidden = true; renderThumbs(); $('dlgPost').showModal();
}
function renderThumbs() {
  $('fFiles').innerHTML = EDIT.files.map((f, i) => `<div class="thumb" data-i="${i}">${isImg(f) ? '<img alt="">' : esc((f.name || 'file').slice(0, 18))}<button type="button" data-rm="${i}" aria-label="Bỏ file">×</button></div>`).join('');
  $('fFiles').querySelectorAll('.thumb').forEach(async el => { const f = EDIT.files[+el.dataset.i]; const im = el.querySelector('img'); if (!im) return; im.src = f._local || await mediaUrl(f.sha); });
}
$('fFiles').onclick = e => { const b = e.target.closest('[data-rm]'); if (b) { EDIT.files.splice(+b.dataset.rm, 1); renderThumbs(); } };
$('fPick').onchange = async e => {
  for (const file of e.target.files) {
    if (file.size > 25 * 1024 * 1024) { toast(file.name + ' lớn hơn 25 MB, không đồng bộ được.'); continue; }
    const buf = await file.arrayBuffer(); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(b => b.toString(16).padStart(2, '0')).join('');
    EDIT.files.push({ sha: h, name: file.name, size: file.size, type: file.type, _buf: buf, _local: URL.createObjectURL(file) });
  }
  e.target.value = ''; renderThumbs();
};
$('postCancel').onclick = () => $('dlgPost').close();
$('postForm').onsubmit = async e => {
  e.preventDefault(); const btn = $('postSave'); btn.disabled = true; $('postErr').hidden = true;
  try {
    for (const f of EDIT.files) if (f._buf) { const r = await fetch('/api/media/' + f.sha, { method: 'PUT', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': f.type || 'application/octet-stream' }, body: f._buf }).then(x => x.json()); if (!r.ok) throw new Error(f.name + ': ' + r.error); }
    const d = { ...EDIT, name: $('fName').value.trim(), text: $('fText').value, updatedAt: Date.now(), files: EDIT.files.map(f => ({ sha: f.sha, name: f.name, size: f.size })) };
    if (!d.text.trim() && !d.files.length) throw new Error('Bài cần có nội dung hoặc ảnh.');
    if (!d.name) delete d.name;
    await api('/api/sync/push', { method: 'POST', json: { items: [{ k: 'post', id: d.id, d }] } });
    $('dlgPost').close(); toast('Đã lưu bài — các máy sẽ tự có bài này.'); loadPosts();
  } catch (x) { $('postErr').textContent = x.message; $('postErr').hidden = false; }
  btn.disabled = false;
};
$('postDel').onclick = async () => {
  if (!confirm('Xoá bài này khỏi kho trên mọi máy?')) return;
  try { await api('/api/sync/push', { method: 'POST', json: { items: [{ k: 'post', id: EDIT.id, d: null }] } }); $('dlgPost').close(); toast('Đã xoá bài.'); loadPosts(); } catch (e) { toast(e.message); }
};

// ---------- nhóm ----------
let GROUPS = [];
async function loadGroups() { try { GROUPS = (await api('/api/items?k=group&limit=500')).items.map(x => x.d); } catch (e) { return toast(e.message); } renderGroups(); }
function renderGroups() {
  const q = $('gq').value.trim().toLowerCase();
  $('groupList').innerHTML = GROUPS.filter(g => !q || ((g.name || '') + ' ' + (g.url || '')).toLowerCase().includes(q)).map(g => `<div class="item"><div class="h"><b>${esc(g.name || g.slug || g.id)}</b></div><div class="meta">${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.url)}</a>` : ''}</div></div>`).join('') || '<p class="muted">Chưa có nhóm.</p>';
}
$('gq').oninput = renderGroups;

// ---------- điều khiển ----------
const CHAT = [];
function loadCtrl() { refreshDevices(); renderChat(); }
function addChat(m) { CHAT.push(m); if (CHAT.length > 200) CHAT.shift(); if (curTab === 'ctrl') renderChat(); else if (m.t === 'reply') toast('Tool trả lời: ' + String(m.text || '').slice(0, 80)); }
const WHO = { sol: '🧠 Trợ lý', luna: '🌙 Luna', opus: '🧠 GPT', tool: '⚙ Tool' };
function renderChat() {
  const dv = $('cDev').value, name = id => (devices.find(d => d.id === id) || {}).name || 'máy';
  $('chatLog').innerHTML = CHAT.filter(m => !dv || m.device === dv).map(m => m.t === 'echo'
    ? `<div class="msg me">${esc(m.text)}</div>`
    : `<div class="msg"><span class="w">${WHO[m.who] || '⚙ Tool'} · ${esc(name(m.device))}</span>${esc(m.text)}${m.btns && m.btns.length ? '<div class="btns">' + m.btns.map(b => `<button class="btn sm${b.pri ? ' pri' : ''}" data-act="${esc(b.act)}">${esc(b.label)}</button>`).join('') + '</div>' : ''}</div>`).join('') || '<p class="muted">Chọn máy rồi bấm nút nhanh hoặc nhắn trợ lý. Câu trả lời hiện ở đây.</p>';
  $('chatLog').scrollTop = $('chatLog').scrollHeight;
}
function sendWs(o) { if (!ws || ws.readyState !== 1) { toast('Đang kết nối lại, thử lại sau vài giây.'); return false; } ws.send(JSON.stringify(o)); return true; }
$('quick').onclick = e => { const b = e.target.closest('[data-q]'); if (b && $('cDev').value) sendWs({ t: 'cmd', device: $('cDev').value, text: b.dataset.q }); };
$('chatForm').onsubmit = e => { e.preventDefault(); const t = $('chatIn').value.trim(); if (!t || !$('cDev').value) return; if (sendWs({ t: 'cmd', device: $('cDev').value, text: t })) $('chatIn').value = ''; };
$('chatLog').onclick = e => { const b = e.target.closest('[data-act]'); if (b && sendWs({ t: 'act', device: $('cDev').value, act: b.dataset.act })) { b.parentElement.querySelectorAll('button').forEach(x => x.disabled = true); } };
$('cDev').onchange = () => { renderDevs(); renderChat(); };

// ---------- người dùng & máy ----------
async function loadUsers() {
  try { const r = await api('/api/users'); $('userList').innerHTML = r.users.map(u => `<div class="item"><div class="h"><b>${esc(u.email)}</b><span class="muted small">${u.role === 'owner' ? 'chủ tool' : 'thành viên'}</span><span class="grow"></span>${u.role !== 'owner' && ME.role === 'owner' ? `<button class="btn sm danger" data-rmu="${esc(u.email)}">Bỏ</button>` : ''}</div></div>`).join(''); } catch (e) { toast(e.message); }
  $('userForm').hidden = ME.role !== 'owner';
  await refreshDevices(); renderDevAdmin();
}
function renderDevAdmin() {
  $('devAdmin').innerHTML = devices.map(d => `<div class="item"><div class="h"><span class="dot ${online[d.id] ? 'on' : ''}"></span><b>${esc(d.name)}</b><span class="grow"></span><button class="btn sm" data-ren="${esc(d.id)}">Đổi tên</button><button class="btn sm danger" data-rmd="${esc(d.id)}">Đăng xuất máy</button></div><div class="meta"><span>${esc(d.email)}</span><span>đăng nhập ${ago(d.created)}</span></div></div>`).join('') || '<p class="muted">Chưa có máy nào.</p>';
}
$('userForm').onsubmit = async e => { e.preventDefault(); const v = $('userIn').value.trim(); if (!v) return; try { await api('/api/users', { method: 'POST', json: { email: v } }); $('userIn').value = ''; toast('Đã thêm ' + v); loadUsers(); } catch (x) { toast(x.message); } };
$('userList').onclick = async e => { const b = e.target.closest('[data-rmu]'); if (!b || !confirm('Bỏ quyền của ' + b.dataset.rmu + '?')) return; try { await api('/api/users', { method: 'POST', json: { op: 'remove', email: b.dataset.rmu } }); loadUsers(); } catch (x) { toast(x.message); } };
$('devAdmin').onclick = async e => {
  const r = e.target.closest('[data-ren]'), x = e.target.closest('[data-rmd]');
  try {
    if (r) { const n = prompt('Tên mới cho máy:', (devices.find(d => d.id === r.dataset.ren) || {}).name || ''); if (n) { await api('/api/devices', { method: 'POST', json: { op: 'rename', id: r.dataset.ren, name: n } }); refreshDevices(); } }
    if (x && confirm('Đăng xuất máy này khỏi tool? Máy đó phải đăng nhập Google lại.')) { await api('/api/devices', { method: 'POST', json: { op: 'remove', id: x.dataset.rmd } }); refreshDevices(); }
  } catch (y) { toast(y.message); }
};

start();
