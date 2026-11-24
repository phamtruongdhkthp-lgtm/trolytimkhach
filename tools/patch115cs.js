// fix115 phần C# (mục 23): Chrome riêng "gemini" (1 tài khoản Google dùng chung) được mở trang https ngoài Facebook
// (Google tìm kiếm, Gemini, 5 bài báo). Các Chrome tài khoản Facebook vẫn CHỈ mở được Facebook như cũ.
// + /api/img115: lưu ảnh Gemini (data: base64 hoặc link ảnh googleusercontent) vào DataDir\anh-gemini
'use strict';
const fs = require('fs'), path = require('path');
const p = path.join(process.argv[2], 'App.cs');
let s = fs.readFileSync(p, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) hàm kiểm: chỉ hồ sơ "gemini", chỉ https
rep('\tprivate static bool AllowedScanUrl(string url)\n',
  '\t// bản 5.90 fix115: Chrome riêng "gemini" (tạo ảnh + tìm Google + đọc bài báo) mở được mọi trang https; Chrome Facebook thì không\n' +
  '\tprivate static bool Web115(Cdp c, string url)\n\t{\n' +
  '\t\tif (c == null || c.Profile != "gemini" || string.IsNullOrEmpty(url) || url.Length > 3000) return false;\n' +
  '\t\tUri u115;\n\t\treturn Uri.TryCreate(url, UriKind.Absolute, out u115) && u115.Scheme == "https";\n\t}\n\n' +
  '\tprivate static bool AllowedScanUrl(string url)\n');

// 2) /api/cdp/start
rep('\t\t\t\t\tif (text15 != "" && !AllowedScanUrl(text15))\n', '\t\t\t\t\tif (text15 != "" && !AllowedScanUrl(text15) && !Web115(cdp, text15))   // bản 5.90 fix115\n');
// 3) tabopen71 / tabnav72
rep('\t\t\t\t\t\tif (!url71.StartsWith("https://www.facebook.com/"))\n', '\t\t\t\t\t\tif (!url71.StartsWith("https://www.facebook.com/") && !Web115(cdp, url71))   // bản 5.90 fix115\n');
rep('\t\t\t\t\t\tif (!url72.StartsWith("https://www.facebook.com/"))\n', '\t\t\t\t\t\tif (!url72.StartsWith("https://www.facebook.com/") && !Web115(cdp, url72))   // bản 5.90 fix115\n');

// 4) /api/img115
const a = '\t\t\t\tcase "/api/arch111":';
const ins =
'\t\t\t\tcase "/api/img115":   // bản 5.90 fix115: lưu ảnh Gemini tạo để đăng bài\n' +
'\t\t\t\t{\n\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
'\t\t\t\t\t\tDictionary<string, object> q115 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;\n' +
'\t\t\t\t\t\tstring dat115 = (q115 != null && q115.ContainsKey("data")) ? Convert.ToString(q115["data"]) : "";\n' +
'\t\t\t\t\t\tstring url115 = (q115 != null && q115.ContainsKey("url")) ? Convert.ToString(q115["url"]) : "";\n' +
'\t\t\t\t\t\tbyte[] b115 = null; string ext115 = ".png";\n' +
'\t\t\t\t\t\tif (dat115.StartsWith("data:image/"))\n\t\t\t\t\t\t{\n' +
'\t\t\t\t\t\t\tint c115 = dat115.IndexOf(",");\n' +
'\t\t\t\t\t\t\tif (c115 > 0) { if (dat115.Substring(0, c115).Contains("jpeg") || dat115.Substring(0, c115).Contains("jpg")) ext115 = ".jpg"; else if (dat115.Substring(0, c115).Contains("webp")) ext115 = ".webp"; b115 = Convert.FromBase64String(dat115.Substring(c115 + 1)); }\n' +
'\t\t\t\t\t\t}\n' +
'\t\t\t\t\t\telse if (url115.StartsWith("https://"))\n\t\t\t\t\t\t{\n' +
'\t\t\t\t\t\t\tUri uu115 = new Uri(url115); string h115 = uu115.Host.ToLowerInvariant();\n' +
'\t\t\t\t\t\t\tif (!(h115.EndsWith(".googleusercontent.com") || h115.EndsWith(".gstatic.com") || h115.EndsWith(".google.com"))) { SendJson(stream, Fail("Link ảnh không thuộc Google.")); break; }\n' +
'\t\t\t\t\t\t\tusing (WebClient wc115 = new WebClient()) { wc115.Headers.Add("User-Agent", "Mozilla/5.0"); b115 = wc115.DownloadData(url115); }\n' +
'\t\t\t\t\t\t}\n' +
'\t\t\t\t\t\tif (b115 == null || b115.Length < 5000) { SendJson(stream, Fail("Không lấy được ảnh (dữ liệu ảnh trống).")); break; }\n' +
'\t\t\t\t\t\tif (b115.Length > 3 && b115[0] == 0xFF && b115[1] == 0xD8) ext115 = ".jpg"; else if (b115.Length > 3 && b115[0] == 0x89 && b115[1] == 0x50) ext115 = ".png";\n' +
'\t\t\t\t\t\tstring d115 = Path.Combine(DataDir, "anh-gemini");\n\t\t\t\t\t\tDirectory.CreateDirectory(d115);\n' +
'\t\t\t\t\t\ttry { foreach (string old115 in Directory.GetFiles(d115)) { if ((DateTime.Now - File.GetLastWriteTime(old115)).TotalDays > 30) File.Delete(old115); } } catch { }\n' +
'\t\t\t\t\t\tstring f115 = Path.Combine(d115, "anh-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N").Substring(0, 4) + ext115);\n' +
'\t\t\t\t\t\tFile.WriteAllBytes(f115, b115);\n' +
'\t\t\t\t\t\tDictionary<string, object> r115 = Ok();\n\t\t\t\t\t\tr115["path"] = f115;\n\t\t\t\t\t\tr115["size"] = b115.Length;\n\t\t\t\t\t\tSendJson(stream, r115);\n' +
'\t\t\t\t\t}\n\t\t\t\t\tcatch (Exception ex115)\n\t\t\t\t\t{\n\t\t\t\t\t\tSendJson(stream, Fail("Không lưu được ảnh: " + ex115.Message));\n\t\t\t\t\t}\n\t\t\t\t\tbreak;\n\t\t\t\t}\n';
rep(a, ins + a);
if (!/using System\.Net;/.test(s)) s = s.replace('using System.IO;\n', 'using System.IO;\nusing System.Net;\n');
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(p, s, 'utf8');
console.log('ok fix115 cs');
