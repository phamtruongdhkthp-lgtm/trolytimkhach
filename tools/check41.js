// Kiểm tra bản fix41: Kết bạn theo 7 bước anh tả + cửa sổ hiện + thanh tiến trình vàng + nút Lưu
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
const cs = fs.readFileSync(path.join(dir, 'Cdp.cs'), 'utf8'), app = fs.readFileSync(path.join(dir, 'App.cs'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix41', html.includes('(bản 5.90 fix41)'));
ck('cửa sổ Kết bạn hiện giữa màn hình (C#: show| -> ShowAt41, không đẩy ra ngoài)', app.includes('cdp.TabOpen71(url71, show41)') && /if \(show\)\s*\{\s*ShowAt41/.test(cs) && cs.includes('call("Page.bringToFront", null)') && html.includes('}, { show: true });'));
ck('các việc khác vẫn mở cửa sổ đậu ngoài màn hình như cũ', (html.match(/tabOpen71\(acct, [^)]*\)/g) || []).filter(x => !/!!\(opts/.test(x)).every(x => !/true/.test(x)));
ck('thanh tiến trình vàng tươi cùng chồng thanh', html.includes('#gProgStack .prog83.friend{border:1px solid #ffd60a') && html.includes("typeof progFriendBars41 === 'function' ? progFriendBars41() : []") && html.includes("if (parts[0] === 'friend') { ti32Stop = true;"));
ck('ô "Có từ N bạn chung" đã bỏ, có nút 💾 Lưu', !html.includes("ti32Field('friend.minMut'") && html.includes('data-ti32run="savefriend"') && html.includes("if (k === 'savefriend')"));
ck('trợ lý: bỏ tham số bạn chung', !html.includes('ban_chung_toi_thieu'));

// ---- mô phỏng ti41Friend ----
const s = lines.findIndex(l => l.startsWith('// ---- 6. Kết bạn với thành viên nhóm có điểm chung')), e = lines.findIndex((l, i) => i > s && l.startsWith('// ---- giao diện danh mục'));
function sim(sc) {
  const C = { friend: { urls: sc.urls || 'https://www.facebook.com/groups/fbkienthuy\nhttps://www.facebook.com/groups/abc/', max: sc.max || 3, gap: 60, done: sc.done || {}, day: sc.day || {} } };
  const logs = [], tg = [], opened = [], clicks = []; let bars = [];
  let people = sc.people.slice(), dlgQueue = (sc.dlgs || []).slice(), cur = null;
  const tabEval71 = async (a, t, js) => {
    if (js.includes('a[href*="/members"]')) return sc.membersTab === false ? '' : '[10,10]';
    if (js.includes('data-ti41sec') && js.includes("return 'none'")) return sc.noCommon && sc.noCommon.includes(t) ? 'none' : JSON.stringify({ p: [20, 20] });
    if (js.includes('dataset.ti41x')) { cur = people.shift(); return cur ? JSON.stringify({ p: [30, 30], name: cur, uid: 'u_' + cur }) : ''; }
    if (js.includes('alertdialog')) { const d = dlgQueue.shift(); return d ? JSON.stringify(d) : ''; }
    if (js.includes('data-ti41row')) return 'yes';
    return 'ok';
  };
  const env = {
    TI32_PT: '', ti32: () => C, ti32Stop: false, ti32Sleep: async () => {}, ti32Say() {}, esc: x => x, save() {}, accName: a => a, tgNotify: (k, m) => tg.push(m),
    addLog: (k, m) => logs.push(k + ': ' + m), tabEval71, tabMouse72: async (a, t, x, y) => clicks.push([t, x, y]), tabDiag72: async () => 'C:\\d.html',
    ti32Tab: async (a, url, fn, o) => { opened.push([url, o && o.show]); return fn(url.replace(/.*groups\//, '')); },
    ti32Click: async (a, t, js) => { const v = await tabEval71(a, t, js); if (v) clicks.push([t, 10, 10]); return !!v; }, ti32GroupSlugs: t => [...new Set(String(t).split(/\n/).map(x => (x.trim().match(/facebook\.com\/groups\/([^/?#\s]+)/) || [])[1]).filter(Boolean))],
    renderProgStack83: () => { bars = env.__bars(); }, __bars: null
  };
  const mod = new Function(...Object.keys(env), lines.slice(s, e).join('\n') + '\nreturn { ti32Friend, progFriendBars41, TI41_ADD_JS, TI41_DLG_JS, TI41_COMMON_JS, TI41_MEMBERS_JS, TI41_SENT_JS, TI41_SCROLL_JS, get prog() { return ti41Prog; } };')(...Object.values(env).map((v, i) => Object.keys(env)[i] === 'renderProgStack83' ? () => { seen.push(JSON.stringify(mod.progFriendBars41())); } : v));
  const seen = [];
  return mod.ti32Friend('hung').then(r => ({ r, C, logs, tg, opened, clicks, seen, mod }));
}
(async () => {
  let x = await sim({ people: ['A', 'B', 'C', 'D', 'E'] });
  ck('đủ số lời mời/ngày thì dừng (tổng mọi nhóm)', x.C.friend.day.n === 3 && /đã gửi 3 lời mời/.test(x.r) && x.opened.length === 1, x.r);
  ck('mở nhóm ở cửa sổ HIỆN, đi qua mục Thành viên + Xem tất cả rồi mới bấm', x.opened[0][1] === true && x.clicks[0][1] === 10 && x.clicks[1][1] === 20 && x.clicks[2][1] === 30);
  ck('thanh tiến trình hiện trong lúc chạy, có số lời mời, tắt khi xong', x.seen.some(b => /"kind":"friend"/.test(b) && /3\/3 lời mời/.test(b)) && x.mod.prog === null);
  for (const k of ['TI41_ADD_JS', 'TI41_DLG_JS', 'TI41_COMMON_JS', 'TI41_MEMBERS_JS', 'TI41_SENT_JS', 'TI41_SCROLL_JS']) { try { new Function('return ' + x.mod[k]); ck(k + ' là JS hợp lệ', true); } catch (er) { ck(k + ' là JS hợp lệ', false, er.message); } }
  x = await sim({ people: ['A', 'B'], max: 10 });
  ck('hết người ở nhóm 1 -> sang nhóm 2', x.opened.length === 2 && x.C.friend.day.n === 2);
  x = await sim({ people: ['A', 'B', 'C'], done: { u_A: 1 } });
  ck('người đã gửi trước đó: bỏ qua, không gửi lại', !x.clicks.some(c => c[1] === 30 && false) && x.C.friend.day.n === 2 && !x.logs.some(l => /tới A /.test(l)));
  x = await sim({ people: ['A', 'B', 'C'], dlgs: [{ p: [50, 50], text: 'Bạn có biết người này không?' }] });
  ck('bảng thường (Bạn có biết người này?) -> bấm Xác nhận rồi làm tiếp', x.clicks.some(c => c[1] === 50) && x.C.friend.day.n === 3);
  x = await sim({ people: ['A', 'B', 'C'], dlgs: [{ warn: true, text: 'Bạn tạm thời bị chặn gửi lời mời kết bạn' }] });
  ck('Facebook cảnh báo -> dừng ngay, báo Telegram, khóa cả ngày', x.C.friend.day.n === 1 && x.tg.length === 1 && /tạm thời bị chặn/.test(x.C.friend.day.warn) && /cảnh báo/.test(x.r));
  const again = await sim({ people: ['X'], day: x.C.friend.day });
  ck('chạy lại cùng ngày sau cảnh báo -> không kết bạn nữa', again.clicks.length === 0 && /đến ngày mai/.test(again.r));
  x = await sim({ people: ['A'], noCommon: ['fbkienthuy'], max: 10 });
  ck('nhóm không có mục điểm chung -> bỏ qua, ghi nhật ký, sang nhóm sau', x.logs.some(l => /fbkienthuy: không thấy mục "Thành viên có điểm chung"/.test(l)) && x.opened.length === 2 && x.C.friend.day.n === 1);
  // xuất page-JS để thử trên trang mẫu trong trình duyệt
  fs.writeFileSync(path.join(__dirname, '..', 'diag41', 'f41.js'), 'window.T41 = ' + JSON.stringify({ members: x.mod.TI41_MEMBERS_JS, common: x.mod.TI41_COMMON_JS, add: x.mod.TI41_ADD_JS, dlg: x.mod.TI41_DLG_JS, sent: x.mod.TI41_SENT_JS, scroll: x.mod.TI41_SCROLL_JS }) + ';');
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
