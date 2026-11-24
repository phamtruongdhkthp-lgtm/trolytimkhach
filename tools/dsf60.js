// Thử Chrome vẽ ở tỉ lệ 0,5 (--force-device-scale-factor=0.5): đặt cửa sổ đúng ô lưới, đo cỡ thật trên màn hình + bấm chuột theo toạ độ trang
'use strict';
const { spawn, execFileSync } = require('child_process'), path = require('path'), fs = require('fs');
const chrome = process.argv[2], dir = process.argv[3];
const port = 9333 + Math.floor(Math.random() * 500);
// ô thứ 2 (cột 2, hàng 1) trên màn 1920x1040: x=384, y=0, 384x346 điểm ảnh thật -> 768x692 theo đơn vị của Chrome
const p = spawn(chrome, ['--remote-debugging-port=' + port, '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--force-device-scale-factor=0.5', '--window-size=768,692', '--window-position=768,0',
  'data:text/html,<title>t60dsf</title><body style="margin:0"><div id=d style="width:100%;height:40px;background:red"></div><button style="position:absolute;left:600px;top:300px" onclick="document.title=\'clicked\'">B</button>'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) { try { tabs = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (tabs.length) break; } catch (e) {} await sleep(250); }
  const t = tabs.find(x => x.type === 'page');
  const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result || d.error); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const call = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await sleep(1200);
  console.log('Chrome báo:', JSON.stringify((await call('Browser.getWindowForTarget', {})).bounds));
  console.log('trang [rộng, cao, DPR]:', (await call('Runtime.evaluate', { expression: 'JSON.stringify([innerWidth, innerHeight, devicePixelRatio])', returnByValue: true })).result.value);
  const ps = `Add-Type 'using System;using System.Runtime.InteropServices;public class W60{[DllImport("user32.dll")]public static extern IntPtr FindWindow(string c,string t);[DllImport("user32.dll")]public static extern bool GetWindowRect(IntPtr h,out R r);public struct R{public int L,T,Rt,B;}}'; $h=(Get-Process chrome | ? { $_.MainWindowTitle -like 't60dsf*' } | select -First 1).MainWindowHandle; $r=New-Object W60+R; [void][W60]::GetWindowRect($h,[ref]$r); "$($r.L),$($r.T),$($r.Rt-$r.L)x$($r.B-$r.T)"`;
  console.log('cửa sổ thật trên màn hình (x,y,rộng x cao):', execFileSync('powershell', ['-NoProfile', '-Command', ps]).toString().trim());
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: 605, y: 305, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 605, y: 305, button: 'left', clickCount: 1 });
  await sleep(300);
  console.log('bấm chuột theo toạ độ trang (605,305):', (await call('Runtime.evaluate', { expression: 'document.title', returnByValue: true })).result.value);
  try { await call('Browser.close', {}); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error(e); try { p.kill(); } catch (x) {} process.exit(1); });
