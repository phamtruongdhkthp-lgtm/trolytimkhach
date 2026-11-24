// fix77 (anh nhắc 06/11): thanh "Gửi tin x/y cho ..." vẫn là thanh to kiểu cũ (#gProg, có nút Xem) — đưa vào chồng thanh gọn
// (#gProgStack) cùng kiểu fix50: 1 dòng, màu xanh lá, nút ■ dừng; thanh cũ ẩn hẳn (vẫn giữ làm nguồn chữ / % như cũ).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// thanh gửi tin lấy từ #gProg (đang hiện về mặt logic = !hidden)
rep("function renderProgStack83() {\n  let bars = [];",
  "function progSendBars77() {   // bản 5.90 fix77: thanh Gửi tin / việc của cửa sổ chính (trước là thanh to #gProg)\n" +
  "  const g = $('gProg'); if (!g) return [];\n" +
  "  if (g.hidden) { delete g.dataset.t77; return []; }\n" +
  "  if (!g.dataset.t77) g.dataset.t77 = String(Date.now());\n" +
  "  const txt = (($('gpTxt') || {}).textContent || '').trim(), m = String((($('gpPct') || {}).textContent) || '').match(/(\\d+)\\s*%/), done = g.classList.contains('done');\n" +
  "  return [{ kind: 'send', id: 'main', title: accName('main'), pct: done ? 100 : (m ? +m[1] : 0), next: txt || (done ? 'Xong' : 'Đang chạy'), done77: done, started: +g.dataset.t77 }];\n" +
  "}\n" +
  "function renderProgStack83() {\n  let bars = [];");
rep("typeof progGcBars70 === 'function' ? progGcBars70() : [])", "typeof progGcBars70 === 'function' ? progGcBars70() : [])", 1);
rep("    if (bars.some(b => b.kind === 'scan')) { const g = $('gProg'); if (g) g.hidden = true; }",
  "    if (bars.some(b => b.kind === 'scan')) { const g = $('gProg'); if (g) g.hidden = true; }\n" +
  "    else { try { bars = bars.concat(progSendBars77()); } catch (e77) {} }   // bản 5.90 fix77: Gửi tin vào chồng thanh gọn\n" +
  "    { const g = $('gProg'); if (g) g.classList.add('gp77off'); }");
rep("      const sub = b.kind === 'gcmt' ?", "      const sub = b.kind === 'send' ? b.next : b.kind === 'gcmt' ?");
rep("      const head = b.kind === 'scan' ? 'Quét · ' + b.title : b.kind === 'post' ? 'Đăng · ' + b.title : b.title;",
  "      const head = b.kind === 'scan' ? 'Quét · ' + b.title : b.kind === 'post' ? 'Đăng · ' + b.title : b.kind === 'send' ? b.title : b.title;");
rep("      return '<div class=\"prog83 ' + b.kind + (b.paused ? ' paused' : '') + '\"",
  "      return '<div class=\"prog83 ' + (b.kind === 'send' ? 'scan send' : b.kind) + (b.paused ? ' paused' : '') + (b.done77 ? ' done' : '') + '\"");
rep("'<button class=\"gp-ic gp-stop\" data-progstop83=\"' + b.kind + ':' + b.id + '\" title=\"Dừng hẳn\">■</button></div>' +",
  "(b.done77 ? '' : '<button class=\"gp-ic gp-stop\" data-progstop83=\"' + b.kind + ':' + b.id + '\" title=\"Dừng hẳn\">■</button>') + '</div>' +");
// nút ■ của thanh gửi tin = nút Dừng cũ
rep("  if (st) { const parts = (st.dataset.progstop83 || '').split(':');",
  "  if (st && st.dataset.progstop83 === 'send:main') { const gs = $('gpStop'); if (gs && !gs.disabled) gs.click(); return; }   // bản 5.90 fix77\n" +
  "  if (st) { const parts = (st.dataset.progstop83 || '').split(':');");
// chữ đổi / thanh cũ ẩn đi -> vẽ lại chồng thanh
rep("  $('footLog').textContent = t; $('gpTxt').textContent = t; $('gpTxt').title = t;",
  "  $('footLog').textContent = t; $('gpTxt').textContent = t; $('gpTxt').title = t;\n" +
  "  try { if (!$('gProg').hidden) renderProgStack83(); } catch (e77) {}   // bản 5.90 fix77");
rep("  document.body.classList.toggle('gp-scan-top', !!(scanOn && postOn && gpLast83 === 'scan'));",
  "  document.body.classList.toggle('gp-scan-top', !!(scanOn && postOn && gpLast83 === 'scan'));\n" +
  "  try { if (!scanOn) renderProgStack83(); } catch (e77) {}   // bản 5.90 fix77: thanh Gửi tin tắt thì bỏ khỏi chồng thanh");
// CSS
rep("#gProgStack .prog83.scan{border:1px solid #22e07a;background:#0c2119}",
  "#gProgStack .prog83.scan{border:1px solid #22e07a;background:#0c2119}\n#gProg.gp77off{display:none!important}   /* bản 5.90 fix77: thanh cũ ẩn, dùng thanh gọn trong chồng */");
fs.writeFileSync(f, s);
console.log('ok');
