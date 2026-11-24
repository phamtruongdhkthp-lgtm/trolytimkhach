// fix135 (anh 13/11 21:18 "Agent vẫn ngu lắm"): (a) não chỉ thử mô hình gói ChatGPT có, Luna suy luận Cao, báo rõ do gói;
// (b) lệnh xem_ho_so_tai_khoan (số bạn bè + lời mời kết bạn); (c) não trả lời rỗng -> hỏi lại 1 lần, không còn "anh nói rõ hơn".
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("// ===================== Bản 5.90 fix133 (anh 13/11): TRỢ LÝ THÔNG MINH HƠN", rd('p135_core.txt') + "// ===================== Bản 5.90 fix133 (anh 13/11): TRỢ LÝ THÔNG MINH HƠN");
rep("  xem_loi_gan_day: { mo_ta:", rd('p135_cmd.txt') + "  xem_loi_gan_day: { mo_ta:");
rep("'quen_tri_nho', 'kiem_tra_tro_ly'];", "'quen_tri_nho', 'kiem_tra_tro_ly', 'xem_ho_so_tai_khoan'];");
rep("'xem_so_lieu', 'xem_tri_nho'];", "'xem_so_lieu', 'xem_tri_nho', 'xem_ho_so_tai_khoan'];");

// (a) não
rep("chain = order.slice(Math.max(0, order.indexOf(first)));",
  "chain0 = order.slice(Math.max(0, order.indexOf(first))), chain = chain0.filter(brainAvail135).length ? chain0.filter(brainAvail135) : [chain0[chain0.length - 1]];   // bản 5.90 fix135: chỉ thử mô hình gói ChatGPT có");
rep("effort: m === EASY_MODEL ? (st.gptEffortHard || 'medium') : eff, noFb54: true", "effort: eff, noFb54: true");   // fix135: Luna làm não cũng suy luận mức của não
rep("    if (used && order.indexOf(used) > order.indexOf(brainModel133()) && Date.now() - (s.brainWarn103 || 0) > 6 * 3600e3) {",
  "    const plan135 = used && !brainAvail135(brainModel133());   // bản 5.90 fix135: gói không có mô hình anh chọn -> nói rõ do gói, 7 ngày báo 1 lần\n" +
  "    if (plan135) { if (Date.now() - (s.brainPlan135 || 0) > 7 * 864e5) { s.brainPlan135 = Date.now(); chatPush('tool', 'Anh ơi, các tài khoản ChatGPT đang đăng nhập đều là gói miễn phí, chỉ có mô hình Luna (chưa có ' + brainName133(brainModel133()) + ' / Sol), nên em làm trợ lý bằng Luna. Muốn em hiểu ý tốt hơn thì anh thêm 1 tài khoản ChatGPT Plus ở mục Kết nối AI, tool tự dùng tài khoản đó làm não.', lastSrc41 || 'tg'); } }\n" +
  "    else if (used && order.indexOf(used) > order.indexOf(brainModel133()) && Date.now() - (s.brainWarn103 || 0) > 6 * 3600e3) {");
rep("function brainNote133() { const s = db.settings || {}, now = s.brainNow133 || ''; return ",
  "function brainNote133() { const s = db.settings || {}, now = s.brainNow133 || ''; return (!brainAvail135(brainModel133()) ? 'Các tài khoản ChatGPT đang đăng nhập chưa có ' + brainName133(brainModel133()) + ' (gói miễn phí chỉ có Luna) nên não đang dùng Luna; thêm 1 tài khoản ChatGPT Plus để não mạnh hơn. ' : '') + ");
rep("BRAIN_LIST133.map(([v, t]) => '<option value=\"' + v + '\"' + (v === cur ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>'; }",
  "BRAIN_LIST133.map(([v, t]) => '<option value=\"' + v + '\"' + (v === cur ? ' selected' : '') + '>' + t + (brainAvail135(v) ? '' : ' (gói chưa có)') + '</option>').join('') + '</select>'; }");

