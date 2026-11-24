// fix125 phần C#: Codex nhận ảnh (localImage / exec -i) để AI xem ảnh bài đăng lại có thông tin cá nhân không; xóa ngay file của bài bị bỏ
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
let s = '', crlf = false;
const load = f => { s = fs.readFileSync(path.join(dir, f), 'utf8'); crlf = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n'); };
const store = f => fs.writeFileSync(path.join(dir, f), crlf ? s.replace(/\n/g, '\r\n') : s);
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- Codex.cs ----
load('Codex.cs');
rep('\tpublic static Dictionary<string, object> Ask(string model, string system, string user, string acct = null)\n',
  '\t// bản 5.90 fix125: ảnh đính kèm cho AI xem (chỉ file trong DataDir\\dang-lai, App.cs đã kiểm)\n' +
  '\tstatic string ExecImg125(List<string> im) { string r = ""; if (im != null) foreach (string f in im) r += " -i \\"" + f + "\\""; return r; }\n' +
  '\tstatic string RpcImg125(List<string> im) { string r = ""; if (im != null) foreach (string f in im) r += ",{\\"type\\":\\"localImage\\",\\"path\\":" + JStr(f) + "}"; return r; }\n\n' +
  '\tpublic static Dictionary<string, object> Ask(string model, string system, string user, string acct = null, List<string> images = null)\n');
rep('string args = "exec --skip-git-repo-check --sandbox read-only', 'string args = "exec" + ExecImg125(images) + " --skip-git-repo-check --sandbox read-only');
rep('public static Dictionary<string, object> Ask2(string model, string effort, bool jsonOut, string system, string user, string acct)',
  'public static Dictionary<string, object> Ask2(string model, string effort, bool jsonOut, string system, string user, string acct, List<string> images = null)');
rep('Ask(model, system, user, acct);', 'Ask(model, system, user, acct, images);', 2);
rep('",\\"input\\":[{\\"type\\":\\"text\\",\\"text\\":" + JStr(user) + "}]"', '",\\"input\\":[{\\"type\\":\\"text\\",\\"text\\":" + JStr(user) + "}" + RpcImg125(images) + "]"');
store('Codex.cs');

// ---- App.cs ----
load('App.cs');
rep('\t\t\t\t\tDictionary<string, object> dictionary6 = Codex.Ask2(func("model"), func("effort"), func("json") == "True" || func("json") == "true" || func("json") == "1", func("system"), func("user"), cd.ContainsKey("acct") ? func("acct") : "default");\n',
  '\t\t\t\t\t\tList<string> im125 = null; string ie125 = null;   // bản 5.90 fix125: ảnh cho AI xem — chỉ nhận file trong DataDir\\dang-lai\n' +
  '\t\t\t\t\t\ttry\n\t\t\t\t\t\t{\n' +
  '\t\t\t\t\t\t\tSystem.Collections.IList il125 = cd.ContainsKey("images") ? cd["images"] as System.Collections.IList : null;\n' +
  '\t\t\t\t\t\t\tif (il125 != null && il125.Count > 0)\n\t\t\t\t\t\t\t{\n' +
  '\t\t\t\t\t\t\t\tim125 = new List<string>(); string rt125 = Path.GetFullPath(Path.Combine(DataDir, "dang-lai")) + "\\\\";\n' +
  '\t\t\t\t\t\t\t\tforeach (object oi125 in il125) { string pi125 = Path.GetFullPath(Convert.ToString(oi125)); if (!pi125.StartsWith(rt125, StringComparison.OrdinalIgnoreCase) || !File.Exists(pi125)) { ie125 = "Ảnh gửi AI không hợp lệ (chỉ nhận ảnh tool đã tải về)."; break; } im125.Add(pi125); }\n' +
  '\t\t\t\t\t\t\t\tif (im125.Count > 20) ie125 = "Quá nhiều ảnh gửi AI một lần (tối đa 20).";\n' +
  '\t\t\t\t\t\t\t}\n\t\t\t\t\t\t}\n' +
  '\t\t\t\t\t\tcatch { ie125 = "Ảnh gửi AI không hợp lệ."; }\n' +
  '\t\t\t\t\t\tif (ie125 != null) { SendJson(stream, Fail(ie125)); break; }\n' +
  '\t\t\t\t\t\tDictionary<string, object> dictionary6 = Codex.Ask2(func("model"), func("effort"), func("json") == "True" || func("json") == "true" || func("json") == "1", func("system"), func("user"), cd.ContainsKey("acct") ? func("acct") : "default", im125);\n');
rep('\t\t\t\tcase "/api/img115":',
  '\t\t\t\tcase "/api/media125del":   // bản 5.90 fix125: xóa ngay ảnh / video của bài bị bỏ (ảnh có thông tin cá nhân) — chỉ file trong DataDir\\dang-lai\n' +
  '\t\t\t\t{\n' +
  '\t\t\t\t\tint nd125 = 0;\n' +
  '\t\t\t\t\ttry\n\t\t\t\t\t{\n' +
  '\t\t\t\t\t\tSystem.Collections.IList ad125 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as System.Collections.IList;\n' +
  '\t\t\t\t\t\tstring rd125 = Path.GetFullPath(Path.Combine(DataDir, "dang-lai")) + "\\\\";\n' +
  '\t\t\t\t\t\tif (ad125 != null) foreach (object od125 in ad125) { try { string pd125 = Path.GetFullPath(Convert.ToString(od125)); if (pd125.StartsWith(rd125, StringComparison.OrdinalIgnoreCase) && File.Exists(pd125)) { File.Delete(pd125); nd125++; } } catch { } }\n' +
  '\t\t\t\t\t}\n\t\t\t\t\tcatch { }\n' +
  '\t\t\t\t\tDictionary<string, object> rr125 = Ok(); rr125["n"] = nd125; SendJson(stream, rr125);\n' +
  '\t\t\t\t\tbreak;\n' +
  '\t\t\t\t}\n' +
  '\t\t\t\tcase "/api/img115":');
store('App.cs');

// ---- version ----
load(path.join('Properties', 'AssemblyInfo.cs'));
rep('5.90.124.0', '5.90.125.0', 2);
store(path.join('Properties', 'AssemblyInfo.cs'));
console.log('ok fix125 cs');
