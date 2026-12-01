// Trợ lý Tìm Khách — trang đăng nhập / quản lý khách (timkhach.phamtruong.pro.vn)
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = { get: k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, set: (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} } };
const code = (new URLSearchParams(location.search).get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
let tok = LS.get('tk172'), cfg = {}, adminData = null, tab = 'pending', q = '';
const ST = { pending: 'Chờ duyệt', approved: 'Đang dùng', expired: 'Hết hạn', blocked: 'Đã khóa', none: '—' };
const fmtD = t => t ? new Date(t).toLocaleDateString('vi-VN') : '—';
const fmtDT = t => t ? new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '—';
const ago = t => { if (!t) return 'chưa'; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.round(m / 60) + ' giờ trước' : Math.round(m / 1440) + ' ngày trước'; };
const left = exp => { if (!exp) return 'không hạn'; const d = Math.ceil((exp - Date.now()) / 86400e3); return d < 0 ? 'đã hết ' + (-d) + ' ngày' : 'còn ' + d + ' ngày'; };
const av = (c, cls) => c.picture ? '<img class="' + (cls || 'av') + '" src="' + esc(c.picture) + '" alt="" referrerpolicy="no-referrer">' : '<span class="' + (cls || 'av') + '" style="display:inline-flex;align-items:center;justify-content:center;font-weight:700">' + esc((c.name || c.email || '?')[0].toUpperCase()) + '</span>';
function toast(m) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }

