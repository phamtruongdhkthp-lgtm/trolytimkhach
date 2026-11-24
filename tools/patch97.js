// fix97 (anh chốt 07/11): đồng bộ mọi màu XANH LÁ / XANH NGỌC của giao diện về đúng mã #14b8a6 (viền trái các ô).
// Giữ nguyên: màu các thanh tiến trình (Quét #22e07a…, Quét UID, Kết bạn… theo luật "ô đang chạy = màu thanh"), màu nền chữ cái đầu của ảnh đại diện.
// Giao diện Sáng: chữ xanh đậm #15803d -> #0f766e (cùng họ xanh ngọc, đủ tương phản trên nền trắng).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const M = [
  [/#22c55e/gi, '#14b8a6'], [/#34d399/gi, '#14b8a6'], [/#6ee7b7/gi, '#14b8a6'], [/#2dd4bf/gi, '#14b8a6'], [/#86efac/gi, '#14b8a6'],
  [/#059669/gi, '#14b8a6'], [/#0f9d6e/gi, '#14b8a6'], [/#15803d/gi, '#0f766e'],
  [/rgba\(34,\s*197,\s*94,/g, 'rgba(20,184,166,'], [/rgba\(52,\s*211,\s*153,/g, 'rgba(20,184,166,']
];
const cnt = {};
for (const [re, to] of M) { s = s.replace(re, m => { cnt[m.toLowerCase().replace(/\s+/g, '')] = (cnt[m.toLowerCase().replace(/\s+/g, '')] || 0) + 1; return to; }); }
// thanh tiến trình: không được đụng (kiểm tra lại các mã của thanh vẫn còn)
for (const keep of ['#22e07a', '#06b6d4', '#ffd60a', '#b07a3f', '#ef4444', '#ec4899', '#f97316', '#a855f7']) if (!s.includes(keep)) throw new Error('mất màu thanh ' + keep);
fs.writeFileSync(f, s);
console.log('ok', JSON.stringify(cnt));
