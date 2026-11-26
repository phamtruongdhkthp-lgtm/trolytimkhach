// fix161 (anh 26/11):
//  mục 68: cổng chọn ngành (Quét nhóm & khách) — nút "▶ Quét KH các ngành đã chọn" bên trái (bấm là chạy, không hỏi, không thông báo phụ),
//          "＋ Thêm ngành" sang mép phải; mỗi thẻ ngành có ô tick góc phải trên, click vào thẻ để tick / bỏ tick (nhớ theo máy).
//          Quét dùng cài đặt đã lưu của từng ngành: tài khoản quét đã tick + nhóm đã chọn lần trước (như hẹn giờ quét fix59).
//  mục 69: khung "Đăng lại từ trang cá nhân" — xoá hẳn cột phải (ô trạng thái, Xem bài lần gần nhất, dòng Lần gần nhất);
//          chỉ còn nút "▶ Đăng lại từ trang cá nhân" dưới thẻ 3 Lịch chạy (đang chạy -> "■ Dừng"). Link Trang nguồn vẫn lưu như cũ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===== mục 68 =====
rep(`'<div class="row" style="margin:0 0 12px;gap:8px;align-items:center"><button class="btn pri" style="flex:0 0 auto;width:auto" data-addprof55="1">＋ Thêm ngành</button><span class="hint">Tạo ngành mới (sản phẩm, khách lý tưởng, từ khóa…), tạo xong vào luôn ngành đó.</span></div>' +   /* bản 5.90 fix55 */`,
  `'<div class="row" style="margin:0 0 12px;gap:8px;align-items:center">' + scanBtn161() + '<span style="flex:1"></span><button class="btn" style="flex:0 0 auto;width:auto" data-addprof55="1" title="Tạo ngành mới (sản phẩm, khách lý tưởng, từ khóa…), tạo xong vào luôn ngành đó.">＋ Thêm ngành</button></div>' +   /* bản 5.90 fix161 */`);
rep(`        return '<article class="prof-card"><div class="prof-body"><b class="prof-title">' + esc(p.name) + '</b>' +`,
  `        const on161 = pick161().includes(p.id);   /* bản 5.90 fix161: tick chọn ngành để quét */\n` +
  `        return '<article class="prof-card pf161' + (on161 ? ' pf161on' : '') + '" data-pf161="' + esc(p.id) + '" title="Bấm vào thẻ để ' + (on161 ? 'bỏ chọn' : 'chọn') + ' ngành này khi Quét KH các ngành đã chọn"><span class="pf161tick">✓</span><div class="prof-body"><b class="prof-title">' + esc(p.name) + '</b>' +`);
