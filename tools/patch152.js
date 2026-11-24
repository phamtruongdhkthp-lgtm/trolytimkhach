// fix152 (anh 17/11, mục 57–59): tốc độ hiệu ứng — Tổng quan x1, mọi chỗ khác x2, khối "Tài khoản ChatGPT" x4; cụm điều khiển Đăng lại: 7 thẻ kính đều nhau, bỏ thẻ kính Lịch sử.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- hệ số tốc độ: 1 = Tổng quan, 0.5 = chỗ khác (x2), 0.25 = khối Tài khoản ChatGPT (x4)
rep("function anim146Pass(st) {", "function anim152F(st, c) {   // bản 5.90 fix152: hệ số thời gian (nhỏ = nhanh)\n  if (c) { const k = c.closest && c.closest('.ai89card'); if (k && k.querySelector('.ai89acc')) return 0.25; }\n  return st.f;\n}\nfunction anim146Pass(st) {");
rep("    const rr = pos.get(c), sm = rr.height < 72 && rr.width < 340, dur = sm ? 380 : 950, ty = sm ? 8 : 22;   // bản 5.90 fix151: thẻ nhỏ hiện nhanh từng thẻ",
  "    const fx = anim152F(st, c), rr = pos.get(c), sm = rr.height < 72 && rr.width < 340, dur = (sm ? 380 : 950) * fx, ty = sm ? 8 : 22;   // bản 5.90 fix151/152: thẻ nhỏ hiện nhanh từng thẻ; nhân hệ số tốc độ");
rep("if (now - s0 < 3200) { try { anim150Inner(c, s0 - now, ease); } catch (e) { /* bỏ qua */ } } continue; }", "if (now - s0 < 3200 * fx) { try { anim150Inner(c, s0 - now, ease, fx); } catch (e) { /* bỏ qua */ } } continue; }");
rep("    const r = pos.get(c); let start = st.t0 + 150 + Math.max(0, r.top - st.oy) * 1.1 + Math.max(0, r.left - st.ox) * 0.6;\n    if (start < now) { start = Math.max(now, st.late + 60); st.late = start; }",
  "    const r = pos.get(c); let start = st.t0 + st.f * (150 + Math.max(0, r.top - st.oy) * 1.1 + Math.max(0, r.left - st.ox) * 0.6);\n    if (start < now) { start = Math.max(now, st.late + 60 * fx); st.late = start; }");
rep("start = Math.max(start, st.prev + (same ? (sm ? 230 : 170) : 120)); }", "start = Math.max(start, st.prev + (same ? (sm ? 230 : 170) : 120) * fx); }");
rep("    fresh.push([c, delay]);\n  }\n  for (const [c, delay] of fresh) anim150Inner(c, delay, ease);", "    fresh.push([c, delay, fx]);\n  }\n  for (const [c, delay, fx] of fresh) anim150Inner(c, delay, ease, fx);");
rep("function anim150Inner(c, delay, ease) {", "function anim150Inner(c, delay, ease, fx) {\n  fx = fx || 1;");
rep("      anim143Count(el, delay); k++;", "      anim143Count(el, delay, fx); k++;");
rep("{ duration: 1300, delay: delay + 250 + h * 18, easing: ease, fill: 'backwards' }); h++;", "{ duration: 1300 * fx, delay: delay + (250 + h * 18) * fx, easing: ease, fill: 'backwards' }); h++;");
rep("{ duration: 1500, delay: delay + 200, easing: ease, fill: 'backwards' }); b++;", "{ duration: 1500 * fx, delay: delay + 200 * fx, easing: ease, fill: 'backwards' }); b++;");
rep("function anim143Count(el, delay) {", "function anim143Count(el, delay, fx) {");
rep("  const t0 = performance.now() + delay, dur = 1600;", "  const t0 = performance.now() + delay, dur = 1600 * (fx || 1);");
rep("  const st = { sec, done: new WeakSet(), sigs: new Map(), chain: new Map(), n: 0, t0: performance.now(), late: 0, oy: Math.max(0, r0.top), ox: r0.left };",
  "  const st = { sec, done: new WeakSet(), sigs: new Map(), chain: new Map(), n: 0, t0: performance.now(), late: 0, oy: Math.max(0, r0.top), ox: r0.left, f: sec.id === 'tab-tongquan' ? 1 : 0.5 };   // bản 5.90 fix152: Tổng quan x1, chỗ khác x2");
rep("{ opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });", "{ opacity: 1, transform: 'none' }], { duration: 700 * st.f, easing: 'cubic-bezier(.2,.7,.2,1)' });");

// ---- 58: 7 thẻ kính đều nhau (lưới cột bằng nhau, cùng chiều cao, căn giữa); '–' vào trong thẻ ô 5; bỏ thẻ kính bọc trạng thái + Lịch sử
rep("<span class=\"hint\">–</span><span class=\"g151\"><input type=\"text\" id=\"rp126g2\"", "<span class=\"g151\"><span class=\"hint\">–</span><input type=\"text\" id=\"rp126g2\"");
rep("    '<div class=\"g151\" style=\"display:block;margin-top:10px\"><p class=\"hint\" id=\"rp126st\" style=\"margin:0\"></p>' +", "    '<div style=\"margin-top:10px\"><p class=\"hint\" id=\"rp126st\" style=\"margin:0\"></p>' +");
rep("    '.g151row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:10px}' +",
  "    '.g151row{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;align-items:stretch;margin-top:10px}' +   // bản 5.90 fix152: thẻ đều nhau\n" +
  "    '.g151row>.g151{box-sizing:border-box;width:100%;height:48px;justify-content:center;margin:0!important}' +");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix152) Hiệu ứng: Tổng quan giữ tốc độ, mọi mục khác nhanh gấp đôi, khối Tài khoản ChatGPT nhanh gấp 4; Đăng lại từ trang cá nhân: 7 thẻ kính điều khiển đều nhau, dòng trạng thái + Lịch sử để trơn.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix151)' + '\\' + 'n', b = '(bản 5.90 fix152)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.151.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.151.0').join('5.90.152.0')); }
console.log('patch152 OK');
