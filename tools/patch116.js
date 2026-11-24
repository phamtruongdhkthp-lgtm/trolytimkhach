// fix116 (anh 11/11 "Build đi em" — mọi mục đã ghi): 25 bài không còn -> tự bỏ khách; 24 hàng tự gửi chạy tiếp ngoài lượt quét;
// 2 + 3 thu gọn thẻ 2 / 5 Hồ sơ sản phẩm; 6 bộ đếm "Hôm nay" tách theo tài khoản; 1 (phần trang) cửa sổ tự mở lại -> báo + giữ công tắc chạy bài
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===== mục 25: bài không còn / không xem được =====
rep("  if (STOP_STATES[nav.state] || await loginFormVisible()) return { stop: STOP_STATES[nav.state] ? nav.state : 'login' };\n  await sleep(5000);\n  return replyOnOpenPage(l, opts);",
  "  if (STOP_STATES[nav.state] || await loginFormVisible()) return { stop: STOP_STATES[nav.state] ? nav.state : 'login' };\n  await sleep(5000);\n" +
  "  // bản 5.90 fix116 (mục 25): mở link mà Facebook đưa về trang chủ / báo nội dung không hiển thị = bài đã xóa hoặc tài khoản không xem được\n" +
  "  try { const g116 = await api('/api/cdp/eval', POST_GONE116_JS(gone116Head(l))); if (g116.ok && g116.value === 'gone') { const file = await saveDiag(); return { err: 'bài không còn hoặc tài khoản ' + accName(leadAcc(l)) + ' không xem được bài (mở link thì Facebook đưa về trang chủ / báo nội dung không hiển thị)' + (file ? '. Mẫu trang: ' + file : ''), gone116: true }; } } catch (e) { if (isStopped(e)) throw e; }\n" +
  "  return replyOnOpenPage(l, opts);");
rep("const r = await postReplyRaw(l, opts); if (r && r.ok) markContacted42(l, 'c');",
  "const r = await postReplyRaw(l, opts); if (r && r.gone116) gone116Mark(l, r.err); if (r && r.ok) markContacted42(l, 'c');");
rep("addLog('loi', 'Gửi cho ' + (l.author || '?') + ' chưa được: ' + r.err + '. Tin vẫn ở trạng thái đã duyệt.');",
  "addLog('loi', 'Gửi cho ' + (l.author || '?') + ' chưa được: ' + r.err + (l.gone116 ? '. Tool đã bỏ khách này (không gửi lại).' : '. Tin vẫn ở trạng thái đã duyệt.'));");

// ===== mục 1 (phần trang): trước khi đóng nhớ các bài đang bật; cửa sổ được tự mở lại thì bật lại đúng các bài đó =====
rep("      for (const id of Object.keys(postCfgs72())) { const c = postCfgs72()[id]; if (c && c.on) { c.on = false; nOff88++; } }\n      if (nOff88 || saveTimer)",
  "      const ids116 = []; for (const id of Object.keys(postCfgs72())) { const c = postCfgs72()[id]; if (c && c.on) { c.on = false; nOff88++; ids116.push(id); } }\n" +
  "      try { db.settings.off116 = { at: Date.now(), ids: ids116 }; } catch (e) { /* bản 5.90 fix116 */ }\n" +
  "      if (nOff88 || saveTimer)");
rep("  setInterval(() => { tick72(); try { updPostProg41(); }",
  "  try { reopen116(); } catch (e) { console.error(e); }   // bản 5.90 fix116\n  setInterval(() => { tick72(); try { updPostProg41(); }");

