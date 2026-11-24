// fix68: thử mục 7 "Tự bình luận vào bài trong nhóm" — chia việc (1 tài khoản không bình luận 2 lần 1 bài), bình luận chữ + ảnh trên Chrome thật (trang mô phỏng)
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [src, chrome, work] = process.argv.slice(2);
const html = fs.readFileSync(path.join(src, 'app.html'), 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('không cắt được ' + a); return html.slice(i, j); };
const gc = cut('const gc68Links =', '// tự chạy mỗi ngày');
const pick = re => { const m = html.match(re); if (!m) throw new Error('không cắt được ' + re); return m[0]; };
const jsConsts = pick(/const BUMP_GUARD_JS = [\s\S]*?\n  return 'ok'; \}\)\(\)`;\n/) + pick(/const BUMP_FOCUS_JS = [\s\S]*?\n  return 'notfound'; \}\)\(\)`;\n/) +
  pick(/const CMT_FILE39_EXPR = [\s\S]*?\nasync function cmtAttach39/).replace(/async function cmtAttach39$/, '') + pick(/const CMT39_SYS = [\s\S]*?\nasync function cmtVary39/).replace(/async function cmtVary39$/, '');
const macro = pick(/const TI32_EMO = [\s\S]*?\nfunction macro32[\s\S]*?\n\}\n/);
let ok = 0, bad = 0; const ck = (n, c, x) => { console.log((c ? 'ĐẠT ' : 'SAI ') + n + (x !== undefined ? ' — ' + x : '')); c ? ok++ : bad++; };
fs.mkdirSync(work, { recursive: true });
const img = path.join(work, 'anh68.png');
fs.writeFileSync(img, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
const page = (noPreview) => `<!doctype html><meta charset="utf-8"><title>bai</title><body style="font:15px Arial">
<div role="main"><div role="article" aria-label="Bài viết"><div dir="auto">Bài trong nhóm: cần thuê VPS</div></div>
<div id="cmts"></div>
<div class="wrap"><div><div contenteditable="true" role="textbox" aria-label="Viết bình luận công khai..." id="box" style="border:1px solid #888;min-height:30px;width:500px"></div>
<div id="prev"></div><input type="file" accept="image/*,video/*" id="file" style="display:none"></div></div></div>
<div style="position:fixed;right:0;bottom:0;width:320px;height:400px;background:#334"><span role="button" aria-label="Đóng đoạn chat">x</span></div>
<script>
window.sent = []; const box = document.getElementById('box'), prev = document.getElementById('prev');
document.getElementById('file').addEventListener('change', e => { if (${noPreview ? 'true' : 'false'}) return; setTimeout(() => { prev.innerHTML = '<img src="blob:x' + Math.random() + '" width=40>'; }, 1500); });
box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); return; } if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const t = box.innerText.trim(), im = !!prev.querySelector('img');
  if (!t && !im) return; const a = document.createElement('div'); a.setAttribute('role', 'article'); a.innerHTML = '<div dir="auto"></div>' + (im ? '<img data-att=1>' : ''); a.firstChild.innerText = t;
  document.getElementById('cmts').appendChild(a); window.sent.push({ t, im }); box.innerHTML = ''; prev.innerHTML = ''; } });
</script>`;
fs.writeFileSync(path.join(work, 'ok.html'), page(false)); fs.writeFileSync(path.join(work, 'noprev.html'), page(true));
const port = 9500 + Math.floor(Math.random() * 400);
const cp = spawn(chrome, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(work, 'prof'), '--window-size=1280,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 60 && !t; i++) { try { t = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} if (!t) await sleep(250); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result || d.error); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const call = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await call('Runtime.evaluate', { expression: e, returnByValue: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 200)); return r.result.value; };
  const T = {
    tabEval71: async (a, tb, e) => ev(e),
    tabTypeHuman71: async (a, tb, s) => { await call('Input.insertText', { text: s }); },
    tabKey72: async (a, tb, shift) => { const p = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: shift ? 8 : 0 }; await call('Input.dispatchKeyEvent', { type: 'keyDown', ...p, text: shift ? '' : '\r' }); await call('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); },
    tabSetFiles72: async (a, tb, expr, files) => { const r = await call('Runtime.evaluate', { expression: expr }); if (!r.result || !r.result.objectId) throw new Error('MEDIA_INPUT_NOT_FOUND'); await call('DOM.setFileInputFiles', { files, objectId: r.result.objectId }); },
    tabDiag72: async () => 'diag',
    ti32Tab: async (a, url, fn) => { await call('Page.navigate', { url }); await sleep(1200); return fn('tab'); }
  };
  const db = { ti32: { gcmt: { links: '', text: '', ai: false, media: null, from: '00:00', to: '23:59', nFrom: 2, nTo: 2, gap: 0, gapTo: 0, waitFrom: 1, waitTo: 60, auto: false, ranDay: '', hist: {}, done: {}, lastVary: '' } } };
  const names = { A: 'Lê Hạnh', B: 'Hùng Bùi' };
  const env = new Function('T', 'db', 'sleep',
    `const { tabEval71, tabTypeHuman71, tabKey72, tabSetFiles72, tabDiag72, ti32Tab } = T; const ti32 = () => db.ti32; const accName = a => (${JSON.stringify(names)})[a] || a;
     const ti49S = () => false, ti50Hold = async () => {}, ti51K = (k, a) => k + '|' + a, ti32Say = () => {}, esc = s => s, addLog = (k, m) => (db.logs = db.logs || []).push(m), save = () => {}, renderTi32 = () => {};
     const callBrain = async () => { throw new Error('không dùng AI trong bài thử'); }, easyRoute = () => false, callEasy = callBrain;
     ${jsConsts}${macro}${gc}
     return { gc68Plan, gc68One, gc68Acct, gc68Links, gc68Win };`)(T, db, ms => sleep(Math.min(ms, 300)));
  // 1) chia việc
  const L = ['https://www.facebook.com/groups/1/posts/11/', 'https://www.facebook.com/groups/1/posts/12/', 'https://www.facebook.com/groups/2/posts/21/'];
  let p = env.gc68Plan(['A', 'B'], 10, L, { ['A|' + L[0]]: 1 });
  const pairs = Object.entries(p.by).flatMap(([a, ls]) => ls.map(l => a + '|' + l));
  ck('N=10, 3 link, 2 tài khoản: không cặp tài khoản–bài nào lặp', new Set(pairs).size === pairs.length, pairs.length + ' cặp');
  ck('bỏ cặp đã bình luận ở lượt trước (Lê Hạnh – bài 11)', !pairs.includes('A|' + L[0]) && p.made === 5, 'làm ' + p.made + '/6 cặp có thể');
  ck('vòng đầu chia link luân phiên cho 2 tài khoản', p.by.B[0] === L[0] && p.by.B.includes(L[2]) === false ? true : (p.by.A.includes(L[1]) && p.by.B.includes(L[0])), JSON.stringify(p.by));
  p = env.gc68Plan(['A', 'B'], 2, L, {});
  ck('N=2 (ít hơn số link): mỗi tài khoản 1 bài, không trùng', p.made === 2 && p.by.A.length === 1 && p.by.B.length === 1 && p.by.A[0] !== p.by.B[0], JSON.stringify(p.by));
  ck('link không phải facebook bị bỏ', env.gc68Links('https://www.facebook.com/groups/1/posts/11/\nabc\nhttps://google.com/x\n https://www.facebook.com/groups/1/posts/11/ ').length === 1);
  // 2) bình luận chữ + ảnh
  const okUrl = 'file:///' + path.join(work, 'ok.html').replace(/\\/g, '/'), noUrl = 'file:///' + path.join(work, 'noprev.html').replace(/\\/g, '/');
  Object.assign(db.ti32.gcmt, { text: '{Chào|Hi} bạn, MIỄN PHÍ 1 NĂM\nLiên hệ 0935 480 817', media: { path: img, name: 'anh68.png', size: 70 } });
  let r = await env.gc68One('A', okUrl); let sent = JSON.parse(await ev('JSON.stringify(window.sent)'));
  ck('bình luận chữ (2 dòng) + ảnh: gửi được, có ảnh, giữ số điện thoại', r === 'ok' && sent.length === 1 && sent[0].im && /0935 480 817/.test(sent[0].t) && /\n/.test(sent[0].t), r + ' · ' + JSON.stringify(sent));
  // 3) ảnh không hiện xem trước trong thời gian chờ -> không gửi
  db.ti32.gcmt.waitTo = 3;
  r = await env.gc68One('A', noUrl); sent = JSON.parse(await ev('JSON.stringify(window.sent)'));
  ck('ảnh chưa hiện sau 3 giây chờ: KHÔNG gửi bình luận', /^skip:.*chưa hiện ảnh xem trước/.test(r) && sent.length === 0, r);
  db.ti32.gcmt.waitTo = 60;
  // 4) chỉ chữ (không ảnh)
  db.ti32.gcmt.media = null; db.ti32.gcmt.text = 'Bình luận chỉ có chữ';
  r = await env.gc68One('B', okUrl); sent = JSON.parse(await ev('JSON.stringify(window.sent)'));
  ck('bình luận chỉ có chữ', r === 'ok' && sent.length === 1 && !sent[0].im && sent[0].t === 'Bình luận chỉ có chữ', r);
  // 5) cả lượt của 1 tài khoản: ghi nhớ đã bình luận, lượt sau không lặp
  db.ti32.gcmt.hist = {}; db.ti32.gcmt.done = {};
  const m1 = await env.gc68Acct('A', [okUrl]);
  ck('lượt tài khoản Lê Hạnh: xong 1/1 và ghi nhớ cặp tài khoản–bài', /đã bình luận 1\/1/.test(m1) && db.ti32.gcmt.done['A|' + okUrl], m1);
  p = env.gc68Plan(['A'], 5, [okUrl], db.ti32.gcmt.done);
  ck('lượt sau: Lê Hạnh không được xếp bình luận lại bài đó', p.made === 0, JSON.stringify(p.by));
  // 6) ngoài khung giờ
  Object.assign(db.ti32.gcmt, { from: '00:00', to: '00:01' });
  const m2 = await env.gc68Acct('B', [okUrl]);
  ck('quá khung giờ: dừng, không bình luận', /hết khung giờ/.test(m2), m2);
  console.log('TỔNG: ' + ok + ' đạt, ' + bad + ' sai');
  try { await call('Browser.close', {}); } catch (e) {} process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); try { cp.kill(); } catch (x) {} process.exit(2); });
