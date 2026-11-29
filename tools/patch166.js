// fix166 (anh 29/11 "Build toàn bộ", mục 79–83):
// 79) checkpoint / Facebook bắt xác nhận danh tính -> dừng Up, nhắn tin, bình luận (+ đăng bài như cũ) của RIÊNG tài khoản đó, báo Nhật ký + Telegram;
//     tài khoản khác vẫn chạy. Mở lại: nút "✓ Đã xử lý" ở trang Tài khoản hoặc lệnh mo_lai_tai_khoan_checkpoint.
// 80) trần tin nhắn tự gửi / ngày / tài khoản (mặc định 20, 0 = không giới hạn), ô cạnh "Gửi kèm tin nhắn riêng", lệnh tran_tin_nhan.
// 81) Chrome tài khoản rảnh 20 phút thì tạm đóng (trước 30; đúng như mục 65 đã duyệt). Cơ chế ngủ đã kiểm: có chạy.
// 83) trang Đăng bài: khối "Đăng lại từ trang cá nhân" hiện nhanh, thẻ bài phía dưới hiện sớm.
// (82 tách khách ra file riêng: KHÔNG làm — xem ghi chú trong memory.)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===================== 79: checkpoint theo tài khoản =====================
const CP = `// ===== bản 5.90 fix166: checkpoint / xác minh danh tính -> dừng RIÊNG tài khoản đó (Up, nhắn tin, bình luận, đăng bài); tài khoản khác vẫn chạy =====
const cp166 = () => ((db.settings = db.settings || {}).cpStop166 = db.settings.cpStop166 || {});
const cpStopped166 = acc => !!cp166()[acc || 'main'];
function cpHit166(acc, where) {
  acc = acc || 'main'; if (cpStopped166(acc)) return;
  cp166()[acc] = { at: Date.now(), where: where || '' }; save();
  const msg = 'Facebook yêu cầu xác minh (checkpoint) ở tài khoản ' + accName(acc) + (where ? ' lúc ' + where : '') + ': tool DỪNG Up, nhắn tin, bình luận và đăng bài của RIÊNG tài khoản này, các tài khoản khác vẫn chạy. Anh xử lý xong trên Facebook thì bấm "✓ Đã xử lý" ở trang Tài khoản (hoặc nhắn Telegram "mở lại tài khoản ' + accName(acc) + '").';
  addLog('loi', '⛔ ' + msg);
  try { showBanner(msg, 'severe'); } catch (e) { /* bỏ qua */ }
  try { if (db.settings.tgChat) chatPush('sol', 'Anh ơi, ' + msg, 'tg'); } catch (e) { /* bỏ qua */ }
}
function cpResume166(acc, by) {
  acc = acc || 'main'; if (!cpStopped166(acc)) return false;
  delete cp166()[acc]; save();
  addLog('caidat', 'Mở lại tài khoản ' + accName(acc) + ' sau checkpoint (' + (by || 'anh bấm Đã xử lý') + '): Up, nhắn tin, bình luận chạy lại. Bài đăng nào đã tự tắt vì checkpoint thì anh bật lại công tắc bài.');
  return true;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-cp166ok]'); if (!b) return;
  const id = b.dataset.cp166ok; if (cpResume166(id)) toast('Đã mở lại tài khoản ' + accName(id) + '.');
  try { renderAccounts(); } catch (er) { /* bỏ qua */ }
});
`;
rep('async function postAcctStop72(acct, kind) {', CP + 'async function postAcctStop72(acct, kind) {');
// đăng bài gặp checkpoint -> dừng cả việc khác của tài khoản
rep("  if (kind === 'checkpoint') {\n    showBanner('Facebook yêu cầu kiểm tra tài khoản (' + accName(acct) + '): đã dừng đẩy bài và đăng bài",
    "  if (kind === 'checkpoint') {\n    cpHit166(acct, 'đăng bài');   // bản 5.90 fix166\n    showBanner('Facebook yêu cầu kiểm tra tài khoản (' + accName(acct) + '): đã dừng đẩy bài và đăng bài");
