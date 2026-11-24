// In diff từng dòng (- cũ / + mới) cho các khối được nêu tên; khối mới hoàn toàn in nguyên văn
'use strict';
const fs = require('fs');
const [pa, pb, ...names] = process.argv.slice(2);
const get = (lines, name) => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let|var)\\s+' + name + '\\s*=').test(l)); if (i < 0) return null;
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=/.test(lines[j])) j++; return { at: i + 1, lines: lines.slice(i, j) }; };
const A = fs.readFileSync(pa, 'utf8').split('\n'), B = fs.readFileSync(pb, 'utf8').split('\n');
const diff = (x, y) => { const n = x.length, m = y.length, d = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = x[i] === y[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const out = []; let i = 0, j = 0; while (i < n && j < m) { if (x[i] === y[j]) { i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) out.push('- ' + x[i++]); else out.push('+ ' + y[j++]); }
  while (i < n) out.push('- ' + x[i++]); while (j < m) out.push('+ ' + y[j++]); return out; };
for (const nm of names) { const a = get(A, nm), b = get(B, nm);
  console.log('==== ' + nm + (b ? ' @' + b.at : ' (đã bỏ)'));
  if (!a && b) console.log(b.lines.join('\n')); else if (a && !b) console.log('(bỏ)'); else console.log(diff(a.lines, b.lines).join('\n')); }
