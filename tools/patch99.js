// fix99 (anh chốt 07/11 "Sửa luôn"): quét nhóm đông bài chậm + sót link.
// 1) Mỗi nhóm cuộn feed tối đa N phút (mặc định 15, ẩn; đổi bằng lệnh bot phut_moi_nhom) — nhóm cho thuê BĐS 300 bài/ngày từng mất 50 phút.
// 2) Bài chưa có link đọc trên feed: đọc từ DƯỚI LÊN và tự cuộn ngược lên tìm bài (Facebook đã gỡ bài ở xa khỏi trang nên trước đây báo "chưa mở được").
// 3) "Tất cả bình luận": đang ở sẵn chế độ này thì coi là được; bài ít bình luận (Facebook không hiện nút sắp xếp) không báo lỗi nữa.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- 1) trần thời gian cuộn mỗi nhóm
rep("      for (let round = 0; round < maxRounds && ageOrder().kept < maxPosts && busy() && idle < 3 && !oldStop; round++) {",
  "      const t99 = Date.now(), lim99 = Math.max(3, Math.min(120, +((db.settings || {}).scanGroupMin99) || 15)) * 60000; let timeStop99 = false;   // bản 5.90 fix99: mỗi nhóm cuộn tối đa N phút\n" +
  "      for (let round = 0; round < maxRounds && ageOrder().kept < maxPosts && busy() && idle < 3 && !oldStop && !timeStop99; round++) {");
rep("        if (oldStop || ao.kept >= maxPosts) break;\n",
  "        if (oldStop || ao.kept >= maxPosts) break;\n" +
  "        if (Date.now() - t99 >= lim99) { timeStop99 = true; break; }   // bản 5.90 fix99\n");
rep("        let why = oldStop ? 'gặp ' + OLD_RUN + ' bài liên tiếp cũ hơn ' + maxDays + ' ngày'\n",
  "        let why = oldStop ? 'gặp ' + OLD_RUN + ' bài liên tiếp cũ hơn ' + maxDays + ' ngày'\n" +
  "          : timeStop99 ? 'đã cuộn đủ ' + Math.round(lim99 / 60000) + ' phút cho nhóm này (nhóm đông bài; đổi bằng lệnh bot \"mỗi nhóm quét tối đa N phút\")'\n");

// ---- 2) bài chưa có link: đọc từ dưới lên + cuộn ngược tìm bài
rep("        for (const p of noLink) { if (!busy()) return; try { await readOne({ p, c }, 1, feedSay, true); }",
  "        noLink.sort((a, b) => (c.feedIdx.get(b) || 0) - (c.feedIdx.get(a) || 0));   // bản 5.90 fix99: bài dưới cùng (còn trên trang) đọc trước, rồi cuộn dần lên\n" +
  "        for (const p of noLink) { if (!busy()) return; try { await readOne({ p, c }, 1, feedSay, true); }");
rep("async function openFeedPost(p, w) {\n  const r = await apiW(w, '/api/cdp/eval', OPEN_FEED_POST_JS(p.author, p.text));\n  if (!r.ok || r.value !== 'clicked') return false;",
  "async function openFeedPost(p, w) {\n  let r = await apiW(w, '/api/cdp/eval', OPEN_FEED_POST_JS(p.author, p.text));\n" +
  "  // bản 5.90 fix99: Facebook gỡ bài ở xa khỏi trang khi cuộn dài -> cuộn ngược lên từng đoạn để tìm lại bài (tối đa 40 đoạn hoặc tới đầu trang)\n" +
  "  for (let k = 0; k < 40 && r.ok && r.value === 'notfound' && !scanStop; k++) {\n" +
  "    const y = await apiW(w, '/api/cdp/eval', '(() => { const y = Math.round(window.scrollY); window.scrollBy(0, -Math.round(window.innerHeight * 1.8)); return String(y); })()');\n" +
  "    await sleep(900); r = await apiW(w, '/api/cdp/eval', OPEN_FEED_POST_JS(p.author, p.text));\n" +
  "    if (y.ok && +y.value === 0) break;\n" +
  "  }\n" +
  "  p._open99 = (r && r.value) || 'err';\n" +
  "  if (!r.ok || r.value !== 'clicked') return false;");
