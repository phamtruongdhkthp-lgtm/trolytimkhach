// fix180 (anh 06/12, mục 92 + 93)
// 92: Chrome chạy ẩn của tool tự nhảy lên giành chuột / bàn phím (phim toàn màn hình bị thoát, chữ gõ vào Chrome) -> giữ nguyên cách chạy ẩn,
//     chỉ thêm bộ canh: Chrome ẩn vừa thành cửa sổ đang dùng mà anh không tự bấm taskbar / Alt+Tab -> trả ngay về cửa sổ anh đang dùng.
// 93: mọi cài đặt tự lưu ngay khi đổi (kể cả đang gõ dở); mọi nút Lưu cùng cỡ cùng màu, chỉ để bấm cho yên tâm.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- 93a. Lịch đăng: savePostCfg72(auto) — tự lưu im lặng, không đóng khung sửa ----
{
  const a = 'async function savePostCfg72() {';
  const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('savePostCfg72');
  const endMark = "  save(); editPost72 = null; rerenderPost41(); toast('Đã lưu cài đặt đăng cho bài này.');\n}\n";
  const j = s.indexOf(endMark, i); if (j < 0) throw new Error('savePostCfg72 end');
  let body = s.slice(i, j + endMark.length);
  body = body.replace(a, "async function savePostCfg72(auto180) {   // bản 5.90 fix180: auto180 = tự lưu khi anh đang sửa (im lặng, không đóng khung)\n" +
    "  const say180 = auto180 ? (m => { try { const b = document.querySelector('[data-postsave72]'); if (b) sv180St(b, '● Chưa tự lưu được: ' + String(m).replace(/<[^>]+>/g, ''), 'dirty'); } catch (e) { /* bỏ qua */ } }) : toast;\n" +
    "  const log180 = auto180 ? () => {} : addLog;");
  const nT = body.split('toast(').length - 1; body = body.split('toast(').join('say180(');
  body = body.split("const say180 = auto180 ? (m => { try { const b = document.querySelector('[data-postsave72]'); if (b) sv180St(b, '● Chưa tự lưu được: ' + String(m).replace(/<[^>]+>/g, ''), 'dirty'); } catch (e) { /* bỏ qua */ } }) : say180;").join("const say180 = auto180 ? (m => { try { const b = document.querySelector('[data-postsave72]'); if (b) sv180St(b, '● Chưa tự lưu được: ' + String(m).replace(/<[^>]+>/g, ''), 'dirty'); } catch (e) { /* bỏ qua */ } }) : toast;");
  body = body.split("addLog('dangbai',").join("log180('dangbai',");
  if (body.indexOf('  const rep = await repairPostFiles41(post);\n') < 0) throw new Error('rep');
  body = body.replace('  const rep = await repairPostFiles41(post);\n', '  const rep = await repairPostFiles41(post);\n  if (auto180 && editPost72 !== postId) return;   // bản 5.90 fix180: khung sửa đã đóng trong lúc chờ\n');
  body = body.replace("  save(); editPost72 = null; rerenderPost41(); say180('Đã lưu cài đặt đăng cho bài này.');\n}",
    "  if (auto180) { save(); try { const b = document.querySelector('[data-postsave72]'); if (b) sv180Ok(b); } catch (e) { /* bỏ qua */ } return; }   // bản 5.90 fix180\n" +
    "  save(); editPost72 = null; rerenderPost41(); toast('Đã lưu cài đặt đăng cho bài này.');\n}");
  if (body.indexOf("if (auto180) { save();") < 0) throw new Error('end2');
  if (nT < 3) throw new Error('toast count ' + nT);
  s = s.slice(0, i) + body + s.slice(j + endMark.length);
}

// ---- 93b. module tự lưu + nút lưu chung ----
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn', fs.readFileSync(path.join(__dirname, 'm180.js'), 'utf8') + '// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');

// ---- hướng dẫn + phiên bản ----
rep("  '- (bản fix179) ", "  '- (bản fix180) Chrome chạy ẩn của tool không còn giành chuột / bàn phím: đang xem phim hay gõ việc khác mà Chrome ẩn tự nhảy lên thì tool trả ngay về cửa sổ anh đang dùng. Mọi cài đặt tự lưu ngay khi đổi (kể cả đang gõ dở), mọi nút 💾 Lưu cùng một kiểu — bấm chỉ để thêm yên tâm.\\n' +\n  '- (bản fix179) ");
rep("ver: 'bản 5.90 fix179'", "ver: 'bản 5.90 fix180'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix179)' + bs + 'n', b = '(bản 5.90 fix180)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);

// ---- 92. C#: bộ canh trả chuột / bàn phím ----
{
  const p = path.join(D, 'WindowGuard590.cs'); let t = fs.readFileSync(p, 'utf8');
  const a = '\tprivate static bool IsOurs(uint pid)';
  if (t.split(a).length !== 2) throw new Error('IsOurs');
  t = t.replace(a, fs.readFileSync(path.join(__dirname, 'c180.txt'), 'utf8').replace(/\r?\n/g, '\r\n') + a);
  const b = 'IntPtr hwnd = GetForegroundWindow();';
  if (t.split(b).length !== 2) throw new Error('Check');
  t = t.replace(b, b + '\r\n\t\ttry { Seen180(hwnd); } catch { }   // bản 5.90 fix180');
  fs.writeFileSync(p, t);
}
{
  const p = path.join(D, 'Cdp.cs'); let t = fs.readFileSync(p, 'utf8');
  const a = '\t\t\t\tif (startMinimized && !flag && proc566 != null)';
  if (t.split(a).length !== 2) throw new Error('cdp');
  t = t.replace(a, '\t\t\t\tif (proc566 != null) { try { WindowGuard590.Mine180(proc566.Id); } catch { } }   // bản 5.90 fix180\r\n' + a);
  fs.writeFileSync(p, t);
}
{
  const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8');
  const a = '\t\tWindowGuard590.Start();';
  if (t.split(a).length !== 2) throw new Error('app');
  t = t.replace(a, '\t\tWindowGuard590.StartFocus180();   // bản 5.90 fix180: Chrome chạy ẩn không giành chuột / bàn phím\n' + a);
  fs.writeFileSync(p, t);
}
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.179.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.179.0').join('5.90.180.0')); }
console.log('patch180 OK');
