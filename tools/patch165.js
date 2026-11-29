// fix165 (anh 29/11, mục 74–78): dọn dẹp + tối ưu.
// 74) kiểm "tài khoản đang chạy" (mỗi 1 s) + bảng Đang chạy (mỗi 2 s) không còn lọc lại toàn bộ khách để đếm hàng chờ (không chỗ nào dùng) -> chỉ tính khi cần.
// 75) người hạng X: thu gọn sau 6 giờ (trước 1 ngày), chuyển sang file lưu trữ sau 2 ngày (trước 7), dọn mỗi 6 giờ (trước 20 giờ). Vẫn nhớ để không quét lại.
// 76) đối thủ do agent thêm giữ 14 ngày (trước 30). Chỉ mục link chống trùng giữ nguyên (an toàn, tránh bình luận trùng).
// 77) vòng vẽ 1–2 s (đồng hồ, thanh chạy, viền tài khoản, bảng Đang chạy, thanh tiến độ, lưới Tiện ích) không chạy trong luồng tài khoản ẩn và khi cửa sổ thu nhỏ.
// 78) xoá 15 hàm không còn gọi.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const HID = "((typeof LANE !== 'undefined' && LANE) || document.hidden)";

// ===== 74 =====
rep("pct: (($('gpPct') || {}).textContent || ''), send: sendQueue().length, scanCur:",
    "pct: (($('gpPct') || {}).textContent || ''), get send() { return sendQueue().length; }, scanCur:");
rep("function laneRows44() {\n  const all = sendQueueAll();\n",
    "function laneRows44() {\n  let all = null; const allQ = () => all || (all = sendQueueAll());   // bản 5.90 fix165: hàng chờ chỉ tính khi có chỗ hỏi\n");
rep("return { a, i, st, post, busy: !!(i.scanning || i.sending || post), q: all.filter(l => leadAcc(l) === a.id).length };",
    "return { a, i, st, post, busy: !!(i.scanning || i.sending || post), get q() { return allQ().filter(l => leadAcc(l) === a.id).length; } };");

// ===== 77 =====
rep("function acc148Tick() {\n  const els = document.querySelectorAll(ACC148_SEL);",
    "function acc148Tick() {\n  if " + HID + " return;   // bản 5.90 fix165\n  const els = document.querySelectorAll(ACC148_SEL);");
rep("function renderLanes44() {\n  if (LANE) return;", "function renderLanes44() {\n  if (LANE || document.hidden) return;   // bản 5.90 fix165");
rep("function clk103Tick() {\n  const t = document.getElementById('clk103t'); if (!t) return;",
    "function clk103Tick() {\n  if " + HID + " return;   // bản 5.90 fix165\n  const t = document.getElementById('clk103t'); if (!t) return;");
rep("function run112() {\n  const tb = $('statusStrip'); if (!tb) return;",
    "function run112() {\n  if " + HID + " return;   // bản 5.90 fix165\n  const tb = $('statusStrip'); if (!tb) return;");
rep("function ti74Live(force) {   // cập nhật lưới thẻ (đang chạy / tiến độ) mà không vẽ lại khung cài đặt đang gõ dở\n  const g = $('ti74Grid');",
    "function ti74Live(force) {   // cập nhật lưới thẻ (đang chạy / tiến độ) mà không vẽ lại khung cài đặt đang gõ dở\n  if (!force && " + HID + ") return;   // bản 5.90 fix165\n  const g = $('ti74Grid');");
rep("setInterval(() => { tick72(); try { updPostProg41(); } catch (e) { /* bỏ qua */ } }, 15000);",
    "setInterval(() => { tick72(); try { if (!document.hidden) updPostProg41(); } catch (e) { /* bỏ qua */ } }, 15000);   // bản 5.90 fix165: tick72 (lịch đăng) luôn chạy");
rep("function init148() { style148(); acc148Tick();",
    "document.addEventListener('visibilitychange', () => { if (document.hidden) return; try { acc148Tick(); clk103Tick(); run112(); renderLanes44(); } catch (e) { /* bỏ qua */ } });   // bản 5.90 fix165: hiện lại thì vẽ ngay\nfunction init148() { style148(); acc148Tick();");