rep("else { p._linkReason = 'dialogNotOpened'; addLog('nhom', 'Bài của ' + (p.author || '?') + ' chưa có link và chưa mở được trên feed: chỉ đọc phần hiện trên feed.', true); }",
  "else { p._linkReason = 'dialogNotOpened'; addLog('nhom', 'Bài của ' + (p.author || '?') + ' chưa có link và chưa mở được trên feed (' + ({ notfound: 'không tìm lại được bài trên trang', nobutton: 'bài không có nút Bình luận', clicked: 'bấm Bình luận nhưng khung bài không mở' })[p._open99] + '): chỉ đọc phần hiện trên feed.', true); }");
// ({...})[undefined] -> "undefined": thay bằng chữ mặc định
rep("clicked: 'bấm Bình luận nhưng khung bài không mở' })[p._open99] + '): chỉ đọc",
  "clicked: 'bấm Bình luận nhưng khung bài không mở' })[p._open99] || 'lỗi trang') + '): chỉ đọc");
rep("chưa có link và chưa mở được trên feed (' + ({ notfound:", "chưa có link và chưa mở được trên feed (' + (({ notfound:");

// ---- 3) "Tất cả bình luận"
rep("const ALL_COMMENTS_JS = `(async () => {\n  const btn =",
  "const ALL_COMMENTS_JS = `(async () => {\n" +
  "  if ([...document.querySelectorAll('div[role=\"button\"],span[role=\"button\"]')].some(b => /^(Tất cả bình luận|All comments)$/i.test((b.innerText || '').trim()))) return 'ok';   // bản 5.90 fix99: đang ở sẵn chế độ này\n" +
  "  const btn =");
rep("  if (!(sw.ok && sw.value === 'ok')) addLog('nhom', 'Bài của ' + (p.author || '?') + ': không chuyển được sang \"Tất cả bình luận\"",
  "  // bản 5.90 fix99: bài ít bình luận Facebook không hiện nút sắp xếp (mọi bình luận đã hiện) -> không phải lỗi, không ghi nhật ký\n" +
  "  if (!(sw.ok && sw.value === 'ok') && !(swVal === 'none' && total <= 3)) addLog('nhom', 'Bài của ' + (p.author || '?') + ': không chuyển được sang \"Tất cả bình luận\"");

// ---- lệnh bot + dòng hướng dẫn
rep("  cai_dat_nganh: { mo_ta:",
  "  phut_moi_nhom: { mo_ta: 'Xem / đổi số phút TỐI ĐA cuộn feed mỗi nhóm khi quét (mặc định 15; nhóm đông bài như cho thuê BĐS hết giờ thì sang nhóm sau). tham_so: {phut: số 3–120}; không tham số để xem', outward: false, run: async a => {   // bản 5.90 fix99\n" +
  "    db.settings = db.settings || {}; const cur = +db.settings.scanGroupMin99 || 15;\n" +
  "    if (a && a.phut !== undefined && a.phut !== null && a.phut !== '') { const v = Math.max(3, Math.min(120, Math.round(+a.phut || 0))); if (!v) return 'Số phút không hợp lệ.'; db.settings.scanGroupMin99 = v; save(); addLog('caidat', 'Agent đổi: mỗi nhóm cuộn tối đa ' + cur + ' → ' + v + ' phút.'); return 'Mỗi nhóm cuộn tối đa: ' + cur + ' → ' + v + ' phút (áp dụng từ nhóm tiếp theo).'; }\n" +
  "    return 'Mỗi nhóm hiện cuộn tối đa ' + cur + ' phút.';\n" +
  "  } },\n" +
  "  cai_dat_nganh: { mo_ta:");
rep("cai_dat_gui đổi cho ngành đang mở trong tool.\\n' +",
  "cai_dat_gui đổi cho ngành đang mở trong tool.\\n' +\n  '- (bản fix99) Mỗi nhóm cuộn feed tối đa 15 phút (nhóm đông bài hết giờ thì sang nhóm sau). Anh nhắn \"mỗi nhóm quét tối đa 20 phút\" thì dùng lệnh phut_moi_nhom {phut: 20}; hỏi \"mỗi nhóm quét bao lâu\" thì gọi không tham số.\\n' +");

rep('(bản 5.90 fix98)\\n', '(bản 5.90 fix99)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix99');
