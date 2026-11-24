// fix144 (anh 17/11: "tốc độ xử lý bị chậm"): mỗi lần lưu data.json (10MB) C# phân tích JSON 2 lần + ghi lại (~1,4 s CPU), giao diện đứng ~0,1 s;
// lưu dồn mỗi 300 ms. Sửa: C# lưu thẳng chữ nhận được (chỉ kiểm tra nhanh đầu/cuối), JS gom lưu tối đa 1 lần / 2,5 s; hiệu ứng fix143 quét ít phần tử hơn.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const ed = (file, fn) => { const p = path.join(D, file); let s = fs.readFileSync(p, 'utf8'); const bom = s.charCodeAt(0) === 0xFEFF; if (bom) s = s.slice(1); const nl = s.includes('\r\n') ? '\r\n' : '\n'; s = s.replace(/\r\n/g, '\n'); s = fn(s); fs.writeFileSync(p, (bom ? '\uFEFF' : '') + s.replace(/\n/g, nl)); };
const rep = (s, a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 100)); return s.split(a).join(b); };
ed('App.cs', s => {
  s = rep(s, '\tprivate static Dictionary<string, object> SaveState(byte[] body)\n\t{\n\t\tstring text = Encoding.UTF8.GetString(body);\n\t\tobject obj;\n', `\t// bản 5.90 fix144: kiểm tra nhanh 1 chuỗi JSON đối tượng còn nguyên (đầu '{', cuối '}') — không phân tích cả file 10MB
\tprivate static bool JsonLooksWhole144(string t)
\t{
\t\tif (string.IsNullOrEmpty(t)) return false;
\t\tint i = 0, j = t.Length - 1;
\t\twhile (i <= j && char.IsWhiteSpace(t[i])) i++;
\t\twhile (j >= i && char.IsWhiteSpace(t[j])) j--;
\t\treturn i < j && t[i] == '{' && t[j] == '}';
\t}
\tprivate static Dictionary<string, object> SaveState(byte[] body)
\t{
\t\tstring text = Encoding.UTF8.GetString(body);
\t\tif (!JsonLooksWhole144(text)) return Fail("Dữ liệu gửi lên không hợp lệ.");
\t\tif (text.IndexOf("\\"aiKey\\"", StringComparison.Ordinal) >= 0)   // bản 5.90 fix144: chỉ phân tích lại khi có khóa cũ cần gỡ
\t\t{
\t\tobject obj;
`);
  s = rep(s, '\t\ttext = json.Serialize(obj);\n\t\tlock (fileLock)', '\t\ttext = json.Serialize(obj);\n\t\t}\n\t\tlock (fileLock)');
  s = rep(s, '\t\t\t\t\t\tjson.DeserializeObject(File.ReadAllText(StateFile, Encoding.UTF8));\n', '\t\t\t\t\t\tif (!JsonLooksWhole144(File.ReadAllText(StateFile, Encoding.UTF8))) throw new Exception("data.json hỏng");   // bản 5.90 fix144\n');
  return s;
});
ed('app.html', s => {
  s = rep(s, "  clearTimeout(saveTimer);\n  saveTimer = setTimeout(saveNow, 300); // gom các lần gõ phím liên tiếp\n}",
    "  // bản 5.90 fix144: mỗi lần lưu gửi cả data.json (~10MB) -> gom lại, tối đa 1 lần / 2,5 giây (tắt tool vẫn lưu nốt ở pagehide)\n  if (saveTimer) return;\n  saveTimer = setTimeout(saveNow, Math.max(300, 2500 - (Date.now() - saveLast144)));\n}\nlet saveLast144 = 0;");
  s = rep(s, "  if (window.__noSave112) return false;   // bản 5.90 fix112: đang khôi phục bản sao lưu\n", "  if (window.__noSave112) return false;   // bản 5.90 fix112: đang khôi phục bản sao lưu\n  saveLast144 = Date.now();\n");
  // hiệu ứng fix143: chỉ tìm số trong các thẻ đã chọn, thanh tiến trình chỉ xét 300 phần tử đầu
  s = rep(s, "  for (const el of sec.querySelectorAll('.stat b,b,strong,.num,[class*=\"val\"],[class*=\"big\"],h2,h3')) {\n    if (nc >= 24) break; if (el.children.length) continue;",
    "  for (const el of cards.flatMap(c => [...c.querySelectorAll('b,strong,.num,[class*=\"val\"],[class*=\"big\"],h2,h3')].slice(0, 6))) {   // bản 5.90 fix144: chỉ trong thẻ\n    if (nc >= 24) break; if (el.children.length || !/^[\\d.,%\\s]+$/.test(el.textContent || '')) continue;");
  s = rep(s, "  for (const el of sec.querySelectorAll('[style*=\"width\"]')) {", "  for (const el of [...sec.querySelectorAll('[style*=\"width\"]')].slice(0, 300)) {");
  s = rep(s, "  '- Mã PIN Messenger (mục",
    "  '- (bản fix144) Tốc độ: lưu dữ liệu gom lại tối đa 1 lần / 2,5 giây và phần lõi không phân tích lại cả file data.json mỗi lần lưu (trước đây mỗi lần lưu tốn ~1,4 giây CPU) -> tool nhẹ hơn hẳn khi đang quét / đăng.\\n' +\n  '- Mã PIN Messenger (mục");
  s = rep(s, '(bản 5.90 fix143)' + '\\' + 'n', '(bản 5.90 fix144)' + '\\' + 'n', 2);
  return s;
});
ed('Properties/AssemblyInfo.cs', s => rep(s, '5.90.143.0', '5.90.144.0', s.split('5.90.143.0').length - 1));
console.log('patch144 OK');
