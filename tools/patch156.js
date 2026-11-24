// fix156 (anh 18/11): Kết bạn với khách — (a) cho phép các tài khoản mời TRÙNG 1 người (mỗi tài khoản chỉ bỏ qua người chính nó đã mời);
// (b) danh sách Mọi người cuộn sâu được: đếm người theo UID (không theo chiều cao trang), thu gọn hàng đã lướt cho trang nhẹ,
// hết tải thì đẩy lại (cuộn lên rồi xuống đáy) tới 10 lần mới coi là hết; lướt nhanh theo số người đã lướt lần trước.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- (b1) đo trang: thêm m = số thành viên (UID) đã thấy, thu gọn hàng đã lướt qua
rep("  return JSON.stringify({ h: document.documentElement.scrollHeight, y: Math.round(scrollY + innerHeight), ld }); })()`;",
  "  const S = window.__m156 = window.__m156 || new Set(), are = new RegExp(${JSON.stringify(TI41_ADD_RE)}, 'i'), lre = new RegExp(${JSON.stringify(TI41_ADD_LAB_RE)}, 'i');   // bản 5.90 fix156\n" +
  "  const uidOf = h => ((h || '').match(/[/]user[/]([0-9]{5,})/) || (h || '').match(/[?&]id=([0-9]{5,})/) || [])[1];\n" +
  "  const main = document.querySelector('[role=\"main\"]') || document.body;\n" +
  "  for (const a of main.querySelectorAll('a[href*=\"/user/\"]:not([data-m156]),a[href*=\"profile.php?id=\"]:not([data-m156])')) { a.dataset.m156 = '1'; const u = uidOf(a.href); if (u) S.add(u); }\n" +
  "  let cut = 0; const lim = -2 * innerHeight;\n" +
  "  for (const a of main.querySelectorAll('a[data-m156]:not([data-c156])')) { a.dataset.c156 = '1';\n" +
  "    let row = a, ok = false; for (let i = 0; i < 10 && row.parentElement; i++) { const p = row.parentElement; if (p.childElementCount >= 4) { ok = true; break; } row = p; }\n" +
  "    if (!ok || row.dataset.c156row) continue; const r = row.getBoundingClientRect();\n" +
  "    if (r.bottom > lim || r.height > 240) { delete a.dataset.c156; continue; }\n" +
  "    const ids = new Set([...row.querySelectorAll('a[href]')].map(x => uidOf(x.href)).filter(Boolean)); if (ids.size > 1) continue;\n" +
  "    const live = [...row.querySelectorAll('[role=\"button\"]:not([data-ti41x])')].some(b => are.test((b.innerText || '').trim()) || are.test((b.getAttribute('aria-label') || '').trim()) || lre.test((b.getAttribute('aria-label') || '').trim()));\n" +
  "    if (live) { delete a.dataset.c156; continue; }\n" +
  "    row.dataset.c156row = '1'; row.style.display = 'none'; cut++; }\n" +
  "  return JSON.stringify({ h: document.documentElement.scrollHeight, y: Math.round(scrollY + innerHeight), ld, m: S.size, cut }); })()`;");
rep("async function ti105Page(acct, tab) { try { return JSON.parse(await tabEval71(acct, tab, TI105_PAGE_JS) || 'null') || { h: 0, y: 0 }; } catch (e) { return { h: 0, y: 0 }; } }",
  "async function ti105Page(acct, tab) { try { return JSON.parse(await tabEval71(acct, tab, TI105_PAGE_JS) || 'null') || { h: 0, y: 0, m: 0 }; } catch (e) { return { h: 0, y: 0, m: 0 }; } }");

// ---- (b2) vòng cuộn: đếm theo số người, đẩy lại khi Facebook chưa tải, 10 lần mới coi là hết
rep("      let idle = 0, found = 0, empty = 0, stall = 0, skipped = 0, why = '', lastH = 0;\n      c.depth105 = c.depth105 || {}; const dk = acct + '|' + g, target = Math.round((+c.depth105[dk] || 0) * 0.85);\n      if (target > 3000) ti41P(acct, 'Nhóm ' + g + ': lướt nhanh qua đoạn đã mời lần trước');\n      for (let i = 0; i < 2500 &&",
  "      let idle = 0, found = 0, empty = 0, stall = 0, skipped = 0, why = '', lastH = 0, lastM = 0;\n      c.depth156 = c.depth156 || {}; const dk = acct + '|' + g, target = Math.round((+c.depth156[dk] || 0) * 0.85);   // bản 5.90 fix156: nhớ SỐ NGƯỜI đã lướt (không theo px)\n      if (target > 60) ti41P(acct, 'Nhóm ' + g + ': lướt nhanh qua ~' + target + ' người đã xét lần trước');\n      for (let i = 0; i < 8000 &&");
