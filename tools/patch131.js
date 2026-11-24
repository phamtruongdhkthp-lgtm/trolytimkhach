// fix131: số bình luận Facebook báo bị đọc nhầm từ SỐ ĐIỆN THOẠI trong bài (VD "0977525977" + dòng sau "Bình luận…" -> 977) ->
// Nhật ký "đọc được 0/977 bình luận" sai + bài 0 bình luận vẫn bị mở đọc kỹ. Nay: ưu tiên nhãn nút "Bình luận về bài viết của X, N bình luận"
// (không có ", N bình luận" = 0); chữ "N bình luận" chỉ nhận khi cùng dòng và tối đa 6 chữ số.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const LBN = sc => String.raw`(() => { const e = [...` + sc + String.raw`.querySelectorAll('[aria-label]')].find(x => /^(Bình luận về bài viết của|Comment on)/i.test(x.getAttribute('aria-label') || '') && !x.closest('div[role="article"][aria-label]')); if (!e) return ''; const m = (e.getAttribute('aria-label') || '').match(/,[ ]*([\\d.,]+[ ]?[KkMN]?)[ ]*(?:bình luận|comments?)/i); return m ? m[1].trim() : '0'; })()`;
const RE = String.raw`/(?:^|[ ])([\\d.,]{1,7}[ ]?[KkMN]?)[ ]+(?:bình luận|comments?)(?![a-zà-ỹ])/im`;

// feed (EXTRACT_JS)
rep(String.raw`    const cm = cbN ? [cbN, cbN] : (p.innerText || '').match(/([\\d.,]+\\s*[KkMN]?)\\s*(?:bình luận|comments?)\\b/i);`,
  "    const lbN = " + LBN('p') + ";   /* bản 5.90 fix131: số bình luận theo nhãn nút Bình luận, không lấy số điện thoại trong bài */\n" +
  "    const cm0 = (p.innerText || '').match(" + RE + ");\n" +
  "    const cm = cbN ? [cbN, cbN] : lbN ? [lbN, lbN] : (cm0 && cm0[1].replace(/[^0-9]/g, '').length <= 6 ? cm0 : null);");
// trang / khung bài (DEEP_EXTRACT_JS)
rep(String.raw`  const commentsCount = cbN || num(/([\\d.,]+\\s*[KkMN]?)\\s*bình luận/i) || num(/([\\d.,]+\\s*[KkM]?)\\s*comments?\\b/i);`,
  "  const lbN = " + LBN('root') + ";   /* bản 5.90 fix131 */\n" +
  "  const num131 = (() => { const m = all.match(" + RE + "); return m && m[1].replace(/[^0-9]/g, '').length <= 6 ? m[1].trim() : ''; })();\n" +
  "  const commentsCount = cbN || lbN || num131;");
rep('(bản 5.90 fix130)\\n', '(bản 5.90 fix131)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix131');
