// fix81 (anh chốt 06/11): trang Tài khoản — bỏ nút "▶ Quét…" (vẫn giữ ■ Dừng khi tài khoản đang quét);
// "Mở cửa sổ" = Chrome của tài khoản hiện TO giữa màn hình và giữ hiện (C# windowbig / ShowBig81)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep(`const slot1 = r.busy && !r.post ? '<button class="btn sm" data-l44stop="' + a.id + '">■ Dừng</button>' : r.busy ? '' : '<button class="btn sm pri" data-l44scan="' + a.id + '">▶ Quét…</button>';`,
  `const slot1 = r.busy && !r.post ? '<button class="btn sm" data-l44stop="' + a.id + '">■ Dừng</button>' : '';   // bản 5.90 fix81: bỏ nút Quét ở trang Tài khoản (quét ở thẻ Quét nhóm)`);
rep("  let r = await openBrowser(check ? 'windowq' : 'window', 'https://www.facebook.com/', id);",
  "  let r = await openBrowser(check ? 'windowq' : 'windowbig', 'https://www.facebook.com/', id);   // bản 5.90 fix81: Mở cửa sổ = to giữa màn hình, giữ hiện");
fs.writeFileSync(f, s);
console.log('ok');