async function api(path, body) {
  const r = await fetch(path, { method: body === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', ...(tok ? { Authorization: 'Bearer ' + tok } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({ ok: false, error: 'Máy chủ không trả lời.' }));
  if (r.status === 401 && path !== '/api/auth/google') { tok = ''; LS.set('tk172', ''); }
  return j;
}

function showLogin(err) {
  $('login').hidden = false; $('me').hidden = true; $('admin').hidden = true; $('who').innerHTML = '';
  if (err) { $('loginErr').textContent = err; $('loginErr').hidden = false; }
}
function whoBar(me) {
  $('who').innerHTML = av(me) + '<span>' + esc(me.email) + '</span><button class="btn" id="out">Đăng xuất</button>';
  $('out').onclick = async () => { await api('/api/logout', {}); tok = ''; LS.set('tk172', ''); location.href = location.pathname + (code ? '?code=' + code : ''); };
}

async function devInfo() {
  if (!code) return;
  const r = await api('/api/device/info?code=' + code);
  const b = $('devBox'); b.hidden = false;
  if (!r.ok) { b.innerHTML = '<span class="err">' + esc(r.error) + '</span>'; return; }
  $('loginSub').textContent = 'Phần mềm trên máy của anh/chị đang chờ đăng nhập.';
  b.innerHTML = '🖥 Đăng nhập cho máy <b>' + esc(r.name) + '</b> · mã <b>' + esc(code) + '</b><br><span class="muted">Đăng nhập Google bên dưới, xong quay lại phần mềm.</span>';
}

function initGoogle() {
  if (!cfg.googleClientId) { $('loginErr').textContent = 'Máy chủ chưa cấu hình đăng nhập Google.'; $('loginErr').hidden = false; return; }
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
  s.onload = () => {
    google.accounts.id.initialize({ client_id: cfg.googleClientId, callback: onGoogle, ux_mode: 'popup', auto_select: false });
    google.accounts.id.renderButton($('gbtn'), { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi' });
  };
  s.onerror = () => { $('loginErr').textContent = 'Không tải được nút đăng nhập Google. Kiểm tra mạng rồi tải lại trang.'; $('loginErr').hidden = false; };
  document.head.appendChild(s);
}
async function onGoogle(resp) {
  $('loginErr').hidden = true;
  const r = await api('/api/auth/google', { credential: resp.credential, code });
  if (!r.ok) { showLogin(r.error || 'Đăng nhập không được.'); return; }
  tok = r.token; LS.set('tk172', tok);
  render(r);
}

function render(r) {
  $('login').hidden = true; whoBar(r.me);
  const me = $('me'); me.hidden = false;
  const st = r.me.status;
  let dev = '';
  if (r.device) dev = r.device.ok ? '<p class="ok">✓ Đã đăng nhập vào phần mềm trên máy <b>' + esc(r.device.name) + '</b>. Anh/chị quay lại phần mềm' + (st === 'approved' ? ' để dùng.' : ', phần mềm sẽ tự mở khi được duyệt.') + '</p>' : '<p class="err">' + esc(r.device.error) + '</p>';
  const msg = st === 'approved' ? '<p>Tài khoản đã được kích hoạt' + (r.me.exp ? ', hạn dùng đến <b>' + fmtD(r.me.exp) + '</b> (' + left(r.me.exp) + ')' : ', <b>không giới hạn thời gian</b>') + '.</p>'
    : st === 'pending' ? '<p>Tài khoản <b>đang chờ duyệt</b>. Liên hệ người bán để được kích hoạt:</p><div class="contact">' + esc(r.contact || cfg.contact || '') + '</div>'
    : st === 'expired' ? '<p>Tài khoản <b>đã hết hạn</b> ngày ' + fmtD(r.me.exp) + '. Liên hệ người bán để gia hạn:</p><div class="contact">' + esc(r.contact || cfg.contact || '') + '</div>'
    : '<p>Tài khoản đã bị khóa. Liên hệ người bán nếu có nhầm lẫn:</p><div class="contact">' + esc(r.contact || cfg.contact || '') + '</div>';
  me.innerHTML = r.owner ? (dev ? '<div class="card">' + dev + '</div>' : '') : '<div class="card mecard"><div class="mehead">' + av(r.me) + '<div><b>' + esc(r.me.name || r.me.email) + '</b><div class="muted">' + esc(r.me.email) + '</div></div><span class="pill st-' + st + '" style="margin-left:auto">' + ST[st] + '</span></div>' + dev + msg + '</div>';
  if (r.owner) { me.hidden = !dev; loadAdmin(); }
}

// ---------- quản lý khách (chủ tool) ----------
async function loadAdmin() {
  const r = await api('/api/admin/customers');
  if (!r.ok) { if (!tok) return showLogin(r.error); toast(r.error); return; }
  adminData = r; drawAdmin();
}
function drawAdmin() {
  const A = $('admin'); A.hidden = false;
  const C = adminData.customers.filter(c => !c.owner);
  const n = k => C.filter(c => c.status === k).length;
  if (tab !== 'all' && !n(tab) && tab === 'pending' && !A.dataset.touched) tab = n('approved') ? 'approved' : 'all';
  const L = C.filter(c => (tab === 'all' || c.status === tab) && (!q || (c.email + ' ' + (c.name || '') + ' ' + (c.note || '')).toLowerCase().includes(q)));
  const keepFocus = document.activeElement && document.activeElement.id === 'q' ? [document.activeElement.selectionStart] : null;
  A.innerHTML =
    '<div class="adm-head"><h1>Khách dùng phần mềm</h1><div class="tools"><input class="in" id="q" placeholder="🔍 Tìm Gmail, tên, ghi chú" value="' + esc(q) + '" style="width:240px"><button class="btn" id="reload">↻ Tải lại</button></div></div>' +
    '<div class="tabs">' + [['pending', 'Chờ duyệt'], ['approved', 'Đang dùng'], ['expired', 'Hết hạn'], ['blocked', 'Đã khóa'], ['all', 'Tất cả']].map(([k, t]) => '<button class="tab' + (tab === k ? ' on' : '') + '" data-tab="' + k + '">' + t + '<b>' + (k === 'all' ? C.length : n(k)) + '</b></button>').join('') + '</div>' +
    '<div class="list">' + (L.length ? L.map(custHtml).join('') : '<div class="empty">' + (tab === 'pending' ? 'Chưa có khách nào chờ duyệt. Khách tải phần mềm, bấm “Đăng nhập Google” là hiện ở đây.' : 'Không có khách nào.') + '</div>') + '</div>' +
    '<div class="card set"><b>Thông tin liên hệ hiện cho khách chờ duyệt / hết hạn</b><textarea class="in" id="contact" placeholder="VD: Zalo 09xx xxx xxx (anh Trường) — chuyển khoản xong nhắn Gmail để được duyệt">' + esc(adminData.contact || '') + '</textarea><div><button class="btn pri" id="saveContact">Lưu</button></div></div>';
  if (keepFocus) { const i = $('q'); i.focus(); i.setSelectionRange(keepFocus[0], keepFocus[0]); }
}
function custHtml(c) {
  const devs = c.devices || [];
  return '<div class="cust s-' + c.status + '" data-email="' + esc(c.email) + '">' +
    '<div class="crow">' + av(c) + '<div class="cname"><b>' + esc(c.name || c.email) + '</b><small>' + esc(c.email) + '</small></div><span class="pill st-' + c.status + '">' + ST[c.status] + (c.status === 'approved' || c.status === 'expired' ? ' · ' + (c.exp ? 'đến ' + fmtD(c.exp) : 'không hạn') : '') + '</span></div>' +
    '<div class="meta"><span>Đăng ký <b>' + fmtDT(c.created) + '</b></span><span>Mở phần mềm <b>' + ago(c.last_seen) + '</b></span>' + (c.last_ver ? '<span>Bản <b>' + esc(c.last_ver) + '</b></span>' : '') + '<span>Máy <b>' + devs.length + '/' + c.maxdev + '</b></span>' + (c.exp ? '<span>Hạn <b>' + left(c.exp) + '</b></span>' : '') + '</div>' +
    '<div class="acts"><span class="lab">' + (c.status === 'approved' ? 'Gia hạn thêm' : 'Duyệt') + '</span>' + [[30, '1 tháng'], [90, '3 tháng'], [180, '6 tháng'], [365, '1 năm']].map(([d, t]) => '<button class="btn pri" data-op="approve" data-days="' + d + '">' + t + '</button>').join('') + '<button class="btn" data-op="approve" data-days="0">Không hạn</button><input type="date" class="in" data-until title="Chọn ngày hết hạn"><span style="flex:1"></span>' +
    (c.status === 'blocked' ? '<button class="btn" data-op="pending">Mở khóa</button>' : '<button class="btn warn" data-op="block">Khóa</button>') + '<button class="btn warn" data-op="delete">Xóa</button></div>' +
    '<div class="acts"><span class="lab">Ghi chú</span><input class="in note" data-note value="' + esc(c.note || '') + '" placeholder="SĐT, Zalo, đã chuyển khoản ngày…"><span class="lab">Số máy tối đa</span><input class="in" type="number" min="1" max="50" data-maxdev value="' + c.maxdev + '" style="width:70px"></div>' +
    (devs.length ? '<div class="devs">' + devs.map(d => '<div class="dev"><span>🖥 <b>' + esc(d.name || 'Máy') + '</b> · ' + (d.ver ? 'bản ' + esc(d.ver) + ' · ' : '') + 'mở ' + ago(d.last) + '</span><button class="btn" data-op="removedev" data-dev="' + esc(d.id) + '">Gỡ máy</button></div>').join('') + '</div>' : '') +
    '</div>';
}
async function op(email, body, okMsg) {
  const r = await api('/api/admin/customer', { email, ...body });
  if (!r.ok) { toast(r.error); return; }
  if (okMsg) toast(okMsg);
  await loadAdmin();
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; $('admin').dataset.touched = '1'; drawAdmin(); return; }
  if (e.target.id === 'reload') return loadAdmin();
  if (e.target.id === 'saveContact') { const r = await api('/api/admin/settings', { contact: $('contact').value }); toast(r.ok ? 'Đã lưu thông tin liên hệ.' : r.error); if (r.ok) adminData.contact = $('contact').value; return; }
  const b = e.target.closest('[data-op]'); if (!b) return;
  const card = b.closest('[data-email]'), email = card.dataset.email, o = b.dataset.op;
  if (o === 'approve') { const d = +b.dataset.days; return op(email, { op: 'approve', days: d }, d ? 'Đã duyệt / gia hạn ' + b.textContent + '.' : 'Đã duyệt, không giới hạn thời gian.'); }
  if (o === 'block') { if (!confirm('Khóa ' + email + '? Phần mềm của khách sẽ bị khóa trong vòng 30 phút.')) return; return op(email, { op: 'block' }, 'Đã khóa.'); }
  if (o === 'pending') return op(email, { op: 'pending' }, 'Đã mở khóa, khách về trạng thái chờ duyệt.');
  if (o === 'delete') { if (!confirm('Xóa hẳn ' + email + ' khỏi danh sách? Khách đăng nhập lại sẽ thành khách mới chờ duyệt.')) return; return op(email, { op: 'delete' }, 'Đã xóa.'); }
  if (o === 'removedev') { if (!confirm('Gỡ máy này? Phần mềm trên máy đó sẽ phải đăng nhập lại.')) return; return op(email, { op: 'removedev', dev: b.dataset.dev }, 'Đã gỡ máy.'); }
});
document.addEventListener('change', e => {
  const card = e.target.closest && e.target.closest('[data-email]'); if (!card) return;
  const email = card.dataset.email;
  if (e.target.matches('[data-until]') && e.target.value) { const t = new Date(e.target.value + 'T23:59:59').getTime(); if (t > Date.now()) op(email, { op: 'approve', until: t }, 'Đã đặt hạn đến ' + fmtD(t) + '.'); else toast('Chọn ngày sau hôm nay.'); }
  if (e.target.matches('[data-note]')) op(email, { op: 'note', note: e.target.value }, 'Đã lưu ghi chú.');
  if (e.target.matches('[data-maxdev]')) op(email, { op: 'maxdev', maxdev: e.target.value }, 'Đã đổi số máy tối đa.');
});
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value.trim().toLowerCase(); drawAdmin(); } });
setInterval(() => { if (adminData && !document.hidden && !(document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName))) loadAdmin(); }, 30000);

(async () => {
  cfg = await api('/api/config').catch(() => ({}));
  devInfo();
  if (tok) { const r = await api('/api/me'); if (r.ok && r.me) { if (code) { /* có mã máy: phải đăng nhập Google lại để gắn máy */ showLogin(); initGoogle(); return; } return render(r); } }
  showLogin(); initGoogle();
})();
