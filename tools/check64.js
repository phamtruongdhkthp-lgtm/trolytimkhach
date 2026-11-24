// fix64: dọn bình luận up cũ khi khung chat Messenger nổi đè lên nút "…" — chạy thật trên Chrome (hồ sơ thử), bấm chuột thật qua CDP
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [src, chrome, profDir] = process.argv.slice(2);
const html = fs.readFileSync(path.join(src, 'app.html'), 'utf8');
const blk = html.match(/const UP_MARK_DEL_JS[\s\S]*?\n  return \{ deleted, unknown, steps, diag: diag53 \};\n\}\n/)[0];
const OLD = ['Bên mình vẫn cho thuê căn 2PN giá 24tr/tháng nhé bạn!', 'Căn 2PN tại Sun Lương Yên bên mình cho thuê 24tr/tháng!', 'Căn hộ tầng 23 full đồ, bên mình vẫn cho thuê!'];
const NEW = 'Câu up mới nhất vừa đăng';
const page = `<!doctype html><meta charset="utf-8"><title>mock</title><style>
body{margin:0;font:15px Arial} .col{width:680px;margin:0 auto;padding:20px} .art{position:relative;border:1px solid #ccc;margin:14px 0;padding:12px 60px 12px 12px;min-height:60px}
.dots{position:absolute;right:8px;top:10px;width:36px;height:36px;background:#eee;cursor:pointer;text-align:center;line-height:36px}
.menu{position:fixed;background:#fff;border:1px solid #888;z-index:50;width:200px} .menu div{padding:8px;cursor:pointer}
.chat{position:fixed;right:10px;bottom:0;width:400px;height:470px;background:#334;color:#fff;z-index:40}
.chat .hd{display:flex;gap:6px;padding:6px} .chat .hd div{background:#556;padding:6px;cursor:pointer}
.dlg{position:fixed;left:400px;top:300px;width:400px;background:#fff;border:2px solid #000;z-index:60;padding:20px}</style>
<div class="col"><h3>Bài viết của Lê Hạnh</h3><div style="height:900px">nội dung bài</div><div id="list"></div><div style="height:1400px"></div></div>
<div class="chat" id="chat"><div class="hd"><div role="button" aria-label="Cài đặt đoạn chat" onclick="chatMenu(event)">⚙</div><div role="button" aria-label="Thu nhỏ đoạn chat">_</div><div role="button" aria-label="Đóng đoạn chat">x</div></div><div style="padding:8px">Vũ Quang Cường: 2 con</div></div>
<script>
window.log=[]; const texts=${JSON.stringify(['Bình luận của khách 1', ...OLD, 'Bình luận của khách 2', NEW])};
const list=document.getElementById('list');
texts.forEach((t,i)=>{ const a=document.createElement('div'); a.className='art'; a.setAttribute('role','article'); a.setAttribute('aria-label','Bình luận dưới tên Lê Hạnh');
  a.innerHTML='<div dir="auto"></div><div class="dots" role="button" aria-haspopup="menu" aria-label="Chỉnh sửa hoặc xóa bình luận này">…</div>'; a.firstChild.textContent=t;
  a.querySelector('.dots').onclick=e=>{ log.push('dots:'+t); closeMenus(); const r=e.target.getBoundingClientRect(); const m=document.createElement('div'); m.className='menu'; m.setAttribute('role','menu'); m.style.left=(r.left-160)+'px'; m.style.top=(r.bottom)+'px';
    m.innerHTML='<div role="menuitem">Chỉnh sửa</div><div role="menuitem">Xóa</div>'; m.children[1].onclick=()=>{ closeMenus(); const d=document.createElement('div'); d.className='dlg'; d.setAttribute('role','dialog');
      d.innerHTML='<p>Xóa bình luận?</p><div role="button">Đóng</div> <div role="button" style="background:#c00;color:#fff;padding:6px">Xóa</div>'; d.children[2].onclick=()=>{ log.push('deleted:'+t); a.remove(); d.remove(); }; document.body.appendChild(d); }; document.body.appendChild(m); };
  list.appendChild(a); });
function closeMenus(){ document.querySelectorAll('[role=menu]').forEach(m=>m.remove()); }
function chatMenu(e){ e.stopPropagation(); log.push('CHAT-MENU'); closeMenus(); const m=document.createElement('div'); m.className='menu'; m.setAttribute('role','menu'); m.style.right='20px'; m.style.bottom='480px';
  m.innerHTML='<div>Mở trong Messenger</div><div>Xem trang cá nhân</div><div>Đổi chủ đề</div><div>Tắt thông báo</div>'; document.body.appendChild(m); }
document.addEventListener('keydown',e=>{ if(e.key==='Escape') closeMenus(); });
</script>`;
const file = path.join(profDir, 'mock64.html'); fs.mkdirSync(profDir, { recursive: true }); fs.writeFileSync(file, page);
const port = 9400 + Math.floor(Math.random() * 400);
const cp = spawn(chrome, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(profDir, 'prof'), '--window-size=1280,900', '--no-first-run', 'file:///' + file.replace(/\\/g, '/')], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 60 && !t; i++) { try { t = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} if (!t) await sleep(250); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result || d.error); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const call = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await sleep(1500);
  console.log('khung nhìn / nút … / chat:', (await call('Runtime.evaluate', { expression: 'const b=document.querySelectorAll(".dots")[1]; b.scrollIntoView({block:"center"}); const r=b.getBoundingClientRect(), c=document.getElementById("chat").getBoundingClientRect(), p=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); JSON.stringify([innerWidth, innerHeight, Math.round(r.left), Math.round(r.top), Math.round(c.left), Math.round(c.top), p.className||p.tagName])', returnByValue: true })).result.value);
  const tabEval71 = async (a, tb, expr) => { const r = await call('Runtime.evaluate', { expression: expr, returnByValue: true }); if (r.exceptionDetails) throw new Error('eval'); return r.result.value; };
  const tabMouse72 = async (a, tb, x, y, hover) => { await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); if (hover) return;
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); };
  const tabKey72 = async () => { await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); };
  const del = new Function('tabEval71', 'tabMouse72', 'tabKey72', 'tabDiag72', 'sleep', blk + 'return upDeleteOld73;')(tabEval71, tabMouse72, tabKey72, async () => 'diag', ms => sleep(Math.min(ms, 400)));
  const r = await del('a', 't', { upTexts: OLD.concat([NEW]) }, NEW);
  const log = await tabEval71(0, 0, 'JSON.stringify(window.log)');
  const left = await tabEval71(0, 0, 'JSON.stringify([...document.querySelectorAll("[role=article] div[dir=auto]")].map(d=>d.innerText))');
  console.log('kết quả:', JSON.stringify(r)); console.log('trang ghi:', log); console.log('còn lại:', left);
  const L = JSON.parse(left), ok = r.deleted === 3 && !L.some(x => OLD.includes(x)) && L.includes(NEW) && L.includes('Bình luận của khách 1') && L.includes('Bình luận của khách 2');
  console.log(ok ? 'ĐẠT: xóa đủ 3 câu up cũ, giữ câu mới + bình luận khách' : 'CHƯA ĐẠT');
  try { await call('Browser.close', {}); } catch (e) {} process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); try { cp.kill(); } catch (x) {} process.exit(2); });
