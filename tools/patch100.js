// fix100 (anh chốt 07/11): bộ đếm "khách" chỉ tính người từ 80 điểm trở lên (không tính hạng X / dưới 80).
// Thanh Quét từng ghi "267 khách" vì đếm cả hạng X (người đăng cho thuê bị loại) -> thực chất chỉ 3 khách >= 80 điểm.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// helper (khai báo hàm -> dùng được ở mọi chỗ)
rep('function progScanBars83() {',
  "function isKhach100(l) { return !!l && l.tier !== 'X' && (+l.score || 0) >= 80; }   // bản 5.90 fix100: \"khách\" = từ 80 điểm trở lên\n" +
  'function progScanBars83() {');
// thanh tiến trình Quét
rep("leads = (db.leads || []).filter(l => startAt && leadAcc(l) === a.id && (l.createdAt || 0) >= startAt).length;",
  "leads = (db.leads || []).filter(l => startAt && leadAcc(l) === a.id && (l.createdAt || 0) >= startAt && isKhach100(l)).length;");
// số "khách tiềm năng mới" khi quét (tổng kết nhóm / lượt quét) và khi dán tay
rep("    return { good: res.leads.filter(l => l.tier !== 'X').length, error: true };",
  "    return { good: res.leads.filter(isKhach100).length, error: true };");
rep("    if (l.tier !== 'X') good++;", "    if (isKhach100(l)) good++;", 2);

rep('(bản 5.90 fix99)\\n', '(bản 5.90 fix100)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix100');
