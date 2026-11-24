// fix133 (anh 13/11): Trợ lý thông minh hơn — (1) chọn mô hình não, (2) tự xem trước khi trả lời, (3) trí nhớ dài hạn,
// (4) tự giải thích lỗi, (6) xem ảnh anh gửi qua Telegram, (7) bộ 50 câu kiểm tra. (Bỏ mục 5 theo ý anh.)
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const between = (a, b, mid) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không thấy khối: ' + a.slice(0, 80)); s = s.slice(0, i) + mid + s.slice(j); };

// ---- khối chính + lệnh mới ----
rep("// thông báo tự động -> giọng trợ lý (không gọi AI, không tốn lượt)", rd('p133_core.txt') + "// thông báo tự động -> giọng trợ lý (không gọi AI, không tốn lượt)");
rep("  dung_tien_ich: { mo_ta:", rd('p133_cmd.txt') + "  dung_tien_ich: { mo_ta:");
rep("'chap_nhan_ket_ban', 'mo_cua_so_tai_khoan'];", "'chap_nhan_ket_ban', 'mo_cua_so_tai_khoan', 'xem_loi_gan_day', 'xem_tien_do', 'xem_so_lieu', 'xem_tri_nho', 'quen_tri_nho', 'kiem_tra_tro_ly'];");

// ---- (1) não: anh chọn mô hình, hết hạn mức thì xuống mô hình nhẹ hơn ----
between("  if (st.aiProvider === 'codex' && keyFor('codex')) {\n    try { return await callProvider('codex', { ...providerCfg('codex'), model: BRAIN_MODEL_556",
  "  return callAI(messages, extra);\n}\n// bản 5.90 fix54",
  "  if (st.aiProvider === 'codex' && keyFor('codex')) {   // bản 5.90 fix133: anh chọn mô hình não (mặc định Astra); hết hạn mức / gói không có -> xuống mô hình nhẹ hơn (Sol, rồi Luna)\n" +
  "    const order = BRAIN_LIST133.map(x => x[0]), first = brainModel133(), eff = st.brainEffort133 || 'high', chain = order.slice(Math.max(0, order.indexOf(first)));\n" +
  "    let lastE = null;\n" +
  "    for (let i = 0; i < chain.length; i++) {\n" +
  "      const m = chain[i];\n" +
  "      try { const r = await callProvider('codex', { ...providerCfg('codex'), model: m, effort: m === EASY_MODEL ? (st.gptEffortHard || 'medium') : eff, noFb54: true }, messages, extra); callBrain.used133 = m; return r; }\n" +
  "      catch (e) {\n" +
  "        if (isStopped(e)) throw e; lastE = e;\n" +
  "        if (i < chain.length - 1 && BRAIN_SKIP133.test(e.message || '')) {\n" +
  "          if (Date.now() - ((callBrain.w133 || {})[m] || 0) > 1800e3) { callBrain.w133 = { ...(callBrain.w133 || {}), [m]: Date.now() }; addLog('ai', 'Não ' + brainName133(m) + ' chưa dùng được (' + e.message + '): tự chuyển sang ' + brainName133(chain[i + 1]) + '.'); }\n" +
  "          continue;\n" +
  "        }\n" +
  "        addLog('loi', 'Não ' + brainName133(m) + ' lỗi (' + e.message + '): Trợ lý chưa trả lời được.'); throw e;\n" +
  "      }\n" +
  "    }\n" +
  "    throw lastE || new Error('Não chưa dùng được.');\n" +
  "  }\n");
