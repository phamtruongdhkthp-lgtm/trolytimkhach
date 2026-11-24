// Bản vá fix49: Tiện ích chạy NHIỀU TÀI KHOẢN cùng lúc (Kết bạn + Tham gia nhóm)
'use strict';
const fs = require('fs');
const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); let miss = 0;
const rep = (a, b, all) => { const n = h.split(a).length - 1; if (n === 0 || (!all && n !== 1)) { console.log('MISS(' + n + '): ' + a.slice(0, 90)); miss++; return; } h = all ? h.split(a).join(b) : h.replace(a, () => b); };
// chỉ thay trong đoạn [from, to)
const repIn = (from, to, a, b) => { const i = h.indexOf(from), j = h.indexOf(to, i + 1); if (i < 0 || j < 0) { console.log('MISS block ' + from.slice(0, 50)); miss++; return; } const seg = h.slice(i, j); const n = seg.split(a).length - 1; if (!n) { console.log('MISS in block(' + from.slice(0, 30) + '): ' + a.slice(0, 60)); miss++; return; } h = h.slice(0, i) + seg.split(a).join(b) + h.slice(j); };

// ---- A. lõi: dừng theo tài khoản, danh sách tài khoản đã tick, chạy lệch giờ ----
rep("let ti32Stop = false; const ti32Busy = new Set();",
`let ti32Stop = false; const ti32Busy = new Set();
// bản 5.90 fix49 (anh chốt 2026-11-04): Kết bạn + Tham gia nhóm chạy NHIỀU TÀI KHOẢN cùng lúc — mỗi tài khoản Chrome riêng, dừng riêng,
// thanh tiến trình riêng, đếm lời mời/ngày + cảnh báo riêng; 1 người chỉ nhận lời mời từ 1 tài khoản; trạng thái tham gia nhóm riêng từng tài khoản;
// các tài khoản bắt đầu lệch nhau 20–40 giây; cài đặt dùng chung. Mục 1–3 chạy bằng tài khoản tick đầu tiên.
const ti49Stop = new Set();
const ti49S = a => ti32Stop || ti49Stop.has(a);
function ti49Accts() {
  const c = ti32(), ids = accounts41().map(x => x.id);
  let a = (Array.isArray(c.accts) ? c.accts : [c.acct || 'main']).filter(x => ids.includes(x));
  if (!a.length) a = [ids.includes(c.acct) ? c.acct : (ids[0] || 'main')];
  return a;
}
// chạy 1 việc bằng nhiều tài khoản: tài khoản sau bắt đầu sau tài khoản trước 20–40 giây; không chờ nhau chạy xong
async function ti49Multi(name, fn, ids) {
  const list = ids || ti49Accts(), free = list.filter(a => !ti32Busy.has(a)), busy = list.filter(a => ti32Busy.has(a));
  if (!free.length) { toast((list.length > 1 ? 'Các tài khoản đã tick' : 'Tài khoản ' + accName(list[0])) + ' đang chạy tiện ích khác, chờ xong rồi bấm.'); return 0; }
  if (busy.length) toast('Bỏ qua ' + busy.map(accName).join(', ') + ' (đang chạy việc khác).', 6000);
  if (!ti32Busy.size) ti32Stop = false;
  (async () => {
    for (let i = 0; i < free.length; i++) {
      if (i) {
        const w = 20000 + Math.random() * 20000;
        ti32Say('<b>' + esc(name) + '</b>: ' + esc(accName(free[i])) + ' bắt đầu sau ' + Math.round(w / 1000) + ' giây (chạy lệch giờ cho giống người thật)...');
        await sleep(w); if (ti32Stop) break;
      }
      const a = free[i]; ti32Run(name + (free.length > 1 ? ' · ' + accName(a) : ''), a, () => fn(a));
    }
  })();
  return free.length;
}`);
rep("ti32Busy.add(acct); ti32Stop = false; ti32Say(", "if (!ti32Busy.size) ti32Stop = false; ti32Busy.add(acct); ti49Stop.delete(acct); ti32Say(");   // fix49: không xóa lệnh dừng của tài khoản khác đang chạy

