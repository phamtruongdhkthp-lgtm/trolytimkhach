// fix105 (anh chốt 10/11 "Build mục 5" — CHỈ mục 5 của danh sách chờ build): Tiện ích › Kết bạn không còn tự ngắt giữa chừng.
// Trước: cuộn 6 lần liền không thấy nút "Thêm bạn bè" mới là bỏ nhóm. Nay: chỉ dừng khi THẬT hết danh sách (trang không dài thêm),
// chờ vòng xoay tải, nhớ độ sâu đã cuộn để lần sau lướt nhanh, ghi lý do dừng, mở Chrome các tài khoản cách nhau 60–90 giây.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (e) Kết bạn: các tài khoản bắt đầu cách nhau 60–90 giây (máy đỡ treo khi mở nhiều Chrome)
rep("        const w = 20000 + Math.random() * 20000;\n",
  "        const w = kind === 'friend' ? 60000 + Math.random() * 30000 : 20000 + Math.random() * 20000;   // bản 5.90 fix105: Kết bạn mở Chrome cách xa hơn\n");

// trang cao bao nhiêu, đang ở đâu, có đang tải không
rep("async function ti41Dialog(acct, tab, who) {",
  "// bản 5.90 fix105: đo trang Mọi người — chiều cao, vị trí cuộn, có vòng xoay đang tải không\n" +
  "const TI105_PAGE_JS = `(() => { const v = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight + 400; };\n" +
  "  const ld = [...document.querySelectorAll('[role=\"progressbar\"],[aria-busy=\"true\"],[data-visualcompletion=\"loading-state\"]')].some(v);\n" +
  "  return JSON.stringify({ h: document.documentElement.scrollHeight, y: Math.round(scrollY + innerHeight), ld }); })()`;\n" +
  "async function ti105Page(acct, tab) { try { return JSON.parse(await tabEval71(acct, tab, TI105_PAGE_JS) || 'null') || { h: 0, y: 0 }; } catch (e) { return { h: 0, y: 0 }; } }\n" +
  "async function ti41Dialog(acct, tab, who) {");

// vòng bấm "Thêm bạn bè"
rep("      let idle = 0, found = 0;\n" +
  "      for (let i = 0; i < 400 && idle < 6 && !ti49S(ti51K('friend', acct)) && day.n < cap; i++) {\n" +
  "        await ti50Hold(ti51K('friend', acct)); if (ti49S(ti51K('friend', acct))) break;\n" +
  "        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, TI41_ADD_JS) || 'null'); } catch (e) { r = null; }\n" +
  "        if (!r) { idle++; await tabEval71(acct, tab, TI41_SCROLL_JS).catch(() => {}); await ti32Sleep(2000, 3500); continue; }\n" +
  "        idle = 0; found++;\n" +
  "        const key = r.uid || r.name;\n" +
  "        if (key && c.done[key]) continue;\n",
  "      // bản 5.90 fix105: KHÔNG bỏ nhóm sau 6 lần cuộn rỗng nữa — chỉ dừng khi trang không dài thêm (hết danh sách) dù đã chờ tải;\n" +
  "      // đầu danh sách toàn người đã mời / đã là bạn / tài khoản khác đã mời thì cứ cuộn tiếp; nhớ độ sâu để lần sau lướt nhanh\n" +
  "      let idle = 0, found = 0, empty = 0, stall = 0, skipped = 0, why = '', lastH = 0;\n" +
  "      c.depth105 = c.depth105 || {}; const dk = acct + '|' + g, target = Math.round((+c.depth105[dk] || 0) * 0.85);\n" +
  "      if (target > 3000) ti41P(acct, 'Nhóm ' + g + ': lướt nhanh qua đoạn đã mời lần trước');\n" +
  "      for (let i = 0; i < 2500 && !ti49S(ti51K('friend', acct)) && day.n < cap; i++) {\n" +
  "        await ti50Hold(ti51K('friend', acct)); if (ti49S(ti51K('friend', acct))) break;\n" +
  "        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, TI41_ADD_JS) || 'null'); } catch (e) { r = null; }\n" +
  "        if (!r) {\n" +
  "          idle++; empty++;\n" +
  "          const p0 = await ti105Page(acct, tab), fast = p0.y < target;\n" +
  "          await tabEval71(acct, tab, fast ? 'window.scrollBy(0, 2500); \"ok\"' : TI41_SCROLL_JS).catch(() => {});\n" +
  "          await (fast ? ti32Sleep(1200, 2000) : ti32Sleep(2500, 4000));\n" +
  "          let p = await ti105Page(acct, tab);\n" +
  "          for (let w = 0; w < 4 && p.ld && p.h <= lastH; w++) { await ti32Sleep(2500, 3500); p = await ti105Page(acct, tab); }   // vòng xoay đang tải: chờ thêm (cửa sổ chạy ẩn tải chậm)\n" +
  "          if (p.h > lastH + 50) { stall = 0; lastH = p.h; } else stall++;\n" +
  "          if (p.y > (+c.depth105[dk] || 0)) c.depth105[dk] = p.y;\n" +
  "          if (empty % 10 === 0) ti41P(acct, 'Nhóm ' + g + ': đang cuộn tìm người mới (đã lướt ' + empty + ' màn hình)');\n" +
  "          if (stall >= 6) { why = 'hết danh sách thành viên (cuộn ' + empty + ' màn hình, trang không tải thêm)'; break; }\n" +
  "          if (empty >= 300) { why = 'cuộn ' + empty + ' màn hình vẫn chưa thấy ai mới để mời'; break; }\n" +
  "          continue;\n" +
  "        }\n" +
  "        idle = 0; found++;\n" +
  "        const key = r.uid || r.name;\n" +
  "        if (key && c.done[key]) { skipped++; continue; }\n");