// ===== mục 6: bộ đếm Hôm nay bấm được =====
rep("  el.innerHTML = 'Hôm nay: <b>' + S + '</b> chủ bài S · <b>' + c + '</b> bình luận · <b>' + d + '</b> tin nhắn · ChatGPT: ' +",
  "  const a116 = (k, n, t) => '<a href=\"#\" class=\"st116\" data-st116=\"' + k + '\" title=\"Bấm xem từng người + tài khoản nào gửi\"><b>' + n + '</b> ' + t + '</a>';   // bản 5.90 fix116 (mục 6)\n" +
  "  el.innerHTML = 'Hôm nay: ' + a116('s', S, 'chủ bài S') + ' · ' + a116('c', c, 'bình luận') + ' · ' + a116('d', d, 'tin nhắn') + ' · ChatGPT: ' +");
rep("  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy",
  "  hom_nay_lien_he: { mo_ta: 'Xem hôm nay đã bình luận / nhắn tin cho ai, bằng TÀI KHOẢN nào, ngành nào (đúng bộ đếm \"Hôm nay\" trên thanh trạng thái). tham_so: {loai: \"binh_luan\" | \"tin_nhan\" | \"chu_bai_s\"}', run: async a => {   // bản 5.90 fix116 (mục 6)\n" +
  "    const k = /tin|nhắn|nhan|dm/i.test(String(a.loai || '')) ? 'd' : /chủ|chu|s$/i.test(String(a.loai || '')) ? 's' : 'c'; const R = st116Rows(k);\n" +
  "    if (!R.length) return 'Hôm nay chưa có ' + ST116_NAME[k] + ' nào.';\n" +
  "    return 'Hôm nay ' + R.length + ' ' + ST116_NAME[k] + ' — ' + st116By(R).map(x => x.name + ' ' + x.n).join(' · ') + '\\n' + R.slice(0, 30).map(r => hhmm(r.t) + ' · ' + r.name + ' · ' + r.accName + ' · ' + r.ind).join('\\n') + (R.length > 30 ? '\\n… còn ' + (R.length - 30) + ' dòng' : '');\n" +
  "  } },\n" +
  "  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy");
rep("Facebook cảnh báo thì tài khoản đó dừng cả ngày; 8) Viết bài từ Google",
  "Facebook cảnh báo thì tài khoản đó dừng cả ngày (bộ đếm \"Hôm nay … bình luận · … tin nhắn\" trên thanh trạng thái bấm được để xem từng người + tài khoản gửi; lệnh hom_nay_lien_he); 8) Viết bài từ Google");
rep('(bản 5.90 fix115)\\n', '(bản 5.90 fix116)\\n', 2);

