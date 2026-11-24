// fix87 (anh chốt 06/11): lấy màu + viền ô lưới của trang Tiện ích (ti74c) làm chuẩn — thử trước với ô bài ở trang Đăng bài:
// viền mảnh var(--line2), viền trái 4px xanh ngọc, bo 12px, nền card2 + vệt xanh ngọc nhạt từ trái; đang chạy = viền xanh lá cả ô + quầng nhẹ.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep(".post-card76 .camp-upctl b{font-size:11px}\n</style>",
  ".post-card76 .camp-upctl b{font-size:11px}\n" +
  "/* bản 5.90 fix87: ô bài theo chuẩn ô lưới Tiện ích (ti74c) */\n" +
  ".post-card76,.post-card76.run,.post-card76.pause,.post-card76.done,.post-card76.stop{--c87:#14b8a6;border:1px solid var(--line2);border-left:4px solid var(--c87);border-radius:12px;background-color:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 55%);box-shadow:none;transition:border-color .15s,box-shadow .15s}\n" +
  ".post-card76:hover{border-color:rgba(20,184,166,.55);border-left-color:var(--c87)}\n" +
  ".post-card76.run{--c87:#22c55e;border-color:var(--c87);background-image:linear-gradient(90deg,rgba(34,197,94,.10),rgba(34,197,94,0) 55%);box-shadow:0 0 0 1px var(--c87)}\n" +
  ".post-card76 .camp-bar{background:rgba(255,255,255,.08)}.theme-light .post-card76 .camp-bar,html.theme-light .post-card76 .camp-bar{background:rgba(0,0,0,.08)}\n" +
  ".post-card76 .camp-bar i{background:var(--c87)}\n" +
  ".post-card76 .camp-meta{color:var(--muted)}\n" +
  "</style>");
fs.writeFileSync(f, s);
console.log('ok');
