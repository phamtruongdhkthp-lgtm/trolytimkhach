// fix167 (anh 01/12 "Duyệt, build đợt 1" — mục 84 sắp xếp lại giao diện, ĐỢT 1, giữ nguyên tính năng):
// 1) Menu trái theo nhóm đã duyệt: TỔNG QUAN (Hôm nay) · TÌM KHÁCH (Quét khách, Nhóm) · ĐĂNG BÀI (Lịch đăng, Kho bài)
//    · TÀI KHOẢN (Tài khoản, Nuôi tài khoản) · CÔNG CỤ (Công cụ) · HỆ THỐNG (AI và Telegram, Nhật ký, Cài đặt, Đăng nhập Google).
// 2) Tiện ích tách 2 mục: Nuôi tài khoản (Nuôi, Kết bạn, Tham gia nhóm) + Công cụ (UID, tương tác, bình luận bài nhóm, SĐT, viết bài).
//    Vẫn 1 trang tienich32, chỉ lọc thẻ theo mục; lệnh agent mở tiện ích nào thì tự chuyển đúng mục.
// 3) Gỡ 5 trang cũ không còn đường vào: profile, nhap, khach, theodoi, dangfanpage (mã còn gọi tới thì bỏ qua êm).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===================== 3: gỡ 5 trang cũ =====================
const DEAD = ['profile', 'nhap', 'khach', 'theodoi', 'dangfanpage'];
const deadIds = [];
for (const t of DEAD) {
  const m = '<section class="tab" id="tab-' + t + '">';
  const a = s.indexOf(m); if (a < 0 || s.indexOf(m, a + 1) >= 0) throw new Error('section ' + t);
  const e = s.indexOf('</section>', a) + '</section>'.length;
  const blk = s.slice(a, e); if (blk.indexOf('<section', 1) >= 0) throw new Error('section lồng ' + t);
  for (const x of blk.matchAll(/id="([^"]+)"/g)) if (x[1] !== 'tab-' + t) deadIds.push(x[1]);
  let e2 = e; if (s[e2] === '\r') e2++; if (s[e2] === '\n') e2++;
  s = s.slice(0, a) + s.slice(e2);
}
// gắn trang Tài khoản sau trang Đăng bài (trước gắn sau tab-dangfanpage)
rep("$('tab-dangfanpage').insertAdjacentHTML('afterend', '<section class=\"tab\" id=\"tab-taikhoan\">", "$('tab-dangcanhan').insertAdjacentHTML('afterend', '<section class=\"tab\" id=\"tab-taikhoan\">");
// ô giả cho các addEventListener / onclick cấp ngoài cùng của trang đã gỡ
rep("const FLOW = ['nhom', 'profile', 'khach', 'theodoi'];", "const NUL167 = document.createElement('div');   // bản 5.90 fix167: ô giả thay các ô của 5 trang cũ đã gỡ\nconst DEAD167 = { profile: 'nhom', nhap: 'nhom', khach: 'nhom', theodoi: 'nhom', dangfanpage: 'dangcanhan' };\nconst FLOW = ['nhom', 'profile', 'khach', 'theodoi'];");
let nGuard = 0;
for (const id of deadIds) for (const tail of ['.addEventListener(', '.onclick =']) {
  const a = "$('" + id + "')" + tail; const c = s.split(a).length - 1;
  if (c) { s = s.split(a).join("($('" + id + "') || NUL167)" + tail); nGuard += c; }
}
rep("['fTier', 'fStatus'].forEach(id => $(id).addEventListener('change', renderLeads));", "['fTier', 'fStatus'].forEach(id => ($(id) || NUL167).addEventListener('change', renderLeads));");
rep("  for (const t2 of POSTF) if (t2 !== tab) $('pbody-' + t2).innerHTML = '';", "  for (const t2 of POSTF) if (t2 !== tab && $('pbody-' + t2)) $('pbody-' + t2).innerHTML = '';");
rep('flex:1">8. Viết bài từ Google → trang cá nhân</h2>', 'flex:1">Viết bài từ Google → trang cá nhân</h2>');
rep('flex:1">7. Tra SĐT công khai từ UID</h2>', 'flex:1">Tra SĐT công khai từ UID</h2>');
rep("function renderProfiles() {\n", "function renderProfiles() {\n  if (!$('profileList')) return;   // bản 5.90 fix167: trang đã gỡ\n");
rep("function renderPreview() {\n", "function renderPreview() {\n  if (!$('previewBody')) return;   // bản 5.90 fix167\n");
rep("function filtered() {\n", "function filtered() {\n  if (!$('fTier')) return [];   // bản 5.90 fix167\n");
rep("function renderLeads() {\n", "function renderLeads() {\n  if (!$('leadList')) return;   // bản 5.90 fix167\n");
rep("function renderTrack() {\n", "function renderTrack() {\n  if (!$('trackBody')) return;   // bản 5.90 fix167\n");
rep("  $('inGroup').value = g.name;", "  if ($('inGroup')) $('inGroup').value = g.name;");
rep("  $('groupNames').innerHTML =", "  if ($('groupNames')) $('groupNames').innerHTML =");
// mở trang đã gỡ (lệnh cũ, nút cũ) -> trang thay thế
rep("function showTab(tab) {\n  currentTab = tab;", "function showTab(tab) {\n  tab = DEAD167[tab] || tab;   // bản 5.90 fix167\n  currentTab = tab;");
// kiểm: mọi chỗ còn dùng $('id') của trang đã gỡ phải nằm trong hàm đã chặn / có kiểm null
const left = [];
for (const id of deadIds) {
  const re = new RegExp("\\$\\('" + id + "'\\)(?!\\s*\\)?\\s*\\|\\|)", 'g'); let m;
  while ((m = re.exec(s))) { const line = s.slice(s.lastIndexOf('\n', m.index) + 1, s.indexOf('\n', m.index)); left.push(id + ' :: ' + line.trim().slice(0, 150)); }
}
fs.writeFileSync(path.join(D, '..', 'left167.txt'), left.join('\n'));

