// fix177 (anh 02/12, mục 90): bài up bằng CÂU CỐ ĐỊNH ("Căn này còn nhé, bạn nào cần thì kết nối") không dọn bình luận cũ
// - UP_MARK_DEL_JS bỏ qua bình luận trùng chữ câu mới -> câu cũ = câu mới nên không bao giờ dọn
// - BUMP_DUP157 thấy câu đã có -> bỏ kỳ up mãi mãi (sau lần up đầu bài không lên top nữa)
// Sửa: chế độ câu cố định -> dọn câu up cũ của mình TRƯỚC, rồi mới bình luận lại; chỉ bỏ kỳ khi không xóa được câu cũ.
// Kèm: xác nhận đã xóa bằng ĐẾM số bản còn hiện (2 câu giống nhau: xóa 1 bản thì bản kia vẫn còn chữ đó -> trước đây báo kẹt)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. hàm đếm bản đang hiện + hàm dọn trước
rep("async function upDeleteOld73(acct, tab, st, newText) {",
  "const UP_CNT177 = text => `(() => { const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim(); const t = nz(${JSON.stringify(text || '')});\n" +
  "  return [...document.querySelectorAll('div[dir=\"auto\"]')].filter(d => { if (nz(d.innerText) !== t) return false; const r = d.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).length; })()`;   // bản 5.90 fix177\n" +
  "// bản 5.90 fix177: Up bằng câu cố định -> dọn các câu up cũ của mình (kể cả câu giống hệt câu sắp đăng) TRƯỚC khi bình luận lại\n" +
  "async function upPre177(acct, tab, st, name) {\n" +
  "  const olds = [...new Set((st.upTexts || []).concat(upTextsByFb590(upPostIdFromLink590(st.link))))];\n" +
  "  let r = { deleted: 0, unknown: 0, steps: [] }; try { r = await upDeleteOld73(acct, tab, Object.assign({}, st, { upTexts: olds }), ''); } catch (e) { r = { deleted: 0, unknown: 1, steps: [e.message || 'lỗi'] }; }\n" +
  "  if (r.deleted) { st.deletedCount = (st.deletedCount || 0) + r.deleted; save(); addLog('daybai', 'Đã dọn ' + r.deleted + ' bình luận up cũ (câu cố định) ở ' + name + ' trước khi up lại.'); }\n" +
  "  return r;\n" +
  "}\n" +
  "async function upDeleteOld73(acct, tab, st, newText) {");

// 2. xác nhận xóa bằng đếm
rep("      await tabMouse72(acct, tab, d.x, d.y); await sleep(1800);\n      const c = pt(await tabEval71(acct, tab, UP_CONFIRM_DELETE_JS).catch(() => 'nodialog'));",
  "      const n0177 = +(await tabEval71(acct, tab, UP_CNT177(txt)).catch(() => 0)) || 0;   // bản 5.90 fix177: số bản đang hiện trước khi xóa\n" +
  "      await tabMouse72(acct, tab, d.x, d.y); await sleep(1800);\n      const c = pt(await tabEval71(acct, tab, UP_CONFIRM_DELETE_JS).catch(() => 'nodialog'));");
rep("for (let k = 0; k < 5 && v !== 'gone'; k++) { await sleep(1500); v = await tabEval71(acct, tab, UP_VERIFY_GONE_JS(txt)).catch(() => 'still'); }",
  "for (let k = 0; k < 5 && v !== 'gone'; k++) { await sleep(1500); if (n0177 > 1) { const n1 = await tabEval71(acct, tab, UP_CNT177(txt)).catch(() => -1); v = (typeof n1 === 'number' && n1 >= 0 && n1 < n0177) ? 'gone' : 'still'; } else v = await tabEval71(acct, tab, UP_VERIFY_GONE_JS(txt)).catch(() => 'still'); }   // bản 5.90 fix177: nhiều câu giống nhau -> đếm giảm là đã xóa");

