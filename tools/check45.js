// Kiểm tra bản fix45: thanh tiến trình NÂU cho Tham gia nhóm + Kết bạn / Tham gia nhóm luôn chạy lặng (park)
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
const cs = fs.readFileSync(path.join(dir, 'Cdp.cs'), 'utf8'), app = fs.readFileSync(path.join(dir, 'App.cs'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix45', html.includes('(bản 5.90 fix45)'));
ck('C#: park| ép cửa sổ ra ngoài màn hình kể cả khi Chrome đang mở hiện', app.includes('cdp.TabOpen71(url71, show41, park45)') && cs.includes('if (!curQuiet28 && !force)') && cs.includes('ParkAt30((m, a) => TabCall71(text, m, a, 5000), park);'));
ck('Kết bạn chạy park', html.includes("}, { park: true });   // bản 5.90 fix44/fix45 (anh chốt): Kết bạn LUÔN chạy lặng"));
ck('Tìm nhóm + Tham gia nhóm chạy park', (html.match(/\}, \{ park: true \}\);/g) || []).length >= 3);
ck('thanh nâu cùng chồng thanh, có Xem / Dừng', html.includes('#gProgStack .prog83.join{border:1px solid #b07a3f;background:#2a1a0d}') && html.includes("typeof progJoinBars45 === 'function' ? progJoinBars45() : []") && html.includes("if (parts[0] === 'friend' || parts[0] === 'join') { ti32Stop = true;"));
ck('tabOpen71 gửi park|', html.includes("(show === 'park' ? 'park|' : show ? 'show|' : '') + url"));

const s = lines.findIndex(l => l.startsWith('// ---- 4. Tìm nhóm theo từ khóa + tham gia ----')), e = lines.findIndex((l, i) => i > s && l.startsWith('// ---- 6. Kết bạn với thành viên nhóm'));
(async () => {
  const G = { kw: 'thuê chung cư hà nội; cho thuê căn hộ', minMem: 1000, onlyPublic: true, found: [], max: 10, gap: 30, answer: '' };
  const seen = [], opened = []; let mod;
  const env = {
    TI32_PT: '', ti32: () => ({ grp: G }), ti32Stop: false, ti32Sleep: async () => {}, ti32Say() {}, esc: x => x, save() {}, renderTi32() {}, addLog() {}, accName: a => a, macro32: t => t, isStopped: () => false,
    tabEval71: async (a, t, js) => js.includes('a[href*="/groups/"]') ? JSON.stringify([{ slug: 'g' + t.length, name: 'Nhóm ' + t.length, url: 'https://www.facebook.com/groups/g' + t.length, members: 5000, isPublic: true }]) : '',
    ti32Tab: async (a, url, fn, o) => { opened.push([url, o && o.park]); return fn(url); }, ti32Click: async () => true, tabTypeHuman71: async () => {},
    easyRoute: () => null, callEasy: async () => '', callBrain: async () => '',
    renderProgStack83: () => { seen.push(JSON.stringify(mod.progJoinBars45())); }
  };
  mod = new Function(...Object.keys(env), lines.slice(s, e).join('\n') + '\nreturn { ti32FindJoin, progJoinBars45, get prog() { return ti45Prog; } };')(...Object.values(env));
  const r = await mod.ti32FindJoin('hung');
  ck('tìm + tham gia chạy hết', /tìm thấy 2 nhóm mới/.test(r) && /đã gửi yêu cầu tham gia 2\/2/.test(r), r);
  ck('mọi cửa sổ Tìm / Tham gia đều mở chế độ park (chạy lặng)', opened.length === 4 && opened.every(o => o[1] === true), JSON.stringify(opened));
  ck('thanh nâu hiện suốt lúc chạy (tìm -> tham gia, không tắt giữa chừng)', seen.length > 4 && seen.slice(0, -1).every(b => /"kind":"join"/.test(b)) && seen.some(b => /Tìm nhóm: \\"thuê chung cư/.test(b)) && seen.some(b => /Đã gửi 2\/2/.test(b)));
  ck('xong thì thanh nâu tắt', seen[seen.length - 1] === '[]' && mod.prog === null);
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
