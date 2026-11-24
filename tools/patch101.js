// fix101 (anh chốt 07/11): 1) nhãn đếm ở thanh bên (140 khách, 50 nhóm, 5, 4, 3 bài, 2000 dòng, Đã bật) + chữ BẬT/TẮT của ô AI -> màu #14b8a6
// 2) Bấm Quét (1 tài khoản / hẹn giờ / lệnh bot) KHÔNG tự nhảy sang Tài khoản hay Quét nhóm nữa: giữ nguyên trang đang mở.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep('</head>', '<style id="fix101css">\n/* bản 5.90 fix101: nhãn đếm thanh bên + chữ BẬT của ô AI cùng màu #14b8a6 */\n' +
  '#nav .badge{background:rgba(20,184,166,.12);color:#14b8a6;border-color:rgba(20,184,166,.35)}\n' +
  '#aiTag{color:#14b8a6;font-weight:700}\n' +
  'html.theme-light #nav .badge{background:rgba(20,184,166,.12);color:#0f766e;border-color:rgba(20,184,166,.35)}\n' +
  'html.theme-light #aiTag{color:#0f766e}\n</style>\n</head>');

rep("    if (!quiet55) showTab('nhom'); runScan(groups, { pids }); return;",
  "    runScan(groups, { pids }); return;   // bản 5.90 fix101: giữ nguyên trang đang mở");
rep("    toast('Tài khoản ' + accName(acc) + ' bắt đầu quét ' + groups.length + ' nhóm, chạy song song. Theo dõi ở mục Tài khoản > Đang chạy.', 7000);\n    showTab('taikhoan');",
  "    toast('Tài khoản ' + accName(acc) + ' bắt đầu quét ' + groups.length + ' nhóm, chạy song song. Theo dõi ở thanh tiến trình góc dưới.', 7000);   // bản 5.90 fix101: không tự nhảy sang Tài khoản");

rep('(bản 5.90 fix100)\\n', '(bản 5.90 fix101)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix101');