// ---- B. Tham gia nhóm: trạng thái đã tham gia riêng từng tài khoản + dừng theo tài khoản + thanh nâu theo tài khoản ----
rep("async function ti32FindGroups(acct) {", `// bản 5.90 fix49: g.joinedBy = { tài khoản: true | lý do chưa vào được } (cũ: g.joined chung — gán cho tài khoản đang chọn lúc đó)
function ti49Joined(g) { if (!g.joinedBy) { g.joinedBy = {}; if (g.joined) g.joinedBy[ti32().acct || 'main'] = g.joined; } return g.joinedBy; }
async function ti32FindGroups(acct, hits) {`);
repIn("async function ti32FindGroups(acct, hits) {", "const TI32_JOIN_JS", "if (ti32Stop) break;", "if (ti49S(acct)) break;");
repIn("async function ti32FindGroups(acct, hits) {", "const TI32_JOIN_JS", "        if (c.found.some(x => x.slug === g.slug)) continue;", "        if (hits) hits.push(g.slug);   // fix49: nhóm hợp lệ của lượt tìm này (kể cả nhóm tài khoản khác đã tìm ra trước) -> tài khoản này vẫn tham gia\n        if (c.found.some(x => x.slug === g.slug)) continue;");
repIn("async function ti32Join(acct, only) {", "const ti32GroupSlugs", "g.pick && g.joined !== true &&", "g.pick && ti49Joined(g)[acct] !== true &&");
repIn("async function ti32Join(acct, only) {", "const ti32GroupSlugs", "if (ti32Stop) break;", "if (ti49S(acct)) break;");
repIn("async function ti32Join(acct, only) {", "const ti32GroupSlugs", "{ g.joined = 'không thấy nút Tham gia (đã tham gia / đang chờ duyệt?)'; return; }", "{ ti49Joined(g)[acct] = 'không thấy nút Tham gia (đã tham gia / đang chờ duyệt?)'; return; }");
repIn("async function ti32Join(acct, only) {", "const ti32GroupSlugs", "g.joined = true; n++; addLog('tienich', 'Gửi yêu cầu tham gia nhóm ' + g.name", "ti49Joined(g)[acct] = true; g.joined = true; n++; addLog('tienich', accName(acct) + ': gửi yêu cầu tham gia nhóm ' + g.name");
repIn("async function ti44Answer(acct, tab, g) {", "const ti32GroupSlugs", "if (ti32Stop) break;", "if (ti49S(acct)) break;");
rep("  const c = ti32().grp, before = c.found.length;\n  ti45Begin(acct, 'Tìm nhóm...'); try {   // fix45: giữ thanh nâu liền mạch từ lúc tìm tới lúc tham gia xong\n  const r1 = await ti32FindGroups(acct);\n  const slugs = c.found.slice(before).map(g => g.slug);\n  if (!slugs.length || ti32Stop) return r1;",
    "  const c = ti32().grp, hits = [];\n  ti45Begin(acct, 'Tìm nhóm...'); try {   // fix45: giữ thanh nâu liền mạch từ lúc tìm tới lúc tham gia xong\n  const r1 = await ti32FindGroups(acct, hits);\n  const slugs = [...new Set(hits)];   // fix49: mọi nhóm hợp lệ tài khoản này tìm thấy (kể cả nhóm tài khoản khác đã tìm ra)\n  if (!slugs.length || ti49S(acct)) return r1;");
