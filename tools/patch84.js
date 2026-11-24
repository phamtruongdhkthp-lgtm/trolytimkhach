// fix84 (anh gửi ảnh 06/11): Lê Hạnh "không lấy được" ảnh — cờ a.avFetching585 bị LƯU vào data.json (tool tắt giữa lúc lấy ảnh) nên kẹt true mãi,
// lần nào cũng bỏ qua. Đổi sang cờ trong bộ nhớ (không lưu), xoá cờ cũ khi mở tool; bỏ qua vì đang bận thì ghi rõ lý do.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep("  if (accBusy44(id) || isPostingAcc590(id) || (typeof upAccts590 !== 'undefined' && upAccts590.has(id)) || a.avFetching585) return false;\n  a.avFetching585 = true; renderAccounts();",
  "  if (a.avFetching585 !== undefined) delete a.avFetching585;   // bản 5.90 fix84: cờ cũ bị lưu vào dữ liệu (kẹt true) -> bỏ, dùng cờ trong bộ nhớ\n" +
  "  if (accBusy44(id) || isPostingAcc590(id) || (typeof upAccts590 !== 'undefined' && upAccts590.has(id))) { a.avErr = 'dang-ban84'; return false; }\n" +
  "  if (avBusy84.has(id)) { a.avErr = 'dang-lay84'; return false; }\n" +
  "  avBusy84.add(id); renderAccounts();");
rep("  finally { a.avFetching585 = false; save(); renderAccounts(); }",
  "  finally { avBusy84.delete(id); save(); renderAccounts(); }");
rep("async function accAvatarAuto590(id, quiet) {",
  "const avBusy84 = new Set();   // bản 5.90 fix84: tài khoản đang lấy ảnh (chỉ trong bộ nhớ, không lưu)\nasync function accAvatarAuto590(id, quiet) {");
rep("'chua-dang-nhap': 'chưa đăng nhập' };",
  "'chua-dang-nhap': 'chưa đăng nhập', 'dang-ban84': 'tài khoản đang quét / gửi tin / đăng / Up, thử lại sau', 'dang-lay84': 'đang lấy ảnh dở, chờ xong' };");
fs.writeFileSync(f, s);
console.log('ok');
