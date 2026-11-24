// fix130: Quét người tương tác với link reel (13/11 11:36) ra 0 UID — trang /reel/ không có nút "Xem ai đã bày tỏ cảm xúc" lẫn danh sách bình luận;
// cùng video mở bằng /watch/?v=ID thì có đủ. Nút tìm cảm xúc cũ khớp cả "Bày tỏ cảm xúc" (nút Thích) -> chỉ nhận nút XEM danh sách.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("  const urls = String(c.urls || '').split(/\\s+/).map(x => x.trim()).filter(x => /^https:\\/\\/(www|web|m)\\.facebook\\.com\\//.test(x));\n  if (!urls.length) return 'chưa có link bài nào",
  "  const urls = String(c.urls || '').split(/\\s+/).map(x => x.trim()).filter(x => /^https:\\/\\/(www|web|m)\\.facebook\\.com\\//.test(x))\n" +
  "    .map(x => { const m = x.match(/[/]reels?[/]([0-9]{5,})/); return m ? 'https://www.facebook.com/watch/?v=' + m[1] : x; });   // bản 5.90 fix130: reel -> trang video thường (có danh sách cảm xúc + bình luận)\n" +
  "  if (!urls.length) return 'chưa có link bài nào");
rep("  const c = [...scope.querySelectorAll('[aria-label],[role=\"button\"]')].filter(vis).find(x => { const l = lb(x); return l.includes('bày tỏ cảm xúc') || l.includes('see who reacted') || l.includes('tất cả cảm xúc') || l.includes('all reactions'); });",
  "  const ok = x => { const l = lb(x); return !/bình luận này|this comment/.test(l) && (l.includes('xem ai đã bày tỏ cảm xúc') || l.includes('see who reacted') || l.includes('tất cả cảm xúc') || l.includes('all reactions')); };   /* bản 5.90 fix130: không bấm nút Thích \"Bày tỏ cảm xúc\" */\n" +
  "  const c = [...scope.querySelectorAll('[aria-label],[role=\"button\"]')].filter(vis).find(ok) || (dl ? null : [...document.querySelectorAll('[aria-label],[role=\"button\"]')].filter(vis).find(ok));   /* trang video: thanh cảm xúc nằm ở khung bên, ngoài vùng chính */");
rep('(bản 5.90 fix129)\\n', '(bản 5.90 fix130)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix130');
