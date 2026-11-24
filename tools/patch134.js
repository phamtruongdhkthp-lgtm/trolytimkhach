// fix134 (anh 13/11 21:20 "Đâu nhỉ"): trang Kết nối AI kiểu mới (fix89) ẩn mọi .card con của tab-ai -> khung chọn não (gpt48Card) + thẻ Trợ lý thông minh không hiện.
// Nay: thẻ Trợ lý thông minh thành khung số 3 trong #ai89 (dưới Telegram), có luôn ô chọn Não Trợ lý + mức suy luận.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("  el.innerHTML = '<h2>Trợ lý thông minh <span class=\"hint\">(bản fix133)</span></h2>' +",
  "  el.innerHTML = '<div class=\"ai89h\"><span class=\"ai89n\">3</span><b>Trợ lý thông minh</b><span class=\"hint\">não Trợ lý Telegram, trí nhớ, tự giải thích lỗi, bộ kiểm tra</span></div>' +   // bản 5.90 fix134: khung số 3 của trang Kết nối AI\n" +
  "    '<div class=\"ag134brain\"><label><b>Não Trợ lý (Telegram)</b></label><div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">' + brainSel133() + effSel49('brainEffort133', s.brainEffort133 || 'high') + '</div><div class=\"hint\">' + esc(brainNote133()) + ' Suy luận càng cao thì hiểu càng kỹ nhưng trả lời chậm hơn, tốn hạn mức hơn.</div></div>' +");
rep("  $('tab-ai').insertAdjacentHTML('beforeend', '<style>#ag133Card .ag133-row{",
  "  $('tab-ai').insertAdjacentHTML('beforeend', '<style>#ag133Card .ag134brain{margin:10px 0 6px}#ag133Card .ag134brain select{min-width:200px}#ag133Card .ag133-row{");
rep("#ag133Card .ag133-row span{flex:1;min-width:0;word-break:break-word}</style><div class=\"card\" id=\"ag133Card\"></div>');",
  "#ag133Card .ag133-row span{flex:1;min-width:0;word-break:break-word}</style><div class=\"ai89card\" id=\"ag133Card\"></div>');\n  try { const bx = $('ai89'); if (bx) bx.appendChild($('ag133Card')); } catch (e) {}");
// renderAi89 tạo khung #ai89 sau -> chuyển thẻ vào cuối #ai89 (dưới Telegram); không để vòng ẩn .card đụng tới
rep("  const tg = $('tgBox41'); if (tg && tg.parentElement !== $('ai89TgBody')) {",
  "  { const ag = $('ag133Card'); if (ag && ag.parentElement !== box) box.appendChild(ag); }   // bản 5.90 fix134: khung 3 Trợ lý thông minh\n  const tg = $('tgBox41'); if (tg && tg.parentElement !== $('ai89TgBody')) {");
// đổi não thì vẽ lại ghi chú trong khung 3
rep("addLog('caidat', 'Não Trợ lý: ' + brainName133(brainModel133()) + ', suy luận ' + ((EFF49.find(x => x[0] === (db.settings.brainEffort133 || 'high')) || [])[1] || '') + '.'); }",
  "addLog('caidat', 'Não Trợ lý: ' + brainName133(brainModel133()) + ', suy luận ' + ((EFF49.find(x => x[0] === (db.settings.brainEffort133 || 'high')) || [])[1] || '') + '.'); try { render133(); } catch (e) {} toast('Đã lưu: não Trợ lý ' + brainName133(brainModel133()) + '.'); }");
// hướng dẫn cho não: chỗ chọn não mới
rep("anh chọn mô hình não ở Kết nối AI > Mô hình ChatGPT (mặc định Astra", "anh chọn mô hình não ở Kết nối AI > khung 3 \"Trợ lý thông minh\" (mặc định Astra");
rep('(bản 5.90 fix133)\\n', '(bản 5.90 fix134)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch134 OK');
