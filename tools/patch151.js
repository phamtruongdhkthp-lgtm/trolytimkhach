// fix151 (anh 17/11, mục 54 + 55 + bỏ vệt xanh mở tool):
// 54: cụm điều khiển "Đăng lại từ trang cá nhân" chia 8 thẻ kính riêng; nguyên tắc chung: khung đã bỏ nền KHÔNG hiện cả khối — từng phần tử rời bên trong hiện theo vị trí.
// 55: thẻ nhỏ trong dãy hiện nhanh từng thẻ, thẻ sau bắt đầu khi thẻ trước gần xong (380 ms, cách 230 ms, trượt 8px).
// Bỏ vệt xanh lan khi mới mở tool.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- bỏ vệt xanh mở tool
rep("function anim143Intro() {\n  if (!anim143On() || document.getElementById('intro143')) return;",
  "function anim143Intro() {\n  return;   // bản 5.90 fix151: anh không thích vệt xanh lúc mở tool -> bỏ\n  if (!anim143On() || document.getElementById('intro143')) return;");

// ---- 54: khung đã bỏ nền -> hiện từng phần tử rời bên trong theo vị trí (không hiện cả khối)
rep("function anim146Leaf(sec, st, vh) {\n  return [...sec.querySelectorAll(ANIM143_CARDS)].filter(c => {\n    if (st.done.has(c)) return false;   // bản 5.90 fix149: cả thẻ ngoài lẫn thẻ con, thứ tự theo vị trí\n    const r = c.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < vh && r.bottom > -40;\n  });\n}",
  "function anim151Clear(el) {   // khung trong suốt (đã bỏ nền kính)\n" +
  "  const cs = getComputedStyle(el), bg = cs.backgroundColor;\n" +
  "  return (bg === 'transparent' || /,\\s*0\\)$/.test(bg)) && cs.backgroundImage === 'none' && (parseFloat(cs.borderTopWidth) === 0 || /,\\s*0\\)$/.test(cs.borderTopColor) || cs.borderTopColor === 'transparent');\n}\n" +
  "function anim146Leaf(sec, st, vh) {\n" +
  "  const out = [], vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < vh && r.bottom > -40; };\n" +
  "  // bản 5.90 fix151: phần tử rời (chữ, ô nhập, nút...) nằm trong khung trong suốt / ngay trong trang cũng hiện theo lượt, không hiện trước\n" +
  "  const loose = (w, depth) => { if (depth > 7) return; for (const ch of w.children) { if (/^(SCRIPT|STYLE|TEMPLATE|BR)$/.test(ch.tagName) || ch.matches(ANIM143_CARDS)) continue; if (ch.querySelector(ANIM143_CARDS)) loose(ch, depth + 1); else if (!st.done.has(ch) && vis(ch)) out.push(ch); } };\n" +
  "  for (const c of sec.querySelectorAll(ANIM143_CARDS)) {\n" +
  "    if (st.done.has(c) || !vis(c)) continue;\n" +
  "    if (c.querySelector(ANIM143_CARDS) && anim151Clear(c)) { st.done.add(c); loose(c, 0); continue; }\n" +
  "    out.push(c);\n  }\n" +
  "  loose(sec, 0);\n" +
  "  return [...new Set(out)];\n}");

// ---- 55: thẻ nhỏ nhanh, nối tiếp rõ; thẻ to giữ nhịp chậm
rep("    const sig = c.className + '|' + (c.textContent || '').replace(/\\s+/g, ' ').slice(0, 60);",
  "    const sig = c.tagName + '.' + String(c.className || '') + '|' + (c.textContent || '').replace(/\\s+/g, ' ').slice(0, 60);\n" +
  "    const rr = pos.get(c), sm = rr.height < 72 && rr.width < 340, dur = sm ? 380 : 950, ty = sm ? 8 : 22;   // bản 5.90 fix151: thẻ nhỏ hiện nhanh từng thẻ");
rep("    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < 950) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d0, easing: ease, fill: 'backwards' }); }",
  "    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < dur) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(' + ty + 'px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: dur, delay: d0, easing: ease, fill: 'backwards' }); }");
rep("    { const pk = c.parentElement, pv = st.chain.get(pk); if (pv !== undefined) start = Math.max(start, pv + 170); st.chain.set(pk, start); if (start > st.late) st.late = start; }   // bản 5.90 fix150",
  "    // bản 5.90 fix151: đi đúng THỨ TỰ ĐỌC cho cả trang — cùng hàng thì trái sang phải nối tiếp (thẻ nhỏ cách 230 ms, thẻ to 170 ms), hết hàng trên mới tới hàng dưới\n" +
  "    if (st.prev !== undefined) { const same = Math.abs(rr.top - st.rowTop) < 14; start = Math.max(start, st.prev + (same ? (sm ? 230 : 170) : 120)); }\n" +
  "    st.prev = start; st.rowTop = rr.top; if (start > st.late) st.late = start;");
rep("    c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay, easing: ease, fill: 'backwards' });\n    fresh.push([c, delay]);",
  "    c.animate([{ opacity: 0, transform: 'translateY(' + ty + 'px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: ease, fill: 'backwards' });\n    fresh.push([c, delay]);");

