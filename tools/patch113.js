// fix113 (mục 22, dọn mã an toàn — KHÔNG đổi tính năng): gỡ các hàm không còn chỗ nào gọi tới + bản bumpStopAcct71 cũ bị khai báo đè
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) bản bumpStopAcct71 đầu tiên: bị bản 5.72 (cùng thẻ script, khai báo sau) đè hoàn toàn -> không bao giờ chạy
rep("async function bumpStopAcct71(acct, kind) {\n  for (const c of camps41()) {\n    for (const it of c.items || []) {\n      if ((it.acct || 'main') !== acct) continue;\n      const s = (db.bump71 || {})[it.id]; if (s) s.on = false;\n    }\n    if (kind === 'checkpoint' && c.status === 'running' && (c.items || []).some(it => (it.acct || 'main') === acct)) c.status = 'paused';\n  }\n  save();\n  if (kind === 'checkpoint') showBanner('Facebook yêu cầu kiểm tra tài khoản (' + accName(acct) + '): đã dừng đẩy bài và đăng bài của tài khoản này.', 'severe');\n  else addLog('daybai', 'Tắt đẩy của tài khoản ' + accName(acct) + ': mất phiên đăng nhập, anh đăng nhập lại.');\n}\n", '');

// 2) hàm khai báo mà tên không xuất hiện ở bất kỳ đâu khác (kể cả onclick="...", chuỗi lệnh) -> mã chết
let removed = [], total = 0;
for (let pass = 0; pass < 3; pass++) {
  const lines = s.split('\n'); const kill = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(async\s+)?function\s+([A-Za-z0-9_$]+)\s*\(/); if (!m) continue;
    const name = m[2], re = new RegExp('(?<![A-Za-z0-9_$])' + name.replace(/\$/g, '\\$') + '(?![A-Za-z0-9_$])', 'g');
    if ((s.match(re) || []).length !== 1) continue;
    let depth = 0, j = i, started = false;
    for (; j < lines.length; j++) { for (const ch of lines[j]) { if (ch === '{') { depth++; started = true; } else if (ch === '}') depth--; } if (started && depth <= 0) break; }
    if (!started || depth !== 0 || j - i > 80) continue;   // không chắc điểm kết thúc -> để nguyên
    // dòng cuối phải kết thúc bằng } (có thể kèm chú thích) để chắc chắn cắt đúng
    if (!/}\s*(\/\/.*)?$/.test(lines[j])) continue;
    kill.push([i, j, name]);
  }
  if (!kill.length) break;
  const drop = new Set(); for (const [a, b, n] of kill) { for (let k = a; k <= b; k++) drop.add(k); removed.push(n); total += b - a + 1; }
  // bỏ luôn dòng chú thích ngay trên hàm (chỉ khi là dòng // riêng)
  for (const [a] of kill) { let k = a - 1; while (k >= 0 && /^\s*\/\/ /.test(lines[k]) && !drop.has(k) && a - k <= 2) { drop.add(k); k--; total++; } }
  s = lines.filter((_, k) => !drop.has(k)).join('\n');
}
console.log('gỡ ' + removed.length + ' hàm, ' + total + ' dòng: ' + removed.join(', '));
rep('(bản 5.90 fix112)\\n', '(bản 5.90 fix113)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix113');