between("  const n0 = (db.logs || []).length, r = await callBrain103inner(messages, extra);\n", "  return r;\n}\nasync function brainJ54",
  "  callBrain.used133 = ''; const r = await callBrain103inner(messages, extra);   // bản 5.90 fix133\n" +
  "  try { const used = callBrain.used133 || '', s = db.settings = db.settings || {}; if (used) { s.brainNow133 = used; s.brainNow103 = used === EASY_MODEL ? 'luna' : used === 'gpt-6-astra' ? 'astra' : 'sol'; }\n" +
  "    const order = BRAIN_LIST133.map(x => x[0]);\n" +
  "    if (used && order.indexOf(used) > order.indexOf(brainModel133()) && Date.now() - (s.brainWarn103 || 0) > 6 * 3600e3) { s.brainWarn103 = Date.now(); chatPush('tool', 'Anh ơi, não ' + brainName133(brainModel133()) + ' đang hết hạn mức / gói ChatGPT chưa dùng được nên em tạm dùng ' + brainName133(used) + ', trả lời có thể kém hơn. Anh xem mục Kết nối AI giúp em nhé.', lastSrc41 || 'tg'); } } catch (e) {}\n");
rep("function brainInfo103() { try { const s = (db.settings || {}); return { dang_dung: s.brainNow103 || '', luu_y: s.brainNow103 === 'luna' ? 'Sol chưa đăng nhập / hết hạn mức nên đang dùng Luna' : '' }; } catch (e) { return {}; } }",
  "function brainInfo103() { try { const s = (db.settings || {}); return { dang_dung: brainName133(s.brainNow133 || brainModel133()), anh_chon: brainName133(brainModel133()), luu_y: s.brainNow133 && s.brainNow133 !== brainModel133() ? 'não anh chọn đang hết hạn mức nên tạm dùng mô hình nhẹ hơn' : '' }; } catch (e) { return {}; } }   // bản 5.90 fix133");
rep("    '<div class=\"row set-row\"><div><label>Não nhận lệnh (Telegram) <span class=\"hint\">(cố định từ 5.56)</span></label><div><b>Sol 6.1</b> — nhận lệnh, lập kế hoạch, kiểm tra bản Luna viết</div></div>' +",
  "    '<div class=\"row set-row\"><div><label>Não Trợ lý (Telegram) <span class=\"hint\">(bản fix133: anh chọn mô hình + mức suy luận)</span></label><div style=\"display:flex;gap:8px;flex-wrap:wrap\">' + brainSel133() + effSel49('brainEffort133', s.brainEffort133 || 'high') + '</div><div class=\"hint\">' + esc(brainNote133()) + '</div></div>' +");
rep("  if (t.id === 'gptEffortHard' || t.id === 'gptEffortEasy') {",
  "  if (t.id === 'brainModel133' || t.id === 'brainEffort133') { db.settings[t.id] = t.value; save(); addLog('caidat', 'Não Trợ lý: ' + brainName133(brainModel133()) + ', suy luận ' + ((EFF49.find(x => x[0] === (db.settings.brainEffort133 || 'high')) || [])[1] || '') + '.'); }   // bản 5.90 fix133\n" +
  "  if (t.id === 'gptEffortHard' || t.id === 'gptEffortEasy') {");

// ---- (2)(3)(6)(7) não Trợ lý: ảnh, tự xem, trí nhớ, chạy thử ----
rep("async function agentBrain35(text, src, o132) {", "async function agentBrain35(text, src, o132, im133, x133) {");
rep("  if (pend36 && (!plans41[pend36.id] || Date.now() - pend36.at > 6 * 3600e3)) pend36 = null;\n  if (!o132 && pend36 && isYes36(text))",
  "  const dry = !!(x133 && x133.dry); im133 = Array.isArray(im133) ? im133.filter(Boolean) : [];   // bản 5.90 fix133: im133 = ảnh anh gửi, x133.dry = chạy thử (bộ kiểm tra, không làm gì thật)\n" +
  "  if (pend36 && (!plans41[pend36.id] || Date.now() - pend36.at > 6 * 3600e3)) pend36 = null;\n  if (!o132 && !dry && pend36 && isYes36(text))");
