// Kiểm tra fix58: Mở cửa sổ quét / Xem màn hình quét theo tài khoản đã tick
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(process.argv[2], 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix58', (html.match(/\(bản 5\.90 fix58\)\\n/g) || []).length === 2);
const grab = (start, end) => { const i = html.indexOf(start); return html.slice(i, html.indexOf(end, i)); };
const code = grab('function scanAccsNow58()', '// Xem tool đang mở trang nào') + grab('async function loadShot() {', "$('btnShot').onclick");
async function run(scenario) {
  const calls = [], els = {}, logs = [];
  const $ = id => els[id] || (els[id] = { set onclick(f) { this._f = f; }, get onclick() { return this._f; }, innerHTML: '', textContent: '', src: '', removeAttribute() { this.src = ''; } });
  const env = {
    $, DESKTOP: true, sending: false, ACC: 'main', wsProf529: scenario.ws, db: { accounts: [{ id: 'main' }, { id: 'a8kl7cx', proxy: 'p1' }, { id: 'ab7a036' }], settings: {} },
    scanAccs55: () => scenario.ticked, scanSep31: () => true, scanProf31: () => 'mainzscan', accBusy44: a => (scenario.busy || []).includes(a),
    accName: a => ({ main: 'Lê Hạnh', a8kl7cx: 'Phạm Đức Trường A', ab7a036: 'Phạm Đức Trường B' })[a] || a,
    api: async (p, b, h) => { calls.push({ p, b, h }); return p === '/api/cdp/shot' ? { ok: true, data: 'X', url: 'u', headless: true } : { ok: true, state: 'ready' }; },
    showScanStatus: () => {}, scanMsg: m => logs.push(m), addLog: () => {}, toast: () => {}, sleep: async () => {}, esc: s => String(s), hhmm: () => '10:00', WIN_NAME: { 1: 'cửa sổ feed' },
  };
  const f = new Function(...Object.keys(env), code + '\nreturn { scanAccsNow58, loadShot };');
  const o = f(...Object.values(env));
  await els.btnCdpStart.onclick();
  const starts = calls.filter(c => c.p === '/api/cdp/start'); calls.length = 0;
  await o.loadShot();
  return { starts, shots: calls.filter(c => c.p === '/api/cdp/shot'), msg: logs.pop(), sub: els.shotSub58.innerHTML, more: els.shotMore.innerHTML };
}
(async () => {
  const r1 = await run({ ws: 'p1', ticked: ['ab7a036'] });
  ck('tick Phạm Đức Trường: mở đúng Chrome quét của tài khoản đó (không phải Lê Hạnh)', r1.starts.length === 1 && r1.starts[0].h['X-Profile'] === 'ab7a036zscan' && r1.starts[0].h['X-Src31'] === 'ab7a036' && r1.starts[0].b === 'window', JSON.stringify(r1.starts));
  ck('Xem màn hình quét chụp đúng tài khoản đã tick', r1.shots.length === 1 && r1.shots[0].h['X-Profile'] === 'ab7a036zscan' && /Phạm Đức Trường B/.test(r1.sub));
  const r2 = await run({ ws: 'p1', ticked: ['main', 'a8kl7cx'] });
  ck('tick 2 tài khoản: mở 2 cửa sổ, đúng proxy', r2.starts.map(s => s.h['X-Profile']).join() === 'mainzscan,a8kl7cxzscan' && r2.starts[1].h['X-Proxy'] === 'p1');
  ck('tick 2 tài khoản: chụp cả 2, có tên từng ảnh', r2.shots.length === 2 && /Phạm Đức Trường A/.test(r2.more));
  const r3 = await run({ ws: null, ticked: [] });
  ck('chưa vào ngành: dùng tài khoản góc trên như cũ', r3.starts.length === 1 && r3.starts[0].h['X-Profile'] === 'mainzscan');
  const r4 = await run({ ws: 'p1', ticked: ['main', 'a8kl7cx'], busy: ['a8kl7cx'] });
  ck('tài khoản đang quét: không mở lại (không ngắt lượt quét)', r4.starts.length === 1 && /Bỏ qua/.test(r4.msg));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})();
