// fix159 (anh 26/11): ĐĂNG NHẬP GOOGLE + ĐỒNG BỘ giữa các máy + dashboard web (facebookmilkyway.phamtruong.pro.vn).
// Đồng bộ nội dung (kho bài + ảnh/video, nhóm, cụm, ngành, khách, đối thủ, đã liên hệ) theo từng mục; cài đặt ở lại từng máy.
// Dashboard: xem số liệu, kho bài (thêm / sửa / xoá), nhóm, điều khiển tool trên từng máy bằng nút nhanh hoặc nhắn trợ lý.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const MOD = fs.readFileSync(path.join(__dirname, 'p159_cloud.txt'), 'utf8');

rep('let saveLast144 = 0;\n', 'let saveLast144 = 0;\n' + MOD + "{ const b166 = document.getElementById('nav166'); if (b166) b166.onclick = () => cl166Menu(); }\n");
rep("    if (bannerKind === 'save') hideBanner();\n    return true;", "    if (bannerKind === 'save') hideBanner();\n    try { cloudAfterSave166(); } catch (e) { /* bản 5.90 fix159 */ }\n    return true;");
rep("  if (src === 'tg' && who !== 'me') tgSend(text, btns && btns.map(b => ({ text: b.label, data: b.act })));",
  "  if (src === 'tg' && who !== 'me') tgSend(text, btns && btns.map(b => ({ text: b.label, data: b.act })));\n  if (src === 'web' && who !== 'me' && typeof cl166Reply === 'function') cl166Reply(who, text, btns);   // bản 5.90 fix159: trả lời lệnh từ dashboard");
rep("  try { await load(); } catch (e) { /* lỗi đã hiện trên thanh báo */ }",
  "  try { await load(); } catch (e) { /* lỗi đã hiện trên thanh báo */ }\n  setTimeout(() => { cloudBoot166().catch(e => console.error(e)); }, 4000);   // bản 5.90 fix159: đồng bộ (chỉ cửa sổ chính)");
rep('      </button>\n    </nav>\n  </div>\n  <div class="side-foot">',
  '      </button>\n      <button class="nav-item" id="nav166" type="button" style="margin-top:10px" title="Đăng nhập Google để đồng bộ dữ liệu giữa các máy và điều khiển tool trên web">\n        <span class="nav-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 18a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8z"/></svg></span>\n        <span class="nav-txt"><b>Đăng nhập Google</b><small>Mang dữ liệu sang máy khác, điều khiển từ web</small></span><span class="badge">Chưa</span>\n      </button>\n    </nav>\n  </div>\n  <div class="side-foot">');
rep("\n};\nfunction statusText41() {",
  ",\n  dong_bo: { mo_ta: 'Đồng bộ dữ liệu (kho bài, nhóm, khách...) với các máy khác qua tài khoản Google, hoặc xem tình trạng đồng bộ. tham_so: {}', run: async () => { if (!cl166.tok) return 'Máy này chưa đăng nhập đồng bộ. Anh bấm \"Đăng nhập Google\" ở cuối menu trái của tool.'; await cl166Sync('agent'); return cl166.err ? 'Đồng bộ lỗi: ' + cl166.err : 'Đã đồng bộ xong (' + (cl166cfg().email || '') + '). Dashboard: ' + CL166_BASE; } },\n};\nfunction statusText41() {");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix159) Đăng nhập Google + đồng bộ: nút \"Đăng nhập Google\" cuối menu trái. Đăng nhập rồi thì kho bài (kèm ảnh/video), nhóm, cụm, ngành, khách, đối thủ tự đồng bộ giữa các máy (máy A thêm bài, máy B có ngay). Cài đặt, lịch đăng / Up, tài khoản Facebook ở lại từng máy; máy mới đăng nhập lần đầu được hỏi có chép cài đặt từ máy khác 1 lần không. Dashboard web: https://facebookmilkyway.phamtruong.pro.vn (số liệu, khách, kho bài, nhóm, điều khiển tool bằng nút hoặc nhắn như Telegram). Lệnh dong_bo.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix158)' + '\\' + 'n', b = '(bản 5.90 fix159)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);

// ---- C#
{ const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8');
  const r2 = (a, b) => { const c = t.split(a).length - 1; if (c !== 1) throw new Error('App.cs khớp ' + c + ': ' + a.slice(0, 80)); t = t.split(a).join(b); };
  r2('				case "/api/side158":', '				case "/api/cloud166":   // bản 5.90 fix159: đăng nhập Google + đồng bộ (phiên DPAPI, tải ảnh bài lên / về)\n				{\n					dictionary.TryGetValue("X-Op", out var op166);\n					SendJson(stream, Cloud166.Handle(op166, dictionary, array5, DataDir, StateFile, fileLock));\n					break;\n				}\n				case "/api/side158":');
  r2('if (name != "sdt") return Fail("Tên file không hợp lệ.");', 'if (name != "sdt" && name != "cloud") return Fail("Tên file không hợp lệ.");   // fix159: cloud158.json = trạng thái đồng bộ');
  fs.writeFileSync(p, t); }
fs.copyFileSync(path.join(__dirname, 'Cloud166.cs'), path.join(D, 'Cloud166.cs'));
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.158.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.158.0').join('5.90.159.0')); }
console.log('patch159 OK');
