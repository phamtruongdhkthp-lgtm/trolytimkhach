// Äo kÃ­ch thÆ°á»›c nhá» nháº¥t Chrome cho phÃ©p (há»“ sÆ¡ thá»­ riÃªng, khÃ´ng Ä‘á»¥ng Chrome cá»§a anh)
'use strict';
const { spawn } = require('child_process'), path = require('path'), fs = require('fs');
const chrome = process.argv[2], dir = process.argv[3], extra = process.argv.slice(4);
const port = 9333 + Math.floor(Math.random() * 500);
const p = spawn(chrome, ['--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--window-size=384,346', '--window-position=0,0', ...extra, 'data:text/html,<title>t60</title><body>x'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) { try { tabs = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (tabs.length) break; } catch (e) {} await sleep(250); }
  const t = tabs.find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result || d.error); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const call = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const w = await call('Browser.getWindowForTarget', {});
  console.log('sau khi má»Ÿ:', JSON.stringify(w.bounds));
  await call('Browser.setWindowBounds', { windowId: w.windowId, bounds: { left: 384, top: 346, width: 384, height: 346 } });
  await sleep(500);
  console.log('sau setWindowBounds 384x346:', JSON.stringify((await call('Browser.getWindowForTarget', {})).bounds));
  const v = await call('Runtime.evaluate', { expression: 'JSON.stringify([innerWidth, innerHeight, devicePixelRatio])', returnByValue: true });
  console.log('trang:', v.result.value);
  const [iw, ih] = JSON.parse(v.result.value);
  const r = await call('Emulation.setDeviceMetricsOverride', { width: iw * 2, height: ih * 2, deviceScaleFactor: 1, mobile: false, scale: 0.5 });
  await call('Page.navigate', { url: 'data:text/html,<title>t60</title><body style="margin:0"><div id=d style="width:100%;height:40px;background:red"></div><button id=b style="position:absolute;left:600px;top:300px" onclick="document.title=\'clicked\'">B</button>' });
  await sleep(800);
  const v2 = await call('Runtime.evaluate', { expression: 'JSON.stringify([innerWidth, innerHeight, devicePixelRatio, document.getElementById("d").offsetWidth])', returnByValue: true });
  console.log('zoom 50% (emulation):', JSON.stringify(r), v2.result.value);
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 302, y: 152, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 302, y: 152, button: 'left', clickCount: 1 });
  await sleep(300);
  console.log('báº¥m chuá»™t theo toáº¡ Ä‘á»™ trang:', (await call('Runtime.evaluate', { expression: 'document.title', returnByValue: true })).result.value);
  const shot = await call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(dir, '..', 'shot60.png'), Buffer.from(shot.data, 'base64'));
  await call('Emulation.clearDeviceMetricsOverride', {});
  await sleep(300);
  console.log('bá» zoom:', (await call('Runtime.evaluate', { expression: 'JSON.stringify([innerWidth, innerHeight, devicePixelRatio])', returnByValue: true })).result.value);
  try { await call('Browser.close', {}); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error(e); try { p.kill(); } catch (x) {} process.exit(1); });

