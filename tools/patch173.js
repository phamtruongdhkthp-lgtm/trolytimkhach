// fix173 (anh 01/12 "Em làm luôn cho anh đi"): thương mại — bản quyền theo Gmail, chủ tool duyệt trên timkhach.phamtruong.pro.vn
// - Tool: màn khóa "Đăng nhập bằng Google" -> chờ duyệt -> được dùng; hết hạn / bị khóa -> khóa lại, dữ liệu giữ nguyên
// - C# (License173.cs): chặn lệnh chạy Facebook / AI / Telegram khi chưa được dùng; mất mạng dùng tiếp tối đa 3 ngày
// - Cài đặt › CHUNG › Bản quyền; lệnh agent ban_quyen
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- app.html ----
const LIC = fs.readFileSync(path.join(__dirname, 'lic173.js.txt'), 'utf8');
rep('async function api(path, body, headers) {\n  let r;\n', LIC + 'async function api(path, body, headers) {\n  let r;\n  if (DESKTOP && !lic173.allowed && LIC173_BLOCK.test(path)) await lic173Wait();   // bản 5.90 fix173: chưa được dùng -> chờ duyệt\n');
rep("['CHUNG', 'cd103h', 'Dữ liệu']", "['CHUNG', 'cd103h', 'Dữ liệu'], ['CHUNG', 'cd173lic', 'Bản quyền']");
rep('  for (const k of kids) main.appendChild(k);\n', '  for (const k of kids) main.appendChild(k);\n  try { lic173Card(); } catch (e) {}   // bản 5.90 fix173\n');
rep('<div class="side-ver103"><span>Trợ lý Tìm Khách</span><b>Bản 5.90 · Tìm Khách FB</b></div>', '<div class="side-ver103"><span>Trợ lý Tìm Khách</span><b>Bản 5.90 · Tìm Khách FB</b><small id="lic173side"></small></div>');
rep('  mo_lai_tai_khoan_checkpoint: { mo_ta:', "  ban_quyen: { mo_ta: 'Xem bản quyền của tool trên máy này: Gmail đăng nhập, trạng thái, hạn dùng. Không tham số', run: async () => {   // bản 5.90 fix173\n" +
  "    const r = await lic173Op('status', 'check').catch(() => null); if (r) lic173Apply(r); const x = lic173;\n" +
  "    if (!x.email) return 'Tool chưa đăng nhập Gmail bản quyền.';\n" +
  "    return 'Bản quyền: ' + x.email + ' — ' + (x.allowed ? 'đang dùng' + (+x.exp ? ', hạn đến ' + new Date(+x.exp).toLocaleDateString('vi-VN') + ' (còn ' + Math.ceil((+x.exp - Date.now()) / 864e5) + ' ngày)' : ', không giới hạn') : ({ pending: 'chờ duyệt', blocked: 'đã khóa', expired: 'hết hạn' }[x.status] || 'chưa dùng được')) + '. Quản lý tại timkhach.phamtruong.pro.vn.';\n" +
  '  } },\n' +
  '  mo_lai_tai_khoan_checkpoint: { mo_ta:');
rep("  '- (bản fix162) ", "  '- (bản fix173) Bản quyền: tool cần đăng nhập Gmail (nút Đăng nhập bằng Google trên màn khóa) và được người bán duyệt trên timkhach.phamtruong.pro.vn mới chạy; hết hạn / bị khóa thì tool khóa lại, dữ liệu giữ nguyên; mất mạng chạy tiếp tối đa 3 ngày. Xem ở Cài đặt › Bản quyền, lệnh ban_quyen." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");
rep("ver: 'bản 5.90 fix172'", "ver: 'bản 5.90 fix173'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix172)' + bs + 'n', b = '(bản 5.90 fix173)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);

// ---- App.cs ----
{
  const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8');
  const r2 = (a, b) => { const c = t.split(a).length - 1; if (c !== 1) throw new Error('App.cs khớp ' + c + ' lần: ' + a.slice(0, 80)); t = t.split(a).join(b); };
  r2('\t\tWindowGuard590.Start();', '\t\tLicense173.Init(DataDir);   // bản 5.90 fix173: bản quyền\n\t\tWindowGuard590.Start();');
  r2('\t\t\t\tswitch (text2)\n\t\t\t\t{\n\t\t\t\tcase "/api/cloud166":',
    '\t\t\t\tif (License173.Blocked(text2))   // bản 5.90 fix173: chưa được duyệt / hết hạn / bị khóa -> không chạy Facebook, AI, Telegram\n\t\t\t\t{\n\t\t\t\t\tDictionary<string, object> b173 = Fail("Tool chưa được kích hoạt (chờ duyệt / hết hạn / bị khóa).");\n\t\t\t\t\tb173["lic173"] = true;\n\t\t\t\t\tSendJson(stream, b173);\n\t\t\t\t\treturn;\n\t\t\t\t}\n' +
    '\t\t\t\tswitch (text2)\n\t\t\t\t{\n\t\t\t\tcase "/api/lic173":\n\t\t\t\t{\n\t\t\t\t\tdictionary.TryGetValue("X-Op", out var op173);\n\t\t\t\t\tSendJson(stream, License173.Handle(op173, array5));\n\t\t\t\t\tbreak;\n\t\t\t\t}\n\t\t\t\tcase "/api/cloud166":');
  fs.writeFileSync(p, t);
}
fs.copyFileSync(path.join(__dirname, 'License173.cs'), path.join(D, 'License173.cs'));
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.172.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.172.0').join('5.90.173.0')); }
console.log('patch173 OK');
