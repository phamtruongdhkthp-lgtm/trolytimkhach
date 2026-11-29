// fix164 (anh 29/11, mục 72 + 73):
// 72) nút "▶ Đăng lại từ trang cá nhân" đặt GIỮA ngay dưới thẻ 3, vào nhóm hiện dần (hiện sau thẻ 3, không bật lên trước).
// 73) lưới thẻ bài Đăng bài + Kho tự giãn kín hàng: minmax(172px,1fr) -> 6 thẻ/hàng ~181px, hết khoảng trống mép phải.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("const ANIM143_CARDS = '.rp154g,", "const ANIM143_CARDS = '.rp154g,.rp161run,");
rep("'#rp126card .rp161run{display:flex;justify-content:flex-end}", "'#rp126card .rp161run{display:flex;justify-content:center}");
rep("'.c163g{grid-template-columns:repeat(auto-fill,184px)!important;", "'.c163g{grid-template-columns:repeat(auto-fill,minmax(172px,1fr))!important;");

rep("ver: 'bản 5.90 fix163'", "ver: 'bản 5.90 fix164'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix163)' + bs + 'n', b = '(bản 5.90 fix164)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.163.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.163.0').join('5.90.164.0')); }
console.log('patch164 OK');