// ===================== 1: menu trái =====================
rep('<span class="nav-txt"><b>Tổng quan</b><small>Số liệu và việc cần làm</small></span>', '<span class="nav-txt"><b>Hôm nay</b><small>Việc đang chạy, việc cần xử lý</small></span>');
rep('<span class="nav-txt"><b>Quét nhóm &amp; khách</b><small>Quét, gửi tin, theo dõi</small></span>', '<span class="nav-txt"><b>Quét khách</b><small>Quét nhóm, duyệt, gửi tin</small></span>');
rep('<span class="nav-txt"><b>Đăng bài</b><small>Đăng vào nhóm</small></span>', '<span class="nav-txt"><b>Lịch đăng</b><small>Đăng theo lịch, Up, Đăng lại</small></span>');
rep('<button class="sub" data-tab="dangfanpage"><span><span class="num">🏳</span>Fanpage</span><span class="meta" id="cntPostPage"></span></button>\n', '');
rep('<span class="nav-txt"><b>Kho bài viết</b><small>Soạn, sửa bài đăng</small></span>', '<span class="nav-txt"><b>Kho bài</b><small>Soạn, sửa bài đăng</small></span>');
{ const a = '<button class="nav-item" data-tab="tienich32">\n';
  const i = s.indexOf(a); if (i < 0 || s.split(a).length !== 2) throw new Error('nav tienich');
  const j = s.indexOf('</button>\n', i) + '</button>\n'.length;
  const old = s.slice(i, j); if (!old.includes('<b>Tiện ích</b>')) throw new Error('nav tienich txt');
  const nuoi = old.replace('<button class="nav-item" data-tab="tienich32">', '<button class="nav-item" data-tab="tienich32" data-ti167="nuoi">')
    .replace(/<span class="nav-ico">[\s\S]*?<\/span>\n/, '<span class="nav-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21V11"/><path d="M12 11C12 6 8 4 4 4c0 4 2 7 8 7z"/><path d="M12 13c0-4 3-6 8-6 0 4-3 6-8 6z"/></svg></span>\n')
    .replace(/<span class="nav-txt">[\s\S]*?<\/span>\n/, '<span class="nav-txt"><b>Nuôi tài khoản</b><small>Lướt, kết bạn, tham gia nhóm</small></span>\n');
  const cc = old.replace('<button class="nav-item" data-tab="tienich32">', '<button class="nav-item" data-tab="tienich32" data-ti167="congcu">')
    .replace(/<span class="nav-txt">[\s\S]*?<\/span>\n/, '<span class="nav-txt"><b>Công cụ</b><small>UID, tương tác, SĐT, viết bài</small></span>\n');
  if (nuoi === old || cc === old || !nuoi.includes('Nuôi tài khoản') || !cc.includes('<b>Công cụ</b>')) throw new Error('nav tienich thay');
  s = s.slice(0, i) + nuoi + cc + s.slice(j); }
