// fix141 (anh 15/11): bảng "Google Translate (Vietnamese | English)" hiện ở góc trái màn hình desktop mỗi khi mở 1 Chrome tài khoản.
// Cờ --disable-features=Translate / --disable-translate (fix114) Chrome bản mới không còn nghe -> tắt dịch ngay trong hồ sơ Chrome (Default\Preferences) trước khi mở.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const ed = (file, fn) => { const p = path.join(D, file); let s = fs.readFileSync(p, 'utf8'); const bom = s.charCodeAt(0) === 0xFEFF; if (bom) s = s.slice(1); const nl = s.includes('\r\n') ? '\r\n' : '\n'; s = s.replace(/\r\n/g, '\n'); s = fn(s); fs.writeFileSync(p, (bom ? '﻿' : '') + s.replace(/\n/g, nl)); };
const once = (s, a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('khớp ' + c + ' lần: ' + a.slice(0, 80)); return s.replace(a, () => b); };
ed('Cdp.cs', s => {
  s = once(s, '\t\t\tDirectory.CreateDirectory(Dir);\n', '\t\t\tDirectory.CreateDirectory(Dir);\n\t\t\tTranslateOff141(Dir);   // bản 5.90 fix141: tắt bảng Google Translate trong hồ sơ Chrome\n');
  s = once(s, '\tpublic string TabShot133(string targetId)', `\t// bản 5.90 fix141: Chrome bản mới bỏ qua --disable-translate -> ghi thẳng vào hồ sơ: không hỏi dịch, chặn dịch tiếng Việt / tiếng Anh
\tprivate static void TranslateOff141(string profileDir)
\t{
\t\ttry
\t\t{
\t\t\tstring d = Path.Combine(profileDir, "Default");
\t\t\tDirectory.CreateDirectory(d);
\t\t\tstring p = Path.Combine(d, "Preferences");
\t\t\tDictionary<string, object> pr = File.Exists(p) ? (json.DeserializeObject(File.ReadAllText(p, Encoding.UTF8)) as Dictionary<string, object>) : null;
\t\t\tif (pr == null) { if (File.Exists(p)) return; pr = new Dictionary<string, object>(); }
\t\t\tDictionary<string, object> tr = pr.ContainsKey("translate") ? (pr["translate"] as Dictionary<string, object>) : null;
\t\t\tif (tr == null) { tr = new Dictionary<string, object>(); pr["translate"] = tr; }
\t\t\tbool same = tr.ContainsKey("enabled") && tr["enabled"] is bool && !(bool)tr["enabled"];
\t\t\ttr["enabled"] = false;
\t\t\tList<object> bl = new List<object>(); if (pr.ContainsKey("translate_blocked_languages") && pr["translate_blocked_languages"] is object[] arr) bl.AddRange(arr);
\t\t\tforeach (string lg in new[] { "vi", "en" }) if (!bl.Contains(lg)) { bl.Add(lg); same = false; }
\t\t\tpr["translate_blocked_languages"] = bl.ToArray();
\t\t\tif (same) return;
\t\t\tFile.WriteAllText(p, json.Serialize((object)pr), new UTF8Encoding(false));
\t\t}
\t\tcatch { }
\t}
\tpublic string TabShot133(string targetId)`);
  return s;
});
ed('app.html', s => { const a = '(bản 5.90 fix140)' + '\\' + 'n', b = '(bản 5.90 fix141)' + '\\' + 'n'; if (s.split(a).length !== 3) throw new Error('ver'); return s.split(a).join(b); });
ed('Properties/AssemblyInfo.cs', s => { if (!s.includes('5.90.140.0')) throw new Error('version'); return s.split('5.90.140.0').join('5.90.141.0'); });
console.log('patch141 OK');
