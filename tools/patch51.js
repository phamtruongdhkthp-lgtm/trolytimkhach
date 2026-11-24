// Bản vá fix51: 1 tài khoản chạy SONG SONG nhiều việc Tiện ích khác nhau (Kết bạn + Tham gia nhóm + Nuôi...) — khóa theo (việc + tài khoản)
'use strict';
const fs = require('fs');
const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); let miss = 0;
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) { console.log('MISS(' + n + '): ' + a.slice(0, 90)); miss++; return; } h = h.replace(a, () => b); };
const repIn = (from, to, a, b) => { const i = h.indexOf(from), j = h.indexOf(to, i + 1); if (i < 0 || j < 0) { console.log('MISS block ' + from.slice(0, 50)); miss++; return; } const seg = h.slice(i, j); if (!seg.includes(a)) { console.log('MISS in block(' + from.slice(0, 30) + '): ' + a.slice(0, 60)); miss++; return; } h = h.slice(0, i) + seg.split(a).join(b) + h.slice(j); };

// ---- khóa / dừng / tạm dừng theo khóa "việc|tài khoản" ----
rep("const ti49Stop = new Set();", `const ti49Stop = new Set();
// bản 5.90 fix51 (anh chốt 2026-11-04): 1 tài khoản chạy SONG SONG nhiều việc khác nhau (VD Hùng Bùi vừa Kết bạn vừa Tham gia nhóm) —
// mỗi việc 1 cửa sổ riêng; khóa / dừng / tạm dừng theo khóa "việc|tài khoản" (friend, join, nuoi, reply, harvest). Cùng 1 việc trên cùng 1 tài khoản vẫn chỉ chạy 1 lượt.
const ti51K = (kind, a) => kind + '|' + a;
const ti51Acc = k => String(k).split('|').slice(1).join('|');
const TI51_NAME = { friend: 'Kết bạn', join: 'Tham gia nhóm', nuoi: 'Nuôi', reply: 'Trả lời bình luận', harvest: 'Quét tương tác' };`);
rep("async function ti49Multi(name, fn, ids) {\n  const list = ids || ti49Accts(), free = list.filter(a => !ti32Busy.has(a)), busy = list.filter(a => ti32Busy.has(a));",
    "async function ti49Multi(name, fn, ids, kind) {\n  kind = kind || 'misc';\n  const list = ids || ti49Accts(), free = list.filter(a => !ti32Busy.has(ti51K(kind, a))), busy = list.filter(a => ti32Busy.has(ti51K(kind, a)));");
rep("+ ' đang chạy tiện ích khác, chờ xong rồi bấm.'); return 0; }", "+ ' đang chạy việc này rồi, chờ xong rồi bấm.'); return 0; }");
rep("if (busy.length) toast('Bỏ qua ' + busy.map(accName).join(', ') + ' (đang chạy việc khác).', 6000);", "if (busy.length) toast('Bỏ qua ' + busy.map(accName).join(', ') + ' (đang chạy ' + (TI51_NAME[kind] || 'việc này') + ' rồi).', 6000);");
rep("const a = free[i]; ti32Run(name + (free.length > 1 ? ' · ' + accName(a) : ''), a, () => fn(a));", "const a = free[i]; ti32Run(name + (free.length > 1 ? ' · ' + accName(a) : ''), a, () => fn(a), kind);");
rep("async function ti32Run(name, acct, fn) {\n  if (ti32Busy.has(acct)) { toast('Tài khoản ' + accName(acct) + ' đang chạy một tiện ích khác, chờ xong rồi bấm.'); return; }\n  if (!ti32Busy.size) ti32Stop = false; ti32Busy.add(acct); ti49Stop.delete(acct);",
    "async function ti32Run(name, acct, fn, kind) {\n  const key = ti51K(kind || 'misc', acct);   // fix51: khóa theo việc + tài khoản\n  if (ti32Busy.has(key)) { toast('Tài khoản ' + accName(acct) + ' đang chạy ' + (TI51_NAME[kind] || 'việc này') + ' rồi, chờ xong rồi bấm.'); return; }\n  if (!ti32Busy.size) ti32Stop = false; ti32Busy.add(key); ti49Stop.delete(key);");
