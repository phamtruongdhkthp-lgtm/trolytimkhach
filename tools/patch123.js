// fix123: tự rà fix122 (anh 12/11 "tự kiểm tra lại") — sửa 6 lỗi + gỡ mã thừa
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (startMark, endMark) => { const a = s.indexOf(startMark); if (a < 0 || s.indexOf(startMark, a + 1) >= 0) throw new Error('mốc đầu không duy nhất: ' + startMark.slice(0, 80)); const b = s.indexOf(endMark, a); if (b < 0) throw new Error('không thấy mốc cuối'); s = s.slice(0, a) + s.slice(b); };

// 7) thừa: hàm đổi Công khai bản fix120 (đã thay ở fix121) + 4 đoạn mã chỉ nó dùng
cut('const W115_AUD_CLICK_JS = ', '// ===== bản 5.90 fix121: tiện ích 8 không dựa vào bấm chuột trong khung soạn =====');
for (const k of ['w115PublicOld120', 'W115_JSCLICK', 'W115_AUD_CLICK_JS', 'W115_AUD_PICK_JS', 'W115_AUD_DONE_JS']) if (new RegExp('\\b' + k + '\\b').test(s)) throw new Error('còn chỗ dùng ' + k);

// 2) giờ đăng: ưu tiên chữ giờ trên chính bài (đúng bài); dữ liệu ẩn của trang chỉ dùng khi không đọc được chữ giờ
rep("      const age = d.ct ? Date.now() - d.ct * 1000 : age0;", "      const age = age0 !== null ? age0 : (d.ct ? Date.now() - d.ct * 1000 : null);   // bản 5.90 fix123: creation_time đầu trang có thể của bài khác");

// 3) ảnh: bỏ ảnh trong bình luận + icon / sticker (static, rsrc.php)
rep("  const imgs = [...new Set([...root.querySelectorAll('a[href*=\"/photo\"] img, img[data-visualcompletion=\"media-vc-image\"]')].map(i => i.currentSrc || i.src || '').filter(u => /fbcdn[.]net/.test(u)))];",
  "  const inCmt = el => { const a = el.closest('[role=\"article\"]'); return !!a && a !== root && root.contains(a); };   /* bản 5.90 fix123: bỏ ảnh trong bình luận */\n" +
  "  const imgs = [...new Set([...root.querySelectorAll('a[href*=\"/photo\"] img, img[data-visualcompletion=\"media-vc-image\"]')].filter(i => !inCmt(i)).map(i => i.currentSrc || i.src || '').filter(u => /fbcdn[.]net/.test(u) && !/rsrc[.]php|static[.]xx[.]fbcdn|emoji/.test(u)))];");
rep("  const plusT = [...root.querySelectorAll('a[href*=\"/photo\"]')].map(a => (a.innerText || '').trim())",
  "  const plusT = [...root.querySelectorAll('a[href*=\"/photo\"]')].filter(a => !inCmt(a)).map(a => (a.innerText || '').trim())");
rep("  const hasVideo = !!root.querySelector('video');", "  const hasVideo = [...root.querySelectorAll('video')].some(v => !inCmt(v));");

// 4) hồ sơ ngành chưa có SĐT: vẫn bỏ số / Zalo của người đăng gốc (không giữ số người khác)
rep("  if (phD) { t = t.replace(/zalo[.]me[/][0-9+]+/gi, 'zalo.me/' + phD); t = t.replace(RP126_PHONE, m => (m.replace(/[^0-9]/g, '').slice(-9) === phD.slice(-9) ? m : ph)); }",
  "  if (phD) { t = t.replace(/zalo[.]me[/][0-9+]+/gi, 'zalo.me/' + phD); t = t.replace(RP126_PHONE, m => (m.replace(/[^0-9]/g, '').slice(-9) === phD.slice(-9) ? m : ph)); }\n" +
  "  else { t = t.replace(/(zalo[:\\s]*)?zalo[.]me[/][0-9+]+/gi, '').replace(RP126_PHONE, '');   // bản 5.90 fix123: hồ sơ chưa có SĐT -> bỏ hẳn số của người đăng gốc\n" +
  "    if (!rp126Fix.w) { rp126Fix.w = 1; addLog('dangbai', '⚠ Đăng lại từ trang cá nhân: hồ sơ ngành \"' + (P.name || '') + '\" chưa có số điện thoại — tool bỏ số của người đăng gốc, bài không có số liên hệ. Anh điền SĐT ở Hồ sơ sản phẩm › Người liên hệ.'); } }");

