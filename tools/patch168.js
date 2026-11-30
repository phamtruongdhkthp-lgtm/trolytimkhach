// fix168 (anh 01/12 "Làm tiếp đợt 2" — mục 84, ĐỢT 2): ô chọn NGÀNH trên thanh trên cùng, áp cho mọi trang.
// - Chọn 1 ngành = vào không gian ngành đó (y như bấm thẻ ngành ở cổng Quét khách): mọi trang lọc theo ngành này.
// - "Tất cả ngành" = về cổng chọn ngành ở Quét khách, các trang xem mọi ngành.
// - Đang quét: chỉ đổi ngành đang xem, KHÔNG đổi ngành đang quét.
// - Cài đặt (Hồ sơ ngành) đổi ngành thì ô trên thanh cũng đổi theo. Lệnh agent chon_nganh.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ô chọn ngành, ngay sau tên tool trên thanh trên cùng
rep('<span class="ss-item" id="ssProfWrap"', '<label class="ss-item" id="ind168" title="Ngành đang làm việc: mọi trang (khách, nhóm, bài, cài đặt) lọc theo ngành này">Ngành <select id="ind168s"></select></label>\n  <span class="ss-item" id="ssProfWrap"');
rep('#statusStrip .ss-item{flex:0 0 auto}', '#statusStrip .ss-item{flex:0 0 auto}\n' +
  '#ind168{gap:8px;padding:2px 4px 2px 12px;cursor:pointer;color:var(--muted);font-size:12.5px}\n' +
  '#ind168s{background:#0f1a33;color:#fff;border:1px solid rgba(120,160,255,.35);border-radius:999px;padding:3px 10px;font:inherit;font-size:12.5px;font-weight:600;max-width:200px;text-overflow:ellipsis;cursor:pointer;outline:none}\n' +
  '#ind168s:focus{border-color:#14b8a6;box-shadow:0 0 0 2px rgba(20,184,166,.3)}\n' +
  '#ind168.all168 #ind168s{color:#5eead4}\n' +
  'html.theme-light #ind168s{background:#fff;color:#0f172a;border-color:#c7d2fe}');

// vẽ ô + đổi ngành
rep('function renderProfStrip() {\n  if (!$(\'ssProf\')) return;\n', 'function renderProfStrip() {\n  try { ind168(); } catch (e) { /* bản 5.90 fix168 */ }\n  if (!$(\'ssProf\')) return;\n');
rep('function setViewProfile(id) {\n', 'function ind168() {   // bản 5.90 fix168: ô chọn ngành trên thanh trên cùng\n' +
  "  const sel = $('ind168s'); if (!sel || (typeof LANE !== 'undefined' && LANE)) return;\n" +
  "  const P = profiles(), cur = db.viewProfile === 'all' ? 'all' : (P.some(p => p.id === db.viewProfile) ? db.viewProfile : 'all');\n" +
  "  const sig = P.map(p => p.id + ':' + p.name).join('|');\n" +
  "  if (sel.dataset.sig !== sig) { sel.dataset.sig = sig; sel.innerHTML = P.map(p => '<option value=\"' + esc(p.id) + '\">' + esc(p.name) + '</option>').join('') + '<option value=\"all\">Tất cả ngành (' + P.length + ')</option><option value=\"__manage\">⚙ Quản lý ngành…</option>'; }\n" +
  "  if (sel.value !== cur && document.activeElement !== sel) sel.value = cur;\n" +
  "  const pf = P.find(p => p.id === cur); sel.title = pf ? pf.name : 'Tất cả ngành';\n" +
  "  $('ind168').classList.toggle('all168', cur === 'all');\n" +
  '}\n' +
  'function ind168Set(id, by) {   // chọn ngành từ ô trên cùng / lệnh agent; trả câu báo\n' +
  "  const P = profiles(); if (id !== 'all' && !P.some(p => p.id === id)) return 'Không thấy ngành này.';\n" +
  "  const name = id === 'all' ? 'Tất cả ngành' : P.find(p => p.id === id).name;\n" +
  "  if (scanning) { setViewProfile(id); return 'Đang quét nên em chỉ đổi ngành đang xem sang \"' + name + '\"; ngành đang quét giữ nguyên.'; }\n" +
  "  if (id === 'all') exitWs529(); else enterWs529(id);\n" +
  "  setViewProfile(id); addLog('caidat', 'Đổi ngành đang làm việc: ' + name + (by ? ' (' + by + ')' : '') + '.');\n" +
  "  return 'Đã chuyển sang ngành \"' + name + '\".';\n" +
  '}\n' +
  "document.addEventListener('change', e => {\n" +
  "  const sel = e.target; if (!sel || sel.id !== 'ind168s') return;\n" +
  "  if (sel.value === '__manage') { ind168(); sel.blur(); sel.value = db.viewProfile === 'all' ? 'all' : db.viewProfile; showTab('caidat'); return; }\n" +
  "  const msg = ind168Set(sel.value); sel.blur(); ind168(); if (/^Đang quét/.test(msg)) toast(msg);\n" +
  '});\n' +
  'function setViewProfile(id) {\n');
