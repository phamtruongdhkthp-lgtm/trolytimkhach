// fix162 (anh 28/11, mục 70): Facebook "Bạn đã đạt giới hạn về số tin nhắn đang chờ" (nhắn người chưa kết bạn, giới hạn 24 giờ).
// Trước: tool không đọc được -> báo "Messenger đang tải mãi", dừng 2 giờ rồi thử lại, đụng giới hạn mãi.
// Nay: nhận ra thông báo -> dừng tự nhắn tin của RIÊNG tài khoản đó 24 giờ, không tính là lỗi của khách (khách giữ lại để nhắn sau),
// báo 1 lần ở Nhật ký + Telegram. Lệnh "bật lại nhắn tin cho <tài khoản>" vẫn bật lại được.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

const RE = String.raw`/đạt giới hạn về số tin nhắn đang chờ|Số yêu cầu bạn có thể gửi trong 24 giờ|reached the limit (on|for) (the number of )?(pending messages|message requests)|limit (on|to) (the number of )?message requests/i`;
// 1) đọc trang: trạng thái 'limit'
rep("  if (!b) {\n    if (/mã PIN|nhập mã|", "  if (" + RE.replace(/\\/g, '\\\\') + ".test(txt)) return 'limit';   // bản 5.90 fix162: Facebook giới hạn tin nhắn chờ 24 giờ\n  if (!b) {\n    if (/mã PIN|nhập mã|");
// 2) chờ ô gõ: 'limit' là kết quả chắc chắn, không chờ thêm
rep("if (['ok', 'pin', 'blocked'].includes(v)) return v;", "if (['ok', 'pin', 'blocked', 'limit'].includes(v)) return v;");
// 3) trả lỗi giới hạn (không thử cách khác)
rep("  if (st === 'blocked') return { err: 'người này không nhận tin nhắn từ người lạ' };",
  "  if (st === 'limit') { const file = await saveDiag(); return { err: 'Facebook báo tài khoản đã đạt giới hạn số tin nhắn đang chờ trong 24 giờ (nhắn cho người chưa kết bạn)' + (file ? '. Mẫu trang: ' + file : ''), limit: true }; }   // bản 5.90 fix162\n" +
  "  if (st === 'blocked') return { err: 'người này không nhận tin nhắn từ người lạ' };");
// 4) dmAfter45: đang nghỉ vì giới hạn -> không mở Messenger; đụng giới hạn -> nghỉ 24 giờ, không trừ lượt thử của khách
rep("async function dmAfter45(l, why) {\n",
  "async function dmAfter45(l, why) {\n" +
  "  { const a162 = leadAcc(l); if (dmLimited162(a162) && dmPaused137(a162)) return { err: accName(a162) + ' đang nghỉ nhắn tin tới ' + hhmm(dmLim162()[a162]) + ' (Facebook giới hạn tin nhắn chờ 24 giờ)', limit: true }; }   // bản 5.90 fix162\n");
rep("  const r = await postDM(l, text);\n  if (r.stop) return r;\n  if (r.ok && r.already) {",
  "  const r = await postDM(l, text);\n  if (r.stop) return r;\n" +
  "  if (r.limit) { l.dmTries = Math.max(0, (l.dmTries || 1) - 1); delete l.dmTriedAt; l.dmError = r.err; dmLimitHit162(l, r.err); return { err: r.err, limit: true }; }   // bản 5.90 fix162: không phải lỗi của khách\n" +
  "  if (r.ok && r.already) {");
rep("const dmPaused137 = acc => (dmPause137()[acc || 'main'] || 0) > Date.now();\n",
  "const dmPaused137 = acc => (dmPause137()[acc || 'main'] || 0) > Date.now();\n" +
  "// bản 5.90 fix162: Facebook giới hạn tin nhắn chờ (người chưa kết bạn) -> nghỉ nhắn tin bằng tài khoản đó 24 giờ\n" +
  "const dmLim162 = () => ((db.settings = db.settings || {}).dmLimit162 = db.settings.dmLimit162 || {});\n" +
  "const dmLimited162 = acc => (dmLim162()[acc || 'main'] || 0) > Date.now();\n" +
  "function dmLimitHit162(l, err) {\n" +
  "  const acc = leadAcc(l) || 'main'; if (dmLimited162(acc) && dmPaused137(acc)) return;\n" +
  "  const until = Date.now() + 24 * 3600e3; dmLim162()[acc] = until; dmPause137()[acc] = Math.max(dmPause137()[acc] || 0, until); save();\n" +
  "  const when = hhmm(until) + ' ngày ' + new Date(until).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });\n" +
  "  addLog('loi', 'Facebook báo ' + accName(acc) + ' đã ĐẠT GIỚI HẠN số tin nhắn đang chờ (nhắn cho người chưa kết bạn, tính theo 24 giờ): tool NGHỈ tự nhắn tin bằng tài khoản này tới ' + when + ' (bình luận vẫn chạy, khách chưa nhắn được giữ lại để nhắn sau). Lúc gặp: ' + (l.author || '?') + '.');\n" +
  "  if (db.settings.tgChat) chatPush('sol', 'Anh ơi, Facebook báo nick ' + accName(acc) + ' đã chạm giới hạn tin nhắn gửi người lạ trong 24 giờ, nên em cho nick này nghỉ nhắn tin tới ' + when + ' (bình luận vẫn chạy). Cố gửi tiếp dễ bị Facebook hạn chế nặng hơn. Muốn em nhắn lại sớm thì anh bảo \"bật lại nhắn tin cho ' + accName(acc) + '\".', 'tg');\n" +
  "}\n");
// 5) lệnh bật lại: xoá cả mốc giới hạn
rep("    for (const id of r.ids) { if (on) delete dmPause137()[id]; else dmPause137()[id] = Date.now() + h * 3600e3; }",
  "    for (const id of r.ids) { if (on) { delete dmPause137()[id]; delete dmLim162()[id]; } else dmPause137()[id] = Date.now() + h * 3600e3; }");
// 6) hướng dẫn agent
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix162) Nhắn tin khách: khi Facebook báo \"đạt giới hạn số tin nhắn đang chờ\" (nhắn người chưa kết bạn quá nhiều trong 24 giờ), tool tự cho tài khoản đó nghỉ nhắn tin 24 giờ (bình luận vẫn chạy, khách giữ lại để nhắn sau) và báo anh; bật lại sớm bằng lệnh nhan_tin_tai_khoan bat=true.\\n' +\n  '- Mã PIN Messenger (mục");

// phiên bản
rep("ver: 'bản 5.90 fix161'", "ver: 'bản 5.90 fix162'");
{ const a = '(bản 5.90 fix161)' + '\\' + 'n', b = '(bản 5.90 fix162)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.161.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.161.0').join('5.90.162.0')); }
console.log('patch162 OK');
