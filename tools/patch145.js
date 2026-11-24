// fix145 (anh 17/11, mục 43): (a) hiệu ứng fix143 chậm lại; (b) bỏ khung kính mờ bọc ngoài gộp các thẻ — thẻ đứng độc lập trên nền (mọi trang).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (a) chậm lại
rep("clip-path:circle(160% at 120% 50%);animation:intro143 .95s cubic-bezier(.65,0,.35,1) .1s forwards}", "clip-path:circle(160% at 120% 50%);animation:intro143 1.5s cubic-bezier(.65,0,.35,1) .15s forwards}");
rep("  setTimeout(() => { try { o.remove(); } catch (e) { /* bỏ qua */ } }, 1400);", "  setTimeout(() => { try { o.remove(); } catch (e) { /* bỏ qua */ } }, 2200);");
rep("  const t0 = performance.now() + delay, dur = 750;", "  const t0 = performance.now() + delay, dur = 1300;   // bản 5.90 fix145: chậm hơn");
rep("{ opacity: 1, transform: 'none' }], { duration: 300, easing: ease });", "{ opacity: 1, transform: 'none' }], { duration: 550, easing: ease });");
rep("  cards.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(14px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 60 + i * 38, easing: ease, fill: 'backwards' }));",
  "  cards.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: 100 + i * 75, easing: ease, fill: 'backwards' }));");
rep("    const ci = cards.findIndex(c => c.contains(el)); anim143Count(el, 60 + Math.max(0, ci) * 38); nc++;", "    const ci = cards.findIndex(c => c.contains(el)); anim143Count(el, 100 + Math.max(0, ci) * 75); nc++;");
rep("{ duration: 700, delay: 120 + nb * 20, easing: ease, fill: 'backwards' }); nb++;", "{ duration: 1200, delay: 200 + nb * 35, easing: ease, fill: 'backwards' }); nb++;");
// thẻ hiện lần lượt: chọn thẻ trong cùng (khung bọc ngoài giờ trong suốt nên không chạy cả khối)
rep("  const cards = [...sec.querySelectorAll(ANIM143_CARDS)].filter(c => { if (c.parentElement && c.parentElement.closest(ANIM143_CARDS)) return false; const r = c.getBoundingClientRect();",
  "  const cards = [...sec.querySelectorAll(ANIM143_CARDS)].filter(c => { if (c.querySelector(ANIM143_CARDS)) return false; const r = c.getBoundingClientRect();");

// (b) khung bọc ngoài trong suốt
rep("function anim143Css() {", `// bản 5.90 fix145: khung .card nào chứa thẻ khác bên trong (thẻ bài đăng, thẻ tài khoản, thẻ hồ sơ, ô số liệu...) thì bỏ nền kính mờ + viền:
// các thẻ con đứng độc lập trên nền. Luôn bật (không phụ thuộc công tắc hiệu ứng).
const GROUP145 = '.card,.post-card76,.camp-card,.prof-card,.kho-card,.p41-box,.ws82acc,.ti74c,.ai89card,.ai89stat,.ws76card,.stat,.o98c,.acc-pf127';
function style145() {
  if (document.getElementById('st145css')) return;
  const st = document.createElement('style'); st.id = 'st145css';
  st.textContent = 'main .card:has(' + GROUP145.split(',').map(x => x.trim()).join(',') + '){background:none!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding-left:0;padding-right:0}' +
    'main .card:has(' + GROUP145 + ')::before,main .card:has(' + GROUP145 + ')::after{display:none!important}';
  document.head.appendChild(st);
}
function anim143Css() {
  style145();`);
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix145) Giao diện: bỏ khung kính mờ bọc ngoài gộp các thẻ (thẻ bài đăng, thẻ tài khoản, thẻ hồ sơ... đứng độc lập trên nền, mọi trang); hiệu ứng chuyển động chạy chậm, mềm hơn.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix144)' + '\\' + 'n', b = '(bản 5.90 fix145)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.144.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.144.0').join('5.90.145.0')); }
console.log('patch145 OK');