// ===== 75 =====
rep("if (!force && Date.now() - (S.slim111At || 0) < 20 * 3600e3) return '';", "if (!force && Date.now() - (S.slim111At || 0) < 6 * 3600e3) return '';   // bản 5.90 fix165: 6 giờ dọn 1 lần");
rep("const now = Date.now(), D7 = now - 7 * 864e5, D30", "const now = Date.now(), D7 = now - 2 * 864e5, D30");
rep("const keep = [], move = [], D1 = now - 864e5, thin = [];", "const keep = [], move = [], D1 = now - 6 * 3600e3, thin = [];   // bản 5.90 fix165: thu gọn sau 6 giờ, chuyển lưu trữ sau 2 ngày (D7 nay = 2 ngày)");
rep("' người hạng X quá 1 ngày (bản đầy đủ cất ở file lưu trữ), '", "' người hạng X quá 6 giờ (bản đầy đủ cất ở file lưu trữ), '");
rep("' người hạng X cũ hơn 7 ngày sang file lưu trữ (vẫn nhớ để không quét lại)'", "' người hạng X cũ hơn 2 ngày sang file lưu trữ (vẫn nhớ để không quét lại)'");
rep("// Người hạng X (người bán / môi giới) cũ hơn 7 ngày:", "// Người hạng X (người bán / môi giới) cũ hơn 2 ngày (fix165; trước 7):");

// ===== 76 =====
rep("const cut = Date.now() - 30 * 864e5, n0 = L.length, b0 = JSON.stringify(L).length;", "const cut = Date.now() - 14 * 864e5, n0 = L.length, b0 = JSON.stringify(L).length;   // bản 5.90 fix165: 14 ngày");
rep("(bỏ người agent thêm quá 30 ngày, bỏ phần lý do)", "(bỏ người agent thêm quá 14 ngày, bỏ phần lý do)");
rep("người agent tự thêm được giữ 30 ngày,", "người agent tự thêm được giữ 14 ngày,");
rep("// mục 2: danh sách đối thủ gọn (tên + link; người agent thêm giữ 30 ngày)", "// mục 2: danh sách đối thủ gọn (tên + link; người agent thêm giữ 14 ngày — fix165)");

// ===== 78: xoá hàm không còn gọi =====
const DEAD = ['FEED_POST_JS', 'TI32_CMTS_JS', 'BUMP_DUP_JS', 'TI32_REPLYBTN_JS', 'PICK_MENTION_JS', 'distinctTargets41', 'd590Html', 'shuffle41', 'dayStr41', 'tail', 'apiP41', 'distinctPostIds41', 'distinctAccts41', 'startOfDay41', 'd590Val'];
let cut78 = 0;
for (const n of DEAD) {
  const hits = s.match(new RegExp('\\b' + n + '\\b', 'g')) || [];
  if (hits.length !== 1) throw new Error('hàm ' + n + ' còn ' + hits.length + ' chỗ');
  const at = s.search(new RegExp('(?:const|let|function)\\s+' + n + '\\b'));
  const st = s.lastIndexOf('\n', at) + 1;
  let end = -1;
  for (let p = s.indexOf(';', at); p > 0 && p - st < 20000; p = s.indexOf(';', p + 1)) {
    const chunk = s.slice(st, p + 1);
    try { new Function(chunk); const nl = s.indexOf('\n', p); const rest = s.slice(p + 1, nl); if (/^\s*(\/\/.*)?$/.test(rest)) { end = nl + 1; break; } } catch (e) { /* chưa trọn câu */ }
  }
  if (end < 0) throw new Error('không tách được ' + n);
  cut78 += end - st; s = s.slice(0, st) + s.slice(end);
}
console.log('xoá hàm thừa', cut78, 'ký tự');

// ===== phiên bản =====
rep("ver: 'bản 5.90 fix164'", "ver: 'bản 5.90 fix165'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix164)' + bs + 'n', b = '(bản 5.90 fix165)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.164.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.164.0').join('5.90.165.0')); }
console.log('patch165 OK');
