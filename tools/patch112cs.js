// fix112 phần C#: /api/backup112/list, /api/restore112
'use strict';
const fs = require('fs'), path = require('path');
const p = path.join(process.argv[2], 'App.cs');
let s = fs.readFileSync(p, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const a = '\t\t\t\tcase "/api/arch111":';
if (s.split(a).length !== 2) throw new Error('anchor');
const ins =
'\t\t\t\tcase "/api/backup112/list":   // bản 5.90 fix112: danh sách bản sao lưu (mới nhất trước)\n' +
'\t\t\t\t{\n\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
'\t\t\t\t\t\tstring bd112 = Path.Combine(DataDir, "backups");\n\t\t\t\t\t\tList<object> L112 = new List<object>();\n' +
'\t\t\t\t\t\tif (Directory.Exists(bd112))\n\t\t\t\t\t\t{\n\t\t\t\t\t\t\tList<FileInfo> fi112 = new List<FileInfo>();\n' +
'\t\t\t\t\t\t\tforeach (string f in Directory.GetFiles(bd112, "data-*.json")) fi112.Add(new FileInfo(f));\n' +
'\t\t\t\t\t\t\tfi112.Sort((x, y) => y.LastWriteTime.CompareTo(x.LastWriteTime));\n' +
'\t\t\t\t\t\t\tforeach (FileInfo x in fi112) L112.Add(new Dictionary<string, object> { { "name", x.Name }, { "size", x.Length }, { "t", (long)(x.LastWriteTimeUtc - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds } });\n' +
'\t\t\t\t\t\t}\n\t\t\t\t\t\tDictionary<string, object> r112 = Ok();\n\t\t\t\t\t\tr112["files"] = L112;\n\t\t\t\t\t\tSendJson(stream, r112);\n' +
'\t\t\t\t\t}\n\t\t\t\t\tcatch (Exception ex112)\n\t\t\t\t\t{\n\t\t\t\t\t\tSendJson(stream, Fail(ex112.Message));\n\t\t\t\t\t}\n\t\t\t\t\tbreak;\n\t\t\t\t}\n' +
'\t\t\t\tcase "/api/restore112":   // bản 5.90 fix112: khôi phục data.json từ 1 bản sao lưu (sao lưu dữ liệu hiện tại trước)\n' +
'\t\t\t\t{\n\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
'\t\t\t\t\t\tDictionary<string, object> q112 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;\n' +
'\t\t\t\t\t\tstring fn112 = (q112 != null && q112.ContainsKey("file")) ? Convert.ToString(q112["file"]) : "";\n' +
'\t\t\t\t\t\tif (!Regex.IsMatch(fn112, "^data-[0-9A-Za-z-]+\\\\.json$")) { SendJson(stream, Fail("Tên bản sao lưu không hợp lệ.")); break; }\n' +
'\t\t\t\t\t\tstring bd112 = Path.Combine(DataDir, "backups");\n\t\t\t\t\t\tstring src112 = Path.Combine(bd112, fn112);\n' +
'\t\t\t\t\t\tif (!File.Exists(src112)) { SendJson(stream, Fail("Không thấy file " + fn112)); break; }\n' +
'\t\t\t\t\t\tstring head112;\n\t\t\t\t\t\tusing (StreamReader sr112 = new StreamReader(src112, Encoding.UTF8)) { char[] buf = new char[64]; int n = sr112.Read(buf, 0, 64); head112 = new string(buf, 0, n).TrimStart(); }\n' +
'\t\t\t\t\t\tif (!head112.StartsWith("{")) { SendJson(stream, Fail("File sao lưu hỏng (không phải dữ liệu tool).")); break; }\n' +
'\t\t\t\t\t\tlock (fileLock)\n\t\t\t\t\t\t{\n' +
'\t\t\t\t\t\t\tif (File.Exists(StateFile)) File.Copy(StateFile, Path.Combine(bd112, "data-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-truoc-khoi-phuc.json"), true);\n' +
'\t\t\t\t\t\t\tFile.Copy(src112, StateFile, true);\n\t\t\t\t\t\t}\n' +
'\t\t\t\t\t\tLog("Khôi phục dữ liệu từ bản sao lưu " + fn112 + ".");\n\t\t\t\t\t\tSendJson(stream, Ok());\n' +
'\t\t\t\t\t}\n\t\t\t\t\tcatch (Exception ex112)\n\t\t\t\t\t{\n\t\t\t\t\t\tSendJson(stream, Fail("Không khôi phục được: " + ex112.Message));\n\t\t\t\t\t}\n\t\t\t\t\tbreak;\n\t\t\t\t}\n';
s = s.replace(a, ins + a);
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(p, s, 'utf8');
console.log('ok fix112 cs');
