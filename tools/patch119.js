// fix119: Viết bài từ Google — Gemini ĐÃ vẽ xong ảnh (diag 12/11 05:06 + 05:09: <generated-image><img class="image animate loaded" alt=", do AI tạo" src="blob:…">)
// nhưng tool không nhận: bộ lọc cũ đòi ảnh hiện trên màn hình >=120px, cửa sổ Gemini đậu ngoài màn hình nên đo không đạt -> báo "không trả ảnh".
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep("const GEM_BIG = `const big = [...document.querySelectorAll('img')].filter(im => { const r = im.getBoundingClientRect(); return im.complete && im.naturalWidth >= 300 && r.width >= 120 && !im.closest('header,nav,side-navigation,bard-sidenav,[class*=\"avatar\"]'); });`;",
  "// bản 5.90 fix119: ảnh Gemini tạo = img trong generated-image / single-image hoặc alt \"do AI tạo\"; KHÔNG đo kích thước trên màn hình (cửa sổ đậu ngoài màn hình)\n" +
  "const GEM_BIG = `const big = [...document.querySelectorAll('generated-image img, single-image img, img[alt*=\"do AI tạo\"], img[alt*=\"AI-generated\"], img[alt*=\"AI generated\"]')].filter(im => { const src = im.currentSrc || im.src || ''; if (!src || /gstatic[.]com/.test(src) || /avatar|sparkle|user-icon/.test(String(im.className || ''))) return false; return src.indexOf('blob:') === 0 || /googleusercontent[.]com/.test(src) || im.naturalWidth >= 256; });`;");
rep('(bản 5.90 fix118)\\n', '(bản 5.90 fix119)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix119');
