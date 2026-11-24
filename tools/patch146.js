// fix146 (anh 17/11, mục 44 + ảnh trang Nhóm): thẻ hiện lần lượt trên -> dưới ở mọi trang (kể cả trang vẽ chậm); trang Nhóm bỏ khung gộp, mỗi cụm 1 thẻ riêng.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const code = fs.readFileSync(path.join(__dirname, 'p146_anim.txt'), 'utf8').replace(/\r\n/g, '\n');
{ const a = s.indexOf('function anim143Run(sec) {\n'), b = s.indexOf('\n}\n', s.indexOf('function init143() {\n')); if (a < 0 || b < 0 || b < a) throw new Error('khối anim'); s = s.slice(0, a) + code.replace(/\n$/, '') + s.slice(b + 2); }
// thẻ cụm nhóm cũng chạy lần lượt
rep("const ANIM143_CARDS = '.stat,.ov-stats .stat,", "const ANIM143_CARDS = '.cl73-list>.cl73,.o98c,.stat,.ov-stats .stat,");
// trang Nhóm: khung gộp trong suốt, danh sách cụm thành các thẻ rời
// trang Tài khoản: ô chọn ngành (.acc-pf127) KHÔNG phải thẻ -> mỗi dòng tài khoản giữ thẻ kính riêng
rep("const GROUP145 = '.card,", "const GROUP145 = '.cl73-list,.card,");
rep(",.ws76card,.stat,.o98c,.acc-pf127';", ",.ws76card,.stat,.o98c';");
rep("#accBody.acc-list587{gap:6px}", "#accBody.acc-list587{gap:10px}");
// tài khoản quét (main): bỏ nhãn "tài khoản quét" + nút "Gửi N tin đã duyệt" cho đồng nhất; giữ chỗ nút Xóa (ẩn) để các cột thẳng hàng
rep("(a.id === 'main' ? '<span class=\"acc-main\">tài khoản quét</span>' : '') +", "'' +   // bản 5.90 fix146: bỏ nhãn 'tài khoản quét' (anh 17/11)\n");
rep("  const slotG = (r.q && !(r.i && r.i.sending)) ? '<button class=\"btn sm\" data-l44send=\"' + a.id + '\">Gửi ' + r.q + ' tin đã duyệt</button>' : '';",
  "  const slotG = '';   // bản 5.90 fix146: bỏ nút 'Gửi N tin đã duyệt' ở trang Tài khoản (anh 17/11) — tin đã duyệt vẫn tự gửi như cũ");
rep("  const slotX = a.id === 'main' ? '' : '<button class=\"btn sm del\" data-accdel=\"' + a.id + '\">Xóa</button>';",
  "  const slotX = a.id === 'main' ? '<button class=\"btn sm del\" style=\"visibility:hidden\" tabindex=\"-1\" aria-hidden=\"true\">Xóa</button>' : '<button class=\"btn sm del\" data-accdel=\"' + a.id + '\">Xóa</button>';");
rep("    'main .card:has(' + GROUP145 + ')::before,main .card:has(' + GROUP145 + ')::after{display:none!important}';",
  "    'main .card:has(' + GROUP145 + ')::before,main .card:has(' + GROUP145 + ')::after{display:none!important}' +\n" +
  "    '.cl73-list{border:0!important;background:none!important;display:flex;flex-direction:column;gap:10px}' +   // bản 5.90 fix146: mỗi cụm 1 thẻ riêng\n" +
  "    '.cl73-list>.cl73{border:1px solid var(--line2)!important;border-left:4px solid #14b8a6!important;border-radius:12px!important;background-color:var(--card2)!important;background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 60%)!important;overflow:visible}' +\n" +
  "    '.cl73-list>.cl73 .cl73-h{border-radius:12px!important}';");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix146) Giao diện: mọi trang (kể cả trang vẽ chậm như Kết nối AI, Tài khoản, Nhóm) các thẻ hiện lần lượt từ trên xuống dưới, trái sang phải; trang Nhóm bỏ khung gộp, mỗi cụm nhóm là 1 thẻ riêng.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix145)' + '\\' + 'n', b = '(bản 5.90 fix146)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.145.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.145.0').join('5.90.146.0')); }
console.log('patch146 OK');