// Up: checkpoint không dừng TOÀN BỘ nữa mà dừng riêng tài khoản
rep("function upSetStop73(reason, detail) {\n  db.settings = db.settings || {};",
    "function upSetStop73(reason, detail, acct) {\n  if (reason === 'checkpoint' && acct) { cpHit166(acct, 'Up bài' + (detail ? ' ở ' + detail : '')); return null; }   // bản 5.90 fix166: chỉ dừng tài khoản đó\n  db.settings = db.settings || {};");
rep("if (String(st.lastError).toLowerCase().includes('checkpoint')) upSetStop73('checkpoint', r.target.name || '');",
    "if (String(st.lastError).toLowerCase().includes('checkpoint')) upSetStop73('checkpoint', r.target.name || '', r.acct || 'main');", 2);
rep("if (g === 'checkpoint') { upSetStop73('checkpoint', run.target.name || ''); return { stop: 'checkpoint' }; }",
    "if (g === 'checkpoint') { upSetStop73('checkpoint', run.target.name || '', acct); return { stop: 'checkpoint' }; }", 2);
rep("if (gd === 'checkpoint') { upSetStop73('checkpoint', g.name || ''); return { err: 'checkpoint' }; }",
    "if (gd === 'checkpoint') { upSetStop73('checkpoint', g.name || '', acct); return { err: 'checkpoint' }; }");
rep("  const acct = run.acct || 'main';\n  if (upStop73()) return { stop: 'global-stop' };",
    "  const acct = run.acct || 'main';\n  if (upStop73()) return { stop: 'global-stop' };\n  if (cpStopped166(acct)) return { stop: 'cp166' };   // bản 5.90 fix166", 2);
rep("      for (const r of [cand.run]) {\n        const key = upMigrateRunState73(postId, r);",
    "      for (const r of [cand.run]) {\n        if (cpStopped166(r.acct || 'main')) continue;   // bản 5.90 fix166: tài khoản đang dừng vì checkpoint\n        const key = upMigrateRunState73(postId, r);");
rep("async function upAcctDiscover73(acct, groupId) {\n", "async function upAcctDiscover73(acct, groupId) {\n  if (cpStopped166(acct)) return { err: 'tài khoản đang dừng vì Facebook xác minh' };   // bản 5.90 fix166\n");
// bình luận + nhắn tin: chặn tài khoản đang dừng, gặp checkpoint thì dừng tài khoản
rep("async function postDM(l, text) { const r = await postDMRaw(l, text); if (r && r.ok) markContacted42(l, 'd'); return r; }\n",
    "async function postDM(l, text) { const r = await postDMRaw(l, text); if (r && r.ok) markContacted42(l, 'd'); return r; }\n" +
    "{ const pr0 = postReply, dm0 = postDM;   // bản 5.90 fix166: tài khoản đang dừng vì checkpoint -> không bình luận / nhắn tin\n" +
    "  postReply = async function (l, opts) { const a = leadAcc(l); if (cpStopped166(a)) return { stop: 'cp166' }; const r = await pr0(l, opts); if (r && r.stop === 'checkpoint') cpHit166(a, 'bình luận cho khách'); return r; };\n" +
    "  postDM = async function (l, text) { const a = leadAcc(l); if (cpStopped166(a)) return { stop: 'cp166' }; const r = await dm0(l, text); if (r && r.stop === 'checkpoint') cpHit166(a, 'nhắn tin cho khách'); return r; }; }\n");
rep("const STOP_STATES = { login:", "const STOP_STATES = { cp166: 'Tài khoản này đang DỪNG vì Facebook yêu cầu xác minh (checkpoint). Anh xử lý xong trên Facebook rồi bấm \"✓ Đã xử lý\" ở trang Tài khoản.', login:");
rep("const SCAN_STATE = { off:", "const SCAN_STATE = { cp166: 'Đang dừng vì checkpoint', off:");
// quét gặp checkpoint
rep("if (st && st.state === 'checkpoint') { await needWindow(); showBanner(STOP_STATES.checkpoint, 'severe'); stopReason = 'checkpoint'; return; }",
    "if (st && st.state === 'checkpoint') { cpHit166(ACC, 'quét nhóm'); await needWindow(); showBanner(STOP_STATES.checkpoint, 'severe'); stopReason = 'checkpoint'; return; }");
