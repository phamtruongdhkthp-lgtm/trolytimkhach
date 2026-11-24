// fix138 (anh 14/11 18:4x, mục 35): "Astra và Sol 6.1 chưa dùng được đâu" — danh sách hạn mức vẫn ghi có Astra/Sol nhưng gọi thật không được.
// fix137 tự chuyển ô Não Luna -> Astra là sai: đưa về Luna; gọi thật báo "không dùng được mô hình" thì nhớ 6 giờ cho MỌI tài khoản (1 lần lỗi là đủ, không thử lần lượt 30 tài khoản), không tin danh sách hạn mức.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// gọi thật lỗi mô hình -> nhớ chung 6 giờ
rep("function gptNoModel48(id, model) { const i = gptInfo48()[id]; if (i && Array.isArray(i.models)) {",
  "function gptNoModel48(id, model) { try { if (model) { db.settings = db.settings || {}; db.settings.noModel138 = db.settings.noModel138 || {}; db.settings.noModel138[model] = Date.now(); } } catch (e) {} const i = gptInfo48()[id]; if (i && Array.isArray(i.models)) {");   // bản 5.90 fix138
rep("function gptCan48(id, model) { const i = gptInfo48()[id];",
  "function gptCan48(id, model) { if (model && Date.now() - (((db.settings || {}).noModel138 || {})[model] || 0) < 6 * 3600e3) return false; /* bản 5.90 fix138: vừa gọi thật báo không dùng được -> 6 giờ không thử lại ở tài khoản nào */ const i = gptInfo48()[id];");
// mô hình chỉ tính là dùng được khi không bị đánh dấu (bỏ cách tính của fix137)
rep("return K.some(id => gptCan48(keyAcct(id), m) || !!(((gptInfo48()[keyAcct(id)] || {}).cut137 || {})[m]));", "return K.some(id => gptCan48(keyAcct(id), m));");
// bỏ chuyển tự động Luna -> Astra của fix137; ai đã bị chuyển thì đưa về Luna 1 lần; mặc định Luna
rep("if (db.settings && !db.settings.brainMig137) { db.settings.brainMig137 = 1; if (db.settings.brainModel133 === 'gpt-6-luna') { db.settings.brainModel133 = 'gpt-6-astra'; try { addLog('caidat', 'Não Trợ lý: chuyển từ Luna về Astra (bản fix137 — fix135 đã báo nhầm \"gói chỉ có Luna\"; các tài khoản ChatGPT đều có Astra / Sol).'); } catch (e) {} } }",
  "if (db.settings && !db.settings.brainMig138) { db.settings.brainMig138 = 1; if (db.settings.brainMig137 && db.settings.brainModel133 === 'gpt-6-astra') { db.settings.brainModel133 = 'gpt-6-luna'; try { addLog('caidat', 'Não Trợ lý: đưa về Luna (bản fix138 — Astra / Sol 6.1 chưa dùng được trên các tài khoản ChatGPT; fix137 chuyển sang Astra là nhầm).'); } catch (e) {} } }");
rep("return BRAIN_LIST133.some(x => x[0] === m) ? m : 'gpt-6-astra'; };", "return BRAIN_LIST133.some(x => x[0] === m) ? m : 'gpt-6-luna'; };   // bản 5.90 fix138: mặc định Luna");
rep("(brainAvail135(v) ? '' : ' (gói chưa có)')", "(brainAvail135(v) ? '' : ' (chưa dùng được)')");
rep("'Các tài khoản ChatGPT đang đăng nhập chưa có ' + brainName133(brainModel133()) + ' nên não tạm dùng mô hình nhẹ hơn. '",
  "'Các tài khoản ChatGPT hiện chưa dùng được ' + brainName133(brainModel133()) + ' (gọi thử bị từ chối) nên não tạm dùng mô hình nhẹ hơn; 6 giờ sau tool tự thử lại. '");
rep("chatPush('tool', 'Anh ơi, các tài khoản ChatGPT đang đăng nhập chưa có mô hình ' + brainName133(brainModel133()) + ' nên em tạm làm trợ lý bằng ' + brainName133(used) + '.', lastSrc41 || 'tg');",
  "chatPush('tool', 'Anh ơi, các tài khoản ChatGPT hiện chưa dùng được ' + brainName133(brainModel133()) + ' nên em tạm làm trợ lý bằng ' + brainName133(used) + '. Anh có thể chọn thẳng Luna ở Kết nối AI > khung 3 cho nhanh.', lastSrc41 || 'tg');");
rep("anh chọn mô hình não ở Kết nối AI > khung 3 \"Trợ lý thông minh\" (mặc định Astra, suy luận Cao; hết hạn mức tự xuống Sol rồi Luna)", "anh chọn mô hình não ở Kết nối AI > khung 3 \"Trợ lý thông minh\" (mặc định Luna, suy luận Cao; Astra / Sol 6.1 hiện chưa dùng được trên các tài khoản ChatGPT, gọi thử bị từ chối thì 6 giờ không thử lại)", 1);
rep('(bản 5.90 fix137)\\n', '(bản 5.90 fix138)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch138 OK');