rep("          const p0 = await ti105Page(acct, tab), fast = p0.y < target;\n          await tabEval71(acct, tab, fast ? 'window.scrollBy(0, 2500); \"ok\"' : TI41_SCROLL_JS).catch(() => {});",
  "          const p0 = await ti105Page(acct, tab), fast = (p0.m || 0) < target;\n          if (stall >= 2) { await tabEval71(acct, tab, 'window.scrollBy(0, -3000); \"ok\"').catch(() => {}); await ti32Sleep(900, 1500); }   // fix156: Facebook chưa tải -> cuộn lên rồi xuống đáy để nó tải tiếp\n          await tabEval71(acct, tab, fast || stall >= 2 ? 'window.scrollTo(0, document.documentElement.scrollHeight); \"ok\"' : TI41_SCROLL_JS).catch(() => {});");
rep("          for (let w = 0; w < 4 && p.ld && p.h <= lastH; w++) { await ti32Sleep(2500, 3500); p = await ti105Page(acct, tab); }",
  "          for (let w = 0; w < (stall >= 2 ? 6 : 4) && (p.ld || stall >= 2) && (p.m || 0) <= lastM && (p.m || p.h <= lastH); w++) { await ti32Sleep(2500, 3500); p = await ti105Page(acct, tab); }");
rep("          if (p.h > lastH + 50) { stall = 0; lastH = p.h; } else stall++;\n          if (p.y > (+c.depth105[dk] || 0)) c.depth105[dk] = p.y;",
  "          if ((p.m || 0) > lastM || (!p.m && p.h > lastH + 50)) stall = 0; else stall++;   // fix156: có người mới = còn tải\n          lastM = Math.max(lastM, p.m || 0); lastH = Math.max(lastH, p.h || 0);\n          if (lastM > (+c.depth156[dk] || 0)) c.depth156[dk] = lastM;");
rep("          if (empty % 10 === 0) ti41P(acct, 'Nhóm ' + g + ': đang cuộn tìm người mới (đã lướt ' + empty + ' màn hình)');\n          if (stall >= 6) { why = 'hết danh sách thành viên (cuộn ' + empty + ' màn hình, trang không tải thêm)'; break; }\n          if (empty >= 300) {",
  "          if (empty % 10 === 0) ti41P(acct, 'Nhóm ' + g + ': đang cuộn tìm người mới (đã lướt ' + lastM + ' người)');\n          if (stall >= 10) { why = 'hết danh sách thành viên (đã lướt ' + lastM + ' người, cuộn ' + empty + ' màn hình, Facebook không tải thêm dù đã đẩy lại 8 lần)'; try { const fd = await tabDiag72(acct, tab); if (fd) why += '. Mẫu trang: ' + fd; } catch (e) {} break; }\n          if (empty >= 1500) {");

// ---- (a) mời trùng: mỗi tài khoản chỉ bỏ qua người chính nó đã mời
rep("        if (key && c.done[key]) { skipped++; continue; }\n        if (key) c.done[key] = Date.now();   // fix49: giữ chỗ người này TRƯỚC khi bấm — tài khoản khác chạy song song không gửi trùng",
  "        const mine156 = (c.doneBy156 = c.doneBy156 || {})[acct] = c.doneBy156[acct] || {};   // bản 5.90 fix156 (anh chốt): các tài khoản ĐƯỢC mời trùng 1 người\n        if (key && mine156[key]) { skipped++; continue; }\n        if (key) { mine156[key] = Date.now(); c.done[key] = Date.now(); }");
rep("      if (skipped) why += '; bỏ qua ' + skipped + ' người tài khoản khác đã mời';",
  "      if (skipped) why += '; bỏ qua ' + skipped + ' người tài khoản này đã mời trước đó';");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix156) Kết bạn với khách: các tài khoản ĐƯỢC mời trùng 1 người (mỗi tài khoản chỉ bỏ qua người chính nó đã mời); danh sách thành viên nhóm cuộn sâu hơn (đếm theo số người, thu gọn hàng đã lướt cho trang nhẹ, Facebook chưa tải thì đẩy lại tới 10 lần), lần sau lướt nhanh qua số người đã xét.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix155)' + '\\' + 'n', b = '(bản 5.90 fix156)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.155.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.155.0').join('5.90.156.0')); }
console.log('patch156 OK');