rep("  finally { ti32Busy.delete(acct); ti50Pause.delete(acct); save(); try { renderTi32(); } catch (e) {} }", "  finally { ti32Busy.delete(key); ti50Pause.delete(key); save(); try { renderTi32(); } catch (e) {} }");

// ---- trong các việc: dùng khóa của đúng việc đó ----
const JOIN0 = 'async function ti32FindGroups(acct, hits) {', JOIN1 = '// bản 5.90 fix49: mỗi tài khoản 1 thanh nâu riêng';
repIn(JOIN0, JOIN1, 'ti49S(acct)', "ti49S(ti51K('join', acct))");
repIn(JOIN0, JOIN1, 'ti50Hold(acct)', "ti50Hold(ti51K('join', acct))");
const FR0 = 'async function ti41Friend(acct) {', FR1 = '// ---- giao diện danh mục ----';
repIn(FR0, FR1, 'ti49S(acct)', "ti49S(ti51K('friend', acct))");
repIn(FR0, FR1, 'ti50Hold(acct)', "ti50Hold(ti51K('friend', acct))");
rep("map(p => ({ paused: ti50Pause.has(p.acct), kind: 'join'", "map(p => ({ paused: ti50Pause.has(ti51K('join', p.acct)), kind: 'join'");
rep("map(p => ({ paused: ti50Pause.has(p.acct), kind: 'friend'", "map(p => ({ paused: ti50Pause.has(ti51K('friend', p.acct)), kind: 'friend'");
// thanh tiến trình: ⏸ / ■ theo đúng việc của thanh
rep("if (pz) { const a50 = (pz.dataset.progpause50 || '').split(':')[1]; if (ti50Pause.has(a50)) { ti50Pause.delete(a50); addLog('tienich', accName(a50) + ': chạy tiếp.'); } else { ti50Pause.add(a50); addLog('tienich', accName(a50) + ': tạm dừng (sau bước đang làm).'); }",
    "if (pz) { const pp = (pz.dataset.progpause50 || '').split(':'), a50 = pp[1], k50 = ti51K(pp[0], a50), n50 = TI51_NAME[pp[0]] || ''; if (ti50Pause.has(k50)) { ti50Pause.delete(k50); addLog('tienich', accName(a50) + ': ' + n50 + ' chạy tiếp.'); } else { ti50Pause.add(k50); addLog('tienich', accName(a50) + ': ' + n50 + ' tạm dừng (sau bước đang làm).'); }");
rep("const a49 = parts[1]; ti49Stop.add(a49); ti32Say('Đang dừng ' + esc(accName(a49)) + ' sau bước hiện tại...');",
    "const a49 = parts[1]; ti49Stop.add(ti51K(parts[0], a49)); ti32Say('Đang dừng ' + esc((TI51_NAME[parts[0]] || '') + ' · ' + accName(a49)) + ' sau bước hiện tại...');");
rep("if (ti41Progs[a49]) ti41P(a49, 'Đang dừng...'); if (ti45Progs[a49]) ti45P(a49,", "if (parts[0] === 'friend' && ti41Progs[a49]) ti41P(a49, 'Đang dừng...'); if (parts[0] === 'join' && ti45Progs[a49]) ti45P(a49,");
// ---- nơi gọi ----
rep("if (ti32Busy.has(a) || Date.now() - (c.last[a] || 0) < Math.max(15, +c.every || 120) * 60000) return; ti32Run('Nuôi tài khoản (tự động)', a, () => ti32Nuoi(a));",
    "if (ti32Busy.has(ti51K('nuoi', a)) || Date.now() - (c.last[a] || 0) < Math.max(15, +c.every || 120) * 60000) return; ti32Run('Nuôi tài khoản (tự động)', a, () => ti32Nuoi(a), 'nuoi');");
