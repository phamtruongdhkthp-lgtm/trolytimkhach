// fix155 (anh 18/11): Đăng lại từ trang cá nhân — bỏ Lịch sử; thẻ bên phải là cảnh đại dương tự vẽ (cá uốn mình, sứa, tia nắng, san hô, bọt),
// cao đúng bằng cột 3 bước (đáy ngang thẻ 3 Lịch chạy); ô trạng thái kính mờ; đáy: Chạy ngay / Xem bài lần gần nhất.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
// ---- cảnh đại dương (canvas) — mã tự viết; dừng khi khung bị gỡ, nghỉ khi trang Đăng bài đang ẩn
let oc = fs.readFileSync('C:/Users/truongpc/AppData/Local/Temp/claude/f212325a4a344fe8/6944483d-5de2-4690-ad2d-0d2b319b0cc9/scratchpad/vid/ocean.js', 'utf8').replace(/\r\n/g, '\n');
const loopOld = "    if (!alive) return; const dt = Math.min(60, now - last); last = now; T += dt / 1000;\n";
if (oc.split(loopOld).length !== 2) throw new Error('ocean loop');
oc = oc.replace(loopOld, "    if (!alive) return; if (!cv.isConnected) { alive = false; return; }\n    if (cv.offsetParent === null || document.hidden) { last = now; raf = setTimeout(() => { raf = requestAnimationFrame(frame); }, 700); return; }   // trang đang ẩn: nghỉ, không tốn máy\n    const dt = Math.min(60, now - last); last = now; T += dt / 1000;\n");
oc = oc.replace("return { stop() { alive = false; cancelAnimationFrame(raf); }", "return { stop() { alive = false; cancelAnimationFrame(raf); clearTimeout(raf); }");
rep('function rp154Tick() {', '// ===== bản 5.90 fix155: cảnh đại dương trong thẻ chạy của "Đăng lại từ trang cá nhân" =====\n' + oc.trim() + '\nfunction rp154Tick() {');
// ---- cột phải: bỏ vòng + Lịch sử, thay bằng thẻ đại dương
{ const a = s.indexOf("      '<div class=\"rp154g rp154run\"><div class=\"rp154ring\" id=\"rp154ring\">"), b = s.indexOf("    '</div></div>';\n  rp126Status(); rp154Tick();", a);
  if (a < 0 || b < 0) throw new Error('khối cột phải');
  s = s.slice(0, a) +
    "      '<div class=\"rp154g rp155tank\"><div class=\"rp155sea\"><canvas id=\"rp155cv\"></canvas><div class=\"rp155badge\" id=\"rp154ring\"><b id=\"rp154cd\">—</b><small id=\"rp154cdl\">tới lượt ' + esc(c.time || '08:00') + '</small></div></div>' +\n" +
    "        '<div class=\"rp155ctrl\">' + (rp126Live ? '<button class=\"btn rp154go\" style=\"background:linear-gradient(90deg,#7f1d1d,#b91c1c)\" data-rp126stop=\"1\">■ Dừng</button>' : '<button class=\"btn rp154go\" data-rp126run=\"1\">▶ Chạy ngay</button>') +\n" +
    "        (h0 && h0.url ? '<button class=\"btn rp154ghost\" data-rp126go=\"' + esc(h0.url) + '\">Xem bài lần gần nhất</button>' : '') +\n" +
    "        '<p class=\"hint\" id=\"rp126st\" style=\"margin:8px 0 0;text-align:center\"></p></div></div>' +\n" + s.slice(b); }
rep("  rp126Status(); rp154Tick();", "  rp126Status(); rp154Tick();\n  try { if (window.rp155oc) window.rp155oc.stop(); const cv = $('rp155cv'); window.rp155oc = cv ? ocean155(cv, { fast: !!rp126Live }) : null; } catch (e) { /* bỏ qua */ }   // bản 5.90 fix155");
// đang chạy: ô trạng thái ghi Đang chạy
rep("  const r = $('rp154ring'), cd = $('rp154cd'), lb = $('rp154cdl'); if (!r || !cd) return; const c = rp126C();",
  "  const r = $('rp154ring'), cd = $('rp154cd'), lb = $('rp154cdl'); if (!r || !cd) return; const c = rp126C();\n  if (rp126Live) { cd.textContent = '● Đang chạy'; cd.style.fontSize = '20px'; cd.style.color = '#5eead4'; if (lb) lb.textContent = 'cá đang bơi nhanh — xong sẽ báo'; return; }");
// ---- CSS
rep("  '@media (max-width:1250px){#rp126card .rp154wrap",
  "  '#rp126card .rp154wrap{align-items:stretch}#rp126card .rp154side{min-height:0}' +   /* bản 5.90 fix155: thẻ đại dương cao đúng bằng 3 bước */\n" +
  "  '#rp126card .rp155tank{flex:1 1 auto;display:flex;flex-direction:column;overflow:hidden;padding:0;border-color:rgba(94,234,212,.5);box-shadow:0 0 0 1px rgba(20,184,166,.2),0 12px 34px rgba(8,47,73,.55)}' +\n" +
  "  '#rp126card .rp155sea{position:relative;flex:1 1 auto;min-height:170px;background:#164c8f}#rp126card .rp155sea canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +\n" +
  "  '#rp126card .rp155badge{position:absolute;left:50%;top:12%;transform:translateX(-50%);text-align:center;padding:9px 18px;border-radius:14px;background:rgba(8,30,60,.35);border:1px solid rgba(224,242,254,.35);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);white-space:nowrap}' +\n" +
  "  '#rp126card .rp155badge b{display:block;font:800 24px var(--mono,Consolas);color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.35)}#rp126card .rp155badge small{color:#e0f2fe;font-size:11.5px}' +\n" +
  "  '#rp126card .rp155ctrl{padding:14px 16px;background:rgba(8,18,38,.94);border-top:1px solid rgba(94,234,212,.25)}' +\n" +
  "  '@media (max-width:1250px){#rp126card .rp155sea{min-height:240px}}' +\n" +
  "  '@media (max-width:1250px){#rp126card .rp154wrap");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix155) Đăng lại từ trang cá nhân: bỏ khối Lịch sử (xem ở Nhật ký); thẻ bên phải là cảnh đại dương động (cá bơi, sứa, san hô, bọt) cao bằng 3 bước, ô trạng thái Tắt / đếm ngược / Đang chạy, nút Chạy ngay ở đáy; đang chạy thì cá bơi nhanh.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix154)' + '\\' + 'n', b = '(bản 5.90 fix155)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.154.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.154.0').join('5.90.155.0')); }
console.log('patch155 OK');
