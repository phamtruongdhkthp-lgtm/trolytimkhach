// fix111 phần C#: /api/arch111 (file lưu trữ), lỗi đọc trang ghi rõ (Cdp), Codex lỗi không ghi lặp, tự dọn diag/backups cũ
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const edit = (file, pairs) => { const p = path.join(dir, file); let s = fs.readFileSync(p, 'utf8'); const crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
  for (const [a, b, n = 1] of pairs) { const c = s.split(a).length - 1; if (c !== n) throw new Error(file + ' khớp ' + c + ' (cần ' + n + '): ' + a.slice(0, 90)); s = s.split(a).join(b); }
  if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(p, s, 'utf8'); };

// ---- Cdp.cs: lỗi trang ghi rõ nội dung + dòng/cột + đầu đoạn mã ----
edit('Cdp.cs', [
  ['\t\t\tthrow new Exception("Lỗi khi đọc trang: " + ((dictionary2 != null && dictionary2.ContainsKey("text")) ? dictionary2["text"] : "không rõ"));',
   '\t\t\tthrow new Exception("Lỗi khi đọc trang: " + ExDesc111(dictionary2, expression));   // bản 5.90 fix111'],
  ['\t\t\tthrow new Exception("Lỗi khi đọc tab: " + ((dictionary2 != null && dictionary2.ContainsKey("text")) ? dictionary2["text"] : "không rõ"));',
   '\t\t\tthrow new Exception("Lỗi khi đọc tab: " + ExDesc111(dictionary2, expression));   // bản 5.90 fix111'],
]);
{ // thêm hàm ExDesc111 vào cuối lớp Cdp
  const p = path.join(dir, 'Cdp.cs'); let s = fs.readFileSync(p, 'utf8'); const i = s.lastIndexOf('}'); if (i < 0) throw new Error('Cdp.cs');
  const fn = '\r\n\t// bản 5.90 fix111: nội dung lỗi trang đầy đủ (trước chỉ ghi "Uncaught")\r\n' +
    '\tpublic static string ExDesc111(Dictionary<string, object> d, string expression)\r\n\t{\r\n\t\ttry\r\n\t\t{\r\n' +
    '\t\t\tif (d == null) return "không rõ";\r\n' +
    '\t\t\tstring t = d.ContainsKey("text") ? Convert.ToString(d["text"]) : "";\r\n' +
    '\t\t\tstring desc = "";\r\n' +
    '\t\t\tif (d.ContainsKey("exception") && d["exception"] is Dictionary<string, object> ex)\r\n\t\t\t{\r\n' +
    '\t\t\t\tdesc = ex.ContainsKey("description") ? Convert.ToString(ex["description"]) : (ex.ContainsKey("value") ? Convert.ToString(ex["value"]) : "");\r\n\t\t\t}\r\n' +
    '\t\t\tif (desc.Length > 0) { int nl = desc.IndexOf(\'\\n\'); if (nl > 0) desc = desc.Substring(0, nl); }\r\n' +
    '\t\t\tstring pos = (d.ContainsKey("lineNumber") ? " dòng " + d["lineNumber"] : "") + (d.ContainsKey("columnNumber") ? " cột " + d["columnNumber"] : "");\r\n' +
    '\t\t\tstring head = System.Text.RegularExpressions.Regex.Replace(expression ?? "", "\\\\s+", " ").Trim();\r\n' +
    '\t\t\tif (head.Length > 70) head = head.Substring(0, 70) + "…";\r\n' +
    '\t\t\treturn (t + (desc.Length > 0 ? " " + desc : "")).Trim() + pos + " — mã: " + head;\r\n' +
    '\t\t}\r\n\t\tcatch\r\n\t\t{\r\n\t\t\treturn "không rõ";\r\n\t\t}\r\n\t}\r\n';
  s = s.slice(0, i).replace(/\s*$/, '') + fn + '}\r\n'; fs.writeFileSync(p, s, 'utf8');
}

