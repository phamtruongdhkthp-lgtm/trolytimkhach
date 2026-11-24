// fix137 (anh 14/11 tối, mục 33 + 34): sửa lỗi lặp toàn hệ thống + bot thông minh hơn.
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("// ---- Xếp lượt mới cho 1 bài từ cài đặt của nó", rd('p137_core.txt') + "// ---- Xếp lượt mới cho 1 bài từ cài đặt của nó");
rep("  xem_loi_gan_day: { mo_ta:", rd('p137_cmd.txt') + "  xem_loi_gan_day: { mo_ta:");
rep("'kiem_tra_tro_ly', 'xem_ho_so_tai_khoan'];", "'kiem_tra_tro_ly', 'xem_ho_so_tai_khoan', 'xem_up', 'nhan_tin_tai_khoan'];");
rep("'xem_tri_nho', 'xem_ho_so_tai_khoan'];", "'xem_tri_nho', 'xem_ho_so_tai_khoan', 'xem_up'];");

// (33a) vòng lặp "Tự gửi tiếp": cờ "Luna đang viết" (_auto) bị kẹt lại khi viết câu lỗi -> hàng tự gửi chờ mãi rồi bỏ, 5 phút lặp 1 lần (146 lần / ngày)
rep("    if (leadAcc(l) !== acc || l.gone116 || Date.now() - (l.createdAt || 0) > 3 * 864e5) continue;",
  "    if (leadAcc(l) !== acc || l.gone116 || Date.now() - (l.createdAt || 0) > 3 * 864e5) continue;\n" +
  "    if (l._auto !== undefined && Date.now() - (l.createdAt || 0) > 15 * 60000) delete l._auto;   // bản 5.90 fix137: cờ \"Luna đang viết\" kẹt lại (viết câu lỗi) -> bỏ cờ, không chờ mãi");
rep("  const q = auto116Leads(ACC); if (!q.length) return 0;\n  if (q.every(x => autoDayRec().n >= dayLim59(x))) return 0;",
  "  const q = auto116Leads(ACC); if (!q.length) return 0;\n  if (q.every(x => autoDayRec().n >= dayLim59(x))) return 0;\n" +
  "  const sig137 = q.map(x => x.id).sort().join(','), m137 = (autoDrain116.m137 = autoDrain116.m137 || {});   // bản 5.90 fix137: cùng nhóm khách vừa thử mà không gửi được gì -> 60 phút sau mới thử lại, không ghi nhật ký lặp\n" +
  "  if (m137[ACC] && m137[ACC].sig === sig137 && Date.now() - m137[ACC].at < 60 * 60000) return 0;\n" +
  "  const snap137 = q.map(x => (x.repliedAt || 0) + '|' + (x.dmAt || 0) + '|' + (x.dmTries || 0) + '|' + (x.autoTried ? 1 : 0)).join(',');");
rep("    sending = false; if (!scanning) stopCtl = null; autoQueue.length = 0;\n    if (r && STOP_STATES[r.stop])",
  "    sending = false; if (!scanning) stopCtl = null; autoQueue.length = 0;\n" +
  "    try { const snap2 = q.map(x => (x.repliedAt || 0) + '|' + (x.dmAt || 0) + '|' + (x.dmTries || 0) + '|' + (x.autoTried ? 1 : 0)).join(','); m137[ACC] = snap2 === snap137 ? { sig: sig137, at: Date.now() } : null; } catch (e) {}   // bản 5.90 fix137\n" +
  "    if (r && STOP_STATES[r.stop])");

// (33b) Up "không thấy ô bình luận" (90 / 133 lần): FB đổi nút Bình luận thành "Bình luận về bài viết của X, N bình luận" -> nút cũ không khớp; bấm xong mà vòng thử hết vẫn đi gõ chữ
rep("  const btn = [...document.querySelectorAll('[role=\"button\"]')].find(x => /^(Viết bình luận|Bình luận|Comment)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim()));\n  if (btn) { btn.click(); return 'clicked'; }\n  return 'nobox'; })()`;",
  "  const btn = [...document.querySelectorAll('[role=\"button\"]')].filter(vis).find(x => /^(Viết bình luận|Bình luận|Comment)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim()) || /^(Bình luận về bài viết|Viết bình luận|Comment on|Leave a comment)/i.test((x.getAttribute('aria-label') || '').trim()));   /* bản 5.90 fix137: nút Bình luận mới \"Bình luận về bài viết của X, N bình luận\" */\n  if (btn) { btn.scrollIntoView({ block: 'center' }); btn.click(); return 'clicked'; }\n  return 'nobox'; })()`;");
