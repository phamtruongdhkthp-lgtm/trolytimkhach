// fix133 C#: Telegram nhận ảnh (Photo133 / Download133), chụp ảnh tab lỗi (TabShot133), 2 đường /api mới, số bản 5.90.133.0
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const ed = (file, fn) => { const p = path.join(D, file); let s = fs.readFileSync(p, 'utf8'); const bom = s.charCodeAt(0) === 0xFEFF; if (bom) s = s.slice(1); const nl = s.includes('\r\n') ? '\r\n' : '\n'; s = s.replace(/\r\n/g, '\n'); s = fn(s); fs.writeFileSync(p, (bom ? '﻿' : '') + s.replace(/\n/g, nl)); };
const once = (s, a, b) => { const c = s.split(a).length - 1; if (c !== 1) throw new Error('khớp ' + c + ' lần: ' + a.slice(0, 80)); return s.replace(a, () => b); };

ed('Telegram.cs', s => {
  s = once(s, '\t\t\t\t\t"text",\n\t\t\t\t\tdictionary.ContainsKey("text") ? dictionary["text"] : ""\n\t\t\t\t},',
    '\t\t\t\t\t"text",\n\t\t\t\t\tdictionary.ContainsKey("text") ? dictionary["text"] : (dictionary.ContainsKey("caption") ? dictionary["caption"] : "")\n\t\t\t\t},\n\t\t\t\t{ "photo", Photo133(dictionary) },   // bản 5.90 fix133: ảnh anh gửi (bản lớn nhất)');
  s = once(s, '\tpublic static object[] Drain()', `\tprivate static string Photo133(Dictionary<string, object> m)   // bản 5.90 fix133
\t{
\t\ttry
\t\t{
\t\t\tif (m.ContainsKey("photo") && m["photo"] is object[] arr && arr.Length > 0 && arr[arr.Length - 1] is Dictionary<string, object> big && big.ContainsKey("file_id")) return Convert.ToString(big["file_id"]);
\t\t\tif (m.ContainsKey("document") && m["document"] is Dictionary<string, object> doc && doc.ContainsKey("file_id") && doc.ContainsKey("mime_type") && Convert.ToString(doc["mime_type"]).StartsWith("image/")) return Convert.ToString(doc["file_id"]);
\t\t}
\t\tcatch { }
\t\treturn "";
\t}

\tpublic static string Download133(string fileId, string dir)   // bản 5.90 fix133: tải ảnh anh gửi về máy cho trợ lý xem (≤10 MB, giữ 2 ngày)
\t{
\t\tstring t = Token();
\t\tif (string.IsNullOrEmpty(t)) throw new Exception("Chưa có mã bot Telegram.");
\t\tif (string.IsNullOrEmpty(fileId) || fileId.Length > 300) throw new Exception("Mã ảnh không hợp lệ.");
\t\tDictionary<string, object> f = Api(t, "getFile", new Dictionary<string, object> { { "file_id", fileId } }, 20000)["result"] as Dictionary<string, object>;
\t\tstring fp = (f != null && f.ContainsKey("file_path")) ? Convert.ToString(f["file_path"]) : "";
\t\tif (fp == "" || fp.Contains("..")) throw new Exception("Telegram không trả đường dẫn ảnh.");
\t\tif (f.ContainsKey("file_size") && Convert.ToInt64(f["file_size"]) > 10L * 1024 * 1024) throw new Exception("Ảnh quá lớn (trên 10 MB).");
\t\tstring ext = Path.GetExtension(fp).ToLowerInvariant();
\t\tif (ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp") ext = ".jpg";
\t\tDirectory.CreateDirectory(dir);
\t\tforeach (string old in Directory.GetFiles(dir)) { try { if ((DateTime.Now - File.GetLastWriteTime(old)).TotalDays > 2) File.Delete(old); } catch { } }
\t\tbyte[] b;
\t\tusing (WebClient wc = new WebClient()) { wc.Proxy = null; b = wc.DownloadData("https://api.telegram.org/file/bot" + t + "/" + fp); }
\t\tif (b.Length > 10 * 1024 * 1024) throw new Exception("Ảnh quá lớn (trên 10 MB).");
\t\tstring p = Path.Combine(dir, "tg-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ext);
\t\tFile.WriteAllBytes(p, b);
\t\treturn p;
\t}

\tpublic static object[] Drain()`);
  return s;
});
ed('Cdp.cs', s => once(s, '\tpublic object TabEval71(string targetId, string expression)', `\tpublic string TabShot133(string targetId)   // bản 5.90 fix133: chụp ảnh tab lúc lỗi cho trợ lý xem
\t{
\t\tDictionary<string, object> d = TabCall71(targetId, "Page.captureScreenshot", new Dictionary<string, object> { { "format", "jpeg" }, { "quality", 55 } }, 20000);
\t\treturn (d != null && d.ContainsKey("data")) ? ((d["data"] as string) ?? "") : "";
\t}
\tpublic object TabEval71(string targetId, string expression)`));
ed('App.cs', s => once(s, '\t\t\t\tcase "/api/tg/poll":', `\t\t\t\tcase "/api/tg/photo133":   // bản 5.90 fix133: tải ảnh anh gửi qua Telegram (vào DataDir\\dang-lai\\tg133 — chỗ /api/codex cho gửi ảnh cho AI)
\t\t\t\t\ttry
\t\t\t\t\t{
\t\t\t\t\t\tDictionary<string, object> d133 = Ok();
\t\t\t\t\t\td133["file"] = Telegram.Download133(Encoding.UTF8.GetString(array5).Trim(), Path.Combine(DataDir, "dang-lai", "tg133"));
\t\t\t\t\t\tSendJson(stream, d133);
\t\t\t\t\t}
\t\t\t\t\tcatch (Exception ex133) { SendJson(stream, Fail(ex133.Message)); }
\t\t\t\t\tbreak;
\t\t\t\tcase "/api/cdp/tabshot133":   // bản 5.90 fix133: chụp ảnh tab lúc lỗi (giữ 12 ảnh mới nhất)
\t\t\t\t\ttry
\t\t\t\t\t{
\t\t\t\t\t\tstring b64 = cdp.TabShot133(Encoding.UTF8.GetString(array5).Trim());
\t\t\t\t\t\tif (string.IsNullOrEmpty(b64)) { SendJson(stream, Fail("Không chụp được tab.")); break; }
\t\t\t\t\t\tstring ds133 = Path.Combine(DataDir, "dang-lai", "shot133");
\t\t\t\t\t\tDirectory.CreateDirectory(ds133);
\t\t\t\t\t\tstring[] olds133 = Directory.GetFiles(ds133, "shot-*.jpg"); Array.Sort(olds133);
\t\t\t\t\t\tfor (int k133 = 0; k133 < olds133.Length - 11; k133++) { try { File.Delete(olds133[k133]); } catch { } }
\t\t\t\t\t\tstring fs133 = Path.Combine(ds133, "shot-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ".jpg");
\t\t\t\t\t\tFile.WriteAllBytes(fs133, Convert.FromBase64String(b64));
\t\t\t\t\t\tDictionary<string, object> r133 = Ok(); r133["file"] = fs133; SendJson(stream, r133);
\t\t\t\t\t}
\t\t\t\t\tcatch (Exception ex133b) { SendJson(stream, Fail(ex133b.Message)); }
\t\t\t\t\tbreak;
\t\t\t\tcase "/api/tg/poll":`));
ed('Properties/AssemblyInfo.cs', s => { if (!s.includes('5.90.132.0')) throw new Error('version'); return s.split('5.90.132.0').join('5.90.133.0'); });
console.log('patch133cs OK');