// thanh nâu theo tài khoản
rep(`let ti45Prog = null, ti45Depth = 0;
function ti45Begin(acct, msg) { if (!ti45Depth++) ti45Prog = { acct, n: 0, total: 0, msg: msg || '', started: Date.now() }; else if (msg && ti45Prog) ti45Prog.msg = msg; try { renderProgStack83(); } catch (e) {} }
function ti45End() { if (--ti45Depth <= 0) { ti45Depth = 0; ti45Prog = null; } try { renderProgStack83(); } catch (e) {} }
function ti45P(n, total, msg) { if (!ti45Prog) return; ti45Prog.n = n; ti45Prog.total = total; if (msg) ti45Prog.msg = msg; try { renderProgStack83(); } catch (e) {} }
function progJoinBars45() {
  if (!ti45Prog) return [];
  const p = ti45Prog, pct = p.total ? Math.min(100, Math.round(p.n * 100 / p.total)) : 0;
  return [{ kind: 'join', id: p.acct, title: 'Tham gia nhóm · ' + accName(p.acct), dn: p.n, total: p.total, pct, next: p.msg || '', started: p.started }];
}`, `// bản 5.90 fix49: mỗi tài khoản 1 thanh nâu riêng
const ti45Progs = {}, ti45Depths = {};
function ti45Begin(acct, msg) { if (!ti45Depths[acct]) ti45Progs[acct] = { acct, n: 0, total: 0, msg: msg || '', started: Date.now() }; else if (msg && ti45Progs[acct]) ti45Progs[acct].msg = msg; ti45Depths[acct] = (ti45Depths[acct] || 0) + 1; try { renderProgStack83(); } catch (e) {} }
function ti45End(acct) { ti45Depths[acct] = (ti45Depths[acct] || 1) - 1; if (ti45Depths[acct] <= 0) { delete ti45Depths[acct]; delete ti45Progs[acct]; } try { renderProgStack83(); } catch (e) {} }
function ti45P(acct, n, total, msg) { const p = ti45Progs[acct]; if (!p) return; p.n = n; p.total = total; if (msg) p.msg = msg; try { renderProgStack83(); } catch (e) {} }
function progJoinBars45() {
  return Object.values(ti45Progs).map(p => ({ kind: 'join', id: p.acct, title: 'Tham gia nhóm · ' + accName(p.acct), dn: p.n, total: p.total, pct: p.total ? Math.min(100, Math.round(p.n * 100 / p.total)) : 0, next: p.msg || '', started: p.started }));
}`);
repIn("async function ti32FindGroups(acct, hits) {", "// ---- 6. Kết bạn với thành viên nhóm", "ti45P(", "ti45P(acct, ");
repIn("async function ti32FindGroups(acct, hits) {", "// bản 5.90 fix49: mỗi tài khoản 1 thanh nâu riêng", "ti45End()", "ti45End(acct)");

// ---- C. Kết bạn: đếm/ngày + cảnh báo riêng từng tài khoản, không gửi trùng người, thanh vàng theo tài khoản ----
rep(`let ti41Prog = null;
function ti41P(msg) { if (!ti41Prog) return; const c = ti32().friend; ti41Prog.n = c.day.n || 0; if (msg) ti41Prog.msg = msg; try { renderProgStack83(); } catch (e) {} }
function progFriendBars41() {
  if (!ti41Prog) return [];
  const p = ti41Prog, pct = Math.min(100, Math.round((p.n || 0) * 100 / (p.cap || 1)));
  return [{ kind: 'friend', id: p.acct, title: 'Kết bạn · ' + accName(p.acct), dn: p.n || 0, total: p.cap, pct, next: p.msg || '', started: p.started }];
}
async function ti32Friend(acct) {
  const c = ti32().friend;
  ti41Prog = { acct, cap: Math.max(1, +c.max || 10), n: 0, msg: 'Đang mở nhóm...', started: Date.now() }; ti41P();
  try { return await ti41Friend(acct); } finally { ti41Prog = null; try { renderProgStack83(); } catch (e) {} }
}`, `// bản 5.90 fix49: mỗi tài khoản 1 thanh vàng + 1 bộ đếm lời mời/ngày (dayBy[tài khoản] = {d, n, warn})
const ti41Progs = {};
function ti49Day(a) {
  const c = ti32().friend, today = new Date().toDateString(); c.dayBy = c.dayBy || {};
  if (!c.dayBy[a] && c.day && c.day.d === today && a === (ti32().acct || 'main')) c.dayBy[a] = c.day;   // số đếm cũ (trước fix49) thuộc tài khoản đang chọn
  if (!c.dayBy[a] || c.dayBy[a].d !== today) c.dayBy[a] = { d: today, n: 0 };
  return c.dayBy[a];
}
function ti41P(acct, msg) { const p = ti41Progs[acct]; if (!p) return; p.n = ti49Day(acct).n || 0; if (msg) p.msg = msg; try { renderProgStack83(); } catch (e) {} }
function progFriendBars41() {
  return Object.values(ti41Progs).map(p => ({ kind: 'friend', id: p.acct, title: 'Kết bạn · ' + accName(p.acct), dn: p.n || 0, total: p.cap, pct: Math.min(100, Math.round((p.n || 0) * 100 / (p.cap || 1))), next: p.msg || '', started: p.started }));
}
async function ti32Friend(acct) {
  const c = ti32().friend;
  ti41Progs[acct] = { acct, cap: Math.max(1, +c.max || 10), n: 0, msg: 'Đang mở nhóm...', started: Date.now() }; ti41P(acct);
  try { return await ti41Friend(acct); } finally { delete ti41Progs[acct]; try { renderProgStack83(); } catch (e) {} }
}`);
rep("  const c = ti32().friend, today = new Date().toDateString();\n  if (c.day.d !== today) c.day = { d: today, n: 0 };\n  const cap = Math.max(1, +c.max || 10), gap = Math.max(10, +c.gap || 60);",
    "  const c = ti32().friend, day = ti49Day(acct);   // fix49: đếm + cảnh báo riêng tài khoản này\n  const cap = Math.max(1, +c.max || 10), gap = Math.max(10, +c.gap || 60);");