rep('<span class="nav-txt"><b>Kết nối AI</b><small>ChatGPT (nhiều tài khoản)</small></span>', '<span class="nav-txt"><b>AI và Telegram</b><small>ChatGPT, Gemini, trợ lý Telegram</small></span>');
rep('<span class="nav-txt"><b>Nhật ký hoạt động</b><small>Mọi thao tác của phần mềm</small></span>', '<span class="nav-txt"><b>Nhật ký</b><small>Mọi thao tác của phần mềm</small></span>');
rep('<span class="nav-txt"><b id="navProduct">Cloud Server / VPS</b><small>Từ khóa, mẫu câu, dữ liệu</small></span>', '<span class="nav-txt"><b>Cài đặt</b><small id="navProduct">Cloud Server / VPS</small></span>');
rep("if (psm) psm.textContent = 'Trang cá nhân, nhóm, Fanpage';", "if (psm) psm.textContent = 'Đăng theo lịch, Up, Đăng lại';   // bản 5.90 fix167");
rep("PAGES.nhom[0] = 'Quét nhóm & khách';", "PAGES.nhom[0] = 'Quét khách';");
rep("PAGES.dangcanhan[0] = PAGES.dangfanpage[0] = 'Đăng bài';", "PAGES.dangcanhan[0] = PAGES.dangfanpage[0] = 'Lịch đăng';");
rep("  tongquan: ['Tổng quan tìm khách hàng', 'TỔNG QUAN',", "  tongquan: ['Hôm nay', 'TỔNG QUAN',");
rep("  ai: ['Kết nối AI', 'KẾT NỐI',", "  ai: ['AI và Telegram', 'KẾT NỐI',");
rep("  log: ['Nhật ký hoạt động', 'NHẬT KÝ',", "  log: ['Nhật ký', 'NHẬT KÝ',");
rep("  khobai: ['Kho bài viết', 'KHO BÀI',", "  khobai: ['Kho bài', 'KHO BÀI',");
rep("  caidat: ['Hồ sơ sản phẩm', 'SẢN PHẨM',", "  caidat: ['Cài đặt', 'CÀI ĐẶT',");
rep("  const order = [lab('TÌM KHÁCH'), g('tongquan'), g('nhom'), g('cumnhom'), lab('ĐĂNG BÀI'), $('postGroup'), g('khobai'), lab('TIỆN ÍCH'), g('tienich32'), lab('HỆ THỐNG'), g('taikhoan'), g('ai'), g('log'), hs, g('caidat')].filter(Boolean);",
  "  const ti = k => nav.querySelector(':scope > .nav-item[data-ti167=\"' + k + '\"]');   // bản 5.90 fix167: nhóm menu theo bố cục đã duyệt\n" +
  "  if (hs) hs.style.display = 'none';\n" +
  "  const order = [lab('TỔNG QUAN'), g('tongquan'), lab('TÌM KHÁCH'), g('nhom'), g('cumnhom'), lab('ĐĂNG BÀI'), $('postGroup'), g('khobai'), lab('TÀI KHOẢN'), g('taikhoan'), ti('nuoi'), lab('CÔNG CỤ'), ti('congcu'), lab('HỆ THỐNG'), g('ai'), g('log'), g('caidat'), $('nav166')].filter(Boolean);");
rep("<button class=\"nav-item\" id=\"nav166\" type=\"button\" style=\"margin-top:10px\"", "<button class=\"nav-item\" id=\"nav166\" type=\"button\"");

// ===================== 2: Tiện ích tách 2 mục =====================
rep("const TI74 = [\n", "let ti167Grp = 'nuoi';   // bản 5.90 fix167: Tiện ích tách 2 mục menu\nconst TI167 = { nuoi: ['nuoi', 'friend', 'grp'], congcu: ['uid', 'harvest', 'gcmt', 'sdt', 'w115'] };\nconst ti167In = it => TI167[ti167Grp].includes(it.k);\n" +
  "const TI167_PAGE = { nuoi: ['Nuôi tài khoản', 'TÀI KHOẢN', 'Giữ tài khoản sống như người thật: lướt bảng tin, kết bạn thành viên, tham gia nhóm.'], congcu: ['Công cụ', 'CÔNG CỤ', 'Quét UID thành viên, quét người tương tác, bình luận bài nhóm, tra SĐT công khai, viết bài từ Google.'] };\n" +
  "function ti167Mark() { document.querySelectorAll('#nav [data-ti167]').forEach(x => x.classList.toggle('on', currentTab === 'tienich32' && x.dataset.ti167 === ti167Grp)); }\n" +
  "function ti167Set(g) { if (!TI167[g]) return; ti167Grp = g; if (typeof ti74Open !== 'undefined' && ti74Open && !TI167[g].includes(ti74Open)) ti74Open = null; try { PAGES.tienich32 = TI167_PAGE[g].slice(); } catch (e) {} if (currentTab === 'tienich32') { const P = PAGES.tienich32; if ($('pageTitle')) { $('pageTitle').textContent = P[0]; $('pageTag').textContent = P[1]; $('pageSub').textContent = P[2]; } } ti167Mark(); }\n" +
  "document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('#nav [data-ti167]'); if (b) ti167Set(b.dataset.ti167); }, true);\n" +
  "const TI74 = [\n");
