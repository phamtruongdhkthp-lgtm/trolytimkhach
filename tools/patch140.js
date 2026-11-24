// fix140 (anh 14/11, mục 38 a+b+c): quét UID nhanh hơn — chia nhóm theo số thành viên, 2 nhóm song song / tài khoản, nhớ chỗ đang đọc.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
// ---- app.html ----
{
  const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
  const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
  const a = 'async function uid78Group(acct, g, K) {', b = '\n// ===================== Bản 5.90 fix68/fix69';
  const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không thấy khối uid78Group');
  s = s.slice(0, i) + rd('p140_uid.txt') + s.slice(j);
  rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)",
    "  '- (bản fix140) Quét UID thành viên nhóm: nhiều tài khoản thì chia nhóm theo số thành viên (nhóm to chia trước cho tài khoản nhẹ nhất); mỗi tài khoản quét 2 nhóm song song; dừng / lỗi giữa chừng thì lần sau quét TIẾP từ chỗ đang đọc (nhớ 7 ngày, không ghi trùng UID). 1 nhóm chỉ do 1 tài khoản quét (danh sách thành viên đọc nối tiếp, không chia được).\\n' +\n" +
    "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");
  rep('(bản 5.90 fix139)\\n', '(bản 5.90 fix140)\\n', 2);
  fs.writeFileSync(f, s);
}
// ---- App.cs: đọc lại file UID đang ghi dở (chỉ trong Downloads\UID nhom, tên qua Uid78Name) ----
{
  const f = path.join(D, 'App.cs'); let s = fs.readFileSync(f, 'utf8'); const bom = s.charCodeAt(0) === 0xFEFF; if (bom) s = s.slice(1);
  const nl = s.includes('\r\n') ? '\r\n' : '\n'; s = s.replace(/\r\n/g, '\n');
  const a = '\t\t\t\tcase "/api/uid78/save":'; if (s.split(a).length !== 2) throw new Error('App.cs anchor');
  s = s.replace(a, () => `\t\t\t\tcase "/api/uid78/read":   // bản 5.90 fix140: đọc lại file UID đang quét dở để quét tiếp
\t\t\t\t\ttry
\t\t\t\t\t{
\t\t\t\t\t\tDictionary<string, object> r140 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
\t\t\t\t\t\tstring n140 = Uid78Name((r140 != null && r140.ContainsKey("name") && r140["name"] != null) ? r140["name"].ToString() : "");
\t\t\t\t\t\tif (n140 == null) { SendJson(stream, Fail("Tên file không hợp lệ.")); break; }
\t\t\t\t\t\tstring p140 = Path.Combine(Uid78Dir(), n140);
\t\t\t\t\t\tif (!File.Exists(p140)) { SendJson(stream, Fail("Không thấy file.")); break; }
\t\t\t\t\t\tif (new FileInfo(p140).Length > 60L * 1024 * 1024) { SendJson(stream, Fail("File quá lớn.")); break; }
\t\t\t\t\t\tDictionary<string, object> o140 = Ok(); o140["text"] = File.ReadAllText(p140, Encoding.UTF8); SendJson(stream, o140);
\t\t\t\t\t}
\t\t\t\t\tcatch (Exception ex140) { SendJson(stream, Fail(ex140.Message)); }
\t\t\t\t\tbreak;
` + a);
  fs.writeFileSync(f, (bom ? '﻿' : '') + s.replace(/\n/g, nl));
}
{
  const f = path.join(D, 'Properties', 'AssemblyInfo.cs'); let s = fs.readFileSync(f, 'utf8'); if (!s.includes('5.90.139.0')) throw new Error('version'); fs.writeFileSync(f, s.split('5.90.139.0').join('5.90.140.0'));
}
console.log('patch140 OK');