rep("if (!o132 && pend36 && isNo36(text))", "if (!o132 && !dry && pend36 && isNo36(text))");
rep("  const hist = hist103();   // bản 5.90 fix103", "  const hist = dry ? [] : hist103();   // bản 5.90 fix103");
rep("  const kh103 = khachLienQuan103(text);", "  const kh103 = dry ? { khach_vua_ban: [] } : khachLienQuan103(text);");
rep("nao: brainInfo103(), ket_qua_gan_day: chat41()", "nao: brainInfo103(), tri_nho: mem133Ctx(), ket_qua_gan_day: dry ? [] : chat41()");
rep("    'TRẢ VỀ DUY NHẤT một JSON: {\"tra_loi\": \"\", \"xac_nhan\": \"\", \"anh_da_dong_y\": false, \"lam_tiep\": false, \"ke_hoach\":",
  "    'TỰ XEM TRƯỚC KHI TRẢ LỜI (bản fix133):\\n' +\n" +
  "    '- Anh hỏi tình trạng / tiến độ / lỗi / số liệu mà SỐ LIỆU chưa đủ (vd \"nuôi nick tới đâu rồi\", \"sao không đăng được\", \"tuần này được bao nhiêu khách\", \"hôm qua nhắn bao nhiêu người\") -> KHÔNG đoán: ghi \"can_xem\": [{\"lenh\": \"...\", \"tham_so\": {}}] bằng các lệnh XEM (' + LOOK133.join(', ') + '), tra_loi để trống, ke_hoach rỗng. Em sẽ nhận \"[SỐ LIỆU EM VỪA XEM]\" rồi mới trả lời bằng số thật. SỐ LIỆU đã đủ thì trả lời luôn, can_xem rỗng.\\n' +\n" +
  "    '- Anh hỏi \"có lỗi gì không\", \"sao hỏng\", \"vì sao X không chạy\": can_xem xem_loi_gan_day (kèm tai_khoan nếu anh nói tên) rồi giải thích dễ hiểu: lỗi do đâu + anh nên làm gì.\\n' +\n" +
  "    'TRÍ NHỚ (bản fix133) — tri_nho trong SỐ LIỆU:\\n' +\n" +
  "    '- goi_tat là cách anh gọi riêng (vd \"nick chính = Phạm Trang\"): khớp tên theo goi_tat TRƯỚC. thoi_quen là điều anh dặn lâu dài: luôn làm theo. lan_anh_sua_em là các lần em từng hiểu sai: KHÔNG lặp lại lỗi đó.\\n' +\n" +
  "    '- Anh dạy cách gọi / dặn lâu dài (\"nick chính là Trang nhé\", \"nhóm BĐS là cụm Nhà đất HP\", \"từ giờ đăng đừng quá 10 nhóm\") -> \"ghi_nho\": [{\"loai\": \"goi_tat\", \"cach_goi\": \"nick chính\", \"nghia\": \"Phạm Trang\"}] hoặc [{\"loai\": \"thoi_quen\", \"noi_dung\": \"...\"}], tra_loi xác nhận đã nhớ.\\n' +\n" +
  "    '- Anh SỬA ý em so với lượt trước trong lịch sử (\"không phải\", \"sai rồi\", \"ý anh là…\", \"nhầm rồi\") -> làm theo ý đúng VÀ thêm ghi_nho [{\"loai\": \"sua_sai\", \"anh_noi\": \"câu gốc của anh\", \"em_hieu_sai\": \"em đã hiểu / làm gì\", \"dung_la\": \"ý đúng\"}].\\n' +\n" +
  "    '- Anh bảo quên thì dùng lệnh quen_tri_nho. KHÔNG BAO GIỜ ghi nhớ mã PIN, mật khẩu, mã OTP.\\n' +\n" +
  "    'ẢNH (bản fix133): anh gửi ảnh chụp thì xem kỹ ảnh (màn hình tool / Facebook / thông báo lỗi) để hiểu anh nói về chỗ nào; nói ngắn điều em thấy nếu cần rồi xử lý như câu bình thường.\\n' +\n" +
  "    'TRẢ VỀ DUY NHẤT một JSON: {\"tra_loi\": \"\", \"xac_nhan\": \"\", \"anh_da_dong_y\": false, \"lam_tiep\": false, \"can_xem\": [], \"ghi_nho\": [], \"ke_hoach\":");
