// CHỈ ĐỌC: chạy đúng JS đánh dấu + tìm nút "…" của bản fix9 trên trang bài thật, không bấm gì.
// node diag10.js <cdpPort> <app.html> <data.json> <up73 key>
'use strict';
const fs = require('fs');
const [port, htmlPath, dataPath, key] = process.argv.slice(2);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const html = fs.readFileSync(htmlPath, 'utf8');
const blk = html.match(/const UP_MARK_DEL_JS[\s\S]*?\nconst UP_CLICK_DELETE_JS/)[0].replace(/\nconst UP_CLICK_DELETE_JS$/, '');
const { UP_MARK_DEL_JS, UP_CLICK_MENU_JS } = new Function(blk + '\nreturn { UP_MARK_DEL_JS, UP_CLICK_MENU_JS };')();
const st = JSON.parse(fs.readFileSync(dataPath, 'utf8')).up73[key];
let ws, seq = 0; const pend = new Map();
const call = (method, params, sessionId) => new Promise((res, rej) => { const id = ++seq; pend.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params: params || {}, sessionId })); });
(async () => {
  const ver = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json();
  ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); } };
  const { targetId } = await call('Target.createTarget', { url: 'about:blank', background: false });
  const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true });
  const ev = async js => (await call('Runtime.evaluate', { expression: js, returnByValue: true, awaitPromise: true }, sessionId)).result.value;
  try {
    await call('Page.navigate', { url: st.link }, sessionId); await sleep(9000);
    if (process.env.FOCUS590) { const F = new Function(html.match(/const BUMP_FIND_JS = [\s\S]*?\nconst BUMP_CLICK_TS_JS/)[0].replace(/\nconst BUMP_CLICK_TS_JS$/, '') + '\n' + html.match(/const BUMP_FOCUS_JS = [\s\S]*?return 'nobox'; \}\)\(\)`;/)[0] + '\nreturn { BUMP_FIND_JS, BUMP_FOCUS_JS };')(); const head = (JSON.parse(fs.readFileSync(dataPath, 'utf8')).posts.find(p => p.id === key.split('|')[0]) || {}).text || ''; console.log('find', await ev(F.BUMP_FIND_JS('', head))); console.log('focus', await ev(F.BUMP_FOCUS_JS)); await sleep(2500); }
    const mk = JSON.parse(await ev(UP_MARK_DEL_JS(st.upTexts, st.upTexts[st.upTexts.length - 1])));
    console.log('MARKED', mk.found, JSON.stringify(mk.texts.map(t => t.slice(0, 40))));
    if (process.env.ESC590) { const cnt = () => ev('JSON.stringify({ url: location.href, arts: document.querySelectorAll("[data-tlk-updel]").length, vis: [...document.querySelectorAll("[data-tlk-updel]")].filter(a => a.getBoundingClientRect().width > 0).length, dialogs: document.querySelectorAll("[role=dialog]").length })'); console.log('before esc', await cnt()); for (const ty of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', { type: ty, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27, nativeVirtualKeyCode: 27 }, sessionId); await sleep(1500); console.log('after esc', await cnt()); }
    for (let i = 0; i < mk.found; i++) {
      const r = await ev(UP_CLICK_MENU_JS(i));
      const info = await ev(`(() => { const el = document.querySelector('[data-tlk-updel="${i}"]'); const d = document.querySelector('[data-tlk-updeltext="${i}"]'); if (!el) return 'no el';
        return { tag: el.tagName, role: el.getAttribute('role'), al: (el.getAttribute('aria-label') || '').slice(0, 70), dInEl: el.contains(d), btns: [...el.querySelectorAll('[role=button],button')].slice(0, 8).map(b => (b.getAttribute('aria-label') || b.innerText || '').slice(0, 40) + (b.closest('[role=article]') === el ? '' : ' [nested]')), dText: (d && d.innerText || '').slice(0, 40) }; })()`);
      console.log('#' + i, String(r).slice(0, 40), JSON.stringify(info));
    }
    // các bình luận của mình trên trang mà KHÔNG khớp upTexts
    const mine = await ev(`JSON.stringify([...document.querySelectorAll('[role=article]')].filter(a => /Hùng Bùi/.test(a.getAttribute('aria-label') || '')).map(a => ({ al: a.getAttribute('aria-label').slice(0, 60), marked: a.hasAttribute('data-tlk-updel'), t: ([...a.querySelectorAll('div[dir=auto]')].map(d => d.innerText).find(x => x && x.length > 20) || '').slice(0, 50) })))`);
    console.log('MY ARTICLES', mine);
  } finally { await call('Target.closeTarget', { targetId }); ws.close(); }
})().catch(e => { console.error(e); process.exit(1); });