// toast của quét nhiều tài khoản: tắt khi gọi từ nút quét các ngành đã chọn
rep('async function startScanMulti55(accs, groups, pids, src) {', 'async function startScanMulti55(accs, groups, pids, src, quiet161) {');
rep("Chờ xong hoặc bấm Dừng.'; toast(m, 7000); return m; }", "Chờ xong hoặc bấm Dừng.'; if (!quiet161) toast(m, 7000); else addLog('nhom', m); return m; }");
rep("  toast(msg, 8000);\n  (async () => { for (let k = 0; k < used.length; k++)", "  if (!quiet161) toast(msg, 8000);\n  (async () => { for (let k = 0; k < used.length; k++)");
const M68 = `
// ===== bản 5.90 fix161: Quét KH các ngành đã chọn (cổng chọn ngành) =====
// Tick lưu theo máy (db.settings.scanPick161). Mỗi ngành quét bằng tài khoản quét đã tick của ngành + nhóm đã chọn lần trước (schedGroups59).
// Ngành dùng chung tài khoản với ngành đang quét -> xếp hàng, tài khoản rảnh thì tự quét tiếp.
function pick161() { const L = (db.settings || {}).scanPick161; const ids = profiles().map(p => p.id); return Array.isArray(L) ? L.filter(id => ids.includes(id)) : []; }
function scanBtn161() { const n = pick161().length;
  return '<button class="btn pri" style="flex:0 0 auto;width:auto" data-scan161="1"' + (n ? '' : ' disabled') + ' title="' + (n ? 'Quét khách ' + n + ' ngành đã tick, dùng cài đặt đã lưu của từng ngành' : 'Tick ô góc phải trên thẻ ngành để chọn ngành cần quét') + '">▶ Quét KH các ngành đã chọn' + (n ? ' (' + n + ')' : '') + '</button>'; }
let q161 = [], q161At = 0;
const busy161 = a => a === 'main' ? (scanning || sending) : accBusy44(a);
function start161(P, accs, gs) {
  q161At = Date.now() + accs.length * 20000;
  addLog('nhom', 'Quét KH các ngành đã chọn: ngành ' + pfShort(P) + ' — ' + gs.length + ' nhóm bằng ' + accs.map(accName).join(', ') + '.');
  startScanMulti55(accs, gs, [P.id], 'quét các ngành đã chọn', true).catch(e => addLog('loi', 'Quét ngành ' + pfShort(P) + ': ' + (e.message || e)));
}
function scan161() {
  const ids = pick161(); if (!ids.length) return;
  const claimed = new Set(); q161 = [];
  for (const pid of ids) {
    const P = pfById(pid); if (!P) continue;
    const accs = scanAccs55(pid), gs = schedGroups59(pid);
    if (!accs.length) { addLog('nhom', 'Quét KH các ngành đã chọn: ngành ' + pfShort(P) + ' chưa tick tài khoản quét — bỏ qua.'); continue; }
    if (!gs.length) { addLog('nhom', 'Quét KH các ngành đã chọn: ngành ' + pfShort(P) + ' chưa có nhóm nào — bỏ qua.'); continue; }
    if (accs.some(a => claimed.has(a) || busy161(a))) { q161.push(pid); addLog('nhom', 'Quét KH các ngành đã chọn: ngành ' + pfShort(P) + ' chờ ' + accs.map(accName).join(', ') + ' rảnh rồi tự quét.'); continue; }
    accs.forEach(a => claimed.add(a)); start161(P, accs, gs);
  }
}
setInterval(() => {
  try {
    if (!q161.length || Date.now() < q161At + 15000) return;
    const pid = q161[0], P = pfById(pid); if (!P) { q161.shift(); return; }
    const accs = scanAccs55(pid); if (accs.some(busy161)) return;
    q161.shift(); const gs = schedGroups59(pid);
    if (accs.length && gs.length) start161(P, accs, gs);
  } catch (e) { console.error(e); }
}, 15000);
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('[data-scan161]')) { e.preventDefault(); scan161(); return; }
  const c = t.closest('[data-pf161]'); if (!c || t.closest('button,a,input,select,textarea,[data-wsenter]')) return;
  e.preventDefault(); const id = c.dataset.pf161, L = pick161(), i = L.indexOf(id);
  if (i >= 0) L.splice(i, 1); else L.push(id);
  db.settings.scanPick161 = profiles().map(p => p.id).filter(x => L.includes(x)); save(); renderProfGate529();
});
(() => { const st = document.createElement('style'); st.textContent =
  '.prof-card.pf161{position:relative;cursor:pointer;transition:border-color .15s,box-shadow .15s}' +
  '.prof-card.pf161:hover{border-color:#3b82f6}' +
  '.pf161tick{position:absolute;top:10px;right:10px;width:22px;height:22px;border-radius:7px;border:1.5px solid #64748b;background:rgba(3,8,20,.55);color:transparent;display:flex;align-items:center;justify-content:center;font:900 13px/1 system-ui;z-index:2;transition:all .15s}' +
  '.prof-card.pf161:hover .pf161tick{border-color:#93c5fd}' +
  '.prof-card.pf161on{border-color:#3b82f6;box-shadow:0 0 0 1px #3b82f6,0 6px 22px rgba(59,130,246,.25)}' +
  '.prof-card.pf161on .pf161tick{background:#3b82f6;border-color:#3b82f6;color:#fff}' +
  '.prof-card.pf161 .prof-title{padding-right:28px}' +
  'html.theme-light .pf161tick{background:#fff}';
  document.head.appendChild(st); })();
`;
rep('\nfunction enterWs529(pid) {', M68 + '\nfunction enterWs529(pid) {');

