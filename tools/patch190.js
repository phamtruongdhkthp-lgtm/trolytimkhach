// fix190 (anh 11/12 ảnh "⚠ Đọc lỗi lúc 20:36: Không hiểu yêu cầu: snap" ở Lịch phòng)
// Nguyên nhân: tool gọi sheet chuẩn ?action=snap, Apps Script (VERSION 2) chỉ hiểu "snapshot" -> chưa đọc được lịch lần nào.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (t, a, b, n = 1) => { const c = t.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); return t.split(a).join(b); };
{ const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8');
  t = rep(t, 'get184 = u184 + "?action=" + op184 + "&token="', 'get184 = u184 + "?action=" + (op184 == "snap" ? "snapshot" : op184) + "&token="');   // bản 5.90 fix190
  fs.writeFileSync(p, t); }
s = rep(s, '<b>Bản 5.90 fix189 · Tìm Khách FB</b>', '<b>Bản 5.90 fix190 · Tìm Khách FB</b>');
s = rep(s, "  '- (bản fix189) ", "  '- (bản fix190) Lịch phòng: sửa lỗi \"Không hiểu yêu cầu: snap\" — tool gọi sai tên lệnh đọc sheet chuẩn nên chưa đọc được lịch.\\n' +\n  '- (bản fix189) ");
s = rep(s, "ver: 'bản 5.90 fix189'", "ver: 'bản 5.90 fix190'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix189)' + bs + 'n', b = '(bản 5.90 fix190)' + bs + 'n'; if (s.split(a).length < 2) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.189.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.189.0').join('5.90.190.0')); }
console.log('patch190 OK');