// ---- App.cs ----
edit('App.cs', [
  // Codex lỗi: cùng nội dung thì 1 giờ ghi 1 lần
  ['\t\t\t\t\t\tLog("Codex lỗi: " + dictionary6["error"]);',
   '\t\t\t\t\t\tstring ce111 = Convert.ToString(dictionary6["error"]) + "|" + func("acct");\n\t\t\t\t\t\tif (ce111 != codexErr111 || (DateTime.Now - codexErrAt111).TotalMinutes > 60) { codexErr111 = ce111; codexErrAt111 = DateTime.Now; Log("Codex lỗi (" + func("acct") + "): " + dictionary6["error"]); }   // bản 5.90 fix111: không ghi lặp'],
  // CDP lỗi: ghi nội dung, không ghi cả đống dòng stack
  ['\t\t\t\t\t\tLog("CDP eval lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex);',
   '\t\t\t\t\t\tLog("CDP eval lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex.Message);   // bản 5.90 fix111'],
  ['\t\t\t\t\t\tLog("CDP navigate lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex7);',
   '\t\t\t\t\t\tLog("CDP navigate lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex7.Message);   // bản 5.90 fix111'],
  // dọn file cũ lúc mở tool
  ['\t\tWindowGuard590.Start();',
   '\t\tnew Thread((ThreadStart)delegate { try { Thread.Sleep(60000); Cleanup111(); } catch { } }) { IsBackground = true }.Start();   // bản 5.90 fix111\n\t\tWindowGuard590.Start();'],
  // /api/arch111: nối người hạng X cũ vào file lưu trữ theo tháng
  ['\t\t\t\tcase "/api/sheet96":',
   '\t\t\t\tcase "/api/arch111":   // bản 5.90 fix111: lưu trữ người hạng X cũ (mỗi dòng 1 JSON), file theo tháng trong thư mục archive\n' +
   '\t\t\t\t{\n\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
   '\t\t\t\t\t\tDictionary<string, object> q111 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;\n' +
   '\t\t\t\t\t\tobject[] rows111 = (q111 != null && q111.ContainsKey("rows")) ? (q111["rows"] as object[] ?? (q111["rows"] as System.Collections.ArrayList)?.ToArray()) : null;\n' +
   '\t\t\t\t\t\tstring nm111 = (q111 != null && q111.ContainsKey("name")) ? Regex.Replace(Convert.ToString(q111["name"]), "[^a-z0-9-]", "") : "";\n' +
   '\t\t\t\t\t\tif (rows111 == null || nm111.Length == 0) { SendJson(stream, Fail("Thiếu dữ liệu lưu trữ.")); break; }\n' +
   '\t\t\t\t\t\tstring d111 = Path.Combine(DataDir, "archive");\n\t\t\t\t\t\tDirectory.CreateDirectory(d111);\n' +
   '\t\t\t\t\t\tstring f111 = Path.Combine(d111, nm111 + "-" + DateTime.Now.ToString("yyyy-MM") + ".jsonl");\n' +
   '\t\t\t\t\t\tStringBuilder sb111 = new StringBuilder();\n\t\t\t\t\t\tforeach (object row in rows111) sb111.Append(json.Serialize(row)).Append(\'\\n\');\n' +
   '\t\t\t\t\t\tFile.AppendAllText(f111, sb111.ToString(), new UTF8Encoding(false));\n' +
   '\t\t\t\t\t\tLog("Lưu trữ " + rows111.Length + " mục vào " + f111);\n' +
   '\t\t\t\t\t\tDictionary<string, object> r111 = Ok();\n\t\t\t\t\t\tr111["n"] = rows111.Length;\n\t\t\t\t\t\tr111["file"] = f111;\n\t\t\t\t\t\tSendJson(stream, r111);\n' +
   '\t\t\t\t\t}\n\t\t\t\t\tcatch (Exception ex111)\n\t\t\t\t\t{\n\t\t\t\t\t\tSendJson(stream, Fail("Không ghi được file lưu trữ: " + ex111.Message));\n\t\t\t\t\t}\n\t\t\t\t\tbreak;\n\t\t\t\t}\n' +
   '\t\t\t\tcase "/api/sheet96":'],
  ['\tprivate static void Log(string msg)\n',
   '\tprivate static string codexErr111 = "";\n\tprivate static DateTime codexErrAt111 = DateTime.MinValue;\n' +
   '\t// bản 5.90 fix111: tự dọn mẫu trang chẩn đoán (diag-*.html) và bản sao lưu cũ hơn 30 ngày (luôn giữ 5 bản sao lưu mới nhất)\n' +
   '\tprivate static void Cleanup111()\n\t{\n\t\tint n = 0;\n\t\tDateTime old = DateTime.Now.AddDays(-30);\n' +
   '\t\ttry\n\t\t{\n\t\t\tstring ld = Path.Combine(DataDir, "logs");\n\t\t\tif (Directory.Exists(ld)) foreach (string f in Directory.GetFiles(ld, "diag-*")) { try { if (File.GetLastWriteTime(f) < old) { File.Delete(f); n++; } } catch { } }\n\t\t}\n\t\tcatch { }\n' +
   '\t\ttry\n\t\t{\n\t\t\tstring bd = Path.Combine(DataDir, "backups");\n\t\t\tif (Directory.Exists(bd))\n\t\t\t{\n\t\t\t\tList<string> fs = new List<string>(Directory.GetFiles(bd));\n\t\t\t\tfs.Sort((a, b) => File.GetLastWriteTime(b).CompareTo(File.GetLastWriteTime(a)));\n' +
   '\t\t\t\tfor (int i = 5; i < fs.Count; i++) { try { if (File.GetLastWriteTime(fs[i]) < old) { File.Delete(fs[i]); n++; } } catch { } }\n\t\t\t}\n\t\t}\n\t\tcatch { }\n' +
   '\t\tif (n > 0) Log("Dọn tự động: xoá " + n + " file mẫu trang / sao lưu cũ hơn 30 ngày.");\n\t}\n' +
   '\tprivate static void Log(string msg)\n'],
]);
console.log('ok fix111 cs');