rep("if (k === 'nuoi') return ti32Run('Nuôi tài khoản', a, () => ti32Nuoi(a));", "if (k === 'nuoi') return ti32Run('Nuôi tài khoản', a, () => ti32Nuoi(a), 'nuoi');");
rep("if (k === 'reply') return ti32Run('Trả lời bình luận', a, () => ti32Reply(a));", "if (k === 'reply') return ti32Run('Trả lời bình luận', a, () => ti32Reply(a), 'reply');");
rep("if (k === 'harvest') return ti32Run('Quét người tương tác', a, () => ti32Harvest(a));", "if (k === 'harvest') return ti32Run('Quét người tương tác', a, () => ti32Harvest(a), 'harvest');");
rep("if (k === 'findg') return ti32Run('Tìm nhóm', a, () => ti32FindGroups(a));", "if (k === 'findg') return ti32Run('Tìm nhóm', a, () => ti32FindGroups(a), 'join');");
rep("return ti49Multi('Tham gia nhóm', x => ti32Join(x));", "return ti49Multi('Tham gia nhóm', x => ti32Join(x), null, 'join');");
rep("return ti49Multi('Tham gia nhóm theo link', x => ti32JoinLinks(x));", "return ti49Multi('Tham gia nhóm theo link', x => ti32JoinLinks(x), null, 'join');");
rep("return ti49Multi('Tìm + tham gia nhóm', x => ti32FindJoin(x));", "return ti49Multi('Tìm + tham gia nhóm', x => ti32FindJoin(x), null, 'join');");
rep("return ti49Multi('Kết bạn với khách', x => ti32Friend(x)); }", "return ti49Multi('Kết bạn với khách', x => ti32Friend(x), null, 'friend'); }");
rep("if (ti32Busy.has(id)) out.push('đang chạy Tiện ích');", "if ([...ti32Busy].some(k => ti51Acc(k) === id)) out.push('đang chạy Tiện ích');");
rep("dang_chay: [...ti32Busy].map(accName)", "dang_chay: [...ti32Busy].map(k => accName(ti51Acc(k)) + ' (' + (TI51_NAME[k.split('|')[0]] || 'tiện ích') + ')')");
// trợ lý Telegram
rep("    if (!multi49 && ti32Busy.has(ac.id)) return accName(ac.id) + ' đang chạy 1 việc Tiện ích khác, chờ xong rồi giao tiếp.';",
    "    const kind51 = { ket_ban_nhom: 'friend', tim_tham_gia_nhom: 'join', tham_gia_nhom_link: 'join', nuoi: 'nuoi', tra_loi_binh_luan: 'reply', quet_tuong_tac: 'harvest' }[a.viec] || 'misc';   // fix51\n    if (!multi49 && ti32Busy.has(ti51K(kind51, ac.id))) return accName(ac.id) + ' đang chạy ' + (TI51_NAME[kind51] || 'việc này') + ' rồi, chờ xong rồi giao tiếp.';");
rep("chatPush('tool', '✗ ' + name + ' (' + accName(x) + ') dừng: ' + e.message, src); throw e; }), ids49);", "chatPush('tool', '✗ ' + name + ' (' + accName(x) + ') dừng: ' + e.message, src); throw e; }), ids49, kind51);");
{ // lệnh 1 tài khoản của trợ lý: truyền loại việc
  const a = "ti32Run(name, ac.id, async () => { try { const r = await job[1](ac.id);";
  const i = h.indexOf(a); if (i < 0) { console.log('MISS agent ti32Run'); miss++; }
  else { const j = h.indexOf('} });', i); if (j < 0 || j - i > 600) { console.log('MISS agent end'); miss++; } else h = h.slice(0, j) + '} }, kind51);' + h.slice(j + 5); }
}
rep("(bản 5.90 fix50)\\nXuất", "(bản 5.90 fix51)\\nXuất"); rep("(bản 5.90 fix50)\\nNgày", "(bản 5.90 fix51)\\nNgày");
fs.writeFileSync(f, h); console.log(miss ? 'XONG, thiếu ' + miss : 'XONG, đủ');
