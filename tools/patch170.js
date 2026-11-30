// fix170 (anh 01/12 "Làm tiếp đợt 4" — mục 84, ĐỢT 4):
// A) Trang Cài đặt: menu mục bên trái + ô tìm cài đặt, mỗi lần hiện 1 mục (như mô phỏng).
//    HỒ SƠ NGÀNH 1–7 (giữ nguyên ô nhập) · CHUNG: Quét và tự động (khung "Cài đặt quét" chuyển từ trang Quét khách sang),
//    Đồng bộ (Đăng nhập Google), Giao diện (Tối / Sáng), Dữ liệu (cũ + Sao lưu ngay, Kiểm tra hệ thống).
// B) Trang Hôm nay: thêm thẻ "Cần anh xử lý" (tài khoản bị Facebook xác minh, Up bị dừng, khách chờ duyệt, lượt đăng lỗi)
//    và "Đang chạy" (mọi việc đang chạy + %), trên lưới số liệu cũ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===================== B: Hôm nay =====================
rep('    <div class="o98-grid" id="ov98g"></div>', '    <div class="hn170" id="hn170"></div>\n    <div class="o98-grid" id="ov98g"></div>');

const JS = String.raw`
// ---------- bản 5.90 fix170 (mục 84 đợt 4): trang Hôm nay — Cần anh xử lý + Đang chạy ----------
function hn170Html() {
  const now = Date.now(), hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (d.toDateString() === new Date().toDateString() ? '' : ' ' + d.getDate() + '/' + (d.getMonth() + 1)); };
  const it = (cls, ic, txt, btns) => '<div class="hn170i ' + cls + '"><span class="hn170ic">' + ic + '</span><span class="hn170t">' + txt + '</span>' + (btns || '') + '</div>';
  const todo = [];
  try { const C = cp166(); for (const a of Object.keys(C)) { const v = C[a] || {}; todo.push(it('bad', '⛔', '<b>' + esc(accName(a)) + '</b> — Facebook bắt xác minh' + (v.at ? ' từ ' + hm(v.at) : '') + '; đã dừng Up, nhắn tin, bình luận của tài khoản này', '<button type="button" class="btn sm" data-goto41="taikhoan">Tài khoản</button><button type="button" class="btn sm pri" data-cp166ok="' + esc(a) + '">✓ Đã xử lý</button>')); } } catch (e) {}
  try { const st = upStop73(); if (st) todo.push(it('bad', '⛔', 'Đã dừng toàn bộ Up: ' + esc(st.reason || '') + (st.detail ? ' — ' + esc(st.detail) : ''), '<button type="button" class="btn sm pri" data-up73resume="1">Mở lại up</button>')); } catch (e) {}
  try { const n = (db.leads || []).filter(l => l.tier !== 'X' && l.status === 'new' && sameDay(l.createdAt, now)).length; if (n) todo.push(it('warn', '✎', n + ' khách hôm nay chờ anh duyệt câu trả lời', '<button type="button" class="btn sm" data-goto41="nhom">Duyệt ở Quét khách</button>')); } catch (e) {}
  try { const d0 = new Date().setHours(0, 0, 0, 0), F = postRuns72().filter(r => r.status === 'failed' && (r.doneAt || r.at || 0) >= d0); if (F.length) todo.push(it('info', '!', F.length + ' lượt đăng bài lỗi hôm nay' + (F[0].err ? ' (gần nhất: ' + esc(String(F[0].err).slice(0, 80)) + ')' : ''), '<button type="button" class="btn sm" data-goto41="dangcanhan">Lịch đăng</button><button type="button" class="btn sm" data-goto41="log">Nhật ký</button>')); } catch (e) {}
  let bars = []; try { bars = (renderProgStack83.last || []).filter(x => !x.done77); } catch (e) {}
  const kind = { scan: 'Quét', post: 'Đăng', up: 'Up', rp126: 'Đăng lại', friend: 'Kết bạn', join: 'Tham gia nhóm', gcmt: 'Bình luận nhóm', uid: 'Quét UID', nuoi: 'Nuôi', harvest: 'Quét tương tác', sdt: 'Tra SĐT', w115: 'Viết bài', send: 'Gửi tin' };
  const run = bars.map(x => { const p = Math.max(0, Math.min(100, Math.round(x.pct || 0))); return '<div class="hn170r"><span class="hn170k">' + esc(kind[x.kind] || 'Việc') + '</span><span class="hn170n" title="' + esc(x.title || '') + '">' + esc(x.title || '') + '</span><span class="hn170b"><i style="width:' + p + '%"></i></span><span class="hn170p">' + p + '%</span></div>'; });
  return '<section class="hn170c hn170todo' + (todo.length ? ' has' : '') + '"><h3>Cần anh xử lý' + (todo.length ? ' <span class="hn170cnt">' + todo.length + '</span>' : '') + '</h3>' + (todo.length ? todo.join('') : '<p class="hn170ok">✓ Không có việc gì cần anh xử lý.</p>') + '</section>' +
    '<section class="hn170c hn170run"><h3>Đang chạy' + (bars.length ? ' <span class="hn170cnt run">' + bars.length + '</span>' : '') + '</h3>' + (run.length ? run.join('') : '<p class="hn170ok">○ Không có việc nào đang chạy.</p>') + '</section>';
}
function hn170Render() {
  const el = $('hn170'); if (!el || currentTab !== 'tongquan') return;
  const h = hn170Html(); if (el.dataset.sig === h) return; el.dataset.sig = h; el.innerHTML = h;
}
setInterval(() => { if ((typeof LANE !== 'undefined' && LANE) || document.hidden || currentTab !== 'tongquan') return; try { hn170Render(); } catch (e) { /* bỏ qua */ } }, 3000);
document.addEventListener('click', e => { const t = e.target; if (t && t.closest && t.closest('#hn170 [data-cp166ok],#hn170 [data-up73resume]')) setTimeout(() => { try { const el = $('hn170'); if (el) el.dataset.sig = ''; hn170Render(); } catch (er) {} }, 300); });

// ---------- bản 5.90 fix170: trang Cài đặt — menu mục bên trái, ô tìm, mỗi lần 1 mục ----------
const CD170 = [
  ['HỒ SƠ NGÀNH', 'cd103a', 'Sản phẩm và xưng hô'], ['HỒ SƠ NGÀNH', 'cd103b', 'Nội dung giới thiệu'], ['HỒ SƠ NGÀNH', 'cd103c', 'Người liên hệ'],
  ['HỒ SƠ NGÀNH', 'cd103d', 'Khách hàng lý tưởng'], ['HỒ SƠ NGÀNH', 'cd103e', 'Từ khóa chấm điểm'], ['HỒ SƠ NGÀNH', 'cd103f', 'Lọc người bán / đối thủ'],
  ['HỒ SƠ NGÀNH', 'cd103g', 'Mẫu câu trả lời'],
  ['CHUNG', 'cd170scan', 'Quét và tự động'], ['CHUNG', 'cd170sync', 'Đồng bộ'], ['CHUNG', 'cd170ui', 'Giao diện'], ['CHUNG', 'cd103h', 'Dữ liệu']
];
let cd170Cur = null, cd170Q = '';
function cd170Init() {
  const tab = $('tab-caidat'); if (!tab || tab.dataset.cd170init) return; tab.dataset.cd170init = '1';
  const kids = [...tab.children];
  const wrap = document.createElement('div'); wrap.className = 'cd170';
  wrap.innerHTML = '<nav class="cd170nav" id="cd170nav"><input type="search" id="cd170q" placeholder="🔍 Tìm cài đặt (VD: từ khóa, headless, sao lưu)" autocomplete="off"><div id="cd170list"></div></nav><div class="cd170main" id="cd170main"></div>';
  tab.appendChild(wrap);
  const main = wrap.querySelector('#cd170main');
  for (const k of kids) main.appendChild(k);
  const old = $('cd103nav'); if (old) old.style.display = 'none';
  const card = (id, n, title, body) => '<div class="card cd103" id="' + id + '"><h2 class="cd103h"><span class="cd103n">' + n + '</span>' + title + '</h2>' + body + '</div>';
  const dataCard = $('cd103h');
  const mk = html => { const t = document.createElement('div'); t.innerHTML = html; return t.firstElementChild; };
  const scan = mk(card('cd170scan', '⚙', 'Quét và tự động', '<p class="hint" style="display:block;margin:0 0 8px">Cài đặt chung khi quét (mọi ngành). Tự bình luận, tự nhắn tin, tối đa khách/ngày, số ngày quét và hẹn giờ quét là RIÊNG từng ngành: đặt ở trang <a href="#" data-goto41="nhom">Quét khách</a> (bấm vào ngành).</p><div id="cd170scanBox"></div>'));
  const sync = mk(card('cd170sync', '☁', 'Đồng bộ', '<div class="cd170row"><span id="cd170syncTxt" class="cd170grow"></span><button type="button" class="btn pri" id="cd170syncBtn">Đăng nhập Google / đồng bộ</button></div><p class="hint" style="display:block;margin:8px 0 0">Đồng bộ kho bài, nhóm, ngành, khách giữa các máy và điều khiển tool trên web. Cài đặt riêng từng máy không đồng bộ.</p>'));
  const ui = mk(card('cd170ui', '◐', 'Giao diện', '<div class="cd170th"><button type="button" class="cd170t dark" data-cd170theme="dark">☾ Tối (dải ngân hà)</button><button type="button" class="cd170t light" data-cd170theme="light">☀ Sáng</button></div>'));
  if (dataCard) { main.insertBefore(scan, dataCard); main.insertBefore(sync, dataCard); main.insertBefore(ui, dataCard);
    const b = dataCard.querySelector('.btns'); if (b) b.insertAdjacentHTML('afterbegin', '<button class="btn" type="button" id="cd170bak">💾 Sao lưu ngay</button><button class="btn" type="button" id="cd170hc">🩺 Kiểm tra hệ thống</button>'); }
  else { main.appendChild(scan); main.appendChild(sync); main.appendChild(ui); }
  const sb = [...document.querySelectorAll('#tab-nhom details.set-box')].find(d => /Cài đặt quét/.test((d.querySelector('summary') || {}).textContent || ''));
  if (sb) { $('cd170scanBox').appendChild(sb); sb.open = true; sb.classList.add('cd170sb'); }
  try { cd116Init(); } catch (e) { /* bỏ qua */ }
  cd170List();
}
function cd170Txt(id) { const el = document.getElementById(id); if (!el) return ''; let t = el.textContent || ''; el.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(x => { t += ' ' + x.placeholder; }); el.querySelectorAll('option').forEach(o => { t += ' ' + o.textContent; }); return t; }
function cd170List() {
  const box = $('cd170list'); if (!box) return;
  const q = norm(cd170Q || ''); let last = '', h = '', first = null;
  for (const [g, id, name] of CD170) {
    if (!document.getElementById(id)) continue;
    const hit = !q || norm(name).includes(q) || norm(cd170Txt(id)).includes(q); if (!hit) continue;
    if (!first) first = id;
    if (g !== last) { last = g; h += '<div class="cd170g">' + (g === 'HỒ SƠ NGÀNH' ? 'HỒ SƠ NGÀNH · <b>' + esc(pfShort(pfView())) + '</b>' : g) + '</div>'; }
    h += '<a href="#" class="cd170a' + (id === cd170Cur ? ' on' : '') + '" data-cd170="' + id + '">' + esc(name) + '</a>';
  }
  box.innerHTML = h || '<p class="hint" style="padding:6px 8px">Không thấy cài đặt nào khớp.</p>';
  return first;
}
function cd170Show(id) {
  cd170Init();
  if (!document.getElementById(id)) id = 'cd103a';
  cd170Cur = id; db.settings = db.settings || {}; if (db.settings.cd170sec !== id) { db.settings.cd170sec = id; save(); }
  const prof = /^cd103[a-g]$/.test(id);
  for (const [, x] of CD170) { const el = document.getElementById(x); if (el) el.classList.toggle('cd170hide', x !== id); }
  const pb = $('profBar'); if (pb) pb.classList.toggle('cd170hide', !prof);
  const sv = $('btnSaveSettings') && $('btnSaveSettings').closest('.btns'); if (sv) sv.classList.toggle('cd170hide', !prof);
  const el = document.getElementById(id); if (el && el.classList.contains('cd116')) { el.classList.add('cd116open'); try { cd116Paint(); cd103Fit(); } catch (e) {} }
  if (id === 'cd170sync') { const b = $('nav166'), t = $('cd170syncTxt'); if (t) t.innerHTML = b ? '<b>' + esc((b.querySelector('.nav-txt b') || {}).textContent || '') + '</b> · ' + esc(((b.querySelector('.badge') || {}).textContent || '')) : 'Chưa có'; }
  if (id === 'cd170ui') { const light = (db.settings || {}).theme === 'light'; document.querySelectorAll('[data-cd170theme]').forEach(x => x.classList.toggle('on', (x.dataset.cd170theme === 'light') === light)); }
  cd170List();
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const a = t.closest('[data-cd170]'); if (a) { e.preventDefault(); cd170Show(a.dataset.cd170); const m = $('tab-caidat'); if (m) window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const th = t.closest('[data-cd170theme]'); if (th) { db.settings = db.settings || {}; db.settings.theme = th.dataset.cd170theme === 'light' ? 'light' : 'dark'; save(); try { applyTheme82(); } catch (er) {} cd170Show('cd170ui'); return; }
  if (t.closest('#cd170syncBtn')) { const b = $('nav166'); if (b) b.click(); return; }
  if (t.closest('#cd170bak')) { e.preventDefault(); try { bak112(true); } catch (er) {} return; }
  if (t.closest('#cd170hc')) { e.preventDefault(); try { hc112Open(); } catch (er) {} return; }
});
document.addEventListener('input', e => { if (!e.target || e.target.id !== 'cd170q') return; cd170Q = e.target.value; const first = cd170List(); if (cd170Q && first && first !== cd170Cur) cd170Show(first); });
document.addEventListener('keydown', e => { if (e.target && e.target.id === 'cd170q' && e.key === 'Escape') { e.target.value = ''; cd170Q = ''; cd170List(); } });
try { document.head.insertAdjacentHTML('beforeend', '<style id="cd170css">' +
  '.cd170{display:grid;grid-template-columns:240px minmax(0,1fr);gap:16px;align-items:start}' +
  '.cd170nav{position:sticky;top:calc(var(--top) + var(--strip) + 6px);display:flex;flex-direction:column;gap:2px;padding:10px;border-radius:12px;border:1px solid var(--line2);border-left:4px solid #14b8a6;background:var(--card2)}' +
  '#cd170q{margin:0 0 6px;width:100%;box-sizing:border-box}' +
  '.cd170g{margin:10px 6px 4px;font-size:11px;letter-spacing:.06em;color:var(--muted)}.cd170g:first-child{margin-top:2px}.cd170g b{color:#5eead4;font-weight:600;letter-spacing:0}' +
  '.cd170a{display:block;padding:8px 10px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:13px}.cd170a:hover{background:rgba(20,184,166,.1)}.cd170a.on{background:rgba(20,184,166,.16);color:#5eead4;font-weight:600}' +
  '.cd170main{min-width:0}.cd170main>.card{margin-top:0}.cd170hide{display:none!important}' +
  '.cd170row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.cd170grow{flex:1 1 auto}' +
  '.cd170th{display:flex;gap:12px;flex-wrap:wrap}.cd170t{flex:1 1 200px;padding:18px;border-radius:12px;font:inherit;font-size:14px;cursor:pointer;border:1px solid var(--line2)}' +
  '.cd170t.dark{background:#060a17;color:#e2e8f0}.cd170t.light{background:#e8eef7;color:#0f172a}.cd170t.on{border:2px solid #14b8a6;box-shadow:0 0 0 2px rgba(20,184,166,.25)}' +
  '.cd170sb{margin-top:0!important}.cd170sb>summary{pointer-events:none}.cd170sb>summary .st-act{display:none}' +
  'html.theme-light .cd170g b,html.theme-light .cd170a.on{color:#0f766e}' +
  '@media (max-width:900px){.cd170{grid-template-columns:minmax(0,1fr)}.cd170nav{position:static}}' +
  '.hn170{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:0 0 14px}' +
  '.hn170c{padding:14px 16px;border-radius:12px;border:1px solid var(--line2);border-left:4px solid #14b8a6;background-color:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.08),rgba(20,184,166,0) 50%)}' +
  '.hn170todo.has{border-left-color:#f87171;background-image:linear-gradient(90deg,rgba(248,113,113,.08),rgba(248,113,113,0) 50%)}' +
  '.hn170c h3{margin:0 0 10px;font-size:15px;display:flex;align-items:center;gap:8px}.hn170cnt{font-size:11.5px;padding:1px 8px;border-radius:999px;background:rgba(248,113,113,.18);color:#fca5a5}.hn170cnt.run{background:rgba(20,184,166,.18);color:#5eead4}' +
  '.hn170i{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;margin-top:6px;font-size:13px;background:rgba(17,26,48,.7);border:1px solid #23314f}' +
  '.hn170i.bad{background:rgba(239,68,68,.08);border-color:rgba(239,68,68,.4)}.hn170i.warn{background:rgba(245,158,11,.07);border-color:rgba(245,158,11,.38)}' +
  '.hn170ic{flex:none;width:20px;text-align:center}.hn170t{flex:1 1 auto;min-width:0}.hn170i .btn{flex:none}' +
  '.hn170r{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:13px}.hn170k{flex:none;width:86px;color:var(--muted);font-size:12px}.hn170n{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.hn170b{flex:0 0 120px;height:6px;border-radius:3px;background:rgba(120,160,255,.15)}.hn170b i{display:block;height:6px;border-radius:3px;background:#14b8a6}.hn170p{flex:none;width:36px;text-align:right;color:var(--muted);font-size:12px}' +
  '.hn170ok{margin:4px 0 0;color:var(--muted);font-size:13px}' +
  'html.theme-light .hn170i{background:#f1f5f9;border-color:#cbd5e1}html.theme-light .hn170cnt{color:#b91c1c}html.theme-light .hn170cnt.run{color:#0f766e}' +
  '@media (max-width:900px){.hn170{grid-template-columns:minmax(0,1fr)}}' +
  '</style>'); } catch (e) {}
setTimeout(() => { try { cd170Init(); } catch (e) { console.error(e); } }, 0);
{ const st170 = window.showTab; window.showTab = tab => { st170(tab); if (tab === 'caidat') { try { cd170Show(cd170Cur || (db.settings || {}).cd170sec || 'cd103a'); } catch (e) { console.error(e); } } if (tab === 'tongquan') { try { const el = $('hn170'); if (el) el.dataset.sig = ''; hn170Render(); } catch (e) { console.error(e); } } }; }
`;
rep('const CD116 = [', JS + '\nconst CD116 = [');

// agent
rep("  '- (bản fix162) ", "  '- (bản fix170) Trang Cài đặt: menu mục bên trái có ô tìm cài đặt; HỒ SƠ NGÀNH 1–7 như cũ; CHUNG: Quét và tự động (khung Cài đặt quét: chạy ẩn, 2 cửa sổ đọc, số bài, nghỉ giữa nhóm, agent — trước nằm ở trang Quét khách), Đồng bộ, Giao diện (Tối / Sáng), Dữ liệu (sao lưu, kiểm tra hệ thống). Cài đặt riêng từng ngành (tự bình luận, tự nhắn, tối đa khách, số ngày, hẹn giờ) vẫn ở trang Quét khách. Trang Hôm nay có thẻ Cần anh xử lý và Đang chạy." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");

rep("ver: 'bản 5.90 fix169'", "ver: 'bản 5.90 fix170'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix169)' + bs + 'n', b = '(bản 5.90 fix170)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.169.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.169.0').join('5.90.170.0')); }
console.log('patch170 OK');