// lý do dừng
rep("        if (day.n < cap) await ti32Sleep(gap * 1000, gap * 1500);\n" +
  "      }\n" +
  "      if (!found) {",
  "        if (day.n < cap) await ti32Sleep(gap * 1000, gap * 1500);\n" +
  "      }\n" +
  "      if (!why) why = ti49S(ti51K('friend', acct)) ? 'anh bấm dừng' : day.n >= cap ? 'đủ ' + cap + ' lời mời hôm nay' : 'đã lướt hết giới hạn 2500 lượt';\n" +
  "      if (skipped) why += '; bỏ qua ' + skipped + ' người tài khoản khác đã mời';\n" +
  "      grpWhy105 = why; save();\n" +
  "      if (!found) {");
rep("    let sent = 0, skip = '';\n",
  "    let sent = 0, skip = '', grpWhy105 = '';\n");
rep("    else if (!warned) addLog('tienich', 'Nhóm ' + g + ': đã gửi ' + sent + ' lời mời.');\n" +
  "  }\n" +
  "  return warned ? 'Facebook cảnh báo, đã dừng cả hôm nay — đã gửi ' + n + ' lời mời' : 'đã gửi ' + n + ' lời mời (hôm nay ' + day.n + '/' + cap + ')';",
  "    else if (!warned) addLog('tienich', 'Nhóm ' + g + ': đã gửi ' + sent + ' lời mời' + (grpWhy105 ? ' — dừng nhóm vì ' + grpWhy105 : '') + '.');\n" +
  "    if (!warned) lastWhy105 = grpWhy105;\n" +
  "  }\n" +
  "  if (!warned && day.n < cap && !ti49S(ti51K('friend', acct)) && groups.length < 3) lastWhy105 += (lastWhy105 ? '; ' : '') + 'mới có ' + groups.length + ' nhóm — anh thêm vài nhóm nữa để hết nhóm này tool sang nhóm khác';\n" +
  "  return warned ? 'Facebook cảnh báo, đã dừng cả hôm nay — đã gửi ' + n + ' lời mời' : 'đã gửi ' + n + ' lời mời (hôm nay ' + day.n + '/' + cap + ')' + (lastWhy105 ? ' — ' + lastWhy105 : '');");
rep("  let n = 0, warned = '';\n  for (const g of groups) {\n    await ti50Hold(ti51K('friend', acct));",
  "  let n = 0, warned = '', lastWhy105 = '';\n  for (const g of groups) {\n    await ti50Hold(ti51K('friend', acct));");

rep('(bản 5.90 fix104)\\n', '(bản 5.90 fix105)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix105');
