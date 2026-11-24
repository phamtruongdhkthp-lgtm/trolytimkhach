// Kiểm tra bản fix49: Kết bạn + Tham gia nhóm chạy NHIỀU TÀI KHOẢN cùng lúc
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix49', html.includes('(bản 5.90 fix49)'));
ck('giao diện: tick nhiều tài khoản', html.includes('data-ti49a="') && html.includes('if (t.dataset.ti49a !== undefined)'));
ck('nút Kết bạn / Tham gia nhóm chạy bằng mọi tài khoản đã tick', html.includes("return ti49Multi('Kết bạn với khách', x => ti32Friend(x));") && html.includes("return ti49Multi('Tìm + tham gia nhóm', x => ti32FindJoin(x));") && html.includes("return ti49Multi('Tham gia nhóm theo link', x => ti32JoinLinks(x));"));
ck('thanh tiến trình: Dừng chỉ dừng đúng tài khoản', html.includes("const a49 = parts[1]; ti49Stop.add(a49);"));
ck('trợ lý: tai_khoan nhận danh sách / "tất cả"', html.includes('const multi49 = ') && html.includes('ti49Multi(name, x => job[1](x)'));

const seg = (a, b) => { const i = L.findIndex(l => l.startsWith(a)), j = L.findIndex((l, k) => k > i && l.startsWith(b)); if (i < 0 || j < 0) throw new Error('không thấy đoạn ' + a); return L.slice(i, j).join('\n'); };
const code = 'const TI32_PT = "";\n' + seg('const TI32_DEF = {', '// ---- 5. Macro') + '\n' + seg('async function ti32Run(', 'async function ti32Tab(') + '\n' + seg('// ---- 4. Tìm nhóm theo từ khóa + tham gia ----', '// ---- giao diện danh mục ----');
function make(people, opts) {
  opts = opts || {};
  const db = { ti32: { acct: 'A', accts: ['A', 'B'], friend: { urls: 'https://www.facebook.com/groups/g1', max: opts.max || 4, gap: 60, done: {}, day: {} }, grp: { kw: 'chung cư', minMem: 1000, onlyPublic: true, max: 10, gap: 30, links: '', answer: '', found: [] } } };
  const clicks = [], logs = [], bars = new Set(), tabState = {};
  let stopB = opts.stopB || 0;
  const env = {
    db, accounts41: () => [{ id: 'A', name: 'Hùng' }, { id: 'B', name: 'Hạnh' }], accName: a => ({ A: 'Hùng', B: 'Hạnh' })[a] || a,
    sleep: () => new Promise(r => setTimeout(r, 0)), toast() {}, ti32Say() {}, esc: x => x, save() {}, renderTi32() {}, addLog: (k, m) => logs.push(m), openBrowser: async () => ({ ok: true }),
    tgNotify() {}, tabDiag72: async () => '', macro32: t => t, isStopped: () => false, easyRoute: () => null, callEasy: async () => '', callBrain: async () => '',
    ti32Tab: async (a, url, fn) => fn(a + '|' + url), ti32Click: async () => true, tabTypeHuman71: async () => {},
    tabMouse72: async (a, tab) => { const s = tabState[tab]; clicks.push([a, s && s.last]); if (stopB && a === 'B' && clicks.filter(c => c[0] === 'B').length >= stopB) mod.stop('B'); },
    tabEval71: async (a, tab, js) => {
      if (js.includes('dataset.ti41x')) { const s = tabState[tab] = tabState[tab] || { i: 0 }; const p = people[s.i++]; s.last = p; return p ? JSON.stringify({ p: [1, 1], name: p, uid: 'u' + p }) : ''; }
      if (js.includes('a[href*="/groups/"]')) return JSON.stringify([{ slug: 'g1', name: 'Nhóm 1', url: 'https://www.facebook.com/groups/g1', members: 9000, isPublic: true }, { slug: 'g2', name: 'Nhóm 2', url: 'https://www.facebook.com/groups/g2', members: 9000, isPublic: true }]);
      if (js.includes('data-ti44q],[data-ti44o]')) return '[]';
      if (js.includes('data-ti41row')) return 'yes';
      return '';
    },
    renderProgStack83: () => { for (const b of mod.bars()) bars.add(b.kind + ':' + b.id); }
  };
  const mod = new Function(...Object.keys(env), code + '\nreturn { ti49Multi, ti32Friend, ti32FindJoin, ti49Day, ti49Joined, ti32Busy, stop: a => ti49Stop.add(a), bars: () => progFriendBars41().concat(progJoinBars45()) };')(...Object.values(env));
  return { mod, db, clicks, logs, bars };
}
const idle = async (t) => { for (let i = 0; i < 4000; i++) { await new Promise(r => setTimeout(r, 0)); if (!t.mod.ti32Busy.size && i > 50) return; } };
(async () => {
  // Kết bạn: 2 tài khoản cùng lúc, cùng nhóm, cùng danh sách thành viên
  let t = make(['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10'], { max: 4 });
  const n = await t.mod.ti49Multi('Kết bạn với khách', x => t.mod.ti32Friend(x)); await idle(t);
  const by = a => t.clicks.filter(c => c[0] === a).map(c => c[1]);
  ck('cả 2 tài khoản đều chạy', n === 2 && by('A').length > 0 && by('B').length > 0, JSON.stringify(t.clicks));
  ck('mỗi tài khoản đủ giới hạn riêng (4 lời mời/tài khoản)', t.mod.ti49Day('A').n === 4 && t.mod.ti49Day('B').n === 4, 'A=' + t.mod.ti49Day('A').n + ' B=' + t.mod.ti49Day('B').n);
  const all = t.clicks.map(c => c[1]);
  ck('1 người chỉ nhận lời mời từ 1 tài khoản (không trùng)', new Set(all).size === all.length && all.length === 8, JSON.stringify(t.clicks));
  ck('mỗi tài khoản 1 thanh vàng riêng', t.bars.has('friend:A') && t.bars.has('friend:B'));
  ck('xong thì thanh tắt hết', t.mod.bars().length === 0);
  ck('nhật ký ghi tên tài khoản gửi', t.logs.some(l => /^Hùng: gửi lời mời kết bạn tới/.test(l)) && t.logs.some(l => /^Hạnh: gửi lời mời kết bạn tới/.test(l)));
  // Dừng 1 tài khoản: tài khoản kia chạy tiếp
  t = make(Array.from({ length: 30 }, (_, i) => 'Q' + i), { max: 6, stopB: 2 }); await t.mod.ti49Multi('Kết bạn với khách', x => t.mod.ti32Friend(x)); await idle(t);
  ck('bấm Dừng ở thanh của Hạnh: chỉ Hạnh dừng, Hùng chạy đủ', t.clicks.filter(c => c[0] === 'B').length === 2 && t.mod.ti49Day('A').n === 6, 'A=' + t.mod.ti49Day('A').n + ' B=' + t.clicks.filter(c => c[0] === 'B').length);
  // Facebook cảnh báo riêng tài khoản: đặt warn cho B -> B không chạy, A chạy
  t = make(['R1', 'R2', 'R3'], { max: 2 }); t.mod.ti49Day('B').warn = 'Bạn tạm thời bị chặn';
  await t.mod.ti49Multi('Kết bạn với khách', x => t.mod.ti32Friend(x)); await idle(t);
  ck('Facebook cảnh báo Hạnh: chỉ Hạnh nghỉ, Hùng vẫn chạy', t.clicks.every(c => c[0] === 'A') && t.mod.ti49Day('A').n === 2);
  // Tham gia nhóm: mỗi tài khoản tự tham gia cùng các nhóm tìm được
  t = make([]); await t.mod.ti49Multi('Tìm + tham gia nhóm', x => t.mod.ti32FindJoin(x)); await idle(t);
  const f = t.db.ti32.grp.found;
  ck('tìm nhóm: không nhân đôi danh sách', f.length === 2);
  ck('mỗi tài khoản đều gửi tham gia cả 2 nhóm (trạng thái riêng)', f.every(g => t.mod.ti49Joined(g).A === true && t.mod.ti49Joined(g).B === true), JSON.stringify(f.map(g => g.joinedBy)));
  ck('mỗi tài khoản 1 thanh nâu riêng', t.bars.has('join:A') && t.bars.has('join:B'));
  // chạy lại: tài khoản đã vào thì không gửi lại
  const before = t.logs.length; await t.mod.ti49Multi('Tìm + tham gia nhóm', x => t.mod.ti32FindJoin(x)); await idle(t);
  ck('chạy lại: nhóm đã gửi tham gia thì không gửi lại', !t.logs.slice(before).some(l => /gửi yêu cầu tham gia nhóm/.test(l)));
  // dữ liệu cũ (trước fix49): g.joined = true thuộc tài khoản đang chọn
  const old = { slug: 'x', joined: true }; ck('dữ liệu cũ g.joined chuyển sang tài khoản đang chọn', t.mod.ti49Joined(old).A === true && !t.mod.ti49Joined(old).B);
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
