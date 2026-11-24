// fix149 (anh 17/11): mọi trang hiện theo VỊ TRÍ — trên xuống dưới + trái sang phải cùng lúc (trên-trái trước, dưới-phải sau cùng), thẻ con trong thẻ cũng vậy; chậm hơn.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// thẻ con (ô tài khoản ChatGPT...) cũng hiện theo vị trí
rep("const ANIM143_CARDS = '.cl73-list>.cl73,", "const ANIM143_CARDS = '.ai89acc,.cl73-list>.cl73,");
// không chỉ thẻ trong cùng: thẻ ngoài hiện trước, thẻ con bên trong hiện sau theo vị trí
rep("    if (st.done.has(c) || c.querySelector(ANIM143_CARDS)) return false;", "    if (st.done.has(c)) return false;   // bản 5.90 fix149: cả thẻ ngoài lẫn thẻ con, thứ tự theo vị trí");
// trễ theo vị trí: trên-trái trước, dưới-phải sau (cả 2 chiều cùng lúc)
rep("  if (st.n >= 60) return;\n  let cards = anim146Leaf(sec, st, vh);", "  if (st.n >= 120) return;\n  let cards = anim146Leaf(sec, st, vh);");
rep("    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < 750) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay: d0, easing: ease, fill: 'backwards' }); } continue; }\n    if (st.n >= 60) break;\n    const start = Math.max(now, st.nextAt), delay = start - now; st.nextAt = start + 75; st.n++; st.sigs.set(sig, start);\n    c.animate([{ opacity: 0, transform: 'translateY(18px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 750, delay, easing: ease, fill: 'backwards' });",
  "    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < 950) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d0, easing: ease, fill: 'backwards' }); } continue; }\n" +
  "    if (st.n >= 120) break;\n" +
  "    // bản 5.90 fix149: thời điểm hiện = theo vị trí trong trang (xuống 1px +1,1ms, sang phải 1px +0,6ms); thẻ vẽ ra trễ thì nối đuôi, vẫn giữ thứ tự\n" +
  "    const r = pos.get(c); let start = st.t0 + 150 + Math.max(0, r.top - st.oy) * 1.1 + Math.max(0, r.left - st.ox) * 0.6;\n" +
  "    if (start < now) { start = Math.max(now, st.late + 60); st.late = start; }\n" +
  "    const delay = start - now; st.n++; st.sigs.set(sig, start);\n" +
  "    c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay, easing: ease, fill: 'backwards' });");
rep("  const st = { sec, done: new WeakSet(), sigs: new Map(), n: 0, nextAt: performance.now() + 100 };",
  "  const r0 = sec.getBoundingClientRect();\n  const st = { sec, done: new WeakSet(), sigs: new Map(), n: 0, t0: performance.now(), late: 0, oy: Math.max(0, r0.top), ox: r0.left };");
// chậm hơn
rep("{ opacity: 1, transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' });", "{ opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });");
rep("  const t0 = performance.now() + delay, dur = 1300;", "  const t0 = performance.now() + delay, dur = 1600;");
rep("{ duration: 1200, delay: delay + 150, easing: ease, fill: 'backwards' }); b++;", "{ duration: 1500, delay: delay + 200, easing: ease, fill: 'backwards' }); b++;");
rep("  st.t = setTimeout(() => { try { st.obs && st.obs.disconnect(); } catch (e) { /* bỏ qua */ } }, 1800);", "  st.t = setTimeout(() => { try { st.obs && st.obs.disconnect(); } catch (e) { /* bỏ qua */ } }, 2200);");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix149) Hiệu ứng: mọi trang hiện theo vị trí — trên xuống dưới và trái sang phải cùng lúc (góc trên-trái hiện trước, góc dưới-phải sau cùng), cả các ô nhỏ bên trong thẻ; chạy chậm hơn.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix148)' + '\\' + 'n', b = '(bản 5.90 fix149)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.148.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.148.0').join('5.90.149.0')); }
console.log('patch149 OK');