// ---- 54: 8 thẻ kính ở cụm điều khiển "Đăng lại từ trang cá nhân"
rep("'<div style=\"display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:10px\"><label class=\"chk\" style=\"margin:0;flex:0 0 auto\"><input type=\"checkbox\" id=\"rp126auto\"' + (c.auto ? ' checked' : '') + '> Tự chạy mỗi ngày lúc</label>' + t590Html('id=\"rp126time\" style=\"width:72px;flex:0 0 72px;margin:0\"', c.time) +",
  "'<div class=\"g151row\"><label class=\"chk g151\" style=\"margin:0;flex:0 0 auto\"><input type=\"checkbox\" id=\"rp126auto\"' + (c.auto ? ' checked' : '') + '> Tự chạy mỗi ngày lúc</label><span class=\"g151\">' + t590Html('id=\"rp126time\" style=\"width:72px;flex:0 0 72px;margin:0\"', c.time) + '</span>' +");
rep("    '<span class=\"hint\">· các tài khoản cách nhau</span><input type=\"text\" id=\"rp126g1\" value=\"' + esc(String(c.gapFrom)) + '\" style=\"width:50px;flex:0 0 50px;margin:0\"><span class=\"hint\">–</span><input type=\"text\" id=\"rp126g2\" value=\"' + esc(String(c.gapTo)) + '\" style=\"width:50px;flex:0 0 50px;margin:0\"><span class=\"hint\">phút</span></div>' +",
  "    '<span class=\"hint g151\">các tài khoản cách nhau</span><span class=\"g151\"><input type=\"text\" id=\"rp126g1\" value=\"' + esc(String(c.gapFrom)) + '\" style=\"width:50px;flex:0 0 50px;margin:0\"></span><span class=\"hint\">–</span><span class=\"g151\"><input type=\"text\" id=\"rp126g2\" value=\"' + esc(String(c.gapTo)) + '\" style=\"width:50px;flex:0 0 50px;margin:0\"><span class=\"hint\">phút</span></span></div>' +");
rep("    '<div class=\"btns\" style=\"margin-top:10px\"><button class=\"btn pri\" data-rp126run=\"1\"' + (rp126Live ? ' disabled' : '') + '>▶ Chạy ngay</button>' + (rp126Live ? '<button class=\"btn\" data-rp126stop=\"1\" style=\"color:var(--bad)\">■ Dừng</button>' : '') + '<button class=\"btn\" data-rp126forget=\"1\" title=\"Quên danh sách bài đã lấy (lần sau có thể lấy lại bài cũ trong 72 giờ)\">Quên bài đã lấy (' + Object.keys(c.done || {}).length + ')</button></div>' +\n    '<p class=\"hint\" id=\"rp126st\" style=\"margin:8px 0 0\"></p>' +",
  "    '<div class=\"g151row\"><span class=\"g151\"><button class=\"btn pri\" data-rp126run=\"1\"' + (rp126Live ? ' disabled' : '') + '>▶ Chạy ngay</button>' + (rp126Live ? '<button class=\"btn\" data-rp126stop=\"1\" style=\"color:var(--bad)\">■ Dừng</button>' : '') + '</span><span class=\"g151\"><button class=\"btn\" data-rp126forget=\"1\" title=\"Quên danh sách bài đã lấy (lần sau có thể lấy lại bài cũ trong 72 giờ)\">Quên bài đã lấy (' + Object.keys(c.done || {}).length + ')</button></span></div>' +\n" +
  "    '<div class=\"g151\" style=\"display:block;margin-top:10px\"><p class=\"hint\" id=\"rp126st\" style=\"margin:0\"></p>' +");
rep("'</div>').join('') + '</div></details>' : '');\n  rp126Status();", "'</div>').join('') + '</div></details>' : '') + '</div>';   // bản 5.90 fix151: thẻ 8 = trạng thái + Lịch sử\n  rp126Status();");
// phần tử hiện ra muộn do đổi style/class (không thêm nút mới) cũng được bắt: theo dõi cả thuộc tính + quét lại vài lần trong giây đầu
rep("    st.obs.observe(sec, { childList: true, subtree: true });",
  "    st.obs.observe(sec, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'hidden', 'open'] });   // bản 5.90 fix151\n" +
  "    for (const ms of [60, 180, 400, 800]) setTimeout(() => { if (anim146 === st) pass(); }, ms);");
// thẻ kính g151 + được chạy hiệu ứng
rep("const ANIM143_CARDS = '#logBody tr.log-day,", "const ANIM143_CARDS = '.g151,#logBody tr.log-day,");
rep("    '.cl73-list>.cl73 .cl73-h{border-radius:12px!important}' +",
  "    '.cl73-list>.cl73 .cl73-h{border-radius:12px!important}' +\n" +
  "    /* bản 5.90 fix151: thẻ kính nhỏ cho cụm điều khiển */\n" +
  "    '.g151row{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:10px}' +\n" +
  "    '.g151{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;background:rgba(16,26,48,.85);border:1px solid var(--line2);border-left:3px solid #14b8a6;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.22)}' +\n" +
  "    '.g151 .btn{margin:0}html.theme-light .g151{background:rgba(255,255,255,.95)}' +");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix151) Giao diện: bỏ vệt xanh lúc mở tool; Đăng lại từ trang cá nhân — cụm Tự chạy / giờ / cách nhau / Chạy ngay / Quên bài / trạng thái thành 8 thẻ kính riêng; mọi chữ, ô, nút rời cũng hiện theo lượt (không hiện trước); thẻ nhỏ trong dãy hiện nhanh từng thẻ nối tiếp.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix150)' + '\\' + 'n', b = '(bản 5.90 fix151)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.150.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.150.0').join('5.90.151.0')); }
console.log('patch151 OK');
