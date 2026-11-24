// fix143 (anh 17/11): hiệu ứng chuyển động kiểu dashboard trong video anh gửi.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const code = fs.readFileSync(path.join(__dirname, 'p143_anim.txt'), 'utf8').replace(/\r\n/g, '\n');
rep('function showTab(tab) {\n  currentTab = tab;', code + 'function showTab(tab) {\n  currentTab = tab;');
rep("  if (typeof onTab44 === 'function') onTab44(tab);\n  window.scrollTo(0, 0);\n}", "  if (typeof onTab44 === 'function') onTab44(tab);\n  window.scrollTo(0, 0);\n  anim143Tab(tab);   // bản 5.90 fix143\n}");
rep("  try { init133(); } catch (e) { console.error(e); }   // bản 5.90 fix133", "  try { init133(); } catch (e) { console.error(e); }   // bản 5.90 fix133\n  try { init143(); } catch (e) { console.error(e); }   // bản 5.90 fix143: hiệu ứng chuyển động");
rep("  quen_tri_nho: { mo_ta:", `  hieu_ung_chuyen_dong: { mo_ta: 'Bật / tắt hiệu ứng chuyển động của giao diện tool (mở tool có vệt lan, chuyển mục thẻ hiện lần lượt, số chạy lên, rê chuột thẻ nhích lên). tham_so: {bat: true|false}', run: async a => {   // bản 5.90 fix143
    const on = !(a.bat === false || /^(false|tat|tắt|off|0|khong|không)$/i.test(String(a.bat)));
    db.settings = db.settings || {}; db.settings.anim143off = !on; save(); document.documentElement.classList.toggle('anim143', anim143On());
    return on ? 'Đã bật hiệu ứng chuyển động.' : 'Đã tắt hiệu ứng chuyển động (giao diện hiện ngay, không chạy hiệu ứng).';
  } },
  quen_tri_nho: { mo_ta:`);
rep("'xem_up', 'nhan_tin_tai_khoan'];", "'xem_up', 'nhan_tin_tai_khoan', 'hieu_ung_chuyen_dong'];");
rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix143) Hiệu ứng chuyển động: mở tool có vệt mờ lan để lộ giao diện; bấm chuyển mục thì trang mờ dần hiện lên, các thẻ hiện lần lượt, số trong ô thống kê chạy lên, thanh tiến trình chạy dần; rê chuột lên thẻ thì thẻ nhích lên. Không chạy lại khi trang tự cập nhật. Tắt / bật: lệnh hieu_ung_chuyen_dong; Windows bật giảm chuyển động thì tự tắt.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix142)' + '\\' + 'n', b = '(bản 5.90 fix143)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.142.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.142.0').join('5.90.143.0')); }
console.log('patch143 OK');
