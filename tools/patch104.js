// fix104 (anh chốt 11/10 "Build mục 4 ngay" — CHỈ mục 4 của danh sách chờ build):
// nút "▶ Bắt đầu quét" không còn bị mờ ở ngành khác chỉ vì tài khoản chính đang quét.
// Ở trang làm việc của 1 ngành: nút chỉ mờ khi MỌI tài khoản đã tick của ngành đó đang bận; nút Dừng chỉ dừng các tài khoản của ngành đó.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("  $('btnScanAll').disabled = on; $('btnCdpStart').disabled = on; $('btnScanStop').disabled = !on;",
  "  $('btnScanAll').disabled = on; $('btnCdpStart').disabled = on; $('btnScanStop').disabled = !on;\n  try { scanBtns104(); } catch (e104) { /* chưa sẵn sàng */ }   // bản 5.90 fix104");
rep("$('btnScanStop').onclick = () => stopNow();",
  "$('btnScanStop').onclick = () => {   // bản 5.90 fix104: đang ở 1 ngành -> chỉ dừng các tài khoản quét của ngành đó\n" +
  "  if (typeof wsProf529 !== 'undefined' && wsProf529 && typeof scanAccs55 === 'function') {\n" +
  "    const busy = scanAccs55(wsProf529).filter(a => accBusy44(a));\n" +
  "    if (!busy.length) { toast('Ngành này không có tài khoản nào đang quét.'); return; }\n" +
  "    busy.forEach(a => stopAcc44(a)); toast('Đang dừng ' + busy.map(accName).join(', ') + '.'); return;\n" +
  "  }\n" +
  "  stopNow();\n" +
  "};\n" +
  "function scanBtns104() {   // bật/tắt nút Bắt đầu quét + Dừng theo tài khoản của ngành đang mở\n" +
  "  if (typeof LANE !== 'undefined' && LANE) return;\n" +
  "  const b = $('btnScanAll'), st = $('btnScanStop'); if (!b) return;\n" +
  "  if (typeof wsProf529 !== 'undefined' && wsProf529 && typeof scanAccs55 === 'function' && typeof accBusy44 === 'function') {\n" +
  "    const as = scanAccs55(wsProf529), busy = as.filter(a => accBusy44(a));\n" +
  "    b.disabled = as.length > 0 && busy.length === as.length;\n" +
  "    b.title = b.disabled ? 'Mọi tài khoản quét của ngành này đang bận' : (busy.length ? busy.map(accName).join(', ') + ' đang bận — tool quét bằng các tài khoản còn rảnh' : '');\n" +
  "    if (st) st.disabled = !busy.length;\n" +
  "  } else { b.disabled = !!scanning; b.title = ''; if (st) st.disabled = !scanning; }\n" +
  "}\n" +
  "setInterval(() => { try { scanBtns104(); } catch (e) { /* trang chưa vẽ */ } }, 1500);");

rep('(bản 5.90 fix103)\\n', '(bản 5.90 fix104)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix104');
