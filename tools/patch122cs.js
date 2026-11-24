// fix122 phần C# (mục 26): /api/media126 tải ảnh / video của bài trang cá nhân (máy chủ ảnh Facebook fbcdn) về DataDir\dang-lai để đăng lại nguyên bản
'use strict';
const fs = require('fs'), path = require('path');
const p = path.join(process.argv[2], 'App.cs');
let s = fs.readFileSync(p, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const a = '\t\t\t\tcase "/api/img115":';
const ins =
'\t\t\t\tcase "/api/media126":   // bản 5.90 fix122: tải ảnh / video bài trang cá nhân (fbcdn) để đăng lại nguyên bản\n' +
'\t\t\t\t{\n\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
'\t\t\t\t\t\tDictionary<string, object> q126 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;\n' +
'\t\t\t\t\t\tstring u126 = (q126 != null && q126.ContainsKey("url")) ? Convert.ToString(q126["url"]) : "";\n' +
'\t\t\t\t\t\tstring k126 = (q126 != null && q126.ContainsKey("kind")) ? Convert.ToString(q126["kind"]) : "img";\n' +
'\t\t\t\t\t\tUri uu126;\n' +
'\t\t\t\t\t\tif (!Uri.TryCreate(u126, UriKind.Absolute, out uu126) || uu126.Scheme != "https") { SendJson(stream, Fail("Link ảnh / video không hợp lệ.")); break; }\n' +
'\t\t\t\t\t\tstring h126 = uu126.Host.ToLowerInvariant();\n' +
'\t\t\t\t\t\tif (!(h126.EndsWith(".fbcdn.net") || h126 == "fbcdn.net" || h126.EndsWith(".facebook.com"))) { SendJson(stream, Fail("Chỉ tải ảnh / video từ máy chủ của Facebook.")); break; }\n' +
'\t\t\t\t\t\tstring d126 = Path.Combine(DataDir, "dang-lai");\n\t\t\t\t\t\tDirectory.CreateDirectory(d126);\n' +
'\t\t\t\t\t\ttry { foreach (string old126 in Directory.GetFiles(d126)) { if ((DateTime.Now - File.GetLastWriteTime(old126)).TotalDays > 14) File.Delete(old126); } } catch { }\n' +
'\t\t\t\t\t\tstring ext126 = k126 == "video" ? ".mp4" : ".jpg";\n' +
'\t\t\t\t\t\tstring lp126 = uu126.AbsolutePath.ToLowerInvariant();\n' +
'\t\t\t\t\t\tif (k126 != "video") { if (lp126.EndsWith(".png")) ext126 = ".png"; else if (lp126.EndsWith(".webp")) ext126 = ".webp"; else if (lp126.EndsWith(".gif")) ext126 = ".gif"; }\n' +
'\t\t\t\t\t\tstring f126 = Path.Combine(d126, (k126 == "video" ? "video-" : "anh-") + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N").Substring(0, 6) + ext126);\n' +
'\t\t\t\t\t\tusing (WebClient wc126 = new WebClient()) { wc126.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"); wc126.DownloadFile(uu126, f126); }\n' +
'\t\t\t\t\t\tlong n126 = new FileInfo(f126).Length;\n' +
'\t\t\t\t\t\tif (n126 < (k126 == "video" ? 50000 : 3000) || n126 > 400L * 1024 * 1024) { try { File.Delete(f126); } catch { } SendJson(stream, Fail("File tải về không hợp lệ (" + n126 + " byte).")); break; }\n' +
'\t\t\t\t\t\tDictionary<string, object> r126 = Ok();\n\t\t\t\t\t\tr126["path"] = f126;\n\t\t\t\t\t\tr126["size"] = n126;\n\t\t\t\t\t\tSendJson(stream, r126);\n' +
'\t\t\t\t\t}\n\t\t\t\t\tcatch (Exception ex126)\n\t\t\t\t\t{\n\t\t\t\t\t\tSendJson(stream, Fail("Không tải được: " + ex126.Message));\n\t\t\t\t\t}\n\t\t\t\t\tbreak;\n\t\t\t\t}\n';
rep(a, ins + a);
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(p, s, 'utf8');
console.log('ok fix122 cs');