// (b) hướng dẫn não + bộ kiểm tra
rep("    '- Anh hỏi \"có lỗi gì không\", \"sao hỏng\"",
  "    '- (bản fix135) Hỏi số BẠN BÈ / số LỜI MỜI KẾT BẠN của tài khoản (\"Trang có bao nhiêu bạn bè\", \"còn bao nhiêu lời mời\") -> can_xem xem_ho_so_tai_khoan {tai_khoan}. Câu hỏi nối tiếp kết quả vừa báo (vd \"135 cơ à\") là anh đang bình luận về kết quả đó: trả lời tự nhiên rồi xử lý phần hỏi mới.\\n' +\n" +
  "    '- Anh hỏi \"có lỗi gì không\", \"sao hỏng\"");
rep("['em là ai', ['tra_loi']]", "['Phạm Trang giờ có bao nhiêu bạn bè rồi em', ['xem_ho_so_tai_khoan']]");

// (c) não trả lời rỗng -> hỏi lại 1 lần
rep("  if (dry) return j;   // bản 5.90 fix133: chạy thử dừng ở đây",
  "  { const st135 = (j.ke_hoach || []).filter(x => x && CMD41[x.lenh] && !AG35_HIDE.includes(x.lenh));   // bản 5.90 fix135: não trả lời rỗng -> hỏi lại 1 lần\n" +
  "    if (!o132 && !st135.length && !String(j.tra_loi || '').trim() && !String(j.hoi_lai || '').trim() && !String(j.xac_nhan || '').trim()) {\n" +
  "      try { const m3 = [...msgs133, { role: 'assistant', content: JSON.stringify(j).slice(0, 1500) }, { role: 'user', content: '(Hệ thống, không phải anh nhắn) Em chưa trả lời gì. Đọc lại câu của anh và lịch sử: cần số liệu thì dùng can_xem với lệnh XEM phù hợp (số bạn bè / lời mời kết bạn = xem_ho_so_tai_khoan; số khách = xem_so_lieu; việc đang chạy = xem_tien_do; lỗi = xem_loi_gan_day); cần làm việc thì lập ke_hoach; tool thật sự không có cách thì tra_loi nói thật ngắn gọn + gợi ý tính năng gần nhất. KHÔNG được trả lời trống. Trả về JSON như cũ.' }];\n" +
  "        let j3 = await brainJ54(m3, ex133, 'Trợ lý Telegram'); j3 = await look133(j3, m3, ex133); if (j3 && typeof j3 === 'object') { addLog('agent', 'Trợ lý trả lời rỗng -> hỏi lại não 1 lần.', true); j = j3; } } catch (e) {}\n" +
  "    } }\n" +
  "  if (dry) return j;   // bản 5.90 fix133: chạy thử dừng ở đây");
rep("chatPush('sol', say || 'Dạ anh nói rõ hơn giúp em một chút nhé, em chưa nắm được ý anh.', src); return; }",
  "chatPush('sol', say || 'Dạ câu này em chưa tìm được cách làm trong tool. Anh nói thêm anh muốn em xem hay làm việc gì giúp em nhé (vd \"xem số bạn bè của Trang\", \"nuôi nick Trang 30 phút\").', src); return; }");

// hướng dẫn chung
rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)",
  "  '- (bản fix135) Xem số bạn bè + số lời mời kết bạn đang chờ của tài khoản: lệnh xem_ho_so_tai_khoan (tool mở trang Facebook của tài khoản để đọc, không bấm gì). Gói ChatGPT miễn phí chỉ có Luna nên não là Luna; thêm 1 tài khoản ChatGPT Plus thì não tự dùng Sol / Astra.\\n' +\n" +
  "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");
rep('(bản 5.90 fix134)\\n', '(bản 5.90 fix135)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch135 OK');
