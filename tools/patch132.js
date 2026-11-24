// fix132 (anh 13/11): (1) Nuôi tài khoản chấp nhận 0 lời mời + like 0 bài — FB đổi nhãn nút: "Xác nhận <tên>", "Bày tỏ cảm xúc Thích về bài viết của X";
// (2) agent: lệnh chap_nhan_ket_ban + mo_cua_so_tai_khoan (a), không từ chối sai — rà lại lệnh 1 lần (b), làm nhiều bước: đọc kết quả rồi lập bước kế, nhớ kết quả gần đây (c).
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- (1) chấp nhận lời mời ----
rep("  if (!b) return ''; b.dataset.ti32 = '1'; return pt(b); })()`;\n// bản 5.90 fix95: thanh tiến trình",
  "  if (!b) return ''; b.dataset.ti32 = '1'; return pt(b); })()`;" + rd('p132_accept.txt') + "// bản 5.90 fix95: thanh tiến trình");
rep("A = Math.min(20, +c.accept || 0)", "A = Math.min(1000, +c.accept || 0)");
rep("  let likes = 0, acc = 0, reels = 0,", "  let accWhy132 = '', likes = 0, acc = 0, reels = 0,");
rep("      for (let i = 0; i < A && !ti49S(K); i++) { if (!await ti32Click(acct, tab, TI32_ACCEPT_JS)) break; acc++; done++; p95('nuoi', acct, { n: done, msg: 'đã nhận ' + acc + ' lời mời kết bạn' }); await ti32Sleep(3000, 7000); }",
  "      const r132 = await ti132Accept(acct, tab, A, K, n => { acc = n; done++; p95('nuoi', acct, { n: done, msg: 'đã nhận ' + n + ' lời mời kết bạn' }); }); acc = r132.n; accWhy132 = r132.why;   // bản 5.90 fix132");
rep("', chấp nhận ' + acc + ' lời mời kết bạn';", "', chấp nhận ' + acc + ' lời mời kết bạn' + (accWhy132 ? ' (' + accWhy132 + ')' : '');");
// like: nút Thích mới "Bày tỏ cảm xúc Thích về bài viết của X" (nút hẹp "Bày tỏ cảm xúc về…" là mũi tên chọn cảm xúc; "Thích: N người" là số đếm)
rep("return /^(Thích|Like)$/i.test(l) || (!l && /^(Thích|Like)$/i.test(t)); };",
  "return /^(Thích|Like)$/i.test(l) || (!l && /^(Thích|Like)$/i.test(t)) || /^(Bày tỏ cảm xúc Thích về|React with Like|Like (this|the) post)/i.test(l); };   /* bản 5.90 fix132: nhãn nút Thích mới */");
rep("ag35Set(c.nuoi, 'accept', a.chap_nhan_ket_ban, 0, 50)", "ag35Set(c.nuoi, 'accept', a.chap_nhan_ket_ban, 0, 1000)");

// ---- (a) lệnh mới ----
rep("  dung_tien_ich: { mo_ta:", rd('p132_cmd.txt') + "  dung_tien_ich: { mo_ta:");
rep("'dung_quet', 'dung_tien_ich'];", "'dung_quet', 'dung_tien_ich', 'chap_nhan_ket_ban', 'mo_cua_so_tai_khoan'];");
rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger):",
  "  '- (bản fix132) Lời mời kết bạn: tool tự mở trang Lời mời kết bạn trong Chrome của tài khoản và bấm Xác nhận từng người (lệnh chap_nhan_ket_ban; hoặc ô \"Chấp nhận tối đa\" của Tiện ích Nuôi tài khoản, tối đa 1000 mỗi lượt). Anh muốn tự xem thì lệnh mo_cua_so_tai_khoan hiện cửa sổ Chrome của tài khoản đó lên màn hình máy tính.\\n' +\n" +
  "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger):");

// ---- (c) làm nhiều bước: kế hoạch nhớ cont/depth/orig, chạy xong đọc kết quả rồi hỏi não bước kế ----
rep("async function runSteps36(steps, src) { const id = uidShort(); plans41[id] = { steps, src, at: Date.now(), auto: true }; await runPlan41(id, true, src); }",
  "async function runSteps36(steps, src, x) { const id = uidShort(); plans41[id] = { steps, src, at: Date.now(), auto: true, ...(x || {}) }; await runPlan41(id, true, src); }");
rep("function ask36(q, steps, src) {", "function ask36(q, steps, src, x) {");
rep("  const id = uidShort(); plans41[id] = { steps, src, at: Date.now() };\n  const cau = (q || '').trim()",
  "  const id = uidShort(); plans41[id] = { steps, src, at: Date.now(), ...(x || {}) };\n  const cau = (q || '').trim()");
