// fix69: thử mục 7 kiểu LINK NHÓM — vào nhóm, cuộn bảng tin, bình luận vào bài thấy được (Chrome thật, trang nhóm mô phỏng)
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const [src, chrome, work] = process.argv.slice(2);
const html = fs.readFileSync(path.join(src, 'app.html'), 'utf8');
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error('không cắt được ' + a); return html.slice(i, j); };
const gc = cut('const gc68Groups =', '// tự chạy mỗi ngày');
const pick = re => { const m = html.match(re); if (!m) throw new Error('không cắt được ' + re); return m[0]; };
const jsConsts = pick(/const BUMP_GUARD_JS = [\s\S]*?\n  return 'ok'; \}\)\(\)`;\n/) + pick(/const BUMP_FOCUS_JS = [\s\S]*?\n  return 'notfound'; \}\)\(\)`;\n/) +
  pick(/const CMT_FILE39_EXPR = [\s\S]*?\nasync function cmtAttach39/).replace(/async function cmtAttach39$/, '') + pick(/const CMT39_SYS = [\s\S]*?\nasync function cmtVary39/).replace(/async function cmtVary39$/, '');
const macro = pick(/const TI32_EMO = [\s\S]*?\nfunction macro32[\s\S]*?\n\}\n/);
let ok = 0, bad = 0; const ck = (n, c, x) => { console.log((c ? 'ĐẠT ' : 'SAI ') + n + (x !== undefined ? ' — ' + x : '')); c ? ok++ : bad++; };
fs.mkdirSync(work, { recursive: true });
const img = path.join(work, 'anh69.png');
fs.writeFileSync(img, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));
// bảng tin nhóm: 6 bài (2 bài đầu có sẵn, cuộn mới tải thêm); bài 2 = của chính mình (Lê Hạnh); bài 3 khóa bình luận; bài 4 mở hộp thoại; còn lại ô bình luận hiện ngay dưới bài
const page = `<!doctype html><meta charset="utf-8"><title>nhom</title><body style="font:15px Arial;margin:0">
<div role="main"><div role="feed" id="feed" style="width:680px;margin:0 auto"></div><div style="height:600px"></div></div>
<div style="position:fixed;right:0;bottom:0;width:320px;height:420px;background:#334;z-index:40"><span role="button" aria-label="Đóng đoạn chat">x</span></div>
<script>
window.sent = []; const P = [['Nguyễn An','Cần thuê VPS giá rẻ chạy web','inline'],['Lê Hạnh','Bài của chính mình','inline'],['Trần Bình','Bài khóa bình luận','locked'],['Phạm Cường','Ai có máy chủ GPU cho thuê không','dialog'],['Hoàng Dũng','Tìm hosting cho shop','inline'],['Vũ Em','Cloud server nào ổn','inline']];
let shown = 0; const feed = document.getElementById('feed');
function box(pid) { return '<div class="cw"><div><div contenteditable="true" role="textbox" aria-label="Viết bình luận công khai..." data-pid="' + pid + '" style="border:1px solid #888;min-height:28px"></div><div class="prev"></div><input type="file" accept="image/*,video/*" style="display:none"></div></div>'; }
function wire(root, pid, onSent) { const b = root.querySelector('[contenteditable]'), pv = root.querySelector('.prev'), fi = root.querySelector('input[type=file]');
  fi.addEventListener('change', () => setTimeout(() => { pv.innerHTML = '<img src="blob:x' + Math.random() + '" width=30>'; }, 1200));
  b.addEventListener('keydown', e => { if (e.key !== 'Enter') return; if (e.shiftKey) { e.preventDefault(); document.execCommand('insertLineBreak'); return; } e.preventDefault();
    const t = b.innerText.trim(), im = !!pv.querySelector('img'); if (!t && !im) return; const a = document.createElement('div'); a.setAttribute('role', 'article'); a.innerHTML = '<div dir="auto"></div>' + (im ? '<img data-att=1>' : ''); a.firstChild.innerText = t;
    onSent(a); window.sent.push({ pid, t, im }); b.innerHTML = ''; pv.innerHTML = ''; }); }
function add(i) { const [au, tx, kind] = P[i]; const d = document.createElement('div'); d.setAttribute('aria-posinset', String(i + 1)); d.style.cssText = 'border:1px solid #ccc;margin:20px 0;padding:10px;min-height:260px';
  d.innerHTML = '<h3><span data-ad-rendering-role="profile_name"><a href="#">' + au + '</a></span></h3><div data-ad-rendering-role="story_message"><div dir="auto">' + tx + '</div></div><div class="cm"></div>' +
    (kind === 'locked' ? '' : '<div role="button" class="cb"><span data-ad-rendering-role="comment_button">Bình luận</span></div>') + '<div class="slot"></div>';
  feed.appendChild(d); const cb = d.querySelector('.cb'); if (!cb) return;
  cb.onclick = () => { if (kind === 'dialog') { const g = document.createElement('div'); g.setAttribute('role', 'dialog'); g.style.cssText = 'position:fixed;left:200px;top:60px;width:700px;height:600px;background:#fff;border:2px solid #000;z-index:60';
      g.innerHTML = '<div dir="auto">Bài viết của ' + au + ': ' + tx + '</div><div class="cm"></div>' + box(i + 1); document.body.appendChild(g); wire(g, i + 1, a => g.querySelector('.cm').appendChild(a));
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { g.remove(); document.removeEventListener('keydown', esc); window.closedDlg = (window.closedDlg || 0) + 1; } }); }
    else if (!d.querySelector('[contenteditable]')) { d.querySelector('.slot').innerHTML = box(i + 1); wire(d, i + 1, a => d.querySelector('.cm').appendChild(a)); } }; }
add(0); add(1); shown = 2;
window.addEventListener('scroll', () => { if (shown < P.length && innerHeight + scrollY > document.body.scrollHeight - 300) { setTimeout(() => { if (shown < P.length) add(shown++); }, 300); } });
</script>`;
fs.writeFileSync(path.join(work, 'nhom.html'), page);
const port = 9600 + Math.floor(Math.random() * 300);
const cp = spawn(chrome, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + path.join(work, 'prof'), '--window-size=1280,900', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let t; for (let i = 0; i < 60 && !t; i++) { try { t = (await (await fetch('http://127.0.0.1:' + port + '/json')).json()).find(x => x.type === 'page'); } catch (e) {} if (!t) await sleep(250); }
  const ws = new WebSocket(t.webSocketDebuggerUrl); let id = 0; const pend = {};
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result || d.error); delete pend[d.id]; } };
  await new Promise(r => ws.onopen = r);
  const call = (method, params) => new Promise(r => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async e => { const r = await call('Runtime.evaluate', { expression: e, returnByValue: true }); if (r.exceptionDetails) throw new Error('eval: ' + JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const url = 'file:///' + path.join(work, 'nhom.html').replace(/\\/g, '/');
  let visits = []; const T = {
    tabEval71: async (a, tb, e) => ev(e),
    tabTypeHuman71: async (a, tb, s) => { await call('Input.insertText', { text: s }); },
    tabKey72: async (a, tb, shift, escape) => { const p = escape ? { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 } : { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, modifiers: shift ? 8 : 0 }; await call('Input.dispatchKeyEvent', { type: 'keyDown', ...p, text: (!escape && !shift) ? '\r' : '' }); await call('Input.dispatchKeyEvent', { type: 'keyUp', ...p }); },
    tabSetFiles72: async (a, tb, expr, files) => { const r = await call('Runtime.evaluate', { expression: expr }); if (!r.result || !r.result.objectId) throw new Error('MEDIA_INPUT_NOT_FOUND'); await call('DOM.setFileInputFiles', { files, objectId: r.result.objectId }); },
    tabDiag72: async () => 'diag',
    ti32Tab: async (a, u, fn) => { visits.push(u); await call('Page.navigate', { url }); await sleep(1200); return fn('tab'); }
  };
  const db = { ti32: { gcmt: { links: '', text: '', ai: false, media: null, from: '00:00', to: '23:59', nFrom: 3, nTo: 3, gap: 0, gapTo: 0, waitFrom: 1, waitTo: 60, auto: false, ranDay: '', hist: {}, done: {}, lastVary: '' } } };
  const names = { A: 'Lê Hạnh', B: 'Hùng Bùi' };
  const env = new Function('T', 'db', 'sleep',
    `const { tabEval71, tabTypeHuman71, tabKey72, tabSetFiles72, tabDiag72, ti32Tab } = T; const ti32 = () => db.ti32; const accName = a => (${JSON.stringify(names)})[a] || a;
     const ti49S = () => false, ti50Hold = async () => {}, ti51K = (k, a) => k + '|' + a, ti32Say = () => {}, esc = s => s, addLog = (k, m) => (db.logs = db.logs || []).push(m), save = () => {}, renderTi32 = () => {};
     const ti32Sleep = (a, b) => sleep(Math.min(a, 400)); const accounts41 = () => [{ name: 'Lê Hạnh' }, { name: 'Hùng Bùi' }]; const callBrain = async () => { throw new Error('không dùng AI trong bài thử'); }, easyRoute = () => false, callEasy = callBrain;
     ${jsConsts}${macro}${gc}
     return { gc68Plan, gc68One, gc68Acct, gc68Groups, gc68GUrl, gc69Run };`)(T, db, ms => sleep(Math.min(ms, 300)));
  // chia việc
  const G = env.gc68Groups('https://www.facebook.com/groups/fbkienthuy\nhttps://www.facebook.com/groups/vpsfree.vpsgiare/posts/123/\nabc\nhttps://www.facebook.com/groups/fbkienthuy/');
  ck('đọc link nhóm (cả link bài trong nhóm), bỏ dòng sai, bỏ trùng', JSON.stringify(G) === '["fbkienthuy","vpsfree.vpsgiare"]', JSON.stringify(G));
  ck('mở nhóm theo bài mới nhất', /groups\/fbkienthuy\/\?sorting_setting=CHRONOLOGICAL$/.test(env.gc68GUrl('fbkienthuy')));
  let p = env.gc68Plan(['A', 'B', 'C'], 10, ['g1', 'g2']);
  ck('10 bình luận, 3 tài khoản, 2 nhóm: chia đều 4/3/3, tài khoản thứ 3 dùng chung nhóm', p.by.A.n === 4 && p.by.B.n === 3 && p.by.C.n === 3 && p.by.A.groups[0] === 'g1' && p.by.B.groups[0] === 'g2' && p.by.C.groups[0] === 'g1', JSON.stringify(p.by));
  // 1 bình luận: bài đầu (inline), chữ + ảnh
  Object.assign(db.ti32.gcmt, { text: '{Chào|Hi} bạn, MIỄN PHÍ 1 NĂM\nLiên hệ 0935 480 817', media: { path: img, name: 'anh69.png', size: 70 } });
  let r = await env.gc68One('A', 'fbkienthuy', []); let sent = JSON.parse(await ev('JSON.stringify(window.sent)'));
  ck('bình luận bài đầu tiên thấy trong nhóm (chữ 2 dòng + ảnh)', r.r === 'ok' && sent.length === 1 && sent[0].pid === 1 && sent[0].im && /0935 480 817/.test(sent[0].t), JSON.stringify(r) + ' ' + JSON.stringify(sent));
  const k1 = r.key;
  // lần 2 cùng tài khoản: bỏ bài đã bình luận, bỏ bài của mình (Lê Hạnh), bỏ bài khóa bình luận -> cuộn tới bài 4 (hộp thoại)
  r = await env.gc68One('A', 'fbkienthuy', [k1]); sent = JSON.parse(await ev('JSON.stringify(window.sent)')); const closed = await ev('window.closedDlg || 0');
  ck('lần 2: bỏ bài đã bình luận + bài của chính mình + bài khóa bình luận, cuộn tới bài sau', r.r === 'ok' && sent.length === 1 && sent[0].pid === 4, JSON.stringify(r) + ' ' + JSON.stringify(sent));
  ck('bài mở hộp thoại: bình luận xong thì đóng hộp thoại', closed === 1, closed);
  const k4 = r.key;
  // hết bài
  db.ti32.gcmt.media = null; db.ti32.gcmt.text = 'chỉ chữ';
  r = await env.gc68One('A', 'fbkienthuy', [k1, k4, (await (async () => { const x = await env.gc68One('A', 'fbkienthuy', [k1, k4]); return x.key; })()), (await (async () => { const x = await env.gc68One('A', 'fbkienthuy', [k1, k4, 'T:hoàng dũng|tìm hosting cho shop']); return x.key; })())]);
  ck('đã bình luận hết các bài: báo nhóm hết bài', r.r === 'empty', JSON.stringify(r));
  // cả lượt 1 tài khoản, 2 tài khoản không trùng bài nhau trong lượt, lượt sau không lặp
  db.ti32.gcmt.done = {}; env.gc69Run.clear(); db.ti32.gcmt.text = 'Bình luận lượt';
  const mA = await env.gc68Acct('A', { groups: ['fbkienthuy'], n: 2 });
  const mB = await env.gc68Acct('B', { groups: ['fbkienthuy'], n: 2 });
  const keysA = Object.keys(db.ti32.gcmt.done).filter(k => k.startsWith('A|')).map(k => k.split('|').slice(2).join('|')), keysB = Object.keys(db.ti32.gcmt.done).filter(k => k.startsWith('B|')).map(k => k.split('|').slice(2).join('|'));
  ck('lượt Lê Hạnh: 2/2 bình luận, ghi nhớ 2 bài', /đã bình luận 2\/2/.test(mA) && keysA.length === 2, mA);
  ck('lượt Hùng Bùi cùng nhóm: không trùng bài Lê Hạnh vừa bình luận, không bình luận bài do Lê Hạnh đăng', keysB.length === 2 && !keysB.some(k => keysA.includes(k)) && !keysB.some(k => k.includes('lê hạnh')), mB + ' | A=' + keysA.join(' ; ') + ' | B=' + keysB.join(' ; '));
  env.gc69Run.clear();
  const mA2 = await env.gc68Acct('A', { groups: ['fbkienthuy'], n: 5 });
  const keysA2 = Object.keys(db.ti32.gcmt.done).filter(k => k.startsWith('A|'));
  ck('lượt sau của Lê Hạnh: không bình luận lại bài cũ, hết bài thì dừng', new Set(keysA2).size === keysA2.length && keysA2.length === 4 && /hết bài/.test(mA2), mA2 + ' · tổng ' + keysA2.length + ' bài');
  // ngoài khung giờ
  Object.assign(db.ti32.gcmt, { from: '00:00', to: '00:01' });
  const m3 = await env.gc68Acct('B', { groups: ['fbkienthuy'], n: 1 });
  ck('quá khung giờ: dừng, không bình luận', /hết khung giờ/.test(m3), m3);
  console.log('TỔNG: ' + ok + ' đạt, ' + bad + ' sai');
  try { await call('Browser.close', {}); } catch (e) {} process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); try { cp.kill(); } catch (x) {} process.exit(2); });