rep("  save(); fillSettings(); renderProfBar(); renderStrip(); updateCount();\n  if (currentTab) showTab(currentTab);\n}", "  // bản 5.90 fix168: đang ở không gian 1 ngành (Quét khách) mà đổi ngành ở Cài đặt -> không gian đổi theo, khỏi lệch với ô Ngành trên cùng\n  if (!scanning && wsProf529 && db.viewProfile !== 'all' && wsProf529 !== db.viewProfile) enterWs529(db.viewProfile);\n  save(); fillSettings(); renderProfBar(); renderStrip(); updateCount();\n  if (currentTab) showTab(currentTab);\n  try { ind168(); } catch (e) {}\n}");

// lệnh agent
rep('  mo_lai_tai_khoan_checkpoint: { mo_ta:', "  chon_nganh: { mo_ta: 'Đổi NGÀNH ĐANG LÀM VIỆC (ô Ngành trên thanh trên cùng của tool): mọi trang lọc khách, nhóm, bài, cài đặt theo ngành này. tham_so: {nganh: \"tên ngành\" hoặc \"tat_ca\"}; không có tham số thì báo ngành đang chọn', run: async a => {   // bản 5.90 fix168\n" +
  "    const q = String(a.nganh || '').trim(); const cur = db.viewProfile === 'all' ? 'Tất cả ngành' : (pfById(db.viewProfile) || {}).name || '?';\n" +
  "    if (!q) return 'Ngành đang làm việc: ' + cur + '. Các ngành: ' + profiles().map(p => p.name).join(', ') + '.';\n" +
  "    if (/^(tất cả|tat ca|tat_ca|all|mọi)/i.test(q)) return ind168Set('all', 'lệnh Telegram');\n" +
  "    const P = profiles().find(p => ag35Like(p.name, q)); if (!P) return 'Không thấy ngành \"' + q + '\". Các ngành: ' + profiles().map(p => p.name).join(', ') + '.';\n" +
  "    return ind168Set(P.id, 'lệnh Telegram');\n" +
  '  } },\n' +
  '  mo_lai_tai_khoan_checkpoint: { mo_ta:');
rep("  '- (bản fix162) ", "  '- (bản fix168) Ô \"Ngành\" trên thanh trên cùng: chọn ngành đang làm việc, mọi trang (Quét khách, Nhóm, khách, bài, Cài đặt) lọc theo ngành đó; \"Tất cả ngành\" để xem chung và về cổng chọn ngành ở Quét khách. Đang quét thì chỉ đổi ngành đang xem. Lệnh chon_nganh." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");

rep("ver: 'bản 5.90 fix167'", "ver: 'bản 5.90 fix168'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix167)' + bs + 'n', b = '(bản 5.90 fix168)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.167.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.167.0').join('5.90.168.0')); }
console.log('patch168 OK');
