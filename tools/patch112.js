// fix112 (anh 11/11 "Build luôn đi" — mục 17–21): menu 4 nhóm · nút Việc đang chạy · khung Tiện ích gọn · Kiểm tra hệ thống · sao lưu / khôi phục
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===== 19. khung Tiện ích: đoạn giải thích dài thu vào "ⓘ Cách hoạt động" =====
rep("(hint ? '<p class=\"hint\">' + hint + '</p>' : '') + '<div class=\"row\" style=\"flex-wrap:wrap;gap:10px;align-items:center\">' + body + '</div><div class=\"btns\" style=\"margin-top:8px\">' + btns + '</div></div>'; };",
  "(hint ? '<details class=\"ti112how\"><summary>ⓘ Cách hoạt động</summary><p class=\"hint\">' + hint + '</p></details>' : '') + '<div class=\"row\" style=\"flex-wrap:wrap;gap:10px;align-items:center\">' + body + '</div><div class=\"btns\" style=\"margin-top:8px\">' + btns + '</div></div>'; };   // bản 5.90 fix112");
rep("<h2 class=\"ti68h\" style=\"margin:0 0 6px;flex:1\">7. Tra SĐT công khai từ UID</h2><button class=\"btn sm\" data-ti74open=\"sdt\">✕ Thu gọn</button></div><p class=\"hint\">' + hint + '</p>",
  "<h2 class=\"ti68h\" style=\"margin:0 0 6px;flex:1\">7. Tra SĐT công khai từ UID</h2><button class=\"btn sm\" data-ti74open=\"sdt\">✕ Thu gọn</button></div><details class=\"ti112how\"><summary>ⓘ Cách hoạt động</summary><p class=\"hint\">' + hint + '</p></details>");
// thanh tiến trình chung: Tra SĐT cũng tạm dừng được
rep("const pausable = b.kind === 'friend' || b.kind === 'join' || b.kind === 'gcmt' || b.kind === 'uid', line =",
  "const pausable = b.kind === 'friend' || b.kind === 'join' || b.kind === 'gcmt' || b.kind === 'uid' || b.kind === 'sdt', line =");

// ===== 21. khôi phục: chặn lưu đè sau khi đã ghi bản sao lưu vào data.json =====
rep("async function saveNow() {\n  clearTimeout(saveTimer); saveTimer = null;",
  "async function saveNow() {\n  clearTimeout(saveTimer); saveTimer = null;\n  if (window.__noSave112) return false;   // bản 5.90 fix112: đang khôi phục bản sao lưu");

