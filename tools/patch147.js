// fix147 (anh 17/11): trang Tài khoản — tên tài khoản sáng rõ hơn hẳn; tài khoản đang hoạt động (quét / gửi tin / đăng bài / Tiện ích) thì sáng nổi bật + vệt sáng chạy quanh viền thẻ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// CSS (thêm vào khối style của trang Tài khoản)
rep("#accBody .acc-name589{flex:0 1 200px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  "#accBody .acc-name589{flex:0 1 200px;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  "/* bản 5.90 fix147: tên sáng rõ; đang hoạt động thì thẻ sáng nổi bật + vệt sáng chạy quanh viền */\n" +
  "#accBody .acc-name589{color:#f8fafc;font-weight:800;font-size:15px;letter-spacing:.01em;text-shadow:0 0 10px rgba(147,197,253,.35)}\n" +
  "html.theme-light #accBody .acc-name589{color:#0f172a;text-shadow:none}\n" +
  "@property --a147{syntax:'<angle>';inherits:false;initial-value:0deg}\n" +
  "@keyframes spin147{to{--a147:360deg}}\n" +
  "@keyframes pulse147{0%,100%{box-shadow:0 0 0 1px rgba(45,212,191,.45),0 0 18px rgba(45,212,191,.22)}50%{box-shadow:0 0 0 1px rgba(45,212,191,.75),0 0 30px rgba(45,212,191,.42)}}\n" +
  "#accBody .acc-row589.acc-on147{position:relative;border-color:rgba(45,212,191,.6)!important;background-image:linear-gradient(90deg,rgba(45,212,191,.16),rgba(45,212,191,.03) 55%)!important;animation:pulse147 2.4s ease-in-out infinite}\n" +
  "#accBody .acc-row589.acc-on147::after{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:2px;pointer-events:none;background:conic-gradient(from var(--a147),transparent 0 62%,rgba(94,234,212,.15) 70%,#5eead4 84%,#ffffff 88%,#5eead4 92%,transparent 100%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:spin147 2.6s linear infinite}\n" +
  "#accBody .acc-row589.acc-on147 .acc-name589{color:#ecfeff;text-shadow:0 0 8px rgba(45,212,191,.95),0 0 20px rgba(45,212,191,.6)}\n" +
  "@media (prefers-reduced-motion:reduce){#accBody .acc-row589.acc-on147,#accBody .acc-row589.acc-on147::after{animation:none}}");

// tài khoản đang hoạt động: quét / gửi tin / đăng bài / việc Tiện ích (khóa ti32Busy dạng "việc|tài khoản")
rep("function accStatusCell517(r) {", "function accOn147(r) { try { return !!(r && (r.busy || (typeof ti32Busy !== 'undefined' && [...ti32Busy].some(k => String(k).endsWith('|' + r.a.id))))); } catch (e) { return !!(r && r.busy); } }   // bản 5.90 fix147\nfunction accStatusCell517(r) {");
rep("    return '<div class=\"card acc-row589\">' + avBox589 +", "    return '<div class=\"card acc-row589' + (accOn147(r) ? ' acc-on147' : '') + '\" id=\"accrow-' + a.id + '\">' + avBox589 +");
rep("    if (stEl) stEl.innerHTML = accStatusCell517(r);\n", "    if (stEl) stEl.innerHTML = accStatusCell517(r);\n    { const rw = $('accrow-' + r.a.id); if (rw) rw.classList.toggle('acc-on147', accOn147(r)); }   // bản 5.90 fix147\n");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix147) Trang Tài khoản: tên tài khoản sáng rõ; tài khoản đang hoạt động (quét / gửi tin / đăng bài / Tiện ích) thì thẻ sáng nổi bật, có vệt sáng chạy quanh viền.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix146)' + '\\' + 'n', b = '(bản 5.90 fix147)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.146.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.146.0').join('5.90.147.0')); }
console.log('patch147 OK');
