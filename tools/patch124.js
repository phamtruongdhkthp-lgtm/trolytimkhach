// fix124: rà lần 2 "Đăng lại từ trang cá nhân"
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) khung bài = khung chứa NỘI DUNG bài (không phải "khung article đầu tiên" — trang bài thật thường chỉ bình luận mới là article);
//    bình luận = article có nhãn "Bình luận / Phản hồi / Comment / Reply" hoặc article lồng trong article
rep("  const root = document.querySelector('[role=\"dialog\"] [role=\"article\"]') || document.querySelector('[role=\"main\"] div[aria-posinset]') || document.querySelector('[role=\"main\"] [role=\"article\"]') || document.querySelector('[role=\"main\"]') || document.body;\n  const msgEl = root.querySelector('[data-ad-rendering-role=\"story_message\"], [data-ad-comet-preview=\"message\"], [data-ad-preview=\"message\"]');",
  "  const MSG = '[data-ad-rendering-role=\"story_message\"], [data-ad-comet-preview=\"message\"], [data-ad-preview=\"message\"]';   /* bản 5.90 fix124 */\n" +
  "  const isCmtArt = a => !!a && (/^(Bình luận|Phản hồi|Comment|Reply)/i.test(a.getAttribute('aria-label') || '') || (!!a.parentElement && !!a.parentElement.closest('[role=\"article\"]')));\n" +
  "  const inCmt = el => isCmtArt(el.closest('[role=\"article\"]'));\n" +
  "  const dlg = [...document.querySelectorAll('[role=\"dialog\"]')].find(d => d.querySelector(MSG) || d.querySelector('a[href*=\"/photo\"] img, video'));\n" +
  "  const scope = dlg || document.querySelector('[role=\"main\"]') || document.body;\n" +
  "  const msgEl = [...scope.querySelectorAll(MSG)].find(m => !inCmt(m)) || null;\n" +
  "  const artOf = el => { if (!el) return null; const p = el.closest('div[aria-posinset]'); if (p) return p; const a = el.closest('[role=\"article\"]'); return a && !isCmtArt(a) ? a : null; };\n" +
  "  const root = artOf(msgEl) || [...scope.querySelectorAll('div[aria-posinset], [role=\"article\"]')].find(a => !isCmtArt(a)) || scope;");
rep("  const inCmt = el => { const a = el.closest('[role=\"article\"]'); return !!a && a !== root && root.contains(a); };   /* bản 5.90 fix123: bỏ ảnh trong bình luận */\n", '');
// 2) bài chia sẻ không kèm lời: trong bài có tiêu đề (tên có link) của người KHÁC -> đánh dấu chia sẻ, bỏ
rep("  const head = (((root.querySelector('h2, h3, h4') || root.querySelector('strong') || {}).innerText) || '').split(NL).join(' ').trim();\n  return JSON.stringify({ href: location.href, text, ct, imgs,",
  "  const head = (((root.querySelector('h2, h3, h4') || root.querySelector('strong') || {}).innerText) || '').split(NL).join(' ').trim();\n" +
  "  const names = [...new Set([...root.querySelectorAll('h2, h3, h4')].filter(h => !inCmt(h) && h.querySelector('a[href]')).map(h => (h.innerText || '').split(NL)[0].replace(/[ ]+/g, ' ').trim()).filter(Boolean))];   /* bản 5.90 fix124 */\n" +
  "  return JSON.stringify({ href: location.href, text, ct, imgs, names,");
rep("      if (d.hasVideo && !d.vurl) {",
  "      if ((d.names || []).length > 1) { const own2 = rp126Nz(L.owner || p.head); if ((d.names || []).some(nm => !rp126Nz(nm).startsWith(own2) && !own2.startsWith(rp126Nz(nm)))) { addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' là bài chia sẻ lại nội dung của ' + d.names.filter(nm => !rp126Nz(nm).startsWith(own2)).join(', ') + ' — bỏ qua (chỉ lấy bài chính chủ tự đăng).'); continue; } }   // bản 5.90 fix124\n" +
  "      if (d.hasVideo && !d.vurl) {");
// 3) không tài khoản nào đăng được -> bỏ dấu "đã lấy" để lần sau lấy lại bài này
rep("    if (posted) c.ranDay = new Date().toDateString();",
  "    if (posted) c.ranDay = new Date().toDateString();\n    else if (!stop()) { delete c.done[post.key]; save(); addLog('dangbai', 'Đăng lại từ trang cá nhân: chưa tài khoản nào đăng được — bỏ dấu \"đã lấy\" của bài ' + post.url + ' để lần sau thử lại.'); }   // bản 5.90 fix124");
// 4) đang chạy (do lệnh khác gọi) thì không báo "Bắt đầu"
rep("  if (!L.length) return 'Chưa chọn tài khoản đăng.';\n  ti32Run('Đăng lại từ trang cá nhân'",
  "  if (!L.length) return 'Chưa chọn tài khoản đăng.';\n  if (ti32Busy.has(ti51K('rp126', L[0]))) return 'Đang chạy Đăng lại từ trang cá nhân bằng ' + accName(L[0]) + ', chờ xong.';   // bản 5.90 fix124\n  ti32Run('Đăng lại từ trang cá nhân'");
rep('(bản 5.90 fix123)\\n', '(bản 5.90 fix124)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix124');
