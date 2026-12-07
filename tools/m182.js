// ===================== bản 5.90 fix182 (anh chốt 07/12, mục 96): ô "⏱ Khách cần theo thời gian" RIÊNG TỪNG NGÀNH =====================
// Ngành thuê phòng / đặt chỗ: khách đăng "cần tối nay" mà hôm sau tool mới thấy thì vô nghĩa. Tick ô này ở ngành nào thì ngành đó:
//  1) QUÉT LẶP tự động mỗi N phút (mặc định 30) trong khung giờ (mặc định 06:00–23:00), mỗi lượt chỉ đọc bài mới từ lượt trước;
//     nhóm 14 ngày chưa ra khách thì 2 giờ mới quét lại 1 lần.
//  2) AI đọc NGÀY KHÁCH CẦN trong bài (ngày nhận / trả, số đêm, số người, ngân sách, gấp, đã tìm được) — "tối nay / mai / thứ 7 này" tính theo lúc khách đăng.
//  3) Xếp độ gấp: đã qua ngày cần / khách đã tìm được -> không tự bình luận / nhắn (xám, bình thường); cần hôm nay hoặc mai -> lên đầu hàng gửi + báo Telegram.
//  4) Bài chào phòng / chào dịch vụ (sẵn phòng, giá chỉ …k/đêm) là NGƯỜI BÁN dù có ghi ngày.
// Ngành không tick: chạy y như trước (mọi hàm dưới đây trả về "không áp dụng").
// Lưu ở P.t182 = { on, min, from, to, loop: { last, prev, waitAt, warnAcc }, gAt: { groupId: lúc quét lặp gần nhất } } — KHÔNG dùng set59 (set59 lấy giá trị chung cho ngành khác).
function pf182(pid) { return (db.profiles || []).find(p => p && p.id === pid) || null; }
function on182(P) { return !!(P && P.t182 && P.t182.on); }
function cfg182(P) {
  const c = (P && P.t182) || {}, m = parseInt(c.min, 10);
  return { min: isNaN(m) ? 30 : Math.min(240, Math.max(10, m)), from: normT590(c.from || '') || '06:00', to: normT590(c.to || '') || '23:00' };
}
function day182(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
function hm182(t) { const m = String(t || '').match(/^(\d{1,2}):(\d{2})/); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
function inHours182(cf, now) { const d = new Date(now), m = d.getHours() * 60 + d.getMinutes(), f = hm182(cf.from), t = hm182(cf.to); return f === t ? true : f < t ? (m >= f && m < t) : (m >= f || m < t); }
function dm182(ts) { const d = new Date(ts); return d.getDate() + '/' + (d.getMonth() + 1); }
function fmt182(ts) {
  if (!ts) return '';
  const d = new Date(ts), th = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][d.getDay()];
  return hhmm(ts) + ' ' + th + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
}
// "dd/mm/yyyy" (hoặc dd/mm) -> mốc 0 giờ của ngày đó; thiếu năm thì lấy năm gần nhất sắp tới tính từ lúc đăng
function d182(s, base) {
  const m = String(s || '').match(/(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?:\s*[\/\-.]\s*(\d{2,4}))?/); if (!m) return 0;
  const dd = +m[1], mm = +m[2]; if (dd < 1 || dd > 31 || mm < 1 || mm > 12) return 0;
  let y = m[3] ? +m[3] : new Date(base || Date.now()).getFullYear(); if (y < 100) y += 2000;
  let t = new Date(y, mm - 1, dd).getTime();
  if (!m[3] && t < day182(base || Date.now()) - 60 * 864e5) t = new Date(y + 1, mm - 1, dd).getTime();
  const c = new Date(t); return c.getDate() === dd ? t : 0;
}
// giờ đăng bài: từ dữ liệu quét, không có thì tìm trong Kết quả đọc
function posted182(pd) {
  if (pd && pd.postedAt) return pd.postedAt;
  const u = pd && pd.postUrl; if (!u) return 0;
  const r = (db.readLog || []).find(x => x && x.url === u); return (r && r.postedAt) || 0;
}
// phần thêm vào dữ liệu gửi AI (bài + giờ hiện tại) — chỉ ngành đã tick
function t182In(P, pd) {
  if (!on182(P)) return {};
  const at = posted182(pd);
  return { dang_luc: at ? fmt182(at) + ' (giờ Việt Nam, ước lượng theo "x giờ trước" của Facebook)' : 'không rõ', bay_gio: fmt182(Date.now()) };
}
// luật thêm cho AI — chỉ ngành đã tick
function t182Rules(P) {
  if (!on182(P)) return '';
  return ['',
    'NGÀNH NÀY KHÁCH CẦN THEO THỜI GIAN (thuê phòng, đặt chỗ…) — làm thêm:',
    '- Bài hoặc bình luận đang CHÀO phòng / chào dịch vụ ("sẵn phòng", "còn phòng", "nhận khách", "giá chỉ …k/đêm", "ib đặt phòng", liệt kê nhiều căn kèm giá, khuyến mãi lễ tết) là NGƯỜI BÁN (vai_tro "nguoi_ban_doi_thu"), dù có ghi ngày tháng. Chỉ người đang TÌM / HỎI THUÊ mới là khách.',
    '- Với MỖI người là khách, thêm trường "can_luc": {"tu": "dd/mm/yyyy" ngày nhận phòng / bắt đầu cần ("" nếu không rõ), "den": "dd/mm/yyyy" ngày trả phòng / kết thúc ("" nếu không rõ), "so_dem": số (0 nếu không rõ), "so_nguoi": số (0 nếu không rõ), "ngan_sach": "..." ("" nếu không có), "gap": true nếu khách cần ngay (hôm nay, tối nay, gấp, ngay bây giờ), "da_xong": true nếu chủ bài đã nói tìm được / đã chốt / xin đóng bài}.',
    '- "tối nay", "hôm nay", "mai", "cuối tuần này", "thứ 7 này", "noel"… tính theo dang_luc (lúc khách ĐĂNG bài) trong dữ liệu, KHÔNG theo bay_gio. Ngày không ghi năm: lấy năm gần nhất kể từ dang_luc. Không có ngày thì để "tu": "" — không đoán.'
  ].join('\n');
}
// AI trả can_luc -> lưu l.need182 (gọi lúc tạo khách mới)
function need182(l, p, pd, P) {
  if (!l || !p || !on182(P) || !p.can_luc || typeof p.can_luc !== 'object') return;
  const c = p.can_luc, at = posted182(pd) || Date.now(), from = d182(c.tu, at), to = d182(c.den, at);
  l.need182 = { from, to: to && to >= from ? to : 0, nights: Math.max(0, parseInt(c.so_dem, 10) || 0), people: Math.max(0, parseInt(c.so_nguoi, 10) || 0),
    budget: String(c.ngan_sach || '').slice(0, 80), urgent: c.gap === true || c.gap === 'true', done: c.da_xong === true || c.da_xong === 'true', at };
  if (/^[SAB]$/.test(l.tier || '') && st182(l) === 'gap' && typeof tgNotify === 'function') {
    try { tgNotify('lead', '🔴 KHÁCH CẦN GẤP (' + pfShort(P) + '): ' + (l.author || '?') + ' — ' + range182(l.need182) + (l.need182.people ? ', ' + l.need182.people + ' người' : '') + (l.need182.budget ? ', ' + l.need182.budget : '') + '\n"' + String(l.text || '').replace(/\s+/g, ' ').slice(0, 200) + '"\n' + (l.postUrl || l.group || '')); } catch (e) { /* chưa nối Telegram */ }
  }
}
function range182(n) {
  if (!n) return '';
  if (n.from) return 'cần ' + dm182(n.from) + (n.to && n.to !== n.from ? '–' + dm182(n.to) : '') + (n.nights ? ' (' + n.nights + ' đêm)' : '');
  return n.urgent ? 'cần ngay' : 'chưa rõ ngày';
}
// chủ bài đã nói tìm được / đã chốt (trong bài hoặc bình luận của chính họ ở lần đọc gần nhất)
function done182(l) {
  const re = /(đã|da)\s*(tìm|tim|có|co|thuê|thue|chốt|chot|đặt|dat|book|kiếm|kiem)\s*(được|duoc|đc|dc)?\s*(phòng|phong|chỗ|cho|nhà|nha|rồi|roi|ạ|a\b)|xin\s*(phép\s*)?đóng|đóng\s*bài|đã\s*xong|close\s*(bài|post|topic)|^\s*closed?\s*$/i;
  if (re.test(String(l.postText || '').slice(-300))) return true;
  const r = l.postUrl ? (db.readLog || []).find(x => x && x.url === l.postUrl) : null; if (!r || !Array.isArray(r.comments)) return false;
  const who = norm(l.postAuthor || '');
  return !!who && r.comments.some(c => c && norm(c.author || '') === who && re.test(String(c.text || '')));
}
// trạng thái: '' không áp dụng · 'gap' cần hôm nay / mai · 'ok' ngày còn xa · 'nodate' chưa rõ ngày · 'exp' đã qua ngày cần · 'done' khách đã tìm được
function st182(l) {
  const n = l && l.need182; if (!n || !on182(pf182(l.prof))) return '';
  if (n.done || done182(l)) return 'done';
  const today = day182(Date.now());
  if (n.from) { if (today > n.from) return 'exp'; return n.from - today <= 864e5 ? 'gap' : 'ok'; }
  if (n.urgent) return Date.now() - (n.at || l.createdAt || Date.now()) > 24 * 36e5 ? 'exp' : 'gap';
  return 'nodate';
}
function block182(l) { const s = st182(l); return s === 'exp' || s === 'done'; }
function rank182(l) { const s = st182(l); return s === 'gap' ? 0 : s === 'ok' ? 1 : 2; }
function pri182(q) { if (!Array.isArray(q) || q.length < 2 || !q.some(x => st182(x) === 'gap')) return; const a = q.slice().sort((x, y) => rank182(x) - rank182(y)); q.length = 0; q.push(...a); }
// nhãn cạnh hạng khách (Kết quả đọc)
function chip182(l) {
  const s = st182(l); if (!s) return '';
  const n = l.need182, ex = (n.people ? ' · ' + n.people + ' người' : '') + (n.budget ? ' · ' + esc(n.budget) : '');
  if (s === 'gap') return '<span class="c182 c182r" title="Khách cần trong hôm nay / ngày mai: lên đầu hàng gửi, đã báo Telegram">🔴 GẤP · ' + esc(range182(n)) + ex + '</span> ';
  if (s === 'ok') return '<span class="c182" title="Ngày khách cần (AI đọc trong bài)">📅 ' + esc(range182(n)) + ex + '</span> ';
  if (s === 'nodate') return '<span class="c182 c182g" title="Bài không ghi ngày cụ thể">📅 chưa rõ ngày' + ex + '</span> ';
  if (s === 'done') return '<span class="c182 c182g" title="Chủ bài đã nói tìm được / đã chốt / xin đóng bài">⚪ Khách đã tìm được — không tự nhắn (bình thường, không phải lỗi)</span> ';
  return '<span class="c182 c182g" title="Ngày khách cần đã qua: khách gần như chắc đã có chỗ, tool không tự bình luận / nhắn tin">⚪ Đã qua ngày cần' + (n.from ? ' (' + dm182(n.from) + ')' : '') + ' — không tự nhắn (bình thường, không phải lỗi)</span> ';
}
// ---- cổng tự bình luận / tự nhắn: khách đã qua ngày cần hoặc đã tìm được thì không làm ----
{ const o45 = autoBase45; autoBase45 = l => o45(l) && !block182(l); }
{ const o52 = cmtBase52; cmtBase52 = l => o52(l) && !block182(l); }
// ---- số ngày quét của lượt QUÉT LẶP: chỉ bài mới từ lượt trước (+1 giờ chồng cho chắc), tối đa = "Chỉ quét bài trong N ngày" ----
function win182(pid) {
  const d = days59(pid), P = pf182(pid), c = P && P.t182;
  if (!on182(P) || !c.loop || !c.loop.prev || Date.now() - (c.loop.last || 0) > 5 * 60000) return d;
  return Math.min(d, Math.max(1 / 24, (Date.now() - c.loop.prev) / 864e5 + 1 / 24));
}
function dtx182(d) { return d >= 1 ? (Math.round(d * 10) / 10) + ' ngày' : Math.max(1, Math.round(d * 24)) + ' giờ'; }
// ngành nào vừa được QUÉT LẶP bắt đầu lượt này (để lượt quét lặp không báo Telegram "quét xong" khi không có khách)
function loopNow182(t0) { return profiles().filter(P => on182(P) && P.t182.loop && P.t182.loop.last && Math.abs((t0 || 0) - P.t182.loop.last) < 5 * 60000); }
// dòng tóm tắt cuối lượt cho ngành đã tick
function sum182(t0) {
  const L = (db.leads || []).filter(l => l && (l.createdAt || 0) >= (t0 || 0) && /^[SAB]$/.test(l.tier || '') && on182(pf182(l.prof)));
  if (!L.length) return '';
  const g = L.filter(l => st182(l) === 'gap'), ok = L.filter(l => st182(l) === 'ok'), ex = L.filter(l => block182(l)), nd = L.filter(l => ['nodate', ''].includes(st182(l)));
  const ds = a => [...new Set(a.map(l => range182(l.need182).replace(/^cần /, '')))].slice(0, 3).join(', ');
  return ' ⏱ ' + L.length + ' khách mới theo thời gian' + ' — ' + [g.length && g.length + ' cần gấp (' + ds(g) + ', lên đầu hàng gửi)', ok.length && ok.length + ' có ngày (' + ds(ok) + ')', nd.length && nd.length + ' chưa rõ ngày',
    ex.length && ex.length + ' đã qua ngày cần / đã tìm được, không tự nhắn (bình thường, không phải lỗi)'].filter(Boolean).join('; ') + '.';
}
// ---- QUÉT LẶP ----
function hot182(pid) { const t = Date.now() - 14 * 864e5, s = new Set(); for (const l of db.leads || []) if (l && l.prof === pid && (l.createdAt || 0) >= t && /^[SAB]$/.test(l.tier || '') && l.group) s.add(l.group); return s; }
function checkLoop182() {
  try {
    if (!DESKTOP || !window.__tlkReady || LANE || !db || !db.profiles) return;
    const now = Date.now();
    for (const P of profiles()) {
      if (!on182(P)) continue;
      const c = P.t182, cf = cfg182(P); c.loop = c.loop || {};
      if (!inHours182(cf, now)) continue;
      if (c.loop.last && now - c.loop.last < cf.min * 60000) continue;
      const accs = scanAccs55(P.id);
      if (!accs.length) { if (!c.loop.warnAcc || now - c.loop.warnAcc > 6 * 36e5) { c.loop.warnAcc = now; save(); addLog('loi', '⏱ Quét lặp ngành ' + pfShort(P) + ': chưa tick tài khoản quét nào nên chưa quét được — anh tick ít nhất 1 tài khoản ở "Tài khoản quét" của ngành.'); try { render182(); } catch (e) { /* chưa mở trang */ } } continue; }
      const busy = a => a === 'main' ? (scanning || sending) : accBusy44(a);
      if (accs.every(busy)) { if (!c.loop.waitAt) { c.loop.waitAt = now; save(); addLog('nhom', '⏱ Quét lặp ngành ' + pfShort(P) + ': tài khoản quét đang bận (quét / gửi tin) — chờ xong rồi quét (bình thường, không phải lỗi).'); } continue; }
      const gs = schedGroups59(P.id);
      if (!gs.length) { if (!c.loop.warnG || now - c.loop.warnG > 6 * 36e5) { c.loop.warnG = now; save(); addLog('loi', '⏱ Quét lặp ngành ' + pfShort(P) + ': ngành chưa có nhóm nào để quét.'); } continue; }
      const hot = hot182(P.id); c.gAt = c.gAt || {};
      const due = gs.filter(g => hot.has(g.name) || hot.has(g.slug) || !c.gAt[g.id] || now - c.gAt[g.id] >= 2 * 36e5 - 60000);
      c.loop.prev = c.loop.last || 0; c.loop.last = now; c.loop.waitAt = 0;
      if (!due.length) { save(); continue; }
      for (const g of due) c.gAt[g.id] = now;
      save();
      const nh = due.filter(g => hot.has(g.name) || hot.has(g.slug)).length;
      addLog('nhom', '⏱ Quét lặp ngành ' + pfShort(P) + ' lúc ' + hhmm(now) + ': ' + due.length + ' nhóm (' + nh + ' nhóm hay ra khách quét mỗi ' + cf.min + ' phút, nhóm khác 2 giờ/lần)' +
        (c.loop.prev ? ', chỉ đọc bài mới từ lượt ' + hhmm(c.loop.prev) : '') + ' bằng ' + accs.map(accName).join(', ') + '.');
      startScanMulti55(accs, due, [P.id], 'quét lặp', true);
      try { render182(); } catch (e) { /* chưa mở trang */ }
      return;   // mỗi phút tối đa 1 ngành bắt đầu
    }
  } catch (e) { console.error(e); }
}
setInterval(checkLoop182, 60000);
// ---- ô cài đặt ở thẻ "🗓 Phạm vi và lịch quét" ----
function render182() {
  const el = $('t182Bar'); if (!el) return;
  const P = uiProf59(); if (!P) return;
  const on = on182(P), cf = cfg182(P), a = document.activeElement;
  if (!el.dataset.built) {
    el.dataset.built = '1';
    el.innerHTML = '<label class="chk" style="margin:0" title="Tick cho ngành mà khách cần theo ngày (thuê phòng, đặt bàn, đặt chỗ…). Không tick thì ngành quét như hiện tại."><input type="checkbox" id="t182On"> ⏱ Khách cần theo thời gian <span class="hint">(thuê phòng, đặt chỗ…)</span></label>' +
      '<span id="t182Opt" style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap">quét lặp mỗi <input type="text" id="t182Min" inputmode="numeric" style="width:52px"> phút, từ ' +
      t590Html('id="t182From" style="width:76px"', cf.from) + ' đến ' + t590Html('id="t182To" style="width:76px"', cf.to) + '</span>' +
      '<div class="hint ws76full" id="t182Info"></div>';
  }
  $('t182On').checked = on;
  if (a !== $('t182Min')) $('t182Min').value = String(cf.min);
  if (a !== $('t182From')) $('t182From').value = cf.from;
  if (a !== $('t182To')) $('t182To').value = cf.to;
  $('t182Opt').style.opacity = on ? '1' : '.55';
  const info = $('t182Info'), accs = scanAccs55(P.id), lp = (P.t182 && P.t182.loop) || {};
  if (!on) { info.style.color = ''; info.textContent = 'Đang tắt: ngành ' + pfShort(P) + ' quét như hiện tại (bấm Bắt đầu quét hoặc hẹn giờ).'; return; }
  if (!accs.length) { info.style.color = '#f59e0b'; info.textContent = '⚠ Chưa tick tài khoản quét nào cho ngành này nên quét lặp chưa chạy — anh tick ít nhất 1 tài khoản ở "Tài khoản quét".'; return; }
  const now = Date.now(), inH = inHours182(cf, now), next = lp.last ? lp.last + cf.min * 60000 : now;
  info.style.color = '';
  info.textContent = 'Đang bật: quét lặp mỗi ' + cf.min + ' phút từ ' + cf.from + ' đến ' + cf.to + ' bằng ' + accs.map(accName).join(', ') +
    (lp.last ? ' · lượt gần nhất ' + hhmm(lp.last) : '') + ' · ' + (inH ? 'lượt tới khoảng ' + hhmm(Math.max(now, next)) : 'ngoài khung giờ, ' + cf.from + ' quét lại') +
    '. AI đọc ngày khách cần: khách đã qua ngày cần hoặc đã tìm được thì không tự nhắn (xám, bình thường); khách cần hôm nay / mai lên đầu hàng gửi và báo Telegram.';
}
function save182(why) {
  const P = uiProf59(); if (!P) return;
  P.t182 = P.t182 || {};
  const m = parseInt($('t182Min').value, 10), f = normT590($('t182From').value), t = normT590($('t182To').value);
  const ch = [];
  if (!isNaN(m) && m >= 10 && m <= 240 && m !== cfg182(P).min) { P.t182.min = m; ch.push('mỗi ' + m + ' phút'); }
  if (f && f !== cfg182(P).from) { P.t182.from = f; ch.push('từ ' + f); }
  if (t && t !== cfg182(P).to) { P.t182.to = t; ch.push('đến ' + t); }
  if (!ch.length) return;
  save(); render182();
  if (why !== 'typing') addLog('caidat', '⏱ Ngành ' + pfShort(P) + ': quét lặp ' + ch.join(', ') + '.');
}
let t182Deb = 0;
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id === 't182On') {
    const P = uiProf59(); if (!P) return;
    P.t182 = P.t182 || {}; P.t182.on = !!e.target.checked;
    if (P.t182.on) { P.t182.loop = P.t182.loop || {}; P.t182.loop.prev = 0; }
    save(); render182();
    addLog('caidat', '⏱ Ngành ' + pfShort(P) + ': ' + (P.t182.on ? 'BẬT "Khách cần theo thời gian" — quét lặp mỗi ' + cfg182(P).min + ' phút (' + cfg182(P).from + '–' + cfg182(P).to + '), AI đọc ngày khách cần, khách đã qua ngày cần thì không tự nhắn.' : 'tắt "Khách cần theo thời gian" — ngành quét như trước.'));
    if (P.t182.on) setTimeout(checkLoop182, 1500);
    return;
  }
  if (id === 't182Min' || id === 't182From' || id === 't182To') { clearTimeout(t182Deb); save182(); if (id === 't182Min' && $('t182Min')) { const m = parseInt($('t182Min').value, 10); if (isNaN(m) || m < 10 || m > 240) { toast('Số phút quét lặp từ 10 đến 240.'); $('t182Min').value = String(cfg182(uiProf59()).min); } } }
});
document.addEventListener('input', e => {
  const id = e.target && e.target.id;
  if (id === 't182Min' || id === 't182From' || id === 't182To') { clearTimeout(t182Deb); t182Deb = setTimeout(() => save182('typing'), 700); }   // tự lưu cả khi đang gõ dở (mục 93)
});
setInterval(() => { try { if (currentTab === 'nhom') render182(); } catch (e) { /* chưa mở trang */ } }, 30000);
setTimeout(() => { try { render182(); } catch (e) { /* chưa mở trang */ } }, 1500);
document.head.insertAdjacentHTML('beforeend', '<style>.c182{display:inline-block;font-size:11.5px;line-height:1.5;padding:0 7px;border-radius:9px;border:1px solid var(--line2,#334155);margin-right:4px;white-space:nowrap}.c182r{color:#ef4444;border-color:#ef4444;font-weight:600}.c182g{color:var(--mut,#94a3b8)}#t182Bar{flex-wrap:wrap;gap:6px 10px;align-items:center}</style>');
