// fix179 (anh 05/12, mục 91): thanh "Gửi N tin đã duyệt" ở Quét khách chưa tách theo ngành
// Kết quả đọc lọc theo ngành đang xem (db.viewProfile) nhưng thanh gửi đếm + gửi tin đã duyệt của MỌI ngành.
// Sửa: thanh gửi chỉ đếm + chỉ gửi khách của ngành đang xem ("Tất cả hồ sơ" thì gửi hết); ghi thêm ngành khác còn bao nhiêu tin chờ.
// Các đường gửi khác (agent, tự gửi sau quét) giữ nguyên: sendApprovedRun() không truyền ngành = gửi hết như cũ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. hàm lọc theo ngành
rep("const sendQueue = () => sendQueueAll().filter(l => leadAcc(l) === ACC);",
  "const sendQueue = () => sendQueueAll().filter(l => leadAcc(l) === ACC);\n" +
  "// bản 5.90 fix179: thanh gửi theo ngành đang xem\n" +
  "const sendPf179 = () => (db.viewProfile && db.viewProfile !== 'all') ? db.viewProfile : 'all';\n" +
  "const inPf179 = (l, p) => !p || p === 'all' || (l.prof || '') === p || !!(l.profs && l.profs[p]);");

// 2. thanh gửi: chỉ đếm ngành đang xem + dòng ngành khác
rep("  const q = LANE ? sendQueue() : sendQueueAll(), unseen = db.leads.filter(l => autoTick(l) && !l.seenAt).length;\n  const nTpl = db.leads.filter(l => l.status === 'approved' && isTpl45(l) && (!LANE || leadAcc(l) === ACC)).length;",
  "  const p179 = sendPf179(), qAll179 = LANE ? sendQueue() : sendQueueAll(), q = qAll179.filter(l => inPf179(l, p179)), unseen = db.leads.filter(l => autoTick(l) && !l.seenAt && inPf179(l, p179)).length;   // bản 5.90 fix179\n" +
  "  const nTpl = db.leads.filter(l => l.status === 'approved' && isTpl45(l) && (!LANE || leadAcc(l) === ACC) && inPf179(l, p179)).length;\n" +
  "  const oth179 = {}; for (const l of qAll179) if (!inPf179(l, p179)) { const n = pfShort(profOf(l)); oth179[n] = (oth179[n] || 0) + 1; }\n" +
  "  const othN179 = Object.values(oth179).reduce((a, b) => a + b, 0);");
rep("    (nTpl ? ' · ' + nTpl + ' tin đã duyệt nhưng còn là câu mẫu: chờ AI viết lại (hoặc anh sửa câu) mới gửi' : '');",
  "    (nTpl ? ' · ' + nTpl + ' tin đã duyệt nhưng còn là câu mẫu: chờ AI viết lại (hoặc anh sửa câu) mới gửi' : '') +\n" +
  "    (othN179 ? ' · ngành khác còn ' + othN179 + ' tin chờ gửi (' + Object.keys(oth179).map(k => k + ' ' + oth179[k]).join(', ') + ')' : '');   // bản 5.90 fix179");

// 3. nút Gửi: chỉ ngành đang xem, hộp xác nhận ghi tên ngành
rep("  const all = LANE ? sendQueue() : sendQueueAll(); if (!all.length) return;",
  "  const p179 = sendPf179(), all = (LANE ? sendQueue() : sendQueueAll()).filter(l => inPf179(l, p179)); if (!all.length) return;   // bản 5.90 fix179");
rep("  if (!await ask('Gửi ' + all.length + ' phản hồi đã duyệt, mỗi khách cách nhau ' + gap + ' phút?\\n\\n' + (accs.length > 1",
  "  if (!await ask('Gửi ' + all.length + ' phản hồi đã duyệt ' + (p179 === 'all' ? 'của tất cả các ngành' : 'của ngành \"' + pfShort(pfById(p179)) + '\"') + ', mỗi khách cách nhau ' + gap + ' phút?\\n\\n' + (accs.length > 1");
rep("    if (a === ACC) sendApprovedRun();\n    else laneWin44(a).then(w => w.sendApprovedRun()).catch(e => toast(e.message));",
  "    if (a === ACC) sendApprovedRun(p179);\n    else laneWin44(a).then(w => w.sendApprovedRun(p179)).catch(e => toast(e.message));");
rep("async function sendApprovedRun() {", "async function sendApprovedRun(pf179) {   // bản 5.90 fix179: pf179 = ngành (bỏ trống = mọi ngành)");
rep("  const q = sendQueue(); if (!q.length) return;\n  const gap = numIn('sendGap', 7, 1, 240);",
  "  const q = sendQueue().filter(l => inPf179(l, pf179)); if (!q.length) return;\n  const gap = numIn('sendGap', 7, 1, 240);");

// 4. hướng dẫn + phiên bản
rep("  '- (bản fix178) ", "  '- (bản fix179) Quét khách: nút \"Gửi N tin đã duyệt\" chỉ tính và chỉ gửi khách của ngành đang chọn (chọn \"Tất cả hồ sơ\" thì gửi hết); dòng nhỏ báo ngành khác còn bao nhiêu tin chờ.\\n' +\n  '- (bản fix178) ");
rep("ver: 'bản 5.90 fix178'", "ver: 'bản 5.90 fix179'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix178)' + bs + 'n', b = '(bản 5.90 fix179)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.178.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.178.0').join('5.90.179.0')); }
console.log('patch179 OK');