rep("  return TI74.map((it, i) => {\n    const r = ti74Run(it), col = TI74_COLOR[it.kind]", "  return TI74.filter(ti167In).map((it, i) => {\n    const r = ti74Run(it), col = TI74_COLOR[it.kind]");
rep("<span class=\"ti74pill ti74title\">🧰 Tiện ích</span><span class=\"ti74pill\">▦ ' + TI74.length + ' tính năng</span>", "<span class=\"ti74pill ti74title\">' + (ti167Grp === 'nuoi' ? '🌱 Nuôi tài khoản' : '🧰 Công cụ') + '</span><span class=\"ti74pill\">▦ ' + TI74.filter(ti167In).length + ' tính năng</span>");
rep("function renderTi32() {\n  const el = $('ti32Body'); if (!el) return; const c = ti32();", "function renderTi32() {\n  const el = $('ti32Body'); if (!el) return; const c = ti32();\n  if (ti74Open && !TI167[ti167Grp].includes(ti74Open)) ti167Set(TI167.nuoi.includes(ti74Open) ? 'nuoi' : 'congcu');   // bản 5.90 fix167: lệnh mở tiện ích ở mục kia -> chuyển mục");
rep("flex:1\">' + t + '</h2>", "flex:1\">' + t.replace(/^\\d+\\.\\s*/, '') + '</h2>");
rep("try { if (typeof PAGES === 'object') PAGES.tienich32 = ['Tiện ích', 'THỬ NGHIỆM', 'Nuôi tài khoản, quét UID thành viên nhóm, quét người tương tác, tìm nhóm, kết bạn khách — tách riêng, anh test dần']; } catch (e) {}",
  "try { if (typeof PAGES === 'object') PAGES.tienich32 = TI167_PAGE.nuoi.slice(); } catch (e) {}   // bản 5.90 fix167");
rep("  showTab32(tab); if (tab === 'tienich32') renderTi32();\n", "  showTab32(tab); if (tab === 'tienich32') renderTi32(); ti167Mark();   // bản 5.90 fix167\n");

// ===================== agent: hướng dẫn tên menu mới =====================
rep("  '- (bản fix162) ", "  '- (bản fix167) Menu trái mới: TỔNG QUAN \"Hôm nay\" (trước là Tổng quan); TÌM KHÁCH \"Quét khách\" (trước là Quét nhóm & khách) và \"Nhóm\"; ĐĂNG BÀI \"Lịch đăng\" (trước là Đăng bài) và \"Kho bài\"; TÀI KHOẢN \"Tài khoản\" và \"Nuôi tài khoản\"; CÔNG CỤ \"Công cụ\"; HỆ THỐNG \"AI và Telegram\" (trước là Kết nối AI), \"Nhật ký\", \"Cài đặt\" (trước là Hồ sơ sản phẩm), \"Đăng nhập Google\". Trang Tiện ích cũ tách 2: \"Nuôi tài khoản\" gồm Nuôi tài khoản, Kết bạn thành viên, Tham gia nhóm; \"Công cụ\" gồm Quét UID thành viên, Quét người tương tác, Bình luận bài nhóm, Tra SĐT công khai, Viết bài từ Google. Khi chỉ anh chỗ bấm, dùng tên mới." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");

rep("ver: 'bản 5.90 fix166'", "ver: 'bản 5.90 fix167'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix166)' + bs + 'n', b = '(bản 5.90 fix167)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.166.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.166.0').join('5.90.167.0')); }
console.log('patch167 OK · gỡ ' + DEAD.length + ' trang, ' + deadIds.length + ' ô, chặn ' + nGuard + ' chỗ gắn sự kiện, còn ' + left.length + ' chỗ cần xem (left167.txt)');
