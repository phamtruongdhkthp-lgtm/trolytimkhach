// Kiểm tra bản fix53: dọn bình luận up cũ — chờ menu "…" hiện đủ, bấm lại khi menu chưa có dòng Xóa, ghi nội dung menu + lưu mẫu trang khi kẹt
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix53', (html.match(/\(bản 5\.90 fix53\)/g) || []).length === 2);
const blk = html.match(/const UP_MARK_DEL_JS[\s\S]*?\n  return \{ deleted, unknown, steps, diag: diag53 \};\n\}\n/)[0];
// mô phỏng tab: kịch bản cho bước đọc menu
async function run(script) {
  const st = { calls: { menuClick: 0, del: 0, diag: 0, esc: 0 }, comments: script.comments || 1, delSeq: script.delSeq.slice() };
  const tabEval71 = async (a, t, js) => {
    if (js.includes('data-tlk-updeltext') && js.includes('found++')) return JSON.stringify({ found: st.comments, texts: Array.from({ length: st.comments }, (_, i) => 'cũ ' + i) });
    if (js.includes('[role="menu"]') && js.includes("'menu' : ''")) return st.menuOpen ? 'menu' : '';
    if (js.includes('data-tlk-updeltext="')) return JSON.stringify({ x: 10, y: 10 });
    if (js.includes('data-tlk-updel="')) return JSON.stringify({ x: 20, y: 20 });
    if (js.includes("'nodelete:'")) { st.calls.del++; const r = st.delSeq.length ? st.delSeq.shift() : script.delDefault; return r; }
    if (js.includes('alertdialog')) return JSON.stringify({ x: 30, y: 30 });
    if (js.includes("'still' : 'gone'")) { st.comments--; return 'gone'; }
    return 'error';
  };
  const tabMouse72 = async (a, t, x, y, hover) => { if (!hover && x === 20) { st.calls.menuClick++; st.menuOpen = true; } };
  const tabKey72 = async () => { st.calls.esc++; st.menuOpen = false; };
  const tabDiag72 = async () => { st.calls.diag++; return 'diag-test.html'; };
  const del = new Function('tabEval71', 'tabMouse72', 'tabKey72', 'tabDiag72', 'sleep', blk + 'return upDeleteOld73;')(tabEval71, tabMouse72, tabKey72, tabDiag72, async () => {});
  const r = await del('a', 't', { upTexts: ['cũ 0', 'cũ 1'] }, 'mới');
  return { r, st };
}
(async () => {
  // 1) menu hiện chậm: lần đọc đầu chưa có dòng Xóa, lần sau mới có → vẫn xoá được, không bấm lại "…"
  let x = await run({ delSeq: ['nodelete:Chỉnh sửa', JSON.stringify({ x: 40, y: 40 })], delDefault: JSON.stringify({ x: 40, y: 40 }) });
  ck('menu hiện chậm: chờ đọc lại rồi xoá được', x.r.deleted === 1 && x.r.unknown === 0 && x.st.calls.menuClick === 1, JSON.stringify(x.r));
  // 2) menu sai (của bình luận khác): 4 lần đọc không có Xóa → đóng menu, rê + bấm "…" lại → lần 2 có Xóa
  x = await run({ delSeq: Array(4).fill('nodelete:Ẩn bình luận Báo cáo bình luận'), delDefault: JSON.stringify({ x: 40, y: 40 }) });
  ck('menu không có Xóa: đóng menu, bấm "…" lại và xoá được', x.r.deleted === 1 && x.st.calls.menuClick === 2 && x.st.calls.esc >= 1, JSON.stringify(x.st.calls));
  // 3) kẹt hẳn: 3 lần bấm "…" × 4 lần đọc → báo kèm nội dung menu, lưu mẫu trang 1 lần
  x = await run({ comments: 2, delSeq: [], delDefault: 'nodelete:Chỉnh sửa Ẩn' });
  ck('kẹt hẳn: thử 3 lần bấm "…", mỗi lần đọc menu 4 lần', x.st.calls.menuClick === 6 && x.st.calls.del === 24, JSON.stringify(x.st.calls));
  ck('kẹt hẳn: nhật ký ghi nội dung menu đang hiện', (x.r.steps || []).some(s => s.includes('mục Xóa — menu hiện: "Chỉnh sửa Ẩn"')), JSON.stringify(x.r.steps));
  ck('kẹt hẳn: lưu mẫu trang đúng 1 lần, trả về tên file', x.st.calls.diag === 1 && x.r.diag === 'diag-test.html' && x.r.unknown === 2);
  ck('log "Chưa dọn được" kèm tên file mẫu trang', html.includes("(del.diag ? ' Đã lưu mẫu trang: ' + del.diag : '')"));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
