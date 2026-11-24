// So sánh 2 bản app.html theo từng khối cấp cao (function / const ... =), in khối thêm / bỏ / đổi kèm số dòng
'use strict';
const fs = require('fs');
const [a, b] = process.argv.slice(2).map(p => fs.readFileSync(p, 'utf8').split('\n'));
const blocks = lines => { const m = new Map(); let cur = null, start = 0, buf = [];
  const flush = () => { if (cur) { let k = cur, i = 2; while (m.has(k)) k = cur + '#' + i++; m.set(k, { start, text: buf.join('\n') }); } };
  lines.forEach((l, i) => { const mm = l.match(/^(?:async\s+)?function\s+([\w$]+)|^(?:const|let|var)\s+([\w$]+)\s*=/);
    if (mm) { flush(); cur = mm[1] || mm[2]; start = i + 1; buf = [l]; } else if (cur) buf.push(l); });
  flush(); return m; };
const A = blocks(a), B = blocks(b);
const add = [], del = [], chg = [];
for (const [k, v] of B) { if (!A.has(k)) add.push(k + ' @' + v.start + ' (' + v.text.split('\n').length + ' dòng)'); else if (A.get(k).text !== v.text) chg.push(k + ' @' + v.start + ' (' + A.get(k).text.split('\n').length + '→' + v.text.split('\n').length + ')'); }
for (const k of A.keys()) if (!B.has(k)) del.push(k);
console.log('THÊM ' + add.length + ':\n  ' + add.join('\n  '));
console.log('BỎ ' + del.length + ':\n  ' + del.join('\n  '));
console.log('ĐỔI ' + chg.length + ':\n  ' + chg.join('\n  '));
