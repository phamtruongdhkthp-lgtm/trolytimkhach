// fix97 (anh dặn thêm "làm tương tự với toàn bộ dải màu"): mỗi HỌ MÀU về đúng 1 mã:
// xanh lá/ngọc #14b8a6 · xanh dương #3b82f6 · tím #a855f7 · hồng #ec4899 · đỏ #ef4444 · cam #f97316 · vàng #f59e0b
// Không đụng: dòng màu thanh tiến trình (#gProgStack), TI74_COLOR (ô đang chạy = màu thanh), ô bài đang chạy, giao diện Sáng (giữ chữ đậm cho dễ đọc),
// màu nền chữ cái ảnh đại diện; màu quá tối (nền, L<30%) / quá nhạt (L>88%) / ít bão hoà (xám) giữ nguyên.
'use strict';
const fs = require('fs');
const f = process.argv[2];
const src = fs.readFileSync(f, 'utf8');
const CAN = { green: '#14b8a6', blue: '#3b82f6', purple: '#a855f7', pink: '#ec4899', red: '#ef4444', orange: '#f97316', yellow: '#f59e0b' };
const SKIP = /#gProgStack|TI74_COLOR|post-card76\.run|theme-light|AV580|const AV = \[|ai89Col|\bgp-fill|\bgp-track/;
function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l]; }
function fam(r, g, b) { const [h, s, l] = hsl(r, g, b); if (s < 0.5 || l < 0.42 || l > 0.72) return null;   // chỉ màu tươi; chữ nhạt + nền đậm giữ nguyên
  if (h >= 345 || h < 15) return 'red'; if (h < 33) return 'orange'; if (h < 62) return 'yellow'; if (h < 195) return 'green'; if (h < 255) return 'blue'; if (h < 300) return 'purple'; return 'pink'; }
const rgbOf = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const canRgb = Object.fromEntries(Object.entries(CAN).map(([k, v]) => [k, rgbOf(v).join(',')]));
const stat = {}; let lines = src.split('\n');
lines = lines.map(line => {
  if (SKIP.test(line)) return line;
  line = line.replace(/#([0-9a-fA-F]{6})\b/g, (m, hx) => { const fm = fam(...rgbOf('#' + hx)); if (!fm || CAN[fm] === m.toLowerCase()) return m; stat[m.toLowerCase() + '→' + CAN[fm]] = (stat[m.toLowerCase() + '→' + CAN[fm]] || 0) + 1; return CAN[fm]; });
  line = line.replace(/rgba\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),/g, (m, r, g, b) => { const fm = fam(+r, +g, +b); if (!fm) return m; const to = 'rgba(' + canRgb[fm] + ','; if (m.replace(/\s+/g, '') === to) return m; stat['rgba ' + fm] = (stat['rgba ' + fm] || 0) + 1; return to; });
  return line;
});
const out = lines.join('\n');
for (const keep of ['#22e07a', '#06b6d4', '#ffd60a', '#b07a3f', '#ec4899', '#f97316', '#a855f7']) if (!out.includes(keep)) throw new Error('mất màu thanh ' + keep);
fs.writeFileSync(f, out);
console.log('ok ' + Object.keys(stat).length + ' kiểu đổi');
console.log(Object.entries(stat).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([k, v]) => k + ' x' + v).join('  '));