rep("    for (let k = 0; k < 3; k++) { f = await tabEval71(acct, tab, BUMP_FOCUS_JS).catch(() => 'error'); if (f === 'ok' || f === 'focused') break; await sleep(2000); }\n    if (f === 'nobox' || f === 'error') return upFail73(run, st, 'không thấy ô bình luận');",
  "    for (let k = 0; k < 4; k++) { f = await tabEval71(acct, tab, BUMP_FOCUS_JS).catch(() => 'error'); if (f === 'ok' || f === 'focused') break; await sleep(2500); }\n    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upFail73(run, st, 'không thấy ô bình luận' + (fd137 ? '. Đã lưu mẫu trang: ' + fd137 : '')); }   // bản 5.90 fix137: bấm nút mà vẫn không có ô -> dừng (trước đây vẫn đi gõ), lưu mẫu trang");
rep("    for (let k = 0; k < 3; k++) { f = await tabEval71(acct, tab, BUMP_FOCUS_JS).catch(() => 'error'); if (f === 'ok' || f === 'focused') break; await sleep(2000); }\n    if (f === 'nobox' || f === 'error') return upAcctFail73(run, st, 'không thấy ô bình luận');",
  "    for (let k = 0; k < 4; k++) { f = await tabEval71(acct, tab, BUMP_FOCUS_JS).catch(() => 'error'); if (f === 'ok' || f === 'focused') break; await sleep(2500); }\n    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upAcctFail73(run, st, 'không thấy ô bình luận' + (fd137 ? '. Đã lưu mẫu trang: ' + fd137 : '')); }   // bản 5.90 fix137");

// (33c) Messenger kẹt: tạm dừng tự nhắn tin theo tài khoản + không báo Telegram lặp
rep("const autoNeedD = l => autoFlag('autoDM', l) && dmNeed45(l) &&", "const autoNeedD = l => autoFlag('autoDM', l) && dmNeed45(l) && !(typeof dmPaused137 === 'function' && dmPaused137(leadAcc(l))) &&");
rep("  l.dmError = r.err; if (r.final) l.dmTries = 3;", "  l.dmError = r.err; if (r.final) l.dmTries = 3; try { dmStuck137(l, r.err); } catch (e) {}   // bản 5.90 fix137");

// (33d) "The operation was canceled" -> câu tiếng Việt
rep("async function tabEval71(acct, id, js) { const r = await tabApi71(acct, '/api/cdp/tabeval71', JSON.stringify({ id, js })); if (!r.ok) throw new Error(r.error || 'lỗi đọc tab'); return r.value; }",
  "async function tabEval71(acct, id, js) { const r = await tabApi71(acct, '/api/cdp/tabeval71', JSON.stringify({ id, js })); if (!r.ok) throw new Error(typeof cancel137 === 'function' ? cancel137(r.error || 'lỗi đọc tab') : (r.error || 'lỗi đọc tab')); return r.value; }   // bản 5.90 fix137: lỗi quá giờ dễ hiểu");

// (33e) phân tích gộp: JSON hỏng nhẹ -> sửa trước, chỉ phân tích lại từng bài khi sửa không được
rep("    const a = txt.indexOf('{'), z = txt.lastIndexOf('}'); j = JSON.parse(txt.slice(a, z + 1)); if (msgsB._fb48) j._weak = true;",
  "    const a = txt.indexOf('{'), z = txt.lastIndexOf('}'); try { j = JSON.parse(txt.slice(a, z + 1)); } catch (e137) { j = typeof fixJson103 === 'function' ? fixJson103(txt) : null; if (!j || !Array.isArray(j.bai)) throw e137; addLog('ai', 'Phân tích gộp ' + pds.length + ' bài: Luna trả JSON hỏng nhẹ, tool tự sửa được (không phải phân tích lại).', true); } if (msgsB._fb48) j._weak = true;   // bản 5.90 fix137");

// (34.2) Telegram gọn
rep("function tgNotify(kind, text) { if (db.settings.tgChat && db.settings['tgN_' + kind] !== false) { if (typeof voice36 === 'function') chatPush('sol', voice36(kind, text), 'tg'); else tgSend(text);",
  "function tgNotify(kind, text) { if (db.settings.tgChat && db.settings['tgN_' + kind] !== false) { if (kind === 'post' && typeof tgPost137Add === 'function') { tgPost137Add(text); return; } if (kind === 'err' && typeof tgErrDup137 === 'function' && tgErrDup137(text)) return;   /* bản 5.90 fix137: gộp tin đăng bài, lỗi trùng 3 giờ báo 1 lần */ if (typeof voice36 === 'function') chatPush('sol', voice36(kind, text), 'tg'); else tgSend(text);");

// (34.1) não: mô hình bị gạch TẠM (tài khoản hết lượt) vẫn tính là gói có; 1 lần chuyển ô Não từ Luna về Astra (Luna do em báo sai ở fix135)
rep("function gptNoModel48(id, model) { const i = gptInfo48()[id]; if (i && Array.isArray(i.models)) i.models = i.models.filter(m => m.id !== model); }",
  "function gptNoModel48(id, model) { const i = gptInfo48()[id]; if (i && Array.isArray(i.models)) { if (i.models.some(m => m.id === model)) { i.cut137 = i.cut137 || {}; i.cut137[model] = Date.now(); } i.models = i.models.filter(m => m.id !== model); } }   // bản 5.90 fix137: nhớ mô hình bị gạch tạm");