const MAIN = String.raw`
// ===================== Bản 5.90 fix116 =====================
// --- mục 25: bài không còn / tài khoản không xem được -> bỏ khách, không đưa vào chờ duyệt, không thử lại ---
const gone116Nz = s => String(s || '').toLowerCase().replace(/xem thêm|see more/g, '').replace(/[^0-9a-zà-ỹđ]/g, '');
const gone116Head = l => gone116Nz(l.type === 'post' ? (l.text || l.postText) : l.postText).slice(0, 30);
const POST_GONE116_JS = head => ` + '`' + String.raw`(() => { const t = (document.body && document.body.innerText) || '';
  if (/Nội dung này hiện không hiển thị|Bạn hiện không xem được nội dung này|content isn.t available|Liên kết bạn theo dõi có thể đã bị hỏng|Trang này không hiển thị|Bài viết này không còn/i.test(t)) return 'gone';
  const nz = s => String(s || '').toLowerCase().replace(/xem thêm|see more/g, '').replace(/[^0-9a-zà-ỹđ]/g, ''), H = ` + '${JSON.stringify(head)}' + String.raw`;
  if (H.length >= 12 && nz(t).includes(H)) return 'ok';
  if (H.length >= 12 && /Bài viết trên Bảng feed|News Feed posts/i.test(t)) return 'gone';
  return 'unknown'; })()` + '`' + String.raw`;
function gone116Mark(l, why) {
  if (!l) return;
  l.gone116 = Date.now(); l.status = 'skipped'; delete l.sendQueued;
  l.note = ((l.note ? l.note + ' · ' : '') + 'Bỏ: bài không còn / ' + accName(leadAcc(l)) + ' không xem được bài').slice(0, 300);
  addLog('duyet', '⏭ Bỏ khách ' + (l.author || '?') + ': ' + String(why || '').split('. Mẫu trang')[0] + ' — không đưa vào danh sách chờ duyệt, không thử lại.');
  save();
}

// --- mục 24: hàng tự gửi chạy tiếp ngoài lượt quét (sau khi dừng quét / mở lại tool) ---
const auto116Hold = {};   // tài khoản anh vừa bấm Dừng -> 60 phút không tự gửi tiếp
{ const sn116 = stopNow; stopNow = function () { try { (LANE ? window.parent.auto116Hold : auto116Hold)[ACC] = Date.now(); } catch (e) { /* bỏ qua */ } return sn116.apply(this, arguments); }; }
function auto116Leads(acc) {
  if (!autoOn()) return [];
  const out = [], seen = new Set();
  for (const l of db.leads || []) {
    if (leadAcc(l) !== acc || l.gone116 || Date.now() - (l.createdAt || 0) > 3 * 864e5) continue;
    let ok = false; try { ok = autoEligible(l); } catch (e) { ok = false; }
    if (!ok) continue;
    const k = (l.prof || '') + '|' + personKey(l); if (seen.has(k)) continue; seen.add(k); out.push(l);
  }
  return out;
}
async function autoDrain116() {
  if (LANE) laneSync44();
  if (scanning || sending) return 0;
  const q = auto116Leads(ACC); if (!q.length) return 0;
  if (q.every(x => autoDayRec().n >= dayLim59(x))) return 0;
  sending = true; sendStop = false; scanStop = false; beginStoppable(); renderSendBar();
  try { $('gProg').hidden = false; $('gProg').classList.remove('done'); $('gpStop').disabled = false; document.body.classList.add('scanning'); setProg(0); } catch (e) { /* luồng ẩn */ }
  autoQueue.length = 0; autoQueue.push(...q);
  addLog('nhom', '🤖 Tự gửi tiếp ' + q.length + ' khách S/A còn chờ ngoài lượt quét (sau khi dừng quét / mở lại tool), giãn cách và trần/ngày như cũ: ' + q.slice(0, 6).map(x => x.author || '?').join(', ') + (q.length > 6 ? '…' : '') + '.');
  let r = {};
  try { const eb = await ensureBrowser(); if (!eb.ok) throw new Error(eb.error || 'không mở được cửa sổ'); r = await runAutoQueue(true) || {}; }
  catch (e) { if (!isStopped(e)) addLog('loi', 'Tự gửi tiếp bị gián đoạn: ' + e.message); }
  finally {
    sending = false; if (!scanning) stopCtl = null; autoQueue.length = 0;
    if (r && STOP_STATES[r.stop]) { await needWindow().catch(() => {}); showBanner(STOP_STATES[r.stop], r.stop === 'checkpoint' ? 'severe' : 'scan'); }
    try { setProg(100); $('gProg').classList.add('done'); setTimeout(() => { if (!scanning && !sending) { $('gProg').hidden = true; document.body.classList.remove('scanning'); gpPlace83(); } }, 8000); } catch (e) { /* luồng ẩn */ }
    save(); updateCount(); renderSendBar();
  }
  return q.length;
}
async function auto116Tick() {
  if (LANE || !DESKTOP || !window.__tlkReady || !autoOn()) return;
  for (const a of accounts41()) {
    const acc = a.id;
    if (Date.now() - (auto116Hold[acc] || 0) < 3600e3) continue;
    if (accBusy44(acc) || isPostingAcc590(acc)) continue;
    if (!auto116Leads(acc).length) continue;
    try { const w = await laneWin44(acc); w.autoDrain116().catch(() => {}); } catch (e) { /* bỏ qua */ }
  }
}
if (!LANE) setTimeout(() => { auto116Tick(); setInterval(auto116Tick, 5 * 60000); }, 90000);

// --- mục 1 (phần trang): cửa sổ vừa được phần lõi tự mở lại ---
function reopen116() {
  if (LANE || !window.__REOPEN116) return;
  const why = String(window.__REOPEN116), o = (db.settings || {}).off116 || {};
  let n = 0;
  if (o.at && Date.now() - o.at < 15 * 60000) for (const id of o.ids || []) { const c = postCfgs72()[id]; if (c && !c.on) { c.on = true; n++; } }
  if (db.settings) delete db.settings.off116;
  save();
  const msg = 'Cửa sổ tool bị đóng ngoài ý muốn (' + why + '), tool đã tự mở lại' + (n ? ' và bật lại ' + n + ' bài đang chạy đăng' : '') + '. Lượt quét / tiện ích đang chạy dở thì anh bấm chạy lại; khách S/A còn chờ tool tự gửi tiếp.';
  addLog('caidat', '⚠ ' + msg); try { tgNotify('err', '⚠ ' + msg); } catch (e) { /* bỏ qua */ }
}

// --- mục 6: bộ đếm Hôm nay theo tài khoản ---
const ST116_NAME = { s: 'chủ bài hạng S', c: 'bình luận', d: 'tin nhắn' };
function st116Acc(prof, name, post) {
  const n0 = String(name || '').trim().toLowerCase(), L = db.leads || [];
  const l = L.find(x => (x.prof || '') === prof && x.postUrl === post && String(x.author || '').trim().toLowerCase() === n0) || L.find(x => (x.prof || '') === prof && String(x.author || '').trim().toLowerCase() === n0);
  return l ? { acc: leadAcc(l), lead: l } : { acc: '', lead: null };
}
function st116Rows(k) {
  const today = new Date().toDateString(), out = [];
  const nm = acc => { if (!acc) return '(chưa rõ tài khoản)'; const n = accName(acc), dup = accounts41().filter(x => accName(x.id) === n).length > 1; return n + (dup ? ' (' + acc + ')' : ''); };
  if (k === 's') {
    for (const l of db.leads || []) if (l.type === 'post' && l.tier === 'S' && new Date(l.createdAt).toDateString() === today) out.push({ t: l.createdAt, name: l.author || '?', acc: leadAcc(l), prof: l.prof || '', post: l.postUrl || '', prof2: l.profileUrl || '', st: l.status });
  } else {
    for (const [key, x] of Object.entries(db.contacted || {})) {
      if (!x || !x[k] || new Date(x[k]).toDateString() !== today) continue;
      const prof = String(key).split('§')[0], f = st116Acc(prof, x.name, x.post);
      out.push({ t: x[k], name: x.name || '?', acc: f.acc, prof, post: x.post || (f.lead && f.lead.postUrl) || '', prof2: (f.lead && f.lead.profileUrl) || '' });
    }
  }
  for (const r of out) { r.accName = nm(r.acc); r.ind = (pfById(r.prof) || {}).name || r.prof || ''; }
  return out.sort((a, b) => b.t - a.t);
}
function st116By(R) { const m = {}; for (const r of R) { const k = r.accName; m[k] = (m[k] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })); }
function st116Open(k) {
  const R = st116Rows(k), by = st116By(R);
  let ov = $('st116'); if (ov) ov.remove();
  document.body.insertAdjacentHTML('beforeend', '<div id="st116" class="st116ov"><div class="st116box"><div class="st116hd"><b>Hôm nay · ' + R.length + ' ' + esc(ST116_NAME[k]) + '</b><span class="st116tabs">' + ['s', 'c', 'd'].map(x => '<a href="#" data-st116="' + x + '"' + (x === k ? ' class="on"' : '') + '>' + esc(ST116_NAME[x]) + '</a>').join('') + '</span><button class="btn sm" data-st116x="1">✕</button></div>' +
    '<div class="st116sum">' + (by.length ? by.map(x => '<span class="st116pill"><b>' + esc(x.name) + '</b> ' + x.n + '</span>').join('') : '<span class="hint">Chưa có.</span>') + '</div>' +
    '<div class="st116list">' + (R.length ? '<table><thead><tr><th>Giờ</th><th>Khách</th><th>Tài khoản gửi</th><th>Ngành</th><th></th></tr></thead><tbody>' + R.map(r => '<tr><td>' + hhmm(r.t) + '</td><td>' + (r.prof2 ? '<a href="#" data-st116go="' + esc(r.prof2) + '">' + esc(r.name) + '</a>' : esc(r.name)) + '</td><td>' + esc(r.accName) + '</td><td>' + esc(r.ind) + '</td><td>' + (r.post ? '<a href="#" data-st116go="' + esc(r.post) + '">bài</a>' : '') + '</td></tr>').join('') + '</tbody></table>' : '<p class="hint">Hôm nay chưa có ' + esc(ST116_NAME[k]) + ' nào.</p>') + '</div>' +
    '<p class="hint" style="margin:8px 0 0">Số đếm gộp MỌI tài khoản và MỌI ngành. Mỗi tài khoản chỉ thấy tin của chính nó trên Facebook.</p></div></div>');
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const a = t.closest('[data-st116]'); if (a) { e.preventDefault(); st116Open(a.dataset.st116); return; }
  if (t.closest('[data-st116x]') || (t.id === 'st116')) { e.preventDefault(); const ov = $('st116'); if (ov) ov.remove(); return; }
  const g = t.closest('[data-st116go]'); if (g) { e.preventDefault(); openLink(g.dataset.st116go); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('st116')) $('st116').remove(); });

// --- mục 2 + 3: Hồ sơ sản phẩm — thẻ 2 và thẻ 5 mặc định thu gọn, bấm tiêu đề / số trên mục lục mới mở ---
const CD116 = ['cd103b', 'cd103e'];
function cd116Sum(id) {
  const v = x => ((document.getElementById(x) || {}).value || '').trim();
  if (id === 'cd103b') { const n = v('pProduct').split(String.fromCharCode(10)).filter(x => x.trim()).length; return [n ? n + ' dòng sản phẩm / dịch vụ' : 'chưa có sản phẩm', v('pUsp') ? 'điểm mạnh' : '', v('pCta') ? 'lời mời' : ''].filter(Boolean).join(' · '); }
  const ids = ['kTopic', 'kIntent', 'kNeed', 'kPain', 'kComp', 'kSeller', 'kRole'];
  return ids.filter(x => v(x)).length + '/7 ô từ khóa · ' + v('kTopic').split(',').map(x => x.trim()).filter(Boolean).length + ' từ ngành';
}
function cd116Paint() { for (const id of CD116) { const c = document.getElementById(id); if (!c) continue; const sm = c.querySelector('.cd116sum'); if (sm) sm.textContent = c.classList.contains('cd116open') ? '' : cd116Sum(id); const ar = c.querySelector('.cd116arr'); if (ar) ar.textContent = c.classList.contains('cd116open') ? '▾' : '▸'; } }
function cd116Init() {
  try { cd103Init(); } catch (e) { /* bỏ qua */ }
  const st = (db.settings && db.settings.cd116open) || {};
  for (const id of CD116) {
    const c = document.getElementById(id); if (!c || c.dataset.cd116) continue;
    const h = c.querySelector('h2.cd103h'); if (!h) continue;
    c.dataset.cd116 = '1'; c.classList.add('cd116');
    const body = document.createElement('div'); body.className = 'cd116body';
    [...c.children].filter(x => x !== h).forEach(x => body.appendChild(x)); c.appendChild(body);
    h.classList.add('cd116h'); h.title = 'Bấm để mở / thu gọn';
    h.insertAdjacentHTML('afterbegin', '<span class="cd116arr">▸</span>'); h.insertAdjacentHTML('beforeend', '<span class="cd116sum hint"></span>');
    const ib = h.querySelector('.cd103i'); if (ib) h.appendChild(ib);
    if (st[id]) c.classList.add('cd116open');
  }
  cd116Paint();
}
function cd116Set(id, open) {
  const c = document.getElementById(id); if (!c) return;
  c.classList.toggle('cd116open', open);
  db.settings = db.settings || {}; db.settings.cd116open = Object.assign({}, db.settings.cd116open || {}, { [id]: open }); save();
  cd116Paint(); if (open) setTimeout(() => { try { cd103Fit(); } catch (e) { /* bỏ qua */ } }, 30);
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const go = t.closest('[data-cd103go]'); if (go && CD116.includes(go.dataset.cd103go)) { cd116Init(); cd116Set(go.dataset.cd103go, true); return; }
  const h = t.closest('h2.cd116h'); if (h && !t.closest('.cd103i')) { const c = h.closest('.cd116'); if (c) cd116Set(c.id, !c.classList.contains('cd116open')); }
});
document.addEventListener('input', e => { if (e.target && e.target.closest && e.target.closest('#cd103b, #cd103e')) cd116Paint(); });
document.addEventListener('change', e => { if (e.target && e.target.id === 'profSel') setTimeout(cd116Paint, 120); });
setTimeout(cd116Init, 0);
{ const st116 = window.showTab; window.showTab = tab => { st116(tab); if (tab === 'caidat') { cd116Init(); setTimeout(cd116Paint, 80); } }; }
try { document.head.insertAdjacentHTML('beforeend', '<style id="fix116css">' +
  '.cd116h{cursor:pointer;user-select:none}.cd116arr{color:#14b8a6;width:14px;flex:none}.cd116sum{font-size:12.5px;font-weight:400}.cd116:not(.cd116open)>.cd116body{display:none}.cd116:not(.cd116open)>h2.cd103h{margin-bottom:0}' +
  '.cd103:not(.cd103show)>.cd116body>p.hint{display:none}#cd103b.cd116open textarea{max-height:320px;overflow:auto}#cd103e.cd116open textarea{max-height:200px;overflow:auto}' +
  'a.st116{color:inherit;text-decoration:none;border-bottom:1px dashed rgba(20,184,166,.6)}a.st116:hover{color:#14b8a6}' +
  '.st116ov{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);backdrop-filter:blur(10px);display:flex;align-items:flex-start;justify-content:center;padding:70px 16px}' +
  '.st116box{width:min(860px,100%);max-height:calc(100vh - 120px);display:flex;flex-direction:column;background:var(--card2);border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;padding:14px 16px;box-shadow:0 20px 60px rgba(0,0,0,.45)}' +
  '.st116hd{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.st116hd>b{font-size:16px}.st116tabs{display:flex;gap:6px;margin-left:auto}.st116tabs a{padding:4px 10px;border-radius:8px;border:1px solid var(--line2);color:var(--muted);text-decoration:none;font-size:12.5px}.st116tabs a.on{color:#14b8a6;border-color:rgba(20,184,166,.6);background:rgba(20,184,166,.12)}' +
  '.st116sum{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.st116pill{padding:4px 10px;border-radius:999px;border:1px solid rgba(20,184,166,.45);background:rgba(20,184,166,.10);font-size:13px}' +
  '.st116list{overflow:auto}.st116list table{width:100%;border-collapse:collapse;font-size:13px}.st116list th,.st116list td{padding:6px 8px;border-bottom:1px solid var(--line2);text-align:left}.st116list th{color:var(--muted);font-weight:600;position:sticky;top:0;background:var(--card2)}' +
  '</style>'); } catch (e) { /* bỏ qua */ }
`;
// chèn cùng thẻ script với Tiện ích (sau mã fix115)
rep('function sdt106Card() {', MAIN + '\nfunction sdt106Card() {');
fs.writeFileSync(f, s);
console.log('ok fix116');