rep("  for (const s of p.steps) {\n    const a = { ...(s.tham_so || {}) };", "  const res132 = [];   // bản 5.90 fix132: gom kết quả để não lập bước kế\n  for (const s of p.steps) {\n    const a = { ...(s.tham_so || {}) };");
rep("      chatPush('tool', res, src);\n      addLog('agent', s.lenh + ': ' + String(res).slice(0, 160), true);",
  "      chatPush('tool', res, src); res132.push(String(s.mo_ta || s.lenh) + ' → ' + String(res));\n      addLog('agent', s.lenh + ': ' + String(res).slice(0, 160), true);");
rep(String.raw`    } catch (e) { chatPush('tool', 'Dạ em chưa làm được việc "' + String(s.mo_ta || s.lenh.replace(/_/g, ' ')).replace(/\.$/, '') + '": ' + e.message, src); }
  }
}`, String.raw`    } catch (e) { chatPush('tool', 'Dạ em chưa làm được việc "' + String(s.mo_ta || s.lenh.replace(/_/g, ' ')).replace(/\.$/, '') + '": ' + e.message, src); res132.push(String(s.mo_ta || s.lenh) + ' → LỖI: ' + e.message); }
  }
  if (p.cont && typeof agentFollow132 === 'function') { try { await agentFollow132(res132, p, src); } catch (e) { addLog('agent', 'Trợ lý làm tiếp lỗi: ' + e.message, true); } }   // bản 5.90 fix132
}`);

// ---- não ----
rep("async function agentBrain35(text, src) {", "async function agentBrain35(text, src, o132) {   // o132 (bản fix132): {depth, orig} khi não được gọi lại để làm tiếp sau khi có kết quả");
rep("  if (pend36 && isYes36(text)) {", "  if (!o132 && pend36 && isYes36(text)) {");
rep("  if (pend36 && isNo36(text)) {", "  if (!o132 && pend36 && isNo36(text)) {");
rep("khach_dang_ban: kh103, nao: brainInfo103() };",
  "khach_dang_ban: kh103, nao: brainInfo103(), ket_qua_gan_day: chat41().filter(m => m.who === 'tool' && Date.now() - (m.t || 0) < 12 * 3600e3).slice(-8).map(m => hhmm(m.t) + ' ' + String(m.text || '').slice(0, 300)) };   // bản 5.90 fix132: kết quả việc tool báo về gần đây");
rep("    'TRẢ VỀ DUY NHẤT một JSON: {\"tra_loi\": \"\", \"xac_nhan\": \"\", \"anh_da_dong_y\": false, \"ke_hoach\": [",
  "    'KHÔNG TỪ CHỐI SAI (bản fix132):\\n' +\n" +
  "    '- Tool ĐIỀU KHIỂN ĐƯỢC Chrome Facebook của từng tài khoản qua các LỆNH bên dưới (mở cửa sổ tài khoản, quét, đăng bài, bình luận, nhắn tin, kết bạn, chấp nhận lời mời kết bạn, nuôi, tham gia nhóm, quét UID…). TUYỆT ĐỐI không trả lời kiểu \"em không thể điều khiển trình duyệt\", \"em không mở được tài khoản\", \"anh tự vào Facebook làm\".\\n' +\n" +
  "    '- Trước khi nói chưa làm được, rà HẾT danh sách LỆNH (cả tham số của tien_ich): khớp gần đúng lệnh nào thì lập ke_hoach bằng lệnh đó. Vd \"đồng ý / chấp nhận / duyệt lời mời kết bạn\" = chap_nhan_ket_ban (\"toàn bộ\" = so_luong \"tat_ca\"); \"mở tài khoản X ra\" / \"cho anh xem nick X\" = mo_cua_so_tai_khoan; \"nuôi nick\" = tien_ich viec nuoi. Câu như \"mở tài khoản X rồi đồng ý kết bạn\" chỉ cần chap_nhan_ket_ban (tool tự mở Chrome của tài khoản).\\n' +\n" +
  "    '- Thật sự không có lệnh nào: nói tính năng GẦN NHẤT có trong tool và hỏi anh có muốn em chạy nó không (xac_nhan + ke_hoach bằng lệnh đó), hoặc chỉ đúng mục trong tool để anh bấm.\\n' +\n" +
  "    '- LÀM NHIỀU BƯỚC: việc cần biết kết quả bước trước mới quyết bước sau (vd xem tình trạng / tra cứu rồi mới gửi, kiểm tra tài khoản rảnh rồi mới chạy) -> ke_hoach là các bước làm được ngay + \"lam_tiep\": true. Em chạy xong sẽ nhận tin \"[KẾT QUẢ ...]\" (tin tự động, KHÔNG phải anh nhắn): còn việc thì lập ke_hoach tiếp (lam_tiep tiếp nếu cần), xong ý anh thì tra_loi tóm tắt 1–2 câu (đừng lặp lại số liệu tool đã báo), ke_hoach rỗng. Việc chạy nền (\"Đã bắt đầu… xong em báo\") thì không cần lam_tiep.\\n' +\n" +
  "    '- ket_qua_gan_day trong SỐ LIỆU là các kết quả tool vừa báo cho anh (giờ + nội dung): dùng để hiểu câu nối tiếp (\"thế xong chưa\", \"làm tiếp với nick kia\").\\n' +\n" +
  "    'TRẢ VỀ DUY NHẤT một JSON: {\"tra_loi\": \"\", \"xac_nhan\": \"\", \"anh_da_dong_y\": false, \"lam_tiep\": false, \"ke_hoach\": [");
