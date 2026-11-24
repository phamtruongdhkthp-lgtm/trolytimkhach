// fix91 (anh nhắc 06/11): tài khoản ChatGPT vừa thêm không có thanh usage — tool chỉ đọc hạn mức 10 phút / lần, tài khoản mới chưa có số.
// Nay: ô đã đăng nhập mà chưa có hạn mức -> đọc ngay (mỗi tài khoản tối đa 1 lần / 2 phút), trong lúc đọc thanh hiện vệt "đang đọc".
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep("    const tip = kind === 'login' ?",
  "    const reading = c.loggedIn && !i.rl && !i.err;   // bản 5.90 fix91: đã đăng nhập nhưng chưa có số hạn mức -> đang đọc\n" +
  "    const tip = reading ? 'đang đọc hạn mức…' : kind === 'login' ?");
rep("    return { a, idx, c, i, st, left, kind, tip, mail, label: mail || a.name || a.id }; });",
  "    return { a, idx, c, i, st, left, kind, tip, mail, reading, label: mail || a.name || a.id }; });");
rep("  try { ai90Mail(R); } catch (e) {}",
  "  try { ai90Mail(R); } catch (e) {}\n" +
  "  try { for (const r of R) if (r.reading && Date.now() - (ai91Try[r.a.id] || 0) > 120000) { ai91Try[r.a.id] = Date.now(); readLimits48(r.a.id, true).catch(() => {}); } } catch (e) {}   // bản 5.90 fix91");
rep("    '<div class=\"ai89bar\"><i style=\"width:'",
  "    (r.reading ? '<div class=\"ai89bar ai91rd\"><i></i></div>' : '') + (r.reading ? '' : '<div class=\"ai89bar\"><i style=\"width:'");
rep("+ (r.kind === 'login' || r.kind === 'out' ? (r.kind === 'out' ? 100 : 0) : (r.left === null ? 0 : r.left)) + '%;background:' + ai89Col(r.kind) + '\"></i></div></div>').join('');",
  "+ (r.kind === 'login' || r.kind === 'out' ? (r.kind === 'out' ? 100 : 0) : (r.left === null ? 0 : r.left)) + '%;background:' + ai89Col(r.kind) + '\"></i></div>') + '</div>').join('');");
rep("let ai90At = 0, ai90Busy = false;", "let ai90At = 0, ai90Busy = false; const ai91Try = {};");
rep(".ai89acc.dup{", "@keyframes ai91mv{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}.ai89bar.ai91rd i{width:40%;background:linear-gradient(90deg,transparent,#14b8a6,transparent);animation:ai91mv 1.2s linear infinite}\n.ai89acc.dup{");
// anh dặn thêm: bỏ ô "Tên gợi nhớ" — tên hiển thị luôn là email; bấm "＋ Thêm tài khoản" là mở thẳng trang đăng nhập (tên tạm tự đặt)
rep("  if (t.closest('#ai89AddBtn')) { e.preventDefault(); const a = $('ai89Add'); a.hidden = !a.hidden; if (!a.hidden) { const i = $('newAcctName'); if (i) i.focus(); } return; }",
  "  if (t.closest('#ai89AddBtn')) { e.preventDefault(); const i = $('newAcctName'); if (i) i.value = ''; const b = $('btnAddAcct'); if (b) b.click(); return; }   // bản 5.90 fix91: không hỏi tên gợi nhớ");
rep("#ai89Detail #codexAccts>.krow{margin:0}", "#ai89Detail #codexAccts>.krow{margin:0}#ai89Detail .klabel,#ai89Add{display:none!important}");
fs.writeFileSync(f, s);
console.log('ok');