// 3. Up theo bài: dọn trước + chỉ bỏ kỳ khi không xóa được câu cũ
rep("    if (g === 'commentsoff') { upSetStop73('bị khóa bình luận', run.target.name || ''); return { stop: 'commentsoff' }; }\n    let dup = await tabEval71(acct, tab, BUMP_DUP157(text)).catch(() => 'unknown');",
  "    if (g === 'commentsoff') { upSetStop73('bị khóa bình luận', run.target.name || ''); return { stop: 'commentsoff' }; }\n" +
  "    const pre177 = tpl73.length ? await upPre177(acct, tab, st, run.target.name || '') : null;   // bản 5.90 fix177\n" +
  "    let dup = await tabEval71(acct, tab, BUMP_DUP157(text)).catch(() => 'unknown');");
rep("    if (dup === 'found') { st.nextUpAt = Date.now() + UP73_SPACING_MS; st.lastError = 'trùng bình luận cũ, bỏ qua kỳ này'; save(); addLog('daybai', 'Bỏ qua kỳ up ' + (run.target.name || '') + ': đã có bình luận giống vậy.'); return { skipped: true }; }",
  "    if (dup === 'found' && !(pre177 && !pre177.unknown)) { st.nextUpAt = Date.now() + UP73_SPACING_MS; st.lastError = pre177 ? 'chưa xóa được câu up cũ, bỏ qua kỳ này' : 'trùng bình luận cũ, bỏ qua kỳ này'; save(); addLog('daybai', 'Bỏ qua kỳ up ' + (run.target.name || '') + ': ' + (pre177 ? 'chưa xóa được câu up cũ (kẹt ở bước: ' + ([...new Set(pre177.steps || [])].join(', ') || 'không rõ') + ') — anh kiểm tra tay.' + (pre177.diag ? ' Đã lưu mẫu trang: ' + pre177.diag : '') : 'đã có bình luận giống vậy.')); return { skipped: true }; }   // bản 5.90 fix177");

// 4. Up theo tài khoản: như trên
rep("    const ownTodayBefore = (ownInfo && typeof ownInfo.today === 'number' && ownInfo.today >= 0) ? ownInfo.today : null;\n    let dup = await tabEval71(acct, tab, BUMP_DUP157(text)).catch(() => 'unknown');",
  "    const ownTodayBefore = (ownInfo && typeof ownInfo.today === 'number' && ownInfo.today >= 0) ? ownInfo.today : null;\n" +
  "    const pre177 = tpl73.length ? await upPre177(acct, tab, st, run.target.name || '') : null;   // bản 5.90 fix177\n" +
  "    let dup = await tabEval71(acct, tab, BUMP_DUP157(text)).catch(() => 'unknown');");
rep("    if (dup === 'found') { st.nextUpAt = Date.now() + UP73_SPACING_MS; st.lastError = 'trùng bình luận cũ, bỏ qua kỳ này'; save(); addLog('daybai', 'Bỏ qua kỳ up theo tài khoản ' + (run.target.name || '') + ': đã có bình luận giống vậy.'); return { skipped: true }; }",
  "    if (dup === 'found' && !(pre177 && !pre177.unknown)) { st.nextUpAt = Date.now() + UP73_SPACING_MS; st.lastError = pre177 ? 'chưa xóa được câu up cũ, bỏ qua kỳ này' : 'trùng bình luận cũ, bỏ qua kỳ này'; save(); addLog('daybai', 'Bỏ qua kỳ up theo tài khoản ' + (run.target.name || '') + ': ' + (pre177 ? 'chưa xóa được câu up cũ (kẹt ở bước: ' + ([...new Set(pre177.steps || [])].join(', ') || 'không rõ') + ') — anh kiểm tra tay.' : 'đã có bình luận giống vậy.')); return { skipped: true }; }   // bản 5.90 fix177");

// 5. hướng dẫn + phiên bản
rep("  '- (bản fix176) ", "  '- (bản fix177) Up bài bằng câu cố định (vd \"Căn này còn nhé…\"): tool xóa câu up cũ của mình trước rồi mới bình luận lại, mỗi bài chỉ còn 1 câu và vẫn lên top (trước đây câu cũ trùng câu mới nên không dọn, các kỳ sau bị bỏ qua).\\n' +\n  '- (bản fix176) ");
rep("ver: 'bản 5.90 fix176'", "ver: 'bản 5.90 fix177'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix176)' + bs + 'n', b = '(bản 5.90 fix177)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.176.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.176.0').join('5.90.177.0')); }
console.log('patch177 OK');