rep("  let j;\n  try { j = await brainJ54([{ role: 'system', content: sys }, ...hist, { role: 'user', content: text }], { temperature: 0.3, max_tokens: 2500 }, 'Trợ lý Telegram'); }\n  catch (e) {\n",
  "  let j; const ex133 = { temperature: 0.3, max_tokens: 2500, images: im133.length ? im133 : undefined }, msgs133 = [{ role: 'system', content: sys }, ...hist, { role: 'user', content: (im133.length ? '[Anh gửi kèm ' + im133.length + ' ảnh chụp (đính kèm theo thứ tự). Xem ảnh để hiểu anh đang nói về chỗ nào trên Facebook / trong tool.]\\n' : '') + text }];\n" +
  "  try { j = await brainJ54(msgs133, ex133, 'Trợ lý Telegram'); j = await look133(j, msgs133, ex133); }   // bản 5.90 fix133: ảnh + tự xem trước khi trả lời\n  catch (e) {\n    if (dry) return { err: e.message };\n");
rep("  addLog('agent', 'Trợ lý hiểu: \"' + text.slice(0, 100)", "  if (dry) return j;   // bản 5.90 fix133: chạy thử dừng ở đây\n  try { mem133Save(j.ghi_nho); } catch (e) {}\n  addLog('agent', 'Trợ lý hiểu: \"' + text.slice(0, 100)");

// ---- (6) agentAsk + Telegram nhận ảnh ----
rep("async function agentAsk(text, src) {\n  text = String(text || '').trim(); if (!text) return;",
  "async function agentAsk(text, src, im133) {\n  text = String(text || '').trim(); im133 = Array.isArray(im133) ? im133.filter(Boolean) : []; if (!text && im133.length) text = '(anh gửi ' + im133.length + ' ảnh, không kèm chữ)'; if (!text) return;   // bản 5.90 fix133: ảnh");
rep("  chatPush('me', text, src);\n  // lệnh nhanh", "  chatPush('me', (im133.length ? '🖼 ' : '') + text, src);\n  // lệnh nhanh");
rep("agentQueue563.push({ text, src }); if (first103)", "agentQueue563.push({ text, src, im: im133 }); if (first103)");
rep("if (typeof agentBrain35 === 'function') { await agentBrain35(text, src); return; }", "if (typeof agentBrain35 === 'function') { await agentBrain35(text, src, undefined, im133); return; }");
rep("agentAskMerged103(all103.map(x => x.text).join('\\n'), src103); }", "agentAskMerged103(all103.map(x => x.text).join('\\n'), src103, all103.flatMap(x => x.im || []).slice(0, 6)); }");
rep("async function agentAskMerged103(text, src) {", "async function agentAskMerged103(text, src, im) {");
rep("  if (agentBusy41) { agentQueue563.push({ text, src }); return; }", "  if (agentBusy41) { agentQueue563.push({ text, src, im }); return; }");
rep("  try { await agentBrain35(text, src); } catch (e) {", "  try { await agentBrain35(text, src, undefined, im); } catch (e) {");
rep("agentAskMerged103(all.map(x => x.text).join(String.fromCharCode(10)), all[all.length - 1].src); }", "agentAskMerged103(all.map(x => x.text).join(String.fromCharCode(10)), all[all.length - 1].src, all.flatMap(x => x.im || []).slice(0, 6)); }");
rep("      if (u.type === 'msg' && (u.text || '').trim()) { addLog('tg', 'Telegram: nhận tin từ tài khoản đã ghép nối, chuyển cho agent.'); await agentAsk(u.text, 'tg'); }",
  "      if (u.type === 'msg' && ((u.text || '').trim() || u.photo)) {   // bản 5.90 fix133: anh gửi ảnh -> tải về, trợ lý xem ảnh\n" +
  "        addLog('tg', 'Telegram: nhận ' + (u.photo ? 'ảnh' : 'tin') + ' từ tài khoản đã ghép nối, chuyển cho agent.'); let im = [];\n" +
  "        if (u.photo) { const fl = await tgPhoto133(u.photo); if (fl) im = [fl]; else if (!(u.text || '').trim()) { chatPush('sol', 'Dạ em chưa tải được ảnh anh gửi, anh gửi lại giúp em hoặc nhắn bằng chữ nhé.', 'tg'); continue; } }\n" +
  "        await agentAsk(u.text || '', 'tg', im);\n      }");

