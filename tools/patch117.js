// fix117 (mục 22, đợt 1 — anh chốt làm từng đợt nhỏ): gỡ 3 khối giao diện cũ đã giấu mà không còn mã nào cần
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (startMark, endMark) => { const a = s.indexOf(startMark); if (a < 0 || s.indexOf(startMark, a + 1) >= 0) throw new Error('mốc đầu không duy nhất: ' + startMark.slice(0, 80)); const b = s.indexOf(endMark, a); if (b < 0) throw new Error('không thấy mốc cuối: ' + endMark.slice(0, 80)); s = s.slice(0, a) + s.slice(b + endMark.length); };

// 1) thẻ Tổng quan kiểu cũ (4 ô số liệu, giấu từ fix98 khi đổi sang lưới kính) + 4 dòng mã ghi số vào thẻ đó
cut('  <div class="card" hidden>\n    <div class="ov-head">', '      <div class="stat"><span>Đã trả lời hôm nay:</span><b class="c-s" id="ovToday">0 câu</b></div>\n    </div>\n  </div>\n');
rep("  $('ovGroups').textContent = G.length + ' nhóm';\n  $('ovLeads').textContent = L.filter(l => l.tier !== 'X').length + ' khách';\n  $('ovPending').textContent = pending.length + ' khách';\n  $('ovToday').textContent = L.filter(l => l.repliedAt && sameDay(l.repliedAt, Date.now())).length + ' câu';\n", '');
// 2) nút "▶ Quét nhóm" cũ bị giấu ở Tổng quan
rep('  <div style="text-align:center;margin:18px 0 0" hidden>\n    <button class="btn pri" style="padding:12px 40px;font-size:15px" data-goto="nhom">▶ Quét nhóm</button>\n  </div>\n', '');
// 3) dòng ghi chú cũ "Bản 5.86 (đợt 1)…" bị giấu ở Hồ sơ sản phẩm
cut('<p class="hint" hidden>Bản 5.86 (đợt 1): đã xong chỉ-nhắn-riêng', 'chưa chặn trong đợt này.</p>');

for (const id of ['ovGroups', 'ovLeads', 'ovPending', 'ovToday']) if (new RegExp('(?<![A-Za-z0-9_-])' + id + '(?![A-Za-z0-9_-])').test(s)) throw new Error('còn chỗ dùng ' + id);
rep('(bản 5.90 fix116)\\n', '(bản 5.90 fix117)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix117');
