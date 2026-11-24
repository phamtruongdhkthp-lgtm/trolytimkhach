// fix92 (anh dặn 06/11): thanh hạn mức ChatGPT phải cập nhật LUÔN, không chờ 10 phút.
// 1) mỗi lần tool hỏi AI, Codex báo % hạn mức mới của tài khoản vừa dùng -> vẽ lại ô + thanh trên cùng ngay (trước chỉ lưu, không vẽ)
// 2) mở trang Kết nối AI: lần đọc đủ gần nhất cũ hơn 2 phút thì đọc lại hết; đang mở trang thì tài khoản đang dùng đọc lại mỗi 60 giây
// 3) khung hạn mức đã qua giờ mở lại -> thanh về đầy ngay (không chờ lần đọc sau); vẽ lại mỗi 30 giây khi đang mở trang
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (1)
rep("  if (ra > Date.now()) { st.restUntil = ra; st.why = 'hết hạn mức, mở lại lúc ' + hm48(ra); }\n}",
  "  if (ra > Date.now()) { st.restUntil = ra; st.why = 'hết hạn mức, mở lại lúc ' + hm48(ra); }\n" +
  "  try { if (typeof ai92Paint === 'function') ai92Paint(); } catch (e) {}   // bản 5.90 fix92: vẽ lại ngay\n}");
// (3) % đã dùng cho thanh: khung đã qua giờ mở lại thì coi như 0
rep("const c = subStates.codex[a.id] || {}, st = keyStat(acctKey(a.id, P)), i = I[a.id] || {}, used = usedPct48(i);",
  "const c = subStates.codex[a.id] || {}, st = keyStat(acctKey(a.id, P)), i = I[a.id] || {}, used = ai92Used(i);");
rep("let ai90At = 0, ai90Busy = false;",
  "// bản 5.90 fix92: % đã dùng để vẽ thanh — khung nào đã qua giờ mở lại thì tính 0 (hạn mức đã hồi)\n" +
  "function ai92Used(i) { if (!i || !i.rl) return null; const now = Date.now() / 1000; const a = [i.rl.primary, i.rl.secondary].filter(Boolean).map(x => x.resetsAt && x.resetsAt < now ? 0 : Number(x.usedPercent) || 0); return a.length ? Math.max(...a) : null; }\n" +
  "let ai92T = 0, ai92Full = 0;\n" +
  "function ai92Paint() { if (ai92T) return; ai92T = setTimeout(() => { ai92T = 0; try { renderStats48(); } catch (e) {} if (currentTab === 'ai') { try { renderCodexAccts(); } catch (e) {} } }, 400); }\n" +
  "let ai90At = 0, ai90Busy = false;");
// (2) mở trang + đọc định kỳ khi đang mở trang
rep("{ const ra90 = readAllLimits48; readAllLimits48 = async function () { const r = await ra90.apply(this, arguments);",
  "{ const ra90 = readAllLimits48; readAllLimits48 = async function () { const r = await ra90.apply(this, arguments); ai92Full = Date.now();");
rep("{ const st89 = window.showTab; window.showTab = tab => { st89(tab); if (tab === 'ai') { try { renderAI48(); } catch (e) {} try { renderAi89(); } catch (e) {} } }; }",
  "{ const st89 = window.showTab; window.showTab = tab => { st89(tab); if (tab === 'ai') { try { renderAI48(); } catch (e) {} try { renderAi89(); } catch (e) {} if (Date.now() - ai92Full > 120000 && !rlBusy48) readAllLimits48().catch(() => {}); } }; }\n" +
  "setInterval(() => { try {   // bản 5.90 fix92: đang mở Kết nối AI -> tài khoản đang dùng đọc lại mỗi 60 giây, vẽ lại thanh mỗi 30 giây\n" +
  "  if (LANE || currentTab !== 'ai' || document.hidden) return; ai92Paint();\n" +
  "  ai92Tick = (ai92Tick || 0) + 1; if (ai92Tick % 2 || rlBusy48) return;\n" +
  "  const k = (db.activeKey || {}).codex, id = k ? keyAcct(k) : codexActive('codex'); if (id && (subStates.codex[id] || {}).loggedIn) readLimits48(id, true).catch(() => {});\n" +
  "} catch (e) {} }, 30000);\nlet ai92Tick = 0;");
fs.writeFileSync(f, s);
console.log('ok');
