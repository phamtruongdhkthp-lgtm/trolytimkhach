// fix187 (anh 08/12: "báo ảo checkpoint" ở Phạm Đức Trường lúc tự trả lời tin nhắn): chữ "Xác nhận danh tính" nằm TRONG MỘT ĐOẠN CHAT Messenger (người ta bàn chuyện checkpoint)
// -> các hàm canh checkpoint đọc cả trang nên tưởng Facebook bắt xác minh. Sửa: chỉ tính chữ nằm NGOÀI bài viết / đoạn chat / danh sách chat / ô soạn, và hộp thoại không chứa nội dung chat/bài.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const STRONG = '/temporarily blocked|confirm your identity|tạm thời bị chặn|xác nhận danh tính/';
const DLGRE = '/temporarily blocked|confirm your identity|tạm thời bị chặn|xác nhận danh tính|checkpoint|security check|two-factor|suspicious|kiểm tra bảo mật|xác thực hai yếu tố|hoạt động bất thường/';
// 1. hàm dùng chung trong trang (chèn trước DM_BOX_JS — trước mọi hằng dùng nó)
rep('// Tìm ô Messenger để gõ (hoặc biết là người này chặn tin nhắn từ người lạ)\n',
"// bản 5.90 fix187: chữ cảnh báo chỉ tính khi nằm NGOÀI bài viết / đoạn chat Messenger / danh sách chat / ô soạn (chat bàn chuyện checkpoint không còn bị coi là checkpoint)\n" +
"const CP187 = `const cpOut187 = re => { const T = x => (x || '').normalize('NFC').toLowerCase(); const g = new RegExp(re.source, 'g'); const cnt = x => (T(x).match(g) || []).length;\n" +
"    const n = cnt(document.body && document.body.innerText); if (!n) return false;\n" +
"    const SEL = '[role=\"feed\"],div[aria-posinset],div[role=\"article\"],[data-tlk-composer],[contenteditable=\"true\"],[role=\"row\"],[role=\"gridcell\"],[role=\"grid\"],[role=\"log\"]' + (/\\\\/messages|messenger\\\\.com/.test(location.href) ? ',[role=\"main\"],[role=\"navigation\"]' : '');\n" +
"    const inner = [...document.querySelectorAll(SEL)].filter(e => !e.parentElement || !e.parentElement.closest(SEL)).map(e => e.innerText).join(' ');\n" +
"    return n > cnt(inner); };\n" +
"  const cpDlg187 = () => [...document.querySelectorAll('[role=\"alertdialog\"],[role=\"dialog\"]')].filter(d => !d.querySelector('div[aria-posinset],div[role=\"article\"],[role=\"row\"],[role=\"gridcell\"],[role=\"log\"],[contenteditable=\"true\"],[data-tlk-composer]')).map(d => (d.innerText || '').normalize('NFC').toLowerCase()).join(' ');`;\n" +
'// Tìm ô Messenger để gõ (hoặc biết là người này chặn tin nhắn từ người lạ)\n');
// 2. DM_BOX_JS: "xác nhận danh tính" trong chính đoạn chat với khách không phải checkpoint
rep("const DM_BOX_JS = (outside, name) => `(() => { ${PAGE_NORM}", "const DM_BOX_JS = (outside, name) => `(() => { ${PAGE_NORM} ${CP187}");
rep("  if (/xác nhận danh tính của bạn|chúng tôi cần xác nhận danh tính|confirm your identity/i.test(txt)) return 'verify';   // bản 5.90 fix166",
    "  if (cpOut187(/xác nhận danh tính của bạn|chúng tôi cần xác nhận danh tính|confirm your identity/)) return 'verify';   // bản 5.90 fix166 + fix187");
// 3. BUMP_GUARD_JS (Up, đăng lại, tự trả lời tin nhắn, Tiện ích…)
rep("const BUMP_GUARD_JS = `(() => { const t = (document.body.innerText || '').toLowerCase(); const h = location.href.toLowerCase();",
    "const BUMP_GUARD_JS = `(() => { ${CP187} const t = (document.body.innerText || '').toLowerCase(); const h = location.href.toLowerCase();");
rep("  if (" + DLGRE + ".test(dlg) || " + STRONG + ".test(t)) return 'checkpoint';\n  if (/nội dung này không còn",
    "  if (" + DLGRE + ".test(cpDlg187()) || cpOut187(" + STRONG + ")) return 'checkpoint';   /* bản 5.90 fix187 */\n  if (/nội dung này không còn");
// 4. TAB_GUARD_JS
rep("const TAB_GUARD_JS = `(() => { const h = location.href.toLowerCase();", "const TAB_GUARD_JS = `(() => { ${CP187} const h = location.href.toLowerCase();");
rep("if (" + DLGRE + ".test(dlg) || " + STRONG + ".test(t)) return 'checkpoint'; return ''; })()`;",
    "if (" + DLGRE + ".test(cpDlg187()) || cpOut187(" + STRONG + ")) return 'checkpoint'; return ''; })()`;");
// 5. SAFE_STOP_JS
rep("const SAFE_STOP_JS = `(() => { const t = x => (x || '').normalize('NFC').toLowerCase();", "const SAFE_STOP_JS = `(() => { ${CP187} const t = x => (x || '').normalize('NFC').toLowerCase();");
rep("  if (strong.test(t(document.body && document.body.innerText))) return 'blocked-text';\n  const dlg = [...document.querySelectorAll('[role=\"alertdialog\"],[role=\"dialog\"]')].map(d => t(d.innerText)).join(' ');",
    "  if (cpOut187(strong)) return 'blocked-text';\n  const dlg = cpDlg187();");
// 6. hướng dẫn + phiên bản
rep("  '- (bản fix186) ", "  '- (bản fix187) Sửa báo nhầm \"Facebook yêu cầu xác minh (checkpoint)\": trước đây trong đoạn chat Messenger / bài viết có người nhắc chữ \"Xác nhận danh tính\", \"tạm thời bị chặn\"… thì tool tưởng tài khoản bị checkpoint và dừng tài khoản. Nay chỉ tính khi cảnh báo nằm ngoài nội dung chat / bài viết.\\n' +\n  '- (bản fix186) ");
rep("ver: 'bản 5.90 fix186'", "ver: 'bản 5.90 fix187'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix186)' + bs + 'n', b = '(bản 5.90 fix187)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.186.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.186.0').join('5.90.187.0')); }
console.log('patch187 OK');