rep("  addLog('agent', 'Trợ lý hiểu: \"' + text.slice(0, 100)",
  "  if (!o132 && !(j.ke_hoach || []).length && /không thể (điều khiển|mở|truy cập|thao tác|tự)|không (điều khiển|thao tác|mở) được|không có khả năng|anh (tự )?(vào|mở) (facebook|mục|tài khoản)|tự xem và (chấp nhận|đồng ý)/i.test(String(j.tra_loi || '') + ' ' + String(j.hoi_lai || ''))) {   // bản 5.90 fix132: định từ chối -> bắt rà lại lệnh 1 lần\n" +
  "    try { const j2 = await brainJ54([{ role: 'system', content: sys }, ...hist, { role: 'user', content: text }, { role: 'assistant', content: JSON.stringify(j) }, { role: 'user', content: '(Hệ thống, không phải anh nhắn) Câu trả lời trên đang từ chối sai. Tool ĐIỀU KHIỂN ĐƯỢC Chrome Facebook của từng tài khoản qua các LỆNH. Rà lại toàn bộ LỆNH: khớp lệnh nào thì lập ke_hoach bằng lệnh đó; không có lệnh nào thì gợi ý tính năng gần nhất trong tool và hỏi anh. Trả về JSON như cũ.' }], { temperature: 0.2, max_tokens: 2500 }, 'Trợ lý Telegram');\n" +
  "      if (j2 && typeof j2 === 'object') { addLog('agent', 'Trợ lý định từ chối \"' + text.slice(0, 60) + '\" -> rà lại lệnh.', true); j = j2; } } catch (e) {}\n" +
  "  }\n" +
  "  addLog('agent', 'Trợ lý hiểu: \"' + text.slice(0, 100)");
rep("  if (!steps.length) { chatPush('sol', say || 'Dạ anh nói rõ hơn giúp em một chút nhé, em chưa nắm được ý anh.', src); return; }",
  "  if (!steps.length) { if (o132 && !say) return; chatPush('sol', say || 'Dạ anh nói rõ hơn giúp em một chút nhé, em chưa nắm được ý anh.', src); return; }\n" +
  "  const x132 = { cont: j.lam_tiep === true, depth: o132 ? o132.depth : 0, orig: o132 ? o132.orig : text };   // bản 5.90 fix132");
rep("    await runSteps36(steps, src); return;\n  }\n  ask36((j.xac_nhan || '').trim() || say, steps, src);\n}",
  "    await runSteps36(steps, src, x132); return;\n  }\n  ask36((j.xac_nhan || '').trim() || say, steps, src, x132);\n}\n" +
  "async function agentFollow132(res, p, src) {   // bản 5.90 fix132: chạy xong 1 lượt -> đưa kết quả cho não lập bước kế (tối đa 3 lượt)\n" +
  "  const d = (p.depth || 0) + 1; if (d > 3 || !res.length) return;\n" +
  "  const t = '[KẾT QUẢ CÁC VIỆC EM VỪA LÀM — tin tự động, không phải anh nhắn]\\n' + res.map(x => '- ' + String(x).slice(0, 700)).join('\\n') + (p.orig ? '\\nÝ anh ban đầu: \"' + String(p.orig).slice(0, 300) + '\"' : '') + '\\nCòn bước nào để xong ý anh thì lập ke_hoach tiếp; xong rồi thì tra_loi ngắn.';\n" +
  "  addLog('agent', 'Trợ lý làm tiếp (lượt ' + d + ') sau khi có kết quả.', true);\n" +
  "  await agentBrain35(t, src, { depth: d, orig: p.orig });\n" +
  "}");
rep("      if (answers && take < 2) {", "      if (answers && take < 3) {");
rep('(bản 5.90 fix131)\\n', '(bản 5.90 fix132)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix132');
