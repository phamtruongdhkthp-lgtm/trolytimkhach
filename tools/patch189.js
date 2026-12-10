// fix189 (anh 10/12 "Kiểm tra việc up bài cho anh xem đang gặp vấn đề gì")
// 1. "kẹt ở bước: hộp xác nhận" (28 lần/ngày): chẩn đoán fix188 cho thấy hộp "Xóa bình luận?" của nhóm có duyệt bình luận
//    dùng nút "Có" / "Không" thay vì "Xóa" -> tool không tìm thấy nút. Nay nhận "Có"/"Yes" nhưng CHỈ trong hộp có chữ "Xóa bình luận".
// 2. homestayhalong24h: bài của anh không có nút "Bình luận" (bài bị tắt bình luận) -> tool thử lại 17 lần/ngày, mỗi lần lưu mẫu trang.
//    Nay nhận ra "bài đã tắt bình luận", ghi 1 dòng xám, nghỉ bài đó ở nhóm đó 24 giờ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. hộp xác nhận: "Có" chỉ hợp lệ trong hộp "Xóa bình luận?"
rep(`  const okb = x => [...x.querySelectorAll('[role="button"],button')].filter(vis188).find(b => /^(Xóa|Delete|Xác nhận|Confirm)$/i.test((b.getAttribute('aria-label') || b.innerText || '').trim())) || null;`,
    `  const okb = (x, yes) => [...x.querySelectorAll('[role="button"],button')].filter(vis188).find(b => (yes ? /^(Xóa|Delete|Xác nhận|Confirm|Có|Yes)$/i : /^(Xóa|Delete|Xác nhận|Confirm)$/i).test((b.getAttribute('aria-label') || b.innerText || '').trim())) || null;   /* bản 5.90 fix189: nhóm duyệt bình luận hỏi "Có / Không" */`);
rep(`  const dlg = dl.find(x => /Xóa bình luận|Delete comment|Delete Comment/i.test(x.innerText || '') && okb(x)) || dl.find(x => okb(x)) || null;`,
    `  const dlg = dl.find(x => /Xóa bình luận|Delete comment|Delete Comment/i.test(x.innerText || '') && okb(x, 1)) || dl.find(x => okb(x)) || null;`);
{ // chỗ bấm nút trong hộp đã chọn cũng phải nhận "Có"
  const i = s.indexOf('const UP_CONFIRM_DELETE_JS = `'), j = s.indexOf('})()`;', i);
  let blk = s.slice(i, j); const before = blk;
  blk = blk.split('okb(dlg)').join("okb(dlg, /Xóa bình luận|Delete comment/i.test(dlg.innerText || ''))");
  if (blk === before) throw new Error('okb(dlg) không thấy');
  s = s.slice(0, i) + blk + s.slice(j);
}

// 2. bài tắt bình luận
{ const i0 = s.indexOf("const BUMP_FOCUS157 = "), j0 = s.indexOf("})()`;", i0) + 6; const whole = s; s = s.slice(i0, j0);
rep(`  if (btn) { btn.scrollIntoView({ block: 'center' }); btn.click(); return 'clicked'; }
  return 'nobox'; })()\`;`,
    `  if (btn) { btn.scrollIntoView({ block: 'center' }); btn.click(); return 'clicked'; }
  const lbl189 = [...R157.querySelectorAll('[role="button"],[aria-label]')].filter(vis).map(x => (x.getAttribute('aria-label') || '') + '|' + (x.innerText || '').trim()).join(' ; ');
  if (/Thích|Like|Chia sẻ|Share/.test(lbl189) && !/Bình luận|Comment/i.test(lbl189)) return 'cmtoff';   /* bản 5.90 fix189: bài có nút Thích/Chia sẻ mà không có nút Bình luận = bài đã tắt bình luận */
  return 'nobox'; })()\`;`);
s = whole.slice(0, i0) + s + whole.slice(j0); }
const OFF = (fn) => `    if (f === 'cmtoff') { st.nextUpAt = Date.now() + 24 * 3600e3; st.lastError = 'bài đã tắt bình luận'; save(); if (!st.off189 || Date.now() - st.off189 > 20 * 3600e3) { st.off189 = Date.now(); save(); addLog('daybai', 'Bài ' + (run.target.name ? 'ở ' + run.target.name + ' ' : '') + 'đang tắt bình luận (quản trị viên hoặc người đăng đã khóa) — tool không up được, nghỉ 24 giờ rồi thử lại. Bình thường, không phải lỗi tool; muốn up thì anh mở lại bình luận cho bài.'); } return { err: 'bài đã tắt bình luận' }; }   // bản 5.90 fix189\n`;
rep(`    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upFail73(`,
    OFF() + `    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upFail73(`);
rep(`    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upAcctFail73(`,
    OFF() + `    if (f !== 'ok' && f !== 'focused') { const fd137 = await tabDiag72(acct, tab).catch(() => ''); return upAcctFail73(`);
// vòng thử 4 lần: dừng sớm khi biết bài tắt bình luận
rep(`if (f === 'ok' || f === 'focused') break; await sleep(2500); }`, `if (f === 'ok' || f === 'focused' || f === 'cmtoff') break; await sleep(2500); }`, 2);

// 3. nhãn bản + hướng dẫn + phiên bản
rep('<b>Bản 5.90 fix188 · Tìm Khách FB</b>', '<b>Bản 5.90 fix189 · Tìm Khách FB</b>');
rep("  '- (bản fix188) ", "  '- (bản fix189) Up: dọn được bình luận up cũ ở nhóm có duyệt bình luận (hộp hỏi \"Có / Không\"); bài bị tắt bình luận thì nghỉ 24 giờ thay vì thử lại liên tục.\\n' +\n  '- (bản fix188) ");
rep("ver: 'bản 5.90 fix188'", "ver: 'bản 5.90 fix189'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix188)' + bs + 'n', b = '(bản 5.90 fix189)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.188.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.188.0').join('5.90.189.0')); }
console.log('patch189 OK');