// ===== mục 69 =====
rep(`        '</div></div></div>' +
    '</div><div class="rp154side">' +
      '<div class="rp154g rp155tank"><div class="rp160st" id="rp154ring"><b id="rp154cd">—</b><small id="rp154cdl">tới lượt ' + esc(c.time || '08:00') + '</small></div>' +
        '<div class="rp155ctrl">' + (rp126Live ? '<button class="btn rp154go" style="background:linear-gradient(90deg,#7f1d1d,#b91c1c)" data-rp126stop="1">■ Dừng</button>' : '<button class="btn rp154go" data-rp126run="1">▶ Chạy ngay</button>') +
        (h0 && h0.url ? '<button class="btn rp154ghost" data-rp126go="' + esc(h0.url) + '">Xem bài lần gần nhất</button>' : '') +
        '<p class="hint" id="rp126st" style="margin:8px 0 0;text-align:center"></p></div></div>' +
    '</div></div>';
  rp126Status(); rp154Tick();
}`,
  `        '</div></div></div>' +
      '<div class="rp161run">' + (rp126Live ? '<button class="btn rp154go" style="background:linear-gradient(90deg,#7f1d1d,#b91c1c)" data-rp126stop="1">■ Dừng</button>' : '<button class="btn rp154go" data-rp126run="1">▶ Đăng lại từ trang cá nhân</button>') + '</div>' +   /* bản 5.90 fix161 */
    '</div></div>';
}`);
// bỏ hàm / vòng cập nhật ô trạng thái + dòng "Lần gần nhất"
{ const a = s.indexOf('// bản 5.90 fix154: vòng đếm ngược tới lượt chạy tới'), b = s.indexOf("setInterval(() => { try { rp154Tick(); } catch (e) { /* bỏ qua */ } }, 30000);\n");
  if (a < 0 || b < a) throw new Error('rp154Tick block'); s = s.slice(0, a) + s.slice(b + "setInterval(() => { try { rp154Tick(); } catch (e) { /* bỏ qua */ } }, 30000);\n".length); }
{ const a = s.indexOf('function rp126Status() {'), b = s.indexOf('\n', a); if (a < 0) throw new Error('rp126Status'); s = s.slice(0, a) + s.slice(b + 1); }
rep(" ti32Say('<b>Đăng lại từ trang cá nhân</b>: ' + esc(msg)); try { rp126Status(); } catch (e) {} };", " ti32Say('<b>Đăng lại từ trang cá nhân</b>: ' + esc(msg)); };");
rep(" else if (t.id === 'rp126time') setTimeout(() => { try { rp154Tick(); } catch (er) { /* bỏ qua */ } }, 0); });", " });");
rep("  const H = (c.hist || []).slice(0, 8), links = rp126Links(c.links), h0 = (c.hist || [])[0];", "  const links = rp126Links(c.links);");
rep("  const g = t.closest('[data-rp126go]'); if (g) { e.preventDefault(); openLink(g.dataset.rp126go); }", '');
{ const m = s.match(/.{0,80}(rp154Tick|rp126Status|rp126go|rp154ring|rp160st|rp155ctrl|rp155tank|rp154side).{0,40}/g) || [];
  const bad = m.filter(x => !/card .rp1/.test(x) && !/\/\/ bản 5\.90 fix15[45]/.test(x)); if (bad.length) throw new Error('còn sót tham chiếu cột phải:\n' + bad.join('\n')); }
