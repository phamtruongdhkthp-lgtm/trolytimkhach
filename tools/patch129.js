// fix129: lần 13:04 (Phạm Trang) đăng bài 11/11 chỉ có ảnh + câu "Năm khoảnh khắc trong 5 tấm ảnh từ trang Nguyễn Văn Đạt":
//  (1) trang bài chưa hiện chữ lúc đọc (đọc ngay 2,5 giây sau khi tải) -> tool tưởng bài chỉ có ảnh; "Xem thêm" bấm xong đọc liền -> có thể mất nửa sau
//  (2) câu kèm ảnh đưa tên trang gốc vào -> AI ghi nguồn (anh dặn không ghi nguồn)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (1a) RP126_POST_JS: bấm "Xem thêm" rồi chờ chữ bung ra mới đọc
rep("  document.querySelectorAll('div[role=\"button\"],span[role=\"button\"]').forEach(b => { const t = (b.innerText || '').trim().toLowerCase(); if (t === 'xem thêm' || t === 'see more') { try { b.click(); } catch (e) {} } });\n",
  "  document.querySelectorAll('div[role=\"button\"],span[role=\"button\"]').forEach(b => { const t = (b.innerText || '').trim().toLowerCase(); if (t === 'xem thêm' || t === 'see more') { try { b.click(); } catch (e) {} } });\n  await wait(1200);   /* bản 5.90 fix129: chờ chữ \"Xem thêm\" bung ra */\n");
// (1a2) bảng nổi "Thông báo" / Messenger cũng là role=dialog và có ảnh thu nhỏ -> từng bị lấy làm khung bài (chữ rỗng). Chỉ lấy hộp thoại có nội dung bài
rep("  const dlg = [...document.querySelectorAll('[role=\"dialog\"]')].find(d => d.querySelector(MSG) || d.querySelector('a[href*=\"/photo\"] img, video'));",
  "  const PANEL = /^(Thông báo|Notifications|Messenger|Đoạn chat|Chats|Cuộc gọi|Menu|Tài khoản|Account)/i, dls = [...document.querySelectorAll('[role=\"dialog\"]')].filter(d => !PANEL.test(d.getAttribute('aria-label') || ''));   /* bản 5.90 fix129 */\n" +
  "  const dlg = dls.find(d => d.querySelector(MSG)) || dls.find(d => d.querySelector('a[href*=\"/photo\"] img, video'));");
// (1b) danh sách bài: ghi bài có phần chữ hay không
rep("return JSON.stringify({ head: head.slice(0, 200), url: L ? L.href : '', x, y, shared:",
  "const msg = !!p.querySelector('[data-ad-rendering-role=\"story_message\"], [data-ad-comet-preview=\"message\"], [data-ad-preview=\"message\"]');\n  return JSON.stringify({ head: head.slice(0, 200), url: L ? L.href : '', x, y, msg, shared:");
rep("      L.posts.push({ url: rp126Clean(url), head: s1.head || '', time, shared: !!s1.shared });",
  "      L.posts.push({ url: rp126Clean(url), head: s1.head || '', time, shared: !!s1.shared, hasMsg: !!s1.msg });");
// (1c) chưa đọc được chữ: chờ + đọc lại; bài có chữ mà vẫn không đọc được -> bỏ bài (không đăng thiếu chữ)
rep("      const d = JSON.parse(await tabEval71(acct, tab, RP126_POST_JS) || '{}');",
  "      let d = JSON.parse(await tabEval71(acct, tab, RP126_POST_JS) || '{}');\n" +
  "      for (let r = 0; r < 4 && !d.text && (p.hasMsg || r < 2); r++) { await sleep(2500); d = JSON.parse(await tabEval71(acct, tab, RP126_POST_JS) || '{}'); }   // bản 5.90 fix129: trang bài hiện chữ chậm\n" +
  "      if (!d.text && p.hasMsg) { const fd = await tabDiag72(acct, tab); addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' có chữ nhưng tool chưa đọc được chữ — bỏ bài này (không đăng thiếu chữ), lấy bài kế' + (fd ? ' (mẫu trang: ' + fd + ')' : '') + '.'); continue; }\n" +
  "      if (!d.text) addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' không có chữ (chỉ ảnh / video) — đăng kèm 1 câu ngắn AI viết.', true);");
// (2) câu kèm ảnh: không nhắc tên người / trang / nguồn
rep("'Viết 1 câu ngắn (tối đa 25 chữ), tự nhiên, tiếng Việt, để đăng kèm ảnh / video trên trang cá nhân Facebook. Không hashtag, không ngoặc kép. Chỉ trả về câu đó.'",
  "'Viết 1 câu ngắn (tối đa 25 chữ), tự nhiên, tiếng Việt, để đăng kèm ảnh / video trên trang cá nhân Facebook như ảnh của chính mình. Không nhắc tên người, tên trang hay nguồn ảnh. Không hashtag, không ngoặc kép. Chỉ trả về câu đó.'");
rep("{ role: 'user', content: 'Bài chỉ có ' + (post.vurl ? 'video' : post.imgs.length + ' ảnh') + ' từ trang ' + (post.owner || '') + '.' }",
  "{ role: 'user', content: 'Bài chỉ có ' + (post.vurl ? 'video' : post.imgs.length + ' ảnh') + '.' }");
rep('(bản 5.90 fix128)\\n', '(bản 5.90 fix129)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix129');
