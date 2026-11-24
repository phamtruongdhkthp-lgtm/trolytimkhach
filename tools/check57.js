// Kiểm tra bản fix57: bộ đếm "chưa có link" bỏ bài cũ; bài có khách ưu tiên lấy link; khách thiếu link không bị khoá vĩnh viễn
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dataPath] = process.argv.slice(2);
const html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix57', (html.match(/\(bản 5\.90 fix57\)\\n/g) || []).length === 2);
const fn = name => { const i = L.findIndex(l => l.startsWith('function ' + name + '(') || l.startsWith('async function ' + name + '(')); if (i < 0) return ''; let j = i + 1; while (j < L.length && !/^\}/.test(L[j])) j++; return L.slice(i, j + 1).join('\n'); };
const line = s => L.find(l => l.startsWith(s)) || '';
// 1) bộ đếm trên dữ liệu thật của anh (chỉ đọc)
const h57 = new Function(line('const oldSkip57') + '\n' + line('const needLink57') + '\nreturn { oldSkip57, needLink57 };')();
if (dataPath && fs.existsSync(dataPath)) {
  const db = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^﻿/, ''));
  const R = db.readLog || [], noUrl = R.filter(r => !r.url), need = R.filter(h57.needLink57), old = R.filter(r => !r.url && h57.oldSkip57(r));
  console.log('  dữ liệu thật: ' + R.length + ' bài, ' + noUrl.length + ' không có link -> ' + need.length + ' bài cần link chưa có + ' + old.length + ' bài cũ bỏ qua');
  ck('dữ liệu thật: bài cũ bỏ qua không còn tính là "chưa có link"', need.length + old.length === noUrl.length && need.length < noUrl.length && old.length >= 44);
}
ck('bộ đếm + bộ lọc + xuất file + tóm tắt cuối lượt đều dùng needLink57', /miss\.length \? '<b style="color:#ffb547">' \+ miss\.length \+ ' bài cần link chưa có/.test(html) && html.includes("(f === 'nolink' && needLink57(x.r))") && html.includes("L.filter(needLink57).length + ' bài cần link chưa có") && html.includes('miss57 = scanned.filter(needLink57).length'));
// 2) mở khoá khách bị kẹt "chưa có link"
const relink = new Function(fn('relink57') + '\nreturn relink57;')();
const x1 = { postUrl: 'u', autoTried: true, autoError: 'bình luận: chưa có link bài — tool sẽ tự lấy lại ...' }; relink(x1);
ck('khách kẹt vì chưa có link: có link rồi thì mở lại tự gửi', x1.autoTried === false && !x1.autoError && x1.autoPending51 === true);
const x2 = { postUrl: 'u', autoTried: true, autoError: 'nhắn tin: người này không nhận tin nhắn từ người lạ' }; relink(x2);
ck('khách lỗi vì lý do khác: giữ nguyên (không gửi lại)', x2.autoTried === true && !x2.autoPending51);
const x3 = { postUrl: 'u', autoTried: true, autoDone: 'bình luận', autoError: 'chưa có link' }; relink(x3);
ck('khách đã được gửi rồi: không gửi lại', x3.autoTried === true && !x3.autoPending51);
const x4 = { postUrl: 'u', waitLink57: 1 }; relink(x4);
ck('khách đang chờ link: có link là xếp lại', !x4.waitLink57 && x4.autoPending51 === true);
ck('setPostUrl gọi relink57 cho mọi khách được gắn link', fn('setPostUrl').includes('x.postUrl = url; relink57(x);') && fn('setPostUrl').includes('relink57(l)'));
const aa = fn('autoAct');
ck('autoAct: chưa có link thì chưa thử (không đánh dấu đã thử, không tính lượt/giãn cách)', /^async function autoAct\(l\) \{\n[^\n]*\n  if \(!l\.postUrl\) \{\n[^\n]*\n    return \{\};\n  \}/.test(aa));
// 3) ưu tiên lấy link
ck('feed: bài khớp chủ đề lấy link trước, trần riêng 100; bài lạc đề tối đa 30', html.includes('const order57 = roundPosts.filter(rel57).concat(roundPosts.filter(p => !rel57(p)));') && html.includes("(r57 ? (c.linkRel57 || 0) >= 100 : (c.linkTry532 || 0) >= 30)) continue;"));
ck('cuối nhóm: bài đọc trên feed có khách -> lấy link ngay (không tính trần) và xếp tự gửi', html.includes('const u57 = await grabLink532(p, w);') && html.includes("['S', 'A', 'B'].includes(l.tier)).map(key57)") && html.includes('autoQueue.push(l);\n            } else addLog'));
ck('chỉ chờ agent khi có bài khớp chủ đề, tối đa 90 giây', html.includes('relNo57.length && Date.now() - t57 < 90000'));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
