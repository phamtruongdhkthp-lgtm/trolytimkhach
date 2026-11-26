// fix160 (anh 26/11, mục 67): XOÁ HOÀN TOÀN BỂ CÁ (cảnh đại dương canvas ocean155) trong thẻ "Đăng lại từ trang cá nhân".
// Giữ nguyên toàn bộ tính năng đăng lại: 3 bước, tự chạy hằng ngày, ▶ Chạy ngay / ■ Dừng, Xem bài lần gần nhất, trạng thái + đếm giờ (ô chữ tĩnh).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) HTML: bỏ canvas + khung biển, trạng thái thành ô chữ tĩnh
rep(`'<div class="rp154g rp155tank"><div class="rp155sea"><canvas id="rp155cv"></canvas><div class="rp155badge" id="rp154ring"><b id="rp154cd">—</b><small id="rp154cdl">tới lượt ' + esc(c.time || '08:00') + '</small></div></div>' +`,
  `'<div class="rp154g rp155tank"><div class="rp160st" id="rp154ring"><b id="rp154cd">—</b><small id="rp154cdl">tới lượt ' + esc(c.time || '08:00') + '</small></div>' +`);
// 2) không khởi động cảnh vẽ nữa
rep("\n  try { if (window.rp155oc) window.rp155oc.stop(); const cv = $('rp155cv'); window.rp155oc = cv ? ocean155(cv, { fast: !!rp126Live }) : null; } catch (e) { /* bỏ qua */ }   // bản 5.90 fix155", '');
// 3) xoá cả hàm vẽ đại dương
{
  const a = s.indexOf('// ===== bản 5.90 fix155: cảnh đại dương trong thẻ chạy'), b = s.indexOf('\nfunction rp154Tick() {');
  if (a < 0 || b < a || s.indexOf('function ocean155(', a) > b || s.indexOf('function ocean155(', a) < 0) throw new Error('ocean155 block');
  s = s.slice(0, a) + s.slice(b + 1);
  if (s.includes('ocean155') || s.includes('rp155oc') || s.includes('rp155cv')) throw new Error('còn sót ocean155');
}
rep("lb.textContent = 'cá đang bơi nhanh — xong sẽ báo';", "lb.textContent = 'xong sẽ báo ở dưới';");
// 4) CSS: bỏ biển / huy hiệu nổi, thêm ô trạng thái tĩnh
{
  const lines = s.split('\n'); let n = 0;
  const drop = l => /#rp126card \.rp155sea|#rp126card \.rp155badge/.test(l);
  const out = lines.filter(l => { if (drop(l)) { n++; return false; } return true; });
  if (n !== 4) throw new Error('CSS rp155 dòng ' + n); s = out.join('\n');
}
rep(`  '#rp126card .rp155ctrl{`,
  `  '#rp126card .rp160st{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:120px;padding:18px;text-align:center;background:linear-gradient(160deg,rgba(20,184,166,.14),rgba(59,130,246,.08))}' +   /* bản 5.90 fix160: bỏ bể cá */\n` +
  `  '#rp126card .rp160st b{font:800 30px var(--mono,Consolas);color:#fff}#rp126card .rp160st small{color:var(--muted);font-size:12px}html.theme-light #rp126card .rp160st b{color:#0f172a}' +\n` +
  `  '#rp126card .rp155ctrl{`);
if (/rp155sea|rp155badge/.test(s)) throw new Error('còn sót CSS');

// 5) phiên bản
rep("ver: 'bản 5.90 fix159'", "ver: 'bản 5.90 fix160'");
{ const a = '(bản 5.90 fix159)' + '\\' + 'n', b = '(bản 5.90 fix160)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.159.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.159.0').join('5.90.160.0')); }
console.log('patch160 OK');