// ---- (4) tự giải thích lỗi ----
rep("function tgNotify(kind, text) { if (db.settings.tgChat && db.settings['tgN_' + kind] !== false) { if (typeof voice36 === 'function') chatPush('sol', voice36(kind, text), 'tg'); else tgSend(text); } }",
  "function tgNotify(kind, text) { if (db.settings.tgChat && db.settings['tgN_' + kind] !== false) { if (typeof voice36 === 'function') chatPush('sol', voice36(kind, text), 'tg'); else tgSend(text); if (kind === 'err' && typeof explain133 === 'function') explain133(text, 'tg'); } }   // bản 5.90 fix133: lỗi -> trợ lý giải thích");
rep("  } catch (e) { addLog('loi', 'Tiện ích ' + name + ' (' + accName(acct) + '): ' + e.message); ti32Say(",
  "  } catch (e) { addLog('loi', 'Tiện ích ' + name + ' (' + accName(acct) + '): ' + e.message); try { explain133('Tiện ích ' + name + ' (' + accName(acct) + ') dừng vì lỗi: ' + e.message, 'tg', acct); } catch (e2) {} ti32Say(");
rep("  const res132 = [];   // bản 5.90 fix132", "  const res132 = [], err133 = [];   // bản 5.90 fix132 / fix133");
rep("res132.push(String(s.mo_ta || s.lenh) + ' → LỖI: ' + e.message); }", "res132.push(String(s.mo_ta || s.lenh) + ' → LỖI: ' + e.message); err133.push(String(s.mo_ta || s.lenh) + ': ' + e.message); }");
rep("  if (p.cont && typeof agentFollow132 === 'function') {", "  if (err133.length && !p.cont && src !== 'test') explain133('Việc anh giao bị lỗi: ' + err133.join(' | '), src);   // bản 5.90 fix133\n  if (p.cont && typeof agentFollow132 === 'function') {");
rep("async function tabDiag72(acct, id) { try { if (!id) return '';", "async function tabDiag72(acct, id) { try { if (!id) return ''; await shotTab133(acct, id);");   // bản 5.90 fix133: chụp ảnh trang lỗi cho trợ lý xem

// ---- thẻ Trợ lý thông minh ----
rep("  tgStatus41();\n}\n", "  tgStatus41();\n  try { init133(); } catch (e) { console.error(e); }   // bản 5.90 fix133\n}\n");

// ---- hướng dẫn cho não ----
rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)",
  "  '- (bản fix133) Trợ lý: anh chọn mô hình não ở Kết nối AI > Mô hình ChatGPT (mặc định Astra, suy luận Cao; hết hạn mức tự xuống Sol rồi Luna). Trợ lý tự xem số liệu / lỗi / tiến độ trước khi trả lời (xem_loi_gan_day, xem_tien_do, xem_so_lieu), nhớ cách anh gọi + điều anh dặn + lần anh sửa (thẻ \"Trợ lý thông minh\" ở Kết nối AI; lệnh xem_tri_nho, quen_tri_nho), việc hỏng thì tự nhắn giải thích lỗi do đâu (tắt được ở thẻ đó), xem được ảnh anh gửi qua Telegram, có bộ 50 câu kiểm tra (lệnh kiem_tra_tro_ly, hoặc nút ở thẻ).\\n' +\n" +
  "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");

rep('(bản 5.90 fix132)\\n', '(bản 5.90 fix133)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch133 OK');
