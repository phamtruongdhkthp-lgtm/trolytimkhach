// fix154 (anh 17/11): "Đăng lại từ trang cá nhân" theo phương án B (3 bước + cột chạy bên phải); gồm sửa fix153 (thẻ tài khoản Tiện ích hiện đồng loạt).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const code = fs.readFileSync(path.join(__dirname, 'p154_render.txt'), 'utf8').replace(/\r\n/g, '\n').replace(/\n$/, '');
{ const a = s.indexOf('function rp126Render() {'), i = s.indexOf('  const H = (c.hist || []).slice(0, 8);', a), j = s.indexOf('  rp126Status();\n}\n', i);
  if (a < 0 || i < 0 || j < 0 || i - a > 2500) throw new Error('khối rp126Render'); s = s.slice(0, i) + code + '\n' + s.slice(j + '  rp126Status();\n}\n'.length); }
// thẻ tài khoản trong bước 2 + các thẻ / dòng mới được chạy hiệu ứng theo thứ tự đọc
rep("const ANIM143_CARDS = '.g151,", "const ANIM143_CARDS = '.rp154g,.rp154row,.rp154tile,.rp154h,.g151,");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix154) Đăng lại từ trang cá nhân giao diện mới (phương án B): trái 3 bước — 1 Trang nguồn (mỗi trang 1 dòng, ✕ xóa, ô Thêm trang + Enter), 2 Đăng bằng tài khoản (viên tròn), 3 Lịch chạy (công tắc Tự chạy, Giờ, Cách nhau, Bài đã lấy · quên); phải: vòng đếm ngược tới lượt chạy, ▶ Chạy ngay, Xem bài lần gần nhất, Lịch sử.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix153)' + '\\' + 'n', b = '(bản 5.90 fix154)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.153.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.153.0').join('5.90.154.0')); }
console.log('patch154 OK');