// 1) ảnh / video không tải được -> bỏ bài đó, tìm bài kế (trước đây dừng luôn)
rep("    let post = null;\n    for (let i = 0; i < links.length && !post; i++) {",
  "    let post = null, files = null;\n    for (let tries = 0; tries < 6 && !files; tries++) {   // bản 5.90 fix123: bài nào tải ảnh / video lỗi thì bỏ, tìm bài kế\n    post = null;\n    for (let i = 0; i < links.length && !post; i++) {");
rep("      if (!post && i < links.length - 1) await sleep(2000 + Math.random() * 3000);\n    }\n    if (!post) {",
  "      if (!post && i < links.length - 1) await sleep(2000 + Math.random() * 3000);\n    }\n" +
  "    if (!post) break;\n" +
  "    addLog('dangbai', 'Đăng lại từ trang cá nhân: lấy bài của ' + (post.owner || post.link) + ' (' + Math.round(post.age / 3600e3) + ' giờ trước, ' + post.imgs.length + ' ảnh' + (post.vurl ? ' + video' : '') + '): ' + post.url);\n" +
  "    try { say('tải ảnh / video...', true); files = await rp126Media(post, m => say(m)); }\n" +
  "    catch (e) { const m = 'Không tải được ' + (/^VIDEO:/.test(e.message) ? 'video' : 'ảnh') + ' của bài ' + post.url + ' (' + e.message.replace(/^VIDEO:/, '') + ') — bỏ bài này (không đăng thiếu), tìm bài kế.'; addLog('loi', 'Đăng lại từ trang cá nhân: ' + m); c.done[post.key] = -Date.now(); save(); post = null; files = null; }\n" +
  "    }\n" +
  "    if (!post || !files) {");
rep("    addLog('dangbai', 'Đăng lại từ trang cá nhân: lấy bài của ' + (post.owner || post.link) + ' (' + Math.round(post.age / 3600e3) + ' giờ trước, ' + post.imgs.length + ' ảnh' + (post.vurl ? ' + video' : '') + '): ' + post.url);\n    let files;\n    try { say('tải ảnh / video...', true); files = await rp126Media(post, m => say(m)); }\n    catch (e) { const m = 'Không tải được ' + (/^VIDEO:/.test(e.message) ? 'video' : 'ảnh') + ' của bài ' + post.url + ' (' + e.message.replace(/^VIDEO:/, '') + ') — không đăng (không đăng thiếu).'; addLog('loi', 'Đăng lại từ trang cá nhân: ' + m); hist(m, { src: post.url }); return m; }\n", '');
rep("const m = 'Không có bài mới (chính chủ đăng trong 72 giờ, chưa lấy) ở cả ' + links.length + ' trang — hôm nay không đăng gì.';",
  "const m = 'Không có bài mới (chính chủ đăng trong 72 giờ, chưa lấy, tải đủ ảnh / video) ở cả ' + links.length + ' trang — hôm nay không đăng gì.';");

// 5) mỗi ngày 1 bài: chạy tay đã đăng được thì giờ hẹn hôm đó không chạy thêm
rep("    return 'đã đăng ' + posted + '/' + L.length + ' tài khoản';\n  } finally { rp126Live = null;",
  "    if (posted) c.ranDay = new Date().toDateString();   // bản 5.90 fix123: đã đăng hôm nay -> lịch hằng ngày không chạy thêm\n    return 'đã đăng ' + posted + '/' + L.length + ' tài khoản';\n  } finally { rp126Live = null;");

// 6) nút Dừng ngay trong khung khi đang chạy
rep("'<div class=\"btns\" style=\"margin-top:10px\"><button class=\"btn pri\" data-rp126run=\"1\"' + (rp126Live ? ' disabled' : '') + '>▶ Chạy ngay</button>",
  "'<div class=\"btns\" style=\"margin-top:10px\"><button class=\"btn pri\" data-rp126run=\"1\"' + (rp126Live ? ' disabled' : '') + '>▶ Chạy ngay</button>' + (rp126Live ? '<button class=\"btn\" data-rp126stop=\"1\" style=\"color:var(--bad)\">■ Dừng</button>' : '') + '");
rep("  if (t.closest('[data-rp126forget]')) {",
  "  if (t.closest('[data-rp126stop]')) { e.preventDefault(); if (rp126Live) { ti49Stop.add(rp126Live.key); ti32Say('Đang dừng Đăng lại từ trang cá nhân sau bước hiện tại...'); toast('Đang dừng sau bước hiện tại...'); } return; }   // bản 5.90 fix123\n  if (t.closest('[data-rp126forget]')) {");
rep("  rp126Live = { key, at: Date.now() };\n", "  rp126Live = { key, at: Date.now() }; try { rp126Render(); } catch (e) {}\n");
rep('(bản 5.90 fix122)\\n', '(bản 5.90 fix123)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix123');
