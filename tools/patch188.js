// fix188 (anh 09/12 ảnh bài À LA CARTE nhóm "Nhà nghỉ, Khách sạn, Homestay giá rẻ Hạ Long": bình luận up hôm qua còn nguyên)
// Nguyên nhân: câu up có emoji (🌊…) — Facebook vẽ emoji thành ảnh nên innerText không có emoji -> so "khớp chính xác" không bao giờ khớp -> không tìm thấy bình luận cũ để dọn
// (115/605 câu up đã ghi có emoji). Cùng bài học fix183. Sửa: so chỉ chữ + số ở các hàm dọn / kiểm tra trùng / kiểm tra đã xóa.
// + mục 98: góc trái dưới menu ghi rõ bản đang chạy.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const B = String.fromCharCode(92);
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const OLDNZ = String.raw`const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\s+/g, ' ').trim();`;
const NEWNZ = String.raw`const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/[^\\p{L}\\p{N}]+/gu, ' ').trim();   /* bản 5.90 fix188: bỏ emoji / dấu câu */`;
// 1. trang: 4 hàm so chữ bình luận up
rep("const BUMP_DUP157 = text => `(() => { ${UP_ROOT157} if (!R157) return 'unknown'; " + OLDNZ, "const BUMP_DUP157 = text => `(() => { ${UP_ROOT157} if (!R157) return 'unknown'; " + NEWNZ);
rep("const UP_MARK_DEL_JS = (olds, newText) => `(() => { " + OLDNZ, "const UP_MARK_DEL_JS = (olds, newText) => `(() => { " + NEWNZ);
rep("const UP_VERIFY_GONE_JS = text => `(() => { " + OLDNZ, "const UP_VERIFY_GONE_JS = text => `(() => { " + NEWNZ);
rep("const UP_CNT177 = text => `(() => { " + OLDNZ, "const UP_CNT177 = text => `(() => { " + NEWNZ);
// 2. danh sách câu cũ chuẩn hoá giống hệt phía trang (trước đây /\s+/ trong ${} không gộp khoảng trắng)
rep("toLowerCase().replace(/" + B + B + "s+/g, ' ').trim()).filter(Boolean))};", "toLowerCase().replace(/[^" + B + "p{L}" + B + "p{N}]+/gu, ' ').trim()).filter(Boolean))};");
// 5. hộp xác nhận xóa: chỉ xét hộp thoại / nút ĐANG HIỆN (bản ẩn kích thước 0 làm rc trả 'norect' -> kẹt "hộp xác nhận"); không thấy thì ghi lại trang đang có gì + lưu mẫu trang 1 lần
rep("const UP_CONFIRM_DELETE_JS = `(() => { ${UP_RECT590} const dl = [...document.querySelectorAll('[role=\"alertdialog\"],[role=\"dialog\"]')].reverse();\n  const okb = x => [...x.querySelectorAll('[role=\"button\"],button')].find(b =>",
    "const UP_CONFIRM_DELETE_JS = `(() => { ${UP_RECT590} const vis188 = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const dl = [...document.querySelectorAll('[role=\"alertdialog\"],[role=\"dialog\"]')].filter(vis188).reverse();   /* bản 5.90 fix188: chỉ hộp thoại đang hiện */\n  const okb = x => [...x.querySelectorAll('[role=\"button\"],button')].filter(vis188).find(b =>");
rep("  const dlg = dl.find(x => /Xóa bình luận|Delete comment|Delete Comment/i.test(x.innerText || '') && okb(x)) || dl.find(x => okb(x)) || null; if (!dlg) return 'nodialog';",
    "  const dlg = dl.find(x => /Xóa bình luận|Delete comment|Delete Comment/i.test(x.innerText || '') && okb(x)) || dl.find(x => okb(x)) || null; if (!dlg) return 'nodialog:' + dl.map(x => (x.getAttribute('aria-label') || '') + '[' + (x.innerText || '').replace(/\\\\s+/g, ' ').slice(0, 80) + ']').join(' / ') + ' | menu:' + [...document.querySelectorAll('[role=\"menu\"]')].filter(vis188).map(m => (m.innerText || '').replace(/\\\\s+/g, ' ').slice(0, 80)).join(' / ');");
rep("      const c = pt(await tabEval71(acct, tab, UP_CONFIRM_DELETE_JS).catch(() => 'nodialog'));",
    "      const c0188 = await tabEval71(acct, tab, UP_CONFIRM_DELETE_JS).catch(() => 'nodialog'); const c = pt(c0188);   // bản 5.90 fix188\n      if (!c && !diag53) { diag53 = await tabDiag72(acct, tab); addLog('daybai', 'Dọn bình luận up cũ: bấm \"Xóa\" xong chưa thấy hộp xác nhận — trang đang có: ' + String(c0188).slice(0, 300) + (diag53 ? ' (mẫu trang: ' + diag53 + ')' : '') + '. Em lưu lại để sửa (bình luận cũ chỉ còn nằm đó, không ảnh hưởng bài).', true); }");
// 3. mục 98: góc trái dưới menu ghi rõ bản
rep('<b>Bản 5.90 · Tìm Khách FB</b>', '<b>Bản 5.90 fix188 · Tìm Khách FB</b>');
// 4. hướng dẫn + phiên bản
rep("  '- (bản fix187) ", "  '- (bản fix188) Up: dọn được bình luận up cũ có biểu tượng cảm xúc (🌊…) — trước đây Facebook vẽ emoji thành ảnh nên tool không nhận ra bình luận cũ của mình, để lại nhiều bình luận up. Góc trái dưới menu ghi rõ bản đang chạy.\\n' +\n  '- (bản fix187) ");
rep("ver: 'bản 5.90 fix187'", "ver: 'bản 5.90 fix188'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix187)' + bs + 'n', b = '(bản 5.90 fix188)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.187.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.187.0').join('5.90.188.0')); }
console.log('patch188 OK');