rep("function brainAvail135(m) { try { const K = keysOf('codex'); if (!K.length) return true; return K.some(id => gptCan48(keyAcct(id), m)); } catch (e) { return true; } }",
  "function brainAvail135(m) { try { const K = keysOf('codex'); if (!K.length) return true; return K.some(id => gptCan48(keyAcct(id), m) || !!(((gptInfo48()[keyAcct(id)] || {}).cut137 || {})[m])); } catch (e) { return true; } }   // bản 5.90 fix137: bị gạch tạm vì hết lượt vẫn là gói có");
rep("const brainModel133 = () => { const m = (db.settings || {}).brainModel133;",
  "const brainModel133 = () => { if (db.settings && !db.settings.brainMig137) { db.settings.brainMig137 = 1; if (db.settings.brainModel133 === 'gpt-6-luna') { db.settings.brainModel133 = 'gpt-6-astra'; try { addLog('caidat', 'Não Trợ lý: chuyển từ Luna về Astra (bản fix137 — fix135 đã báo nhầm \"gói chỉ có Luna\"; các tài khoản ChatGPT đều có Astra / Sol).'); } catch (e) {} } } const m = (db.settings || {}).brainModel133;");
rep("chatPush('tool', 'Anh ơi, các tài khoản ChatGPT đang đăng nhập đều là gói miễn phí, chỉ có mô hình Luna (chưa có ' + brainName133(brainModel133()) + ' / Sol), nên em làm trợ lý bằng Luna. Muốn em hiểu ý tốt hơn thì anh thêm 1 tài khoản ChatGPT Plus ở mục Kết nối AI, tool tự dùng tài khoản đó làm não.', lastSrc41 || 'tg');",
  "chatPush('tool', 'Anh ơi, các tài khoản ChatGPT đang đăng nhập chưa có mô hình ' + brainName133(brainModel133()) + ' nên em tạm làm trợ lý bằng ' + brainName133(used) + '.', lastSrc41 || 'tg');");
rep("'Các tài khoản ChatGPT đang đăng nhập chưa có ' + brainName133(brainModel133()) + ' (gói miễn phí chỉ có Luna) nên não đang dùng Luna; thêm 1 tài khoản ChatGPT Plus để não mạnh hơn. '",
  "'Các tài khoản ChatGPT đang đăng nhập chưa có ' + brainName133(brainModel133()) + ' nên não tạm dùng mô hình nhẹ hơn. '");

// (34.5) nhớ hội thoại dài hơn: 30 tin gần nhất (trước 20)
rep("  const C = chat41().slice(-80, -1), out = []; let take = 0;\n  for (let i = C.length - 1; i >= 0 && out.length < 20; i--) {", "  const C = chat41().slice(-160, -1), out = []; let take = 0;   // bản 5.90 fix137: nhớ 30 tin\n  for (let i = C.length - 1; i >= 0 && out.length < 30; i--) {");
rep("  return out.slice(-20);\n}\nfunction khachTim103", "  return out.slice(-30);\n}\nfunction khachTim103");

// (34.3/34.4) hướng dẫn não
rep("    '- Anh hỏi \"có lỗi gì không\", \"sao hỏng\"",
  "    '- (bản fix137) Hỏi về UP bài (\"up có chạy không\", \"sao up lỗi\") -> can_xem xem_up. Anh bảo tạm dừng / bật lại nhắn tin bằng 1 nick (\"Messenger nick Trường kẹt, dừng nhắn đi\", \"bật lại nhắn tin cho Trường\") -> nhan_tin_tai_khoan. Khi tool vừa báo cùng 1 lỗi lặp nhiều lần, chủ động đề xuất 1 cách xử lý có thật trong LỆNH (vd tạm dừng nhắn tin bằng nick đó) và hỏi anh.\\n' +\n" +
  "    '- Anh hỏi \"có lỗi gì không\", \"sao hỏng\"");
rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)",
  "  '- (bản fix137) Messenger của 1 tài khoản kẹt tải ở 3 khách liền trong 2 giờ thì tool tự tạm dừng nhắn tin bằng tài khoản đó 2 giờ (lệnh nhan_tin_tai_khoan để bật lại / tạm dừng). Xem tình trạng Up: lệnh xem_up. Telegram gộp tin đăng bài (20 phút hoặc 5 bài 1 tin), lỗi giống nhau 3 giờ báo 1 lần.\\n' +\n" +
  "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");
rep('(bản 5.90 fix136)\\n', '(bản 5.90 fix137)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch137 OK');
