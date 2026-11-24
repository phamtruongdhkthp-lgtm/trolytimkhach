// fix153 (anh 17/11): thẻ tài khoản Tiện ích hiện đồng loạt rồi mới nhích từng cái — do CSS fix148 ".ti103none .ws82acc{opacity:1!important}":
// !important thắng cả hiệu ứng (animation) -> mờ dần bị vô hiệu, chỉ còn trượt. Đổi sang độ ưu tiên cao bằng bộ chọn, không dùng !important.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khop ' + c + ' lan: ' + a.slice(0, 90)); s = s.split(a).join(b); };
rep("'.ti103none .ws82acc{opacity:1!important}'", "'body .ti103none .ws82acc.ws82acc{opacity:1}'");
rep("  '- Mã PIN Messenger (mục", "  '- (bản fix153) Sửa: thẻ tài khoản ở Tiện ích hiện đồng loạt rồi mới nhích — nay mờ dần hiện lần lượt từng thẻ đúng nhịp.\\n' +\n  '- Mã PIN Messenger (mục");
const a = '(bản 5.90 fix152)' + '\\' + 'n', b = '(bản 5.90 fix153)' + '\\' + 'n'; rep(a, b, 2);
fs.writeFileSync(f, s);
const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.152.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.152.0').join('5.90.153.0'));
console.log('patch153 OK');
