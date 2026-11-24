// fix148 (anh 17/11): thẻ tài khoản ở mọi mục sáng rõ; tài khoản đang hoạt động có vệt sáng chạy quanh khung, 2 giây / vòng (cả trang Tài khoản).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const code = fs.readFileSync(path.join(__dirname, 'p148.txt'), 'utf8').replace(/\r\n/g, '\n');
rep('function showTab(tab) {\n  currentTab = tab;', code + 'function showTab(tab) {\n  currentTab = tab;');
rep("  try { init143(); } catch (e) { console.error(e); }   // bản 5.90 fix143: hiệu ứng chuyển động", "  try { init143(); } catch (e) { console.error(e); }   // bản 5.90 fix143: hiệu ứng chuyển động\n  try { init148(); } catch (e) { console.error(e); }   // bản 5.90 fix148: thẻ tài khoản sáng + vệt sáng khi hoạt động");
// trang Tài khoản: vệt sáng cũng 2 giây / vòng, dùng chung cách nhận biết đang hoạt động
rep("animation:spin147 2.6s linear infinite}", "animation:spin147 2s linear infinite}");
rep("function accOn147(r) { try { return !!(r && (r.busy || (typeof ti32Busy !== 'undefined' && [...ti32Busy].some(k => String(k).endsWith('|' + r.a.id))))); } catch (e) { return !!(r && r.busy); } }",
  "function accOn147(r) { try { return !!(r && (r.busy || accActive148(r.a.id))); } catch (e) { return !!(r && r.busy); } }");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix148) Thẻ tài khoản ở mọi mục (Đăng bài, Tiện ích, Quét nhóm, chọn tài khoản đăng, trang Tài khoản) sáng rõ; tài khoản nào đang quét / gửi tin / đăng bài / chạy Tiện ích thì có vệt sáng chạy quanh khung thẻ, 2 giây 1 vòng.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix147)' + '\\' + 'n', b = '(bản 5.90 fix148)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.147.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.147.0').join('5.90.148.0')); }
console.log('patch148 OK');