// Messenger bắt xác nhận danh tính
rep("  if (/đạt giới hạn về số tin nhắn đang chờ|", "  if (/xác nhận danh tính của bạn|chúng tôi cần xác nhận danh tính|confirm your identity/i.test(txt)) return 'verify';   // bản 5.90 fix166\n  if (/đạt giới hạn về số tin nhắn đang chờ|");
rep("if (['ok', 'pin', 'blocked', 'limit'].includes(v)) return v;", "if (['ok', 'pin', 'blocked', 'limit', 'verify'].includes(v)) return v;");
rep("  if (st === 'limit') {", "  if (st === 'verify') { const file = await saveDiag(); return { stop: 'checkpoint', err: 'Facebook yêu cầu xác nhận danh tính mới cho nhắn tin' + (file ? '. Mẫu trang: ' + file : '') }; }   // bản 5.90 fix166\n  if (st === 'limit') {");
// trang Tài khoản: trạng thái + nút Đã xử lý
rep("function accStatusCell517(r) {\n  return ",
    "function accStatusCell517(r) {\n  const cp = cpStopped166(r.a.id) ? cp166()[r.a.id] : null;   // bản 5.90 fix166\n  return (cp ? '<div class=\"l44-msg\" style=\"color:#fca5a5;font-weight:700\">⛔ Dừng vì Facebook xác minh từ ' + esc(fmtTime(cp.at)) + (cp.where ? ' (' + esc(cp.where) + ')' : '') + '</div>' : '') + ");
rep("  return '<div class=\"acc-btns589\">' + slot1 +",
    "  return '<div class=\"acc-btns589\">' + (cpStopped166(a.id) ? '<button class=\"btn sm pri\" data-cp166ok=\"' + a.id + '\" title=\"Đã xử lý xác minh trên Facebook: cho tài khoản chạy lại\">✓ Đã xử lý</button>' : '') + slot1 +");

// ===================== 80: trần tin nhắn / ngày =====================
rep("async function dmAfter45(l, why) {\n",
    "// bản 5.90 fix166: trần tin nhắn tự gửi mỗi ngày cho mỗi tài khoản (mặc định 20; 0 = không giới hạn)\n" +
    "const dmCap166 = () => { const v = parseInt((db.settings || {}).dmCap166, 10); return isNaN(v) ? 20 : Math.max(0, v); };\n" +
    "function dmDay166() { const S = db.settings = db.settings || {}, d = new Date().toDateString(); if (!S.dmDay166 || S.dmDay166.d !== d) S.dmDay166 = { d, n: {}, said: {} }; return S.dmDay166; }\n" +
    "async function dmAfter45(l, why) {\n" +
    "  { const a = leadAcc(l), cap = dmCap166(), D = dmDay166(); if (cap > 0 && (D.n[a] || 0) >= cap) { if (!D.said[a]) { D.said[a] = 1; save(); addLog('duyet', accName(a) + ' đã tự nhắn ' + cap + ' tin hôm nay (trần mỗi ngày): tool ngừng tự nhắn tin bằng tài khoản này tới hết ngày, khách giữ lại để nhắn sau, bình luận vẫn chạy. Đổi trần ở ô \"tối đa … tin/ngày\" cạnh \"Gửi kèm tin nhắn riêng\".'); } return { err: 'đã đủ ' + cap + ' tin nhắn hôm nay của ' + accName(a), limit: true }; } }   // bản 5.90 fix166\n");
rep("  if (r.ok) { l.dmAt = Date.now(); l.dm = r.text || text; delete l.dmError; addLog('duyet', 'Đã nhắn tin cho ' + (l.author || '?') + ' (' + why + ').');",
    "  if (r.ok) { { const D = dmDay166(), a = leadAcc(l); D.n[a] = (D.n[a] || 0) + 1; }   /* bản 5.90 fix166 */ l.dmAt = Date.now(); l.dm = r.text || text; delete l.dmError; addLog('duyet', 'Đã nhắn tin cho ' + (l.author || '?') + ' (' + why + ').');");