repIn("async function ti41Friend(acct) {", "// ---- giao diện danh mục ----", "c.day.", "day.");
repIn("async function ti41Friend(acct) {", "// ---- giao diện danh mục ----", "ti32Stop", "ti49S(acct)");
repIn("async function ti41Friend(acct) {", "// ---- giao diện danh mục ----", "ti41P(", "ti41P(acct, ");
rep("        if (key && c.done[key]) continue;\n", "        if (key && c.done[key]) continue;\n        if (key) c.done[key] = Date.now();   // fix49: giữ chỗ người này TRƯỚC khi bấm — tài khoản khác chạy song song không gửi trùng\n");
rep("        n++; sent++; day.n++; if (key) c.done[key] = Date.now();", "        n++; sent++; day.n++;");
rep("addLog('tienich', 'Gửi lời mời kết bạn tới ' + (r.name || '?') + ' (nhóm ' + g + ')'", "addLog('tienich', accName(acct) + ': gửi lời mời kết bạn tới ' + (r.name || '?') + ' (nhóm ' + g + ')'");

// ---- D. giao diện: tick nhiều tài khoản, số lời mời hôm nay từng tài khoản, trạng thái tham gia nhóm từng tài khoản ----
rep(`'<div class="card"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><b>Chạy bằng tài khoản</b><select id="ti32Acct" style="width:auto">' + accOpts + '</select>' +`,
    `'<div class="card"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><b>Chạy bằng tài khoản</b>' + accounts41().map(x => '<label class="chk" style="margin:0"><input type="checkbox" data-ti49a="' + x.id + '"' + (ti49Accts().includes(x.id) ? ' checked' : '') + '> ' + esc(x.name || x.id) + '</label>').join('') +`);
rep(`'<p class="hint">Danh mục thử nghiệm, tách riêng hoàn toàn:`, `'<p class="hint"><b>Tick nhiều tài khoản:</b> Kết bạn và Tham gia nhóm chạy CÙNG LÚC bằng mọi tài khoản đã tick (mỗi tài khoản Chrome riêng, bắt đầu lệch nhau 20–40 giây, mỗi tài khoản 1 thanh tiến trình + nút Dừng riêng). Mục 1–3 chạy bằng tài khoản tick đầu tiên. Danh mục thử nghiệm, tách riêng hoàn toàn:`);
rep("(g.joined === true ? ' · ✓ đã gửi tham gia' : g.joined ? ' · ' + esc(g.joined) : '')",
    "(() => { const jb = ti49Joined(g), ok = Object.keys(jb).filter(k => jb[k] === true).map(accName), bad = Object.keys(jb).filter(k => jb[k] !== true).map(k => accName(k) + ': ' + jb[k]); return (ok.length ? ' · ✓ đã gửi tham gia: ' + esc(ok.join(', ')) : '') + (bad.length ? ' · ' + esc(bad.join('; ')) : ''); })()");
