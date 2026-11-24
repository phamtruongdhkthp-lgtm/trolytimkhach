// fix62: thử vòng chọn lượt up (cắt nguyên văn từ app.html) — 1 bài, nhiều nhóm tới giờ cùng lúc
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const a = html.indexOf('    for (const j of jobs) {\n      const ua = j[1].acct');
const b = html.indexOf('    if (dirty) save();\n    if (!runJobs.length) return;', a);
if (a < 0 || b < 0) throw new Error('không cắt được đoạn chọn lượt');
const body = html.slice(a, b);
const UP73_SPACING_MS = 15 * 60000;
const pick = new Function('jobs', 'db', 'now', 'UP73_SPACING_MS', 'upFbLast590', 'upPostIdFromLink590',
  'const runJobs = []; const reserved = {}; let dirty = false; const upBusyAcct = new Set();\n' + body + '\nreturn runJobs;');
let ok = 0, bad = 0;
const t = (name, cond) => { console.log((cond ? 'OK  ' : 'SAI ') + name); cond ? ok++ : bad++; };
const now = Date.now();
const mk = n => Array.from({ length: n }, (_, i) => [{ id: 'P' }, { acct: 'main', target: { id: 'g' + i } }, { link: 'https://www.facebook.com/groups/' + i + '/posts/' + (100 + i) + '/', nextUpAt: 0 }]);
const fb = () => ({});
// 1) bài đã up 1 tiếng trước, 15 nhóm tới giờ -> chỉ 1 nhóm được up kỳ này
let r = pick(mk(15), { upLastPost73: { P: now - 3600e3 } }, now, UP73_SPACING_MS, fb, () => '');
t('đã up 1 tiếng trước, 15 nhóm tới giờ -> 1 lượt (thực tế ' + r.length + ')', r.length === 1);
// 2) chưa up lần nào -> 1 lượt
r = pick(mk(15), { upLastPost73: {} }, now, UP73_SPACING_MS, fb, () => '');
t('chưa up lần nào -> 1 lượt (thực tế ' + r.length + ')', r.length === 1);
// 3) vừa up 5 phút trước -> 0 lượt, các nhóm hẹn lại đúng mốc 15 phút
const jobs3 = mk(5);
r = pick(jobs3, { upLastPost73: { P: now - 300e3 } }, now, UP73_SPACING_MS, fb, () => '');
t('vừa up 5 phút trước -> 0 lượt (thực tế ' + r.length + ')', r.length === 0 && jobs3.every(j => j[2].nextUpAt === now - 300e3 + UP73_SPACING_MS));
// 4) 2 bài khác nhau -> mỗi bài 1 lượt
const j4 = mk(3).concat(mk(3).map(j => [{ id: 'Q' }, j[1], j[2]]));
r = pick(j4, { upLastPost73: { P: now - 3600e3, Q: now - 3600e3 } }, now, UP73_SPACING_MS, fb, () => '');
t('2 bài khác nhau -> 2 lượt (thực tế ' + r.length + ')', r.length === 2 && new Set(r.map(j => j[0].id)).size === 2);
console.log(ok + '/' + (ok + bad));
process.exit(bad ? 1 : 0);