rep('<input type="checkbox" id="sendWithDM"> Gửi kèm tin nhắn riêng</label>',
    '<input type="checkbox" id="sendWithDM"> Gửi kèm tin nhắn riêng</label>' +
    '<label style="margin:0;font-weight:400;display:flex;align-items:center;gap:6px" title="Mỗi tài khoản tự nhắn tối đa bao nhiêu tin một ngày (0 = không giới hạn). Facebook giới hạn tin nhắn gửi người lạ nên để 15–20.">tối đa <input type="text" id="dmCap166" inputmode="numeric" style="width:46px;margin:0;padding:2px 6px"> tin/ngày/tài khoản</label>');
rep("  if ($('sendWithDM')) $('sendWithDM').checked = dmWith45();",
    "  if ($('sendWithDM')) $('sendWithDM').checked = dmWith45();\n  if ($('dmCap166')) $('dmCap166').value = dmCap166();   // bản 5.90 fix166");
rep("$('sendWithDM').addEventListener('change', async e => {",
    "$('dmCap166').addEventListener('change', e => { const v = parseInt(e.target.value, 10); db.settings.dmCap166 = isNaN(v) ? 20 : Math.max(0, Math.min(200, v)); e.target.value = db.settings.dmCap166; save(); toast(db.settings.dmCap166 ? 'Mỗi tài khoản tự nhắn tối đa ' + db.settings.dmCap166 + ' tin/ngày.' : 'Không giới hạn số tin nhắn mỗi ngày.'); });   // bản 5.90 fix166\n" +
    "$('sendWithDM').addEventListener('change', async e => {");

// ===================== lệnh agent + hướng dẫn =====================
rep("  xem_loi_gan_day: { mo_ta:",
    "  mo_lai_tai_khoan_checkpoint: { mo_ta: 'MỞ LẠI tài khoản đang bị tool dừng vì Facebook xác minh (checkpoint) sau khi anh đã xử lý xong trên Facebook: Up, nhắn tin, bình luận chạy lại. tham_so: {tai_khoan: \"tên\" hoặc \"tat_ca\"}', run: async a => {   // bản 5.90 fix166\n" +
    "    const r = ag35Accs(/^(tất cả|tat ca|tat_ca|all|mọi)/i.test(String(a.tai_khoan || '').trim()) ? 'tat_ca' : a.tai_khoan); if (r.err) return r.err;\n" +
    "    const done = r.ids.filter(id => cpResume166(id, 'lệnh Telegram'));\n" +
    "    const still = Object.keys(cp166()).map(accName);\n" +
    "    return (done.length ? 'Đã mở lại ' + done.map(accName).join(', ') + '.' : 'Tài khoản đó không bị dừng vì checkpoint.') + (still.length ? ' Còn đang dừng: ' + still.join(', ') + '.' : '');\n" +
    "  } },\n" +
    "  tran_tin_nhan: { mo_ta: 'ĐẶT trần số tin nhắn tool TỰ gửi cho khách mỗi ngày, tính riêng từng tài khoản (mặc định 20). tham_so: {so: số (0 = không giới hạn)}', run: async a => {   // bản 5.90 fix166\n" +
    "    const v = parseInt(a.so, 10); if (isNaN(v)) return 'Hiện tại: tối đa ' + (dmCap166() || 'không giới hạn') + ' tin/ngày/tài khoản. Hôm nay: ' + (Object.entries(dmDay166().n).map(([k, n]) => accName(k) + ' ' + n).join(', ') || 'chưa nhắn tin nào') + '.';\n" +
    "    db.settings.dmCap166 = Math.max(0, Math.min(200, v)); save(); if ($('dmCap166')) $('dmCap166').value = db.settings.dmCap166;\n" +
    "    addLog('caidat', 'Trần tin nhắn tự gửi: ' + (db.settings.dmCap166 || 'không giới hạn') + ' tin/ngày/tài khoản (theo lệnh Telegram).');\n" +
    "    return db.settings.dmCap166 ? 'Đã đặt: mỗi tài khoản tự nhắn tối đa ' + db.settings.dmCap166 + ' tin/ngày.' : 'Đã bỏ giới hạn số tin nhắn mỗi ngày.';\n" +
    "  } },\n" +
    "  xem_loi_gan_day: { mo_ta:");
