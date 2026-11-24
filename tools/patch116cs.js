// fix116 phần C# (mục 1): cửa sổ giao diện bị đóng ngoài ý muốn (Edge cập nhật / Windows đóng / Edge văng) -> tự mở lại (3 lần, cách 5–10 giây)
'use strict';
const fs = require('fs'), path = require('path');
const p = path.join(process.argv[2], 'App.cs');
let s = fs.readFileSync(p, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep('\tprivate static DateTime byeAt = DateTime.MinValue;\n',
  '\tprivate static DateTime byeAt = DateTime.MinValue;\n' +
  '\tprivate static volatile string reopen116 = null;   // bản 5.90 fix116: lý do vừa tự mở lại cửa sổ (trang đọc 1 lần để ghi nhật ký + báo Telegram)\n' +
  '\tprivate static string edgeVer116 = "";\n');

// vòng mở lại
rep('\t\tif (OpenWindow(text) != null && WaitForBrowserWindow())\n\t\t{\n\t\t\tLog("Cửa sổ đã đóng, thoát.");',
  '\t\tedgeVer116 = EdgeVer116();\n' +
  '\t\tif (OpenWindow(text) != null && WaitForBrowserWindow())\n\t\t{\n' +
  '\t\t\t// bản 5.90 fix116 (mục 1): đóng bất thường (không có tín hiệu tắt từ trang, hoặc Edge đang cập nhật) -> mở lại, tối đa 3 lần liền\n' +
  '\t\t\tint n116 = 0; DateTime up116 = DateTime.UtcNow; Random rnd116 = new Random();\n' +
  '\t\t\twhile (true)\n\t\t\t{\n' +
  '\t\t\t\tstring why116 = Abnormal116();\n' +
  '\t\t\t\tif (why116 == null) break;\n' +
  '\t\t\t\tif ((DateTime.UtcNow - up116).TotalMinutes > 10) n116 = 0;\n' +
  '\t\t\t\tif (n116 >= 3) { Log("Cửa sổ giao diện bị đóng ngoài ý muốn lần thứ 4 liên tiếp (" + why116 + "): thôi không mở lại."); break; }\n' +
  '\t\t\t\tn116++;\n' +
  '\t\t\t\tLog("Cửa sổ giao diện bị đóng ngoài ý muốn (" + why116 + "): mở lại lần " + n116 + "/3.");\n' +
  '\t\t\t\tThread.Sleep(5000 + rnd116.Next(5000));\n' +
  '\t\t\t\treopen116 = why116; byeAt = DateTime.MinValue; lastSeen = DateTime.UtcNow; edgeVer116 = EdgeVer116();\n' +
  '\t\t\t\tif (OpenWindow(text) == null) { Log("Không mở lại được cửa sổ giao diện."); break; }\n' +
  '\t\t\t\tup116 = DateTime.UtcNow;\n' +
  '\t\t\t\tif (!WaitForBrowserWindow()) break;\n' +
  '\t\t\t}\n' +
  '\t\t\tLog("Cửa sổ đã đóng, thoát." + (byeAt > DateTime.UtcNow.AddSeconds(-60.0) ? " (anh bấm tắt)" : ""));');

// hàm kiểm
rep('\tprivate static bool WaitForBrowserWindow()\n',
  '\t// bản 5.90 fix116: phiên bản msedge.exe (Edge cập nhật xong thì đổi) + có new_msedge.exe = Edge đang cập nhật\n' +
  '\tprivate static string EdgeVer116()\n\t{\n' +
  '\t\ttry\n\t\t{\n' +
  '\t\t\tforeach (string b116 in new string[] { Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles) })\n\t\t\t{\n' +
  '\t\t\t\tstring e116 = Path.Combine(b116, "Microsoft\\\\Edge\\\\Application\\\\msedge.exe");\n' +
  '\t\t\t\tif (File.Exists(e116)) return FileVersionInfo.GetVersionInfo(e116).FileVersion + (File.Exists(Path.Combine(b116, "Microsoft\\\\Edge\\\\Application\\\\new_msedge.exe")) ? "+new" : "");\n' +
  '\t\t\t}\n\t\t}\n\t\tcatch { }\n\t\treturn "";\n\t}\n\n' +
  '\tprivate static string Abnormal116()\n\t{\n' +
  '\t\tstring v116 = EdgeVer116();\n' +
  '\t\tif (v116 != edgeVer116 || v116.EndsWith("+new")) return "Edge đang cập nhật nên Windows đóng mọi cửa sổ Edge";\n' +
  '\t\tif (byeAt > DateTime.UtcNow.AddSeconds(-60.0)) return null;   // trang gửi tín hiệu tắt = anh bấm X\n' +
  '\t\treturn "cửa sổ mất mà trang không gửi tín hiệu tắt (Windows đóng / Edge văng)";\n\t}\n\n' +
  '\tprivate static bool WaitForBrowserWindow()\n');

// trang đọc lý do mở lại (1 lần)
rep('\t\t\t\tif (text == "GET" && (text2 == "/" || text2.StartsWith("/?")))\n\t\t\t\t{\n\t\t\t\t\tSend(stream, 200, "text/html; charset=utf-8", page);\n\t\t\t\t\treturn;\n\t\t\t\t}\n',
  '\t\t\t\tif (text == "GET" && (text2 == "/" || text2.StartsWith("/?")))\n\t\t\t\t{\n' +
  '\t\t\t\t\tstring r116 = reopen116;\n' +
  '\t\t\t\t\tif (r116 != null && text2 == "/")   // bản 5.90 fix116: cửa sổ vừa được tự mở lại -> báo cho trang (giữ công tắc chạy bài như trước khi bị đóng)\n\t\t\t\t\t{\n' +
  '\t\t\t\t\t\treopen116 = null;\n' +
  '\t\t\t\t\t\tSend(stream, 200, "text/html; charset=utf-8", Encoding.UTF8.GetBytes(Encoding.UTF8.GetString(page).Replace("</head>", "<script>window.__REOPEN116=" + json.Serialize(r116) + ";</script>\\n</head>")));\n' +
  '\t\t\t\t\t\treturn;\n\t\t\t\t\t}\n' +
  '\t\t\t\t\tSend(stream, 200, "text/html; charset=utf-8", page);\n\t\t\t\t\treturn;\n\t\t\t\t}\n');
rep('\t\t\t\t\tbyeAt = DateTime.UtcNow;\n', '\t\t\t\t\tbyeAt = DateTime.UtcNow;   // bản 5.90 fix116: dùng để phân biệt anh bấm X với cửa sổ bị đóng ngoài ý muốn\n');
if (!/using System\.Diagnostics;/.test(s)) s = s.replace('using System.IO;\n', 'using System.IO;\nusing System.Diagnostics;\n');
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(p, s, 'utf8');
console.log('ok fix116 cs');