const MAIN = String.raw`// ---------- bản 5.90 fix112: menu 4 nhóm · Việc đang chạy · Kiểm tra hệ thống · sao lưu / khôi phục ----------
function nav112() {   // 17. gom menu: Tìm khách · Đăng bài · Tiện ích · Hệ thống (giữ nguyên các nút, chỉ xếp lại + thêm nhãn)
  const nav = $('nav'); if (!nav || nav.dataset.n112) return; nav.dataset.n112 = '1';
  const g = t => nav.querySelector(':scope > .nav-item[data-tab="' + t + '"]');
  const lab = t => { const d = document.createElement('div'); d.className = 'navlabel nav112'; d.textContent = t; return d; };
  const hs = [...nav.querySelectorAll(':scope > .navlabel')].pop();
  const order = [lab('TÌM KHÁCH'), g('tongquan'), g('nhom'), g('cumnhom'), lab('ĐĂNG BÀI'), $('postGroup'), g('khobai'), lab('TIỆN ÍCH'), g('tienich32'), lab('HỆ THỐNG'), g('taikhoan'), g('ai'), g('log'), hs, g('caidat')].filter(Boolean);
  for (const el of order) nav.appendChild(el);
  const old = nav.previousElementSibling; if (old && old.classList.contains('navlabel')) old.style.display = 'none';
}
// 18. nút "Việc đang chạy" trên thanh trên cùng: đếm mọi việc của mọi tài khoản, bấm để hiện / ẩn chồng thanh tiến trình
let run112Off = false; try { run112Off = localStorage.getItem('run112off') === '1'; } catch (e) {}
function run112() {
  const tb = $('statusStrip'); if (!tb) return;   // dải trên cùng (trang nào cũng có)
  let b = $('run112'); if (!b) { b = document.createElement('div'); b.id = 'run112'; b.innerHTML = '<button class="run112b" id="run112b"></button><button class="run112b run112hc" id="hc112b" title="Kiểm tra hệ thống">🩺 Kiểm tra hệ thống</button>'; const th = tb.querySelector(':scope > .thm103'); if (th) tb.insertBefore(b, th); else tb.appendChild(b); }
  let bars = []; try { bars = (renderProgStack83.last || []).filter(x => !x.done77); } catch (e) {}
  const n = bars.length, avg = n ? Math.round(bars.reduce((a, x) => a + (x.pct || 0), 0) / n) : 0;
  const bb = $('run112b'); if (!bb) return;
  bb.className = 'run112b' + (n ? ' on' : '');
  bb.textContent = n ? '● ' + n + ' việc đang chạy · ' + avg + '% ' + (run112Off ? '▸' : '▾') : '○ Không có việc chạy';
  bb.title = n ? bars.map(x => (x.kind === 'scan' ? 'Quét · ' : x.kind === 'post' ? 'Đăng · ' : '') + x.title + ' — ' + (x.pct || 0) + '%').join('\n') + '\n\nBấm để ' + (run112Off ? 'hiện' : 'ẩn') + ' các thanh tiến trình' : 'Chưa có việc nào chạy';
  document.body.classList.toggle('run112off', run112Off);
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('#run112b')) { run112Off = !run112Off; try { localStorage.setItem('run112off', run112Off ? '1' : '0'); } catch (er) {} run112(); return; }
  if (t.closest('#hc112b')) { hc112Open(); return; }
  if (t.closest('[data-hc112close]') || (t.id === 'hc112')) { const m = $('hc112'); if (m) m.remove(); return; }
  if (t.closest('[data-hc112bak]')) { e.preventDefault(); bak112(true).then(() => hc112Open()); return; }
  const rs = t.closest('[data-hc112rs]'); if (rs) { e.preventDefault(); restore112(rs.dataset.hc112rs); return; }
  const go = t.closest('[data-hc112go]'); if (go) { e.preventDefault(); const m = $('hc112'); if (m) m.remove(); try { showTab(go.dataset.hc112go); } catch (er) {} return; }
});
// 21. sao lưu tự động mỗi ngày + sao lưu / khôi phục 1 chạm
async function bak112(manual) {
  if (!DESKTOP) return false; const S = db.settings = db.settings || {};
  if (!manual && (Date.now() - (S.bak112At || 0) < 24 * 3600e3 || (typeof scanning !== 'undefined' && scanning))) return false;
  const r = await api('/api/backup', JSON.stringify(db), { 'Content-Type': 'application/json' }).catch(e => ({ ok: false, error: e.message }));
  if (!r || !r.ok) { if (manual) toast('Không sao lưu được: ' + ((r && r.error) || ''), 8000); return false; }
  S.bak112At = Date.now(); save(); addLog('caidat', (manual ? 'Sao lưu dữ liệu: ' : 'Sao lưu tự động mỗi ngày: ') + r.file);
  if (manual) toast('Đã sao lưu: ' + r.file, 7000); return true;
}
setTimeout(() => { bak112(false).catch(() => {}); }, 5 * 60000);
setInterval(() => { bak112(false).catch(() => {}); }, 3600e3);
async function restore112(file) {
  if (!confirm('Khôi phục dữ liệu từ bản sao lưu ' + file + '?\n\nMọi thay đổi sau thời điểm sao lưu đó sẽ mất (tool tự sao lưu dữ liệu hiện tại trước, nên vẫn quay lại được). Tool sẽ tải lại giao diện.')) return;
  if (typeof scanning !== 'undefined' && scanning) { toast('Đang quét: dừng quét trước rồi mới khôi phục.', 7000); return; }
  window.__noSave112 = true;
  const r = await api('/api/restore112', JSON.stringify({ file })).catch(e => ({ ok: false, error: e.message }));
  if (!r || !r.ok) { window.__noSave112 = false; toast('Không khôi phục được: ' + ((r && r.error) || ''), 9000); return; }
  toast('Đã khôi phục từ ' + file + '. Đang tải lại...', 5000); setTimeout(() => location.reload(), 900);
}
// 20. Kiểm tra hệ thống: đèn xanh / vàng / đỏ + cách xử lý
function hc112Row(lv, name, txt, fix) { return '<div class="hc112r"><span class="hc112d ' + lv + '"></span><div class="hc112t"><b>' + esc(name) + '</b> <span>' + txt + '</span>' + (fix ? '<div class="hc112f">→ ' + fix + '</div>' : '') + '</div></div>'; }
async function hc112Open() {
  let m = $('hc112'); if (!m) { m = document.createElement('div'); m.id = 'hc112'; document.body.appendChild(m); }
  const now = Date.now(), sec = [];
  // tài khoản Facebook
  { const R = []; for (const a of accounts41()) {
      const st = String(a.status || 'chưa kiểm tra'), ok = /đã đăng nhập/i.test(st), warns = [];
      try { const d = ti49Day(a.id); if (d && d.warn) warns.push('Kết bạn: Facebook cảnh báo hôm nay'); } catch (e) {}
      try { const d = sdt106Day(a.id); if (d && d.warn) warns.push('Tra SĐT: Facebook cảnh báo hôm nay'); } catch (e) {}
      const chk = a.checkedAt ? ' · kiểm tra ' + ago73(a.checkedAt) : '';
      R.push(hc112Row(!ok ? 'bad' : warns.length ? 'warn' : 'ok', a.name || a.id, esc(st) + chk + (warns.length ? ' · <b style="color:#f59e0b">' + esc(warns.join('; ')) + '</b>' : ''),
        !ok ? 'Vào <a href="#" data-hc112go="taikhoan">Tài khoản</a>, bấm "Mở cửa sổ" của tài khoản này và đăng nhập lại Facebook (tool không tự đăng nhập).' : warns.length ? 'Tài khoản tự nghỉ việc đó tới mai. Nên giảm trần / giãn cách ở Tiện ích.' : ''));
    } sec.push(['👤 Tài khoản Facebook', R.join('') || '<p class="hint">Chưa có tài khoản.</p>']); }
  // AI
  { const R = [];
    try { for (const a of codexAccounts('codex')) { const c = subStates.codex[a.id] || {}, st = keyStat(acctKey(a.id, 'codex')), nm = (gptInfo48()[a.id] || {}).email || a.name || a.id;
      if (!c.loggedIn || (st.hard111 && st.restUntil > now)) R.push(hc112Row('bad', 'ChatGPT ' + nm, esc(st.why || 'chưa đăng nhập'), 'Vào <a href="#" data-hc112go="ai">Kết nối AI</a>, bấm vào ô tài khoản này → Đăng nhập lại.'));
      else if (st.restUntil > now) R.push(hc112Row('warn', 'ChatGPT ' + nm, esc(st.why || 'đang nghỉ') + ' · dùng lại lúc ' + hhmm(st.restUntil), 'Tool tự dùng tài khoản khác trong lúc chờ.'));
      else { let u = null; try { u = usedPct48(gptInfo48()[a.id] || {}); } catch (e) {} R.push(hc112Row(u !== null && u >= 90 ? 'warn' : 'ok', 'ChatGPT ' + nm, 'đang dùng được' + (u !== null ? ' · đã dùng ' + Math.round(u) + '% hạn mức' : ''), '')); } } } catch (e) {}
    try { for (const p of fallbackChain()) { if (isSub(p)) continue; for (const id of keysOf(p)) { const st = keyStat(id);
      R.push(hc112Row(st.restUntil > now ? (st.hard111 ? 'bad' : 'warn') : 'ok', (AI_PROVIDERS[p] || {}).name + ' · ' + keyLabel(id), st.restUntil > now ? esc(st.why || 'đang nghỉ') + ' tới ' + hhmm(st.restUntil) : 'đang dùng được', st.hard111 ? 'Nạp tiền / thay khóa ở <a href="#" data-hc112go="ai">Kết nối AI</a>.' : '')); } } } catch (e) {}
    sec.push(['✧ AI', R.join('') || hc112Row('bad', 'AI', 'chưa kết nối', 'Vào <a href="#" data-hc112go="ai">Kết nối AI</a> để đăng nhập ChatGPT.')]); }
  // Telegram
  { const S = db.settings || {}; sec.push(['✈ Telegram', hc112Row(S.tgChat ? 'ok' : 'bad', 'Bot Telegram', S.tgChat ? 'đã ghép nối' : 'chưa ghép nối', S.tgChat ? '' : 'Cuối trang <a href="#" data-hc112go="ai">Kết nối AI</a> có mục Telegram: dán mã bot rồi Ghép nối.')]); }
  // Dữ liệu
  { let mb = 0; try { mb = JSON.stringify(db).length / 1048576; } catch (e) {}
    const S = db.settings || {}, L = db.leads || [];
    sec.push(['🗄 Dữ liệu', hc112Row(mb > 10 ? 'bad' : mb > 6 ? 'warn' : 'ok', 'Dung lượng', mb.toFixed(1) + ' MB · ' + L.length.toLocaleString('vi-VN') + ' người đã lưu (' + L.filter(x => x.tier !== 'X').length.toLocaleString('vi-VN') + ' khách S/A/B)' + (S.slim111At ? ' · dọn gần nhất ' + ago73(S.slim111At) : ''), mb > 6 ? 'Tool tự dọn mỗi ngày (người hạng X cũ → file lưu trữ). Có thể bấm dọn ngay: <a href="#" onclick="slim111(true).then(m=>{toast(m||\'Không có gì để dọn.\',8000);hc112Open();});return false;">Dọn ngay</a>.' : '')]); }
  // Sao lưu
  { let L = []; try { const r = await api('/api/backup112/list', '{}'); if (r && r.ok) L = r.files || []; } catch (e) {}
    const last = L[0], age = last ? now - last.t : Infinity;
    const list = L.slice(0, 8).map(x => '<div class="hc112bk"><span>' + esc(new Date(x.t).toLocaleString('vi-VN')) + ' · ' + (x.size / 1048576).toFixed(1) + ' MB' + (/truoc-khoi-phuc/.test(x.name) ? ' · <i>trước lần khôi phục</i>' : '') + '</span><a href="#" data-hc112rs="' + esc(x.name) + '">↺ Khôi phục</a></div>').join('');
    sec.push(['💾 Sao lưu', hc112Row(age < 36 * 3600e3 ? 'ok' : age < 4 * 864e5 ? 'warn' : 'bad', 'Bản sao lưu gần nhất', last ? ago73(last.t) : 'chưa có', age < 36 * 3600e3 ? '' : 'Tool tự sao lưu mỗi ngày; bấm "Sao lưu ngay" để làm luôn.') +
      '<div style="margin:6px 0 4px"><button class="btn sm pri" data-hc112bak="1">💾 Sao lưu ngay</button></div>' + list]); }
  const bad = (sec.map(x => x[1]).join('').match(/hc112d bad/g) || []).length, warn = (sec.map(x => x[1]).join('').match(/hc112d warn/g) || []).length;
  m.innerHTML = '<div class="hc112box"><div class="hc112h"><b>🩺 Kiểm tra hệ thống</b><span class="hint">' + (bad ? bad + ' mục cần xử lý' : warn ? warn + ' mục cần để ý' : 'Mọi thứ ổn') + ' · Bản 5.90 fix112</span><button class="btn sm" data-hc112close="1">✕ Đóng</button></div>' +
    sec.map(([t, h]) => '<div class="hc112s"><div class="hc112st">' + t + '</div>' + h + '</div>').join('') + '</div>';
}
try { document.head.insertAdjacentHTML('beforeend', '<style id="fix112css">' +
  '#nav .navlabel.nav112{margin:12px 0 4px}#nav .navlabel.nav112:first-child{margin-top:0}' +
  '#run112{display:flex;gap:6px;align-items:center;margin:0 8px 0 auto;flex:none}.run112b{height:24px;padding:0 10px;border-radius:999px;border:1px solid var(--line2);background:var(--card2);color:var(--muted);font-size:12px;cursor:pointer;white-space:nowrap}.run112b.on{color:#14b8a6;border-color:rgba(20,184,166,.55);background:rgba(20,184,166,.10);font-weight:600}.run112b:hover{border-color:rgba(20,184,166,.7)}' +
  'body.run112off #gProgStack{display:none !important}' +
  'details.ti112how{margin:0 0 8px}details.ti112how>summary{cursor:pointer;font-size:13px;color:var(--muted);list-style:none;display:inline-flex;gap:6px;padding:3px 10px;border:1px solid var(--line2);border-radius:999px}details.ti112how>summary::-webkit-details-marker{display:none}details.ti112how[open]>summary{color:#14b8a6;border-color:rgba(20,184,166,.5)}details.ti112how>p{margin:8px 0 0}' +
  '#hc112{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.55);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;justify-content:center;align-items:flex-start;padding:60px 16px;overflow:auto}.hc112box{width:min(760px,100%);border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;background:var(--card);padding:14px 16px}.hc112h{display:flex;gap:10px;align-items:center;margin-bottom:8px}.hc112h b{font-size:16px}.hc112h .hint{flex:1}' +
  '.hc112s{margin-top:10px}.hc112st{font-weight:700;color:#14b8a6;margin-bottom:4px}.hc112r{display:flex;gap:10px;align-items:flex-start;padding:5px 0;border-bottom:1px solid var(--line2)}.hc112d{flex:none;width:10px;height:10px;border-radius:50%;margin-top:5px}.hc112d.ok{background:#14b8a6}.hc112d.warn{background:#f59e0b}.hc112d.bad{background:#ef4444}.hc112t{font-size:13.5px}.hc112t span{color:var(--muted)}.hc112f{font-size:12.5px;color:var(--ink);margin-top:2px}.hc112bk{display:flex;justify-content:space-between;font-size:13px;padding:3px 0;border-bottom:1px dashed var(--line2)}' +
  '</style>'); } catch (e) {}
setTimeout(() => { try { nav112(); run112(); } catch (e) {} }, 0);
setInterval(() => { try { run112(); } catch (e) {} }, 1500);
`;
rep("// ---------- bản 5.90 fix111 (mục 14): data.json gọn ----------", MAIN + "// ---------- bản 5.90 fix111 (mục 14): data.json gọn ----------");

rep('(bản 5.90 fix111)\\n', '(bản 5.90 fix112)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix112 js');