rep("  '- (bản fix162) Nhắn tin khách:",
    "  '- (bản fix166) Facebook bắt xác minh (checkpoint / xác nhận danh tính) ở 1 tài khoản: tool dừng Up, nhắn tin, bình luận, đăng bài của RIÊNG tài khoản đó, báo anh; anh xử lý xong thì bấm \"✓ Đã xử lý\" ở trang Tài khoản hoặc lệnh mo_lai_tai_khoan_checkpoint. Trần tin nhắn tự gửi mỗi ngày mỗi tài khoản (mặc định 20, ô cạnh \"Gửi kèm tin nhắn riêng\"): lệnh tran_tin_nhan.\\n' +\n" +
    "  '- (bản fix162) Nhắn tin khách:");

// ===================== 83: Đăng bài hiện sớm thẻ bài =====================
rep("function anim152F(st, c) {   // bản 5.90 fix152: hệ số thời gian (nhỏ = nhanh)\n",
    "function anim166Top(t) {   // bản 5.90 fix166: khối \"Đăng lại từ trang cá nhân\" tính như thấp 4 lần -> thẻ bài phía dưới hiện sớm\n" +
    "  const k = document.getElementById('rp126card'); if (!k || !k.offsetParent) return t;\n" +
    "  const r = k.getBoundingClientRect(); if (t <= r.top) return t;\n" +
    "  return t >= r.bottom ? t - r.height * 0.75 : r.top + (t - r.top) * 0.25;\n" +
    "}\n" +
    "function anim152F(st, c) {   // bản 5.90 fix152: hệ số thời gian (nhỏ = nhanh)\n" +
    "  if (c && c.closest && c.closest('#rp126card')) return 0.2;   // bản 5.90 fix166\n");
rep("let start = st.t0 + st.f * (150 + Math.max(0, r.top - st.oy) * 1.1",
    "let start = st.t0 + st.f * (150 + Math.max(0, anim166Top(r.top) - st.oy) * 1.1");

// ===================== phiên bản =====================
rep("ver: 'bản 5.90 fix165'", "ver: 'bản 5.90 fix166'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix165)' + bs + 'n', b = '(bản 5.90 fix166)' + bs + 'n'; rep(a, b, 2); }
// khối Đăng lại vẽ lại muộn (tài khoản tải xong) -> hiện ngay tại chỗ, không xếp hàng sau thẻ bài
{
  const a = "    if (start < now) { start = Math.max(now, st.late + 60 * fx); st.late = start; }\n";
  const b = "    st.prev = start; st.rowTop = rr.top; if (start > st.late) st.late = start;\n";
  const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0 || j - i > 600 || s.split(a).length !== 2) throw new Error('anim chain');
  const mid = s.slice(i, j + b.length);
  s = s.slice(0, i) + "    const re166 = start < now && c.closest && c.closest('#rp126card');   // bản 5.90 fix166: khối Đăng lại vẽ lại muộn -> hiện ngay, không xếp sau thẻ bài\n    if (re166) start = now; else {\n" + mid + "    }\n" + s.slice(j + b.length);
}
fs.writeFileSync(f, s);

// ===================== 81: C# Chrome ngủ sau 20 phút =====================
{ const p = path.join(D, 'Cdp.cs'); let t = fs.readFileSync(p, 'utf8'); const a = '\t\tif (idle >= 30)\n'; if (t.split(a).length !== 2) throw new Error('Cdp idle'); fs.writeFileSync(p, t.replace(a, '\t\tif (idle >= 20)   // bản 5.90 fix166: rảnh 20 phút thì tạm đóng (trước 30)\n')); }
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.165.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.165.0').join('5.90.166.0')); }
console.log('patch166 OK');