// CSS: 1 cột, bỏ CSS cột phải không còn dùng
rep("'#rp126card .rp154wrap{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;margin-top:12px;align-items:start}'",
  "'#rp126card .rp154wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:12px;align-items:start}'");
{ const lines = s.split('\n'); let n = 0;
  const out = lines.filter(l => { if (/^\s*'(#rp126card \.(rp154run|rp154ring|rp154hist|rp154h|rp154dot|rp155tank|rp160st|rp155ctrl)\b|#rp126card \.rp154wrap\{align-items:stretch\})/.test(l)) { n++; return false; } return true; });
  if (n !== 12) throw new Error('CSS cột phải: ' + n + ' dòng'); s = out.join('\n'); }
rep("'#rp126card .rp154steps,#rp126card .rp154side{display:flex;flex-direction:column;gap:12px;min-width:0}'", "'#rp126card .rp154steps{display:flex;flex-direction:column;gap:12px;min-width:0}'");
rep("  '#rp126card .rp154go,#rp126card .rp154ghost{display:flex;justify-content:center;align-items:center;text-align:center}' +",
  "  '#rp126card .rp161run{display:flex;justify-content:flex-end}#rp126card .rp161run .rp154go{width:auto;min-width:300px;padding:12px 26px}' +   /* bản 5.90 fix161 */\n  '#rp126card .rp154go{display:flex;justify-content:center;align-items:center;text-align:center}' +");
{ const a = s.indexOf("  '#rp126card .rp154ghost{"); if (a < 0) throw new Error('ghost css'); s = s.slice(0, a) + s.slice(s.indexOf('\n', a) + 1); }
rep("trái 3 bước (Trang nguồn · Đăng bằng · Lịch chạy), phải cột chạy (vòng đếm ngược · Chạy ngay · bài gần nhất · Lịch sử)", "3 bước (Trang nguồn · Đăng bằng · Lịch chạy) + nút Đăng lại ở dưới (fix161 bỏ cột phải)");

// phiên bản
rep("ver: 'bản 5.90 fix160'", "ver: 'bản 5.90 fix161'");
{ const a = '(bản 5.90 fix160)' + '\\' + 'n', b = '(bản 5.90 fix161)' + '\\' + 'n'; rep(a, b, 2); }
// lệnh Agent + hướng dẫn
rep("\n};\nfunction statusText41() {",
  "\n  quet_nganh_da_chon: { mo_ta: 'Quét khách các ngành đã tick ở cổng chọn ngành (trang Quét nhóm & khách), mỗi ngành dùng tài khoản quét + nhóm đã lưu của ngành đó. tham_so: {}', run: async () => { const ids = pick161(); if (!ids.length) return 'Chưa tick ngành nào. Anh vào Quét nhóm & khách, bấm vào thẻ ngành để tick rồi bảo em quét.'; scan161(); return 'Đã bắt đầu quét ' + ids.length + ' ngành: ' + ids.map(id => pfShort(pfById(id))).join(', ') + '. Chi tiết ở Nhật ký.'; } },\n};\nfunction statusText41() {");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix161) Quét nhóm & khách: ở cổng chọn ngành, bấm vào thẻ ngành để tick (ô góc phải trên), rồi bấm \"▶ Quét KH các ngành đã chọn\" (bên trái; \"＋ Thêm ngành\" ở mép phải): quét ngay, không hỏi, mỗi ngành dùng tài khoản quét + nhóm đã lưu của ngành đó; ngành trùng tài khoản thì chờ rồi tự quét tiếp. Lệnh quet_nganh_da_chon. Đăng bài > Đăng lại từ trang cá nhân: chỉ còn nút \"▶ Đăng lại từ trang cá nhân\" dưới bước 3 (đang chạy thì thành ■ Dừng).\\n' +\n  '- Mã PIN Messenger (mục");
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.160.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.160.0').join('5.90.161.0')); }
console.log('patch161 OK');
