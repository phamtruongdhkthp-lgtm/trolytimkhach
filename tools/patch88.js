// fix88 (anh "Làm tiếp trang khác"): áp chuẩn ô lưới Tiện ích (fix87) cho các ô / khung ở các trang còn lại:
// Tổng quan (ô số liệu, ô theo dõi / đối thủ), Quét nhóm (thẻ chọn ngành, 2 khung cài đặt, hộp Bình luận / Tin nhắn tự động),
// Kho bài viết (ô bài), Đăng bài (các khung cài đặt). Chỉ đổi màu nền + viền, không đổi nội dung / nút.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const STD = 'border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;background-color:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 55%);box-shadow:none';
rep(".post-card76 .camp-meta{color:var(--muted)}\n</style>",
  ".post-card76 .camp-meta{color:var(--muted)}\n" +
  "/* bản 5.90 fix88: chuẩn ô Tiện ích cho các trang khác */\n" +
  ".kho-card,.prof-card,.camp-card:not(.post-card76),.tile-grid>.card,.stat,.ws76card{" + STD + ";transition:border-color .15s}\n" +
  ".kho-card:hover,.prof-card:hover,.camp-card:not(.post-card76):hover,.tile-grid>.card:hover{border-color:rgba(20,184,166,.55);border-left-color:#14b8a6}\n" +
  ".camp-card.run:not(.post-card76){border-color:#22c55e;border-left-color:#22c55e;box-shadow:0 0 0 1px #22c55e}\n" +
  ".p41-box.p41-box{" + STD + "}\n" +   // khối CSS gốc của p41-box nằm sau (trong body) -> tăng độ ưu tiên
  "#cmt39>div,#dm80>div{border:1px solid var(--line2)!important;border-left:4px solid #14b8a6!important;border-radius:12px!important;background-color:var(--card2)!important;background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 55%)!important}\n" +
  ".stat{border-radius:12px}\n" +
  "</style>");
fs.writeFileSync(f, s);
console.log('ok');