rep("'Cách 1: tìm nhóm theo 1 hoặc nhiều từ khóa, chỉ lấy nhóm đủ số thành viên, rồi tham gia luôn (hoặc \"Chỉ tìm nhóm\" để tick chọn trước). Cách 2: tham gia đúng các nhóm anh dán link. Nhóm đã gửi tham gia thì không gửi lại.'",
    "'Cách 1: tìm nhóm theo 1 hoặc nhiều từ khóa, chỉ lấy nhóm đủ số thành viên, rồi tham gia luôn (hoặc \"Chỉ tìm nhóm\" để tick chọn trước). Cách 2: tham gia đúng các nhóm anh dán link. Mỗi tài khoản đã tick tự tham gia (nhóm nào tài khoản đó đã gửi tham gia thì không gửi lại; tài khoản khác vẫn xin vào bình thường). \"Chỉ tìm nhóm\" dùng tài khoản tick đầu tiên.'");
rep("ti32Field('friend.max', 'Tối đa', 'text', 50, 'lời mời / ngày (tổng mọi nhóm)')", "ti32Field('friend.max', 'Tối đa', 'text', 50, 'lời mời / ngày cho MỖI tài khoản (tổng mọi nhóm)')");
rep("Nhóm không còn ai để kết bạn thì sang nhóm sau. Hôm nay đã gửi ' + (c.friend.day.d === new Date().toDateString() ? c.friend.day.n : 0) + (c.friend.day.d === new Date().toDateString() && c.friend.day.warn ? ' — <b style=\"color:var(--bad)\">Facebook đã cảnh báo, dừng đến mai</b>' : '') + '.');",
    "Nhóm không còn ai để kết bạn thì sang nhóm sau. Nhiều tài khoản chạy cùng lúc thì 1 người chỉ nhận lời mời từ 1 tài khoản; Facebook cảnh báo tài khoản nào thì chỉ tài khoản đó dừng. Hôm nay đã gửi: ' + ti49Accts().map(x => { const d = ti49Day(x); return esc(accName(x)) + ' ' + d.n + (d.warn ? ' <b style=\"color:var(--bad)\">(Facebook cảnh báo, dừng đến mai)</b>' : ''); }).join(' · ') + '.');");
rep("  if (t.id === 'ti32Acct') { c.acct = t.value; save(); renderTi32(); return; }",
    "  if (t.id === 'ti32Acct') { c.acct = t.value; save(); renderTi32(); return; }\n  if (t.dataset.ti49a !== undefined) { const set = new Set(ti49Accts()); if (t.checked) set.add(t.dataset.ti49a); else set.delete(t.dataset.ti49a); if (!set.size) { t.checked = true; toast('Cần tick ít nhất 1 tài khoản.'); return; } c.accts = accounts41().map(x => x.id).filter(x => set.has(x)); c.acct = c.accts[0]; save(); renderTi32(); return; }   // fix49");
// nút chạy: Kết bạn + Tham gia nhóm chạy bằng mọi tài khoản đã tick
rep("  const c = ti32(), a = c.acct || 'main', k = b.dataset.ti32run;", "  const c = ti32(), a = ti49Accts()[0] || c.acct || 'main', k = b.dataset.ti32run;");
rep("  if (k === 'joing') return ti32Run('Tham gia nhóm', a, () => ti32Join(a));", "  if (k === 'joing') return ti49Multi('Tham gia nhóm', x => ti32Join(x));");
rep("  if (k === 'joinlinks') return ti32Run('Tham gia nhóm theo link', a, () => ti32JoinLinks(a));", "  if (k === 'joinlinks') return ti49Multi('Tham gia nhóm theo link', x => ti32JoinLinks(x));");
rep("  if (k === 'findjoin') return ti32Run('Tìm + tham gia nhóm', a, () => ti32FindJoin(a));", "  if (k === 'findjoin') return ti49Multi('Tìm + tham gia nhóm', x => ti32FindJoin(x));");
rep("  if (k === 'friend') { ti41Commit(); return ti32Run('Kết bạn với khách', a, () => ti32Friend(a)); }", "  if (k === 'friend') { ti41Commit(); return ti49Multi('Kết bạn với khách', x => ti32Friend(x)); }");

