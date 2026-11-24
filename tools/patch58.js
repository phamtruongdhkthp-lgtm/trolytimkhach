// fix58: "Mở cửa sổ quét" + "Xem màn hình quét" theo đúng tài khoản đã tick ở ngành đang làm
'use strict';
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'app.html');
let h = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error('match ' + n + ': ' + a.slice(0, 80)); h = h.replace(a, () => b); };

// 1) nút Mở cửa sổ quét
const oldOpen = h.slice(h.indexOf("$('btnCdpStart').onclick = async () => {"), h.indexOf('// Xem tool đang mở trang nào'));
rep(oldOpen, `// bản 5.90 fix58: 2 nút "Mở cửa sổ quét" / "Xem màn hình quét" dùng đúng các tài khoản anh tick ở "Tài khoản quét" của ngành đang làm
// (trước đây luôn mở / chụp tài khoản ở góc trên cùng). Chưa vào ngành nào / chưa tick ai thì vẫn dùng tài khoản góc trên như cũ.
function scanAccsNow58() {
  const pid = (typeof wsProf529 !== 'undefined' && wsProf529) ? wsProf529 : '';
  const a = pid ? scanAccs55(pid) : [];
  return a.length ? a : [ACC];
}
const scanProfOf58 = a => scanSep31() ? a + 'zscan' : a;
async function openScanWin58(a) {
  const acc = (db.accounts || []).find(x => x.id === a) || {}, p = scanProfOf58(a);
  const h = { 'X-Profile': p, 'X-Proxy': acc.proxy || '' }; if (scanSep31()) h['X-Src31'] = a;   // như fix31: Chrome quét riêng chép đăng nhập từ Chrome chính của đúng tài khoản đó
  const r = await api('/api/cdp/start', 'window', h).catch(e => ({ ok: false, error: e.message }));
  if (r.ok && p === scanProf31()) showScanStatus(r);
  return r;
}
$('btnCdpStart').onclick = async () => {
  if (!DESKTOP) { toast('Quét tự động chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  if (sending) { toast('Đang gửi tin. Chờ gửi xong (hoặc bấm Dừng) rồi mở cửa sổ quét.'); return; }
  const accs = scanAccsNow58(), done = [], login = [], skip = [], bad = [];
  for (const a of accs) {
    if (accBusy44(a)) { skip.push(accName(a)); continue; }   // đang quét / gửi bằng tài khoản này: không mở lại cửa sổ kẻo ngắt lượt đang chạy
    scanMsg('Đang mở cửa sổ quét của <b>' + esc(accName(a)) + '</b>...');
    const r = await openScanWin58(a);
    if (!r.ok) { bad.push(accName(a) + ': ' + r.error); addLog('loi', 'Mở cửa sổ quét ' + accName(a) + ' lỗi: ' + r.error); continue; }
    addLog('nhom', 'Mở cửa sổ quét (có giao diện) của tài khoản ' + accName(a) + '.');
    (r.state === 'ready' ? done : login).push(accName(a));
    if (accs.length > 1) await sleep(1500);
  }
  const parts = [];
  if (done.length) parts.push('<b>Đã mở cửa sổ quét:</b> ' + esc(done.join(', ')) + '.');
  if (login.length) parts.push('<b>Hãy đăng nhập Facebook</b> trong cửa sổ của: ' + esc(login.join(', ')) + '.');
  if (skip.length) parts.push('Bỏ qua (đang quét / gửi): ' + esc(skip.join(', ')) + ' — bấm Xem màn hình quét để xem.');
  if (bad.length) parts.push('<b>Lỗi:</b> ' + esc(bad.join(' · ')));
  scanMsg((parts.join(' ') || 'Không có tài khoản nào để mở.') + (done.length || login.length ? ' Xong bấm Bắt đầu quét.' : ''));
};
`);

// 2) Xem màn hình quét: chụp từng tài khoản đã tick
const oldShot = h.slice(h.indexOf('async function loadShot() {'), h.indexOf("$('btnShot').onclick"));
rep(oldShot, `async function loadShot() {
  $('shotInfo').textContent = 'Đang chụp...';
  const accs = scanAccsNow58(); let first = true, more = '', info = '';
  for (const a of accs) {
    const p = scanProfOf58(a), H = w => Object.assign({ 'X-Profile': p }, w >= 1 && w <= 3 ? { 'X-Win': String(w) } : {});
    const r = await api('/api/cdp/shot', undefined, H(0)).catch(e => ({ ok: false, error: e.message }));
    const nm = accName(a);
    if (first) {
      first = false; $('shotSub58').innerHTML = '<b>' + esc(nm) + '</b> <span class="hint">cửa sổ quét chính (đang quét: cửa sổ gửi tin)</span>';
      if (r.ok) { $('shotImg').src = 'data:image/jpeg;base64,' + r.data; info = '· ' + (r.headless ? 'chạy ẩn' : 'có giao diện') + ' · chụp lúc ' + hhmm(Date.now()) + ' · ' + (r.url || ''); }
      else { $('shotImg').removeAttribute('src'); info = '· ' + nm + ': ' + (r.error || 'Không chụp được.'); }
    } else {
      more += '<div class="shot-sub"><b>' + esc(nm) + '</b> <span class="hint">cửa sổ quét chính · ' + esc(r.ok ? (r.headless ? 'chạy ẩn · ' : 'có giao diện · ') + (r.url || '') : (r.error || 'Không chụp được (chưa mở cửa sổ quét)')) + '</span></div>' + (r.ok ? '<img alt="" src="data:image/jpeg;base64,' + r.data + '">' : '');
    }
    // đang quét: chụp luôn các cửa sổ feed / đọc bài của tài khoản đó
    for (const w of (r.ok && r.extras) || []) { const r2 = await api('/api/cdp/shot', undefined, H(w)).catch(() => ({}));
      if (r2.ok) more += '<div class="shot-sub"><b>' + esc(nm) + ' · ' + esc(WIN_NAME[w]) + '</b> <span class="hint">' + esc(r2.url || '') + '</span></div><img alt="" src="data:image/jpeg;base64,' + r2.data + '">'; }
  }
  $('shotMore').innerHTML = more;
  $('shotInfo').textContent = info;
}
`);
rep('<div class="shot-sub"><b>Cửa sổ quét chính</b> <span class="hint">(đang quét: cửa sổ gửi tin)</span></div><img id="shotImg"', '<div class="shot-sub" id="shotSub58"><b>Cửa sổ quét chính</b> <span class="hint">(đang quét: cửa sổ gửi tin)</span></div><img id="shotImg"');
// nhãn phiên bản
const n0 = (h.match(/\(bản 5\.90 fix57\)\\n/g) || []).length; if (n0 !== 2) throw new Error('version labels ' + n0);
h = h.replace(/\(bản 5\.90 fix57\)\\n/g, '(bản 5.90 fix58)\\n');
fs.writeFileSync(f, h, 'utf8');
console.log('patched ok');