// ---- E. thanh tiến trình: Dừng / Xem đúng tài khoản ----
rep("if (parts[0] === 'friend' || parts[0] === 'join') { ti32Stop = true; if (ti45Prog) ti45P(ti45Prog.n, ti45Prog.total, 'Đang dừng...'); ti32Say('Đang dừng sau bước hiện tại...'); if (ti41Prog) ti41P('Đang dừng...'); return; }",
    "if (parts[0] === 'friend' || parts[0] === 'join') { const a49 = parts[1]; ti49Stop.add(a49); ti32Say('Đang dừng ' + esc(accName(a49)) + ' sau bước hiện tại...'); if (ti41Progs[a49]) ti41P(a49, 'Đang dừng...'); if (ti45Progs[a49]) ti45P(a49, ti45Progs[a49].n, ti45Progs[a49].total, 'Đang dừng...'); return; }   // fix49: chỉ dừng tài khoản của thanh đó");

// ---- F. trợ lý Telegram: tai_khoan nhận danh sách hoặc "tất cả" cho Kết bạn / Tham gia nhóm ----
rep("    const ac = ag35Acc(a.tai_khoan); if (ac.err) return ac.err;\n    if (ti32Busy.has(ac.id)) return accName(ac.id) + ' đang chạy 1 việc Tiện ích khác, chờ xong rồi giao tiếp.';",
    "    const multi49 = ['ket_ban_nhom', 'tim_tham_gia_nhom', 'tham_gia_nhom_link'].includes(a.viec) && (Array.isArray(a.tai_khoan) || /^(tất cả|tat ca|all|cả hai|ca hai|mọi)/i.test(String(a.tai_khoan || '').trim()));   // fix49\n    let ids49 = null;\n    if (multi49) { ids49 = Array.isArray(a.tai_khoan) ? [] : accounts41().map(x => x.id); if (Array.isArray(a.tai_khoan)) for (const t of a.tai_khoan) { const r = ag35Acc(t); if (r.err) return r.err; if (!ids49.includes(r.id)) ids49.push(r.id); } if (!ids49.length) return 'Chưa rõ tài khoản nào.'; }\n    const ac = multi49 ? { id: ids49[0] } : ag35Acc(a.tai_khoan); if (ac.err) return ac.err;\n    if (!multi49 && ti32Busy.has(ac.id)) return accName(ac.id) + ' đang chạy 1 việc Tiện ích khác, chờ xong rồi giao tiếp.';");
rep("    c.acct = ac.id; save(); try { renderTi32(); } catch (e) {}\n    const src = lastSrc41, name = job[0];",
    "    if (multi49) c.accts = ids49.slice();\n    c.acct = ac.id; save(); try { renderTi32(); } catch (e) {}\n    const src = lastSrc41, name = job[0];\n    if (multi49) { const n49 = await ti49Multi(name, x => job[1](x).then(r => { chatPush('tool', '✓ ' + name + ' (' + accName(x) + '): ' + (r || 'xong') + '.', src); return r; }, e => { chatPush('tool', '✗ ' + name + ' (' + accName(x) + ') dừng: ' + e.message, src); throw e; }), ids49); return n49 ? 'Đã bắt đầu \"' + name + '\" bằng ' + n49 + ' tài khoản (' + ids49.map(accName).join(', ') + '), lệch nhau 20–40 giây. Xong mỗi tài khoản em báo.' : 'Các tài khoản này đang chạy tiện ích khác, chờ xong rồi giao tiếp.'; }");
rep("ket_ban_nhom: {links: [...], toi_da_ngay, cach_nhau_giay}", "ket_ban_nhom: {links: [...], toi_da_ngay, cach_nhau_giay}; RIÊNG ket_ban_nhom / tim_tham_gia_nhom / tham_gia_nhom_link: tai_khoan có thể là danh sách tên [\"Hùng\", \"Hạnh\"] hoặc \"tất cả\" để chạy nhiều tài khoản cùng lúc (toi_da_ngay là cho MỖI tài khoản)");
rep("hom_nay: ti.friend.day && ti.friend.day.d === new Date().toDateString() ? ti.friend.day.n : 0", "hom_nay: Object.values(ti.friend.dayBy || {}).filter(d => d && d.d === new Date().toDateString()).reduce((s, d) => s + (d.n || 0), 0)");

// nhãn bản
rep("(bản 5.90 fix48)\\nXuất", "(bản 5.90 fix49)\\nXuất"); rep("(bản 5.90 fix48)\\nNgày", "(bản 5.90 fix49)\\nNgày");
fs.writeFileSync(f, h); console.log(miss ? 'XONG, thiếu ' + miss : 'XONG, đủ');
