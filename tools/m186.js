// ===================== bản 5.90 fix186 (mục 95 đợt 3, anh "build đợt 3" 08/12): TRẢ LỜI BÙ, BÁO CÁO SÁNG, NHẮC NHẬN PHÒNG, NHẮN LẠI KHÁCH IM, DẠY AI =====================
// Chạy trong lượt đọc tin của từng tài khoản (giữ khoá ar184.busy) -> không chen ngang việc gửi tin khác.
const REM186_DEF = 'Dạ mai ({ngay_nhan}) bạn nhận phòng {ten_can} tại {toa_nha} rồi nhé. Bạn dự kiến mấy giờ đến để bên mình chuẩn bị phòng và gửi hướng dẫn nhận phòng ạ? Nhớ mang theo CCCD giúp mình nhé.';
const FU186_NOTE = h => 'LƯU Ý HỆ THỐNG: khách chưa trả lời từ tin cuối của shop (đã khoảng ' + h + ' tiếng). Viết MỘT tin nhắn ngắn (1–2 câu), tự nhiên như người thật, hỏi lại nhẹ nhàng đúng chuyện đang bàn (vd căn khách hỏi hiện vẫn còn trống, khách có cần giữ phòng không). Kiểm tra LỊCH PHÒNG: căn đó đã hết thì nói nhẹ và gợi ý căn khác. Không lặp lại bảng giá, không gửi ảnh, không gửi lại thông tin chuyển khoản, không xin lỗi, không hối thúc. Nếu cuộc trò chuyện đã kết thúc tự nhiên (khách đã cảm ơn/chào, hẹn tự liên hệ sau, đã chốt xong, không muốn thuê) thì để reply rỗng.';
try { CL166_NOCOPY.push('st186', 'rep186'); } catch (e) { /* bỏ qua */ }
const ymd186 = t => { const d = new Date(t); return d.getFullYear() + '-' + p2185(d.getMonth() + 1) + '-' + p2185(d.getDate()); };
const day0186 = (k) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (k || 0)).getTime(); };   // 0h ngày (giờ máy)
const utc186 = (k) => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + (k || 0)); };   // cùng kiểu với d185()
const ar186 = { cu: {}, q: {}, fuAt: {} };
function ex186(c, ch) { const ex = String(c.exclude || '').split(/\n|,/).map(s => nz184(s)).filter(Boolean); return !!(ch.off || ch.grp || ex.some(e => nz184(ch.name) === e)); }

// ---------- số liệu theo ngày (cho báo cáo sáng) ----------
function st186(acct, ch, res) {
  const S = db.settings.st186 = db.settings.st186 || {}, k = ymd186(Date.now());
  const A = ((S[k] = S[k] || {})[acct] = S[k][acct] || { it: {}, ho: 0, hq: [] });
  A.it[res.intent] = (A.it[res.intent] || 0) + 1;
  if (res.handoff) { A.ho++; if (A.hq.length < 30) A.hq.push(String(ch.name || '?').slice(0, 40)); }
  for (const d of Object.keys(S).sort().slice(0, -10)) delete S[d];
}
// tin khách đang chờ (để Dạy AI)
{ const o186 = ar184Todo; ar184Todo = function (ch, kind, why) { o186(ch, kind, why); try { if (ch.todo && !ch.todo.q) ch.todo.q = pend184(ch).filter(h => h.k === 'text').map(h => h.t).join('\n').slice(0, 800); } catch (e) { /* bỏ qua */ } }; }

// ---------- 1. trả lời bù khi mở tool: đoạn chat có tin cuối là của khách, ai nhắn trước làm trước ----------
async function cu186(c, tab, S, t0) {
  const acct = c.id;
  if (c.cu186 !== false && !ar186.cu[acct] && S.list && (S.listAt || 0) >= t0) {
    ar186.cu[acct] = true;
    const q = S.list.filter(x => { if (x.mine) return false; const ch = ch184(acct, x.tid, false);
      if (ch && (ex186(c, ch) || (ch.seen || 0) >= t0 || (ch.doneKey && ch.snip === x.snip))) return false; return true; }).reverse().slice(0, 30);
    ar186.q[acct] = q.map(x => Object.assign({}, x, { cu186: 1 }));
    if (q.length) addLog('traloi', 'Mở tool: ' + accName(acct) + ' có ' + q.length + ' đoạn chat tin cuối là của khách — tool xem lần lượt, ai nhắn trước làm trước, cách nhau 35–50 giây (tin quá ' + (c.catchupH || 12) + ' giờ thì báo anh, không tự trả lời bù).', true);
  }
  const Q = ar186.q[acct] || []; let n = 0;
  while (Q.length && n < 2) {
    if ((day184().n[acct] || 0) >= (c.maxDay || 80)) return;
    const x = Q.shift(); n++;
    const st = await ar184Thread(c, tab, x).catch(e => { if (isStopped(e)) throw e; addLog('loi', 'Trả lời bù ' + (x.name || '?') + ' (' + accName(acct) + '): ' + e.message); return 'err'; });
    if (st === 'pin') { Q.unshift(x); return; }
    if (Q.length && n < 2 && st !== 'done' && st !== 'answered' && st !== 'none') await sleep(35000 + Math.random() * 15000);
  }
  if (n) ar184Say(acct, 'ok', '✓ Trả lời bù: ' + (Q.length ? 'còn ' + Q.length + ' đoạn chat chờ xem (lượt sau làm tiếp)' : 'đã xem hết các đoạn chat tồn từ lúc tool tắt') + ' (bình thường, không phải lỗi).');
}

// ---------- 2. nhắc khách trước ngày nhận phòng (17h–21h hôm trước) ----------
async function rem186(c) {
  const R = c.rem186 || {}, tpl = String(R.tpl || '').trim(), h = new Date().getHours();
  if (R.on === false || !tpl || h < 17 || h >= 21) return;
  const acct = c.id, tom = utc186(1), now = Date.now(); let n = 0;
  for (const ch of ch184L()) {
    if (!ch || ch.acct !== acct || n >= 2) continue;
    const bl = ch.bill; if (!bl || bl.status !== 'confirmed' || bl.remAt || !bl.bk || d185(bl.bk.checkin) !== tom) continue;
    if (ex186(c, ch)) { bl.remAt = now; bl.remSkip = 'off'; continue; }
    if ((ch.pause || 0) > now) { bl.remAt = now; bl.remSkip = 'owner'; addLog('traloi', 'Không nhắc ' + (ch.name || '?') + ' nhận phòng ngày mai: anh đang tự nhắn khách này (bình thường, không phải lỗi).', true); continue; }
    if ((day184().n[acct] || 0) >= (c.maxDay || 80)) return;
    if (n) await sleep(20000 + Math.random() * 20000);
    n++;
    const text = fill185(tpl, c, bl);
    try {
      if (c.mode !== 'tu') { await ar184Out(c, ch, text, null, 'nhắc nhận phòng ngày mai'); bl.remAt = now; save(); continue; }
      const r = await ar184Send(c, ch, text, null, 'rem');
      if (r === 'ok') { bl.remAt = Date.now(); addLog('traloi', '🔔 Đã nhắc ' + (ch.name || '?') + ' (' + accName(acct) + ') mai nhận phòng ' + ((bl.bk && (bl.bk.unit_name || bl.bk.unit_code)) || '') + ': "' + text.replace(/\s+/g, ' ').slice(0, 100) + '"', true); }
      else if (r === 'owner') { bl.remAt = Date.now(); bl.remSkip = 'owner'; }
      save();   // 'newer': khách vừa nhắn -> lượt đọc tin trả lời trước, lượt sau nhắc
    } catch (e) { if (isStopped(e)) throw e; addLog('loi', 'Nhắc nhận phòng ' + (ch.name || '?') + ': ' + e.message); bl.remAt = now; bl.remSkip = 'err'; save(); }
  }
}

// ---------- 3. nhắn lại khách im lặng ----------
function fuList186(c) {
  const H = +c.fu186 || 0; if (!H) return [];
  const now = Date.now(), out = [];
  for (const ch of ch184L()) {
    if (!ch || ch.acct !== c.id || ex186(c, ch) || (ch.pause || 0) > now || ch.sug || (ch.todo && ch.todo.open)) continue;
    const L = ch.hist[ch.hist.length - 1], K = [...ch.hist].reverse().find(h => h.f === 'k');
    if (!L || L.f !== 's' || !K || !K.at || now - K.at > 3 * 864e5) continue;
    if (ch.fuK === K.at) continue;   // đã nhắn lại 1 lần cho lần im này
    const st = ch.bk && ch.bk.stage; if (['da_gui_bill', 'da_coc', 'huy'].includes(st) || (ch.bill && ['waiting', 'confirmed'].includes(ch.bill.status) && now - (ch.bill.at || 0) < 7 * 864e5)) continue;
    const quiet = now - (L.at || now); if (quiet < H * 3600e3 || quiet > 48 * 3600e3) continue;
    out.push({ ch, K, quiet });
  }
  return out.sort((a, b) => b.quiet - a.quiet);
}
async function fu186(c) {
  const h = new Date().getHours(), acct = c.id;
  if (!(+c.fu186) || h < 8 || h >= 21 || Date.now() - (ar186.fuAt[acct] || 0) < 120e3) return;
  if ((day184().n[acct] || 0) >= (c.maxDay || 80)) return;
  const x = fuList186(c)[0]; if (!x) return;
  const { ch, K } = x; ar186.fuAt[acct] = Date.now(); ch.fuK = K.at; ch.fuAt = Date.now(); save();
  const hh = Math.max(1, Math.round(x.quiet / 3600e3));
  let res;
  try { res = await ai184Reply(c, ch, FU186_NOTE(hh)); }
  catch (e) { if (isStopped(e)) throw e; addLog('traloi', 'Chưa nhắn lại được ' + (ch.name || '?') + ' (AI lỗi: ' + e.message + ') — bỏ qua lần này (bình thường, không phải lỗi).', true); return; }
  if (!res.reply || res.handoff || res.intent === 'tan_gau') { addLog('traloi', 'Không nhắn lại ' + (ch.name || '?') + ' (im ' + hh + ' giờ): AI thấy cuộc trò chuyện đã xong / không nên nhắn (bình thường, không phải lỗi).', true); return; }
  if (res.booking) { try { res = await dbl185(c, ch, res); bkMerge185(ch, res.booking); } catch (e) { /* bỏ qua */ } }
  try { await ar184Out(c, ch, res.reply, null, 'nhắn lại khách im ' + hh + ' giờ'); }
  catch (e) { if (isStopped(e)) throw e; addLog('loi', 'Nhắn lại ' + (ch.name || '?') + ': ' + e.message); }
  save();
}

// gắn vào lượt đọc tin của từng tài khoản
{ const o186 = ar184Run; ar184Run = async function (c) {
  const t0 = Date.now(); await o186(c);
  const acct = c.id, S = ar184.st[acct] || {};
  if (!inHours184(c) || cpStopped166(acct) || S.cls === 'bad') return;
  const tab = ar184.tabs[acct] || await ar184Tab(acct);
  await cu186(c, tab, S, t0).catch(e => { if (isStopped(e)) throw e; addLog('loi', 'Trả lời bù (' + accName(acct) + '): ' + e.message); });
  await rem186(c).catch(e => { if (isStopped(e)) throw e; addLog('loi', 'Nhắc nhận phòng (' + accName(acct) + '): ' + e.message); });
  await fu186(c).catch(e => { if (isStopped(e)) throw e; addLog('loi', 'Nhắn lại khách im (' + accName(acct) + '): ' + e.message); });
}; }

// ---------- 4. báo cáo buổi sáng qua Telegram ----------
function rep186Text(acct) {
  const y0 = day0186(-1), y1 = day0186(0), now = Date.now(), dt = new Date();
  const CH = ch184L().filter(ch => ch && ch.acct === acct && !ch.grp);
  const kh = CH.filter(ch => ch.hist.some(h => h.f === 'k' && h.at >= y0 && h.at < y1)).length;
  const S = (db.settings.st186 || {})[ymd186(y0)] || {}, A = S[acct] || { it: {}, ho: 0 };
  const ask = ['hoi_gia', 'hoi_san_pham', 'dat_hang'].reduce((s, k) => s + (A.it[k] || 0), 0);
  const B = bills185(acct), inY = t => t >= y0 && t < y1;
  const bRecv = B.filter(x => inY(x.b.at || 0)).length, bOk = B.filter(x => inY(x.b.okAt || 0)).length, bCan = B.filter(x => inY(x.b.cancelAt || 0)).length;
  const ci = k => B.filter(x => x.b.status === 'confirmed' && x.b.bk && d185(x.b.bk.checkin) === utc186(k)).map(({ ch, b }) => (ch.name || '?') + ' — ' + ((b.bk.unit_name || b.bk.unit_code) || 'căn ?') + (b.bk.building ? ' (' + b.bk.building + ')' : '') + (nights185(b.bk).length ? ', ' + nights185(b.bk).length + ' đêm' : '') + (b.bk.arrival ? ', đến ' + b.bk.arrival : ''));
  const ciT = ci(0), ciM = ci(1);
  const wait = B.filter(x => x.b.status === 'waiting' && now - (x.b.at || 0) < 3 * 864e5);
  const todo = CH.filter(ch => ch.todo && ch.todo.open && ch.todo.kind !== 'deposit');
  const L = ['☀️ BÁO CÁO SÁNG ' + p2185(dt.getDate()) + '/' + p2185(dt.getMonth() + 1) + ' — tin nhắn Facebook ' + accName(acct),
    'Hôm qua: ' + kh + ' khách nhắn tin, ' + ask + ' lượt hỏi giá / hỏi phòng / đặt phòng.',
    'Bill cọc hôm qua: ' + bRecv + ' nhận, ' + bOk + ' đã xác nhận, ' + bCan + ' hủy.',
    '🏨 Nhận phòng hôm nay: ' + (ciT.length ? '\n  • ' + ciT.join('\n  • ') : 'không có.'),
    '🗓 Nhận phòng ngày mai: ' + (ciM.length ? '\n  • ' + ciM.join('\n  • ') + '\n  (tool tự nhắc khách lúc 17h–21h hôm nay' + ((ar184Cfg(acct).rem186 || {}).on === false ? ' — đang TẮT' : '') + ')' : 'không có.')];
  if (wait.length) L.push('💰 Bill chờ xác nhận tiền về: ' + wait.length + ' — ' + wait.slice(0, 5).map(({ ch, b }) => (ch.name || '?') + ' (' + b.ref + ')').join(', '));
  L.push(todo.length ? '🟠 Việc chờ anh xử lý: ' + todo.length + ' — ' + todo.slice(0, 6).map(ch => (ch.name || '?') + ': ' + String(ch.todo.why || '').slice(0, 60)).join('; ') : '✓ Không có việc chờ anh xử lý.');
  if (dt.getDay() === 1) {
    let ho = 0; for (let i = 1; i <= 7; i++) { const s = ((db.settings.st186 || {})[ymd186(day0186(-i))] || {})[acct]; if (s) ho += s.ho || 0; }
    const teach = CH.filter(ch => ch.todo && ch.todo.open && ch.todo.kind === 'handoff' && ch.todo.q).length;
    L.push('📚 Tuần qua AI chuyển anh ' + ho + ' lần (câu chưa trả lời được)' + (teach ? ', còn ' + teach + ' câu chờ dạy' : '') + '. Vào trang Tự trả lời tin nhắn bấm "📝 Dạy AI câu này" (hoặc nhắn Agent: "dạy AI khách <tên>: <câu trả lời>") để lần sau AI tự trả lời.');
  }
  return L.join('\n');
}
async function rep186Tick() {
  if (!DESKTOP || LANE || !window.__loaded174 || !db.settings.tgChat) return;
  const h = new Date().getHours(), today = ymd186(Date.now()), R = db.settings.rep186 = db.settings.rep186 || {};
  if (h >= 12) return;
  for (const c of ar184L()) {
    if (!c || !c.on || !mine184(c)) continue;
    const P = Object.assign({ on: true, h: 8 }, c.rep186 || {}); if (P.on === false || h < (+P.h || 8) || R[c.id] === today) continue;
    R[c.id] = today; save();
    try { await tgSend(rep186Text(c.id)); addLog('traloi', 'Đã gửi báo cáo sáng tin nhắn ' + accName(c.id) + ' qua Telegram.', true); }
    catch (e) { addLog('loi', 'Báo cáo sáng ' + accName(c.id) + ': chưa gửi được Telegram — ' + e.message); }
  }
}
setInterval(() => { rep186Tick().catch(e => console.error(e)); }, 60000);

// ---------- 5. Dạy AI câu chưa trả lời được -> thêm vào "Câu hỏi thường gặp" ----------
function teach186(ch, q, a) {
  q = String(q || '').trim().replace(/\s+\n/g, '\n').slice(0, 800); a = String(a || '').trim().slice(0, 2000);
  if (!q || !a) return 'Thiếu câu hỏi hoặc câu trả lời.';
  const c = ar184Cfg(ch.acct), f = String(c.kb.faq || '').trim();
  c.kb.faq = (f ? f + '\n\n' : '') + 'Hỏi: ' + q.replace(/\n+/g, ' / ') + '\nĐáp: ' + a; c.at = Date.now();
  if (ch.todo) { ch.todo.open = false; ch.todo.taught = Date.now(); }
  save(); addLog('traloi', '📝 Dạy AI (' + accName(ch.acct) + '): thêm câu "' + q.replace(/\s+/g, ' ').slice(0, 80) + '" vào Câu hỏi thường gặp.');
  return 'Đã thêm vào "Câu hỏi thường gặp" của ' + accName(ch.acct) + ' — lần sau khách hỏi tương tự AI tự trả lời. Việc với ' + (ch.name || '?') + ' đã đánh dấu xong (anh nhớ tự nhắn khách này nếu chưa nhắn).';
}
const canTeach186 = ch => !!(ch && ch.todo && ch.todo.open && ch.todo.kind === 'handoff' && !/^Khách gửi /.test(ch.todo.why || ''));
function teachBox186(id) {
  const ch = ch184L().find(x => x && x.id === id); if (!ch) return;
  const q = (ch.todo && ch.todo.q) || pend184(ch).filter(h => h.k === 'text').map(h => h.t).join('\n') || ([...ch.hist].reverse().find(h => h.f === 'k' && h.k === 'text') || {}).t || '';
  let el = $('t186'); if (el) el.remove();
  document.body.insertAdjacentHTML('beforeend', '<div id="t186" style="position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center"><div class="card" style="width:min(600px,94vw);margin:0">' +
    '<h3 style="margin-top:0">📝 Dạy AI câu này — ' + esc(ch.name || '?') + ' (' + esc(accName(ch.acct)) + ')</h3><p class="hint">AI đã chuyển anh vì: ' + esc((ch.todo && ch.todo.why) || '') + '. Anh viết câu trả lời đúng — tool thêm vào "Câu hỏi thường gặp" của tài khoản này, lần sau khách hỏi tương tự AI tự trả lời. Tool KHÔNG nhắn gì cho khách lúc này.</p>' +
    '<label class="ar184-f" style="display:flex;flex-direction:column;gap:4px"><span>Khách hỏi (sửa cho gọn, bỏ chi tiết riêng của khách)</span><textarea id="t186q" style="min-height:60px">' + esc(q) + '</textarea></label>' +
    '<label class="ar184-f" style="display:flex;flex-direction:column;gap:4px;margin-top:8px"><span>Câu trả lời đúng</span><textarea id="t186a" style="min-height:90px" placeholder="Vd: Bên mình có chỗ đỗ ô tô miễn phí ở hầm B2, bạn báo biển số trước giúp mình nhé."></textarea></label>' +
    '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><button class="btn" id="t186no">Hủy</button><button class="btn pri" id="t186ok">Lưu vào Câu hỏi thường gặp</button></div></div></div>');
  $('t186no').onclick = () => $('t186').remove();
  $('t186ok').onclick = () => { const r = teach186(ch, $('t186q').value, $('t186a').value); if (/^Thiếu/.test(r)) { toast(r); return; } $('t186').remove(); toast(r, 7000); try { ar184Paint(); const el2 = $('hn170'); if (el2) { el2.dataset.sig = ''; hn170Render(); } } catch (e) { /* bỏ qua */ } };
  setTimeout(() => { const a = $('t186a'); if (a) a.focus(); }, 30);
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-t186]'); if (!b) return; e.preventDefault(); teachBox186(b.dataset.t186); });
{ const o186 = ar184ChHtml; ar184ChHtml = function (ch) {
  const h = o186(ch); if (!canTeach186(ch)) return h;
  return h.replace('<div class="h" data-ar184open', '<div class="ar184-row" style="margin:0 0 4px"><button type="button" class="btn sm" data-t186="' + esc(ch.id) + '">📝 Dạy AI câu này</button></div><div class="h" data-ar184open'); }; }

// ---------- thẻ cài đặt trên trang ----------
function h186Html() {
  const c = ar184Cfg(ar184Acc), R = c.rep186 || {}, M = c.rem186 || {}, fu = +c.fu186 || 0, tg = !!db.settings.tgChat;
  const Q = (ar186.q[ar184Acc] || []).length, last = (db.settings.rep186 || {})[ar184Acc];
  const fl = fuList186(c).length;
  return '<div class="card"><h3 style="margin-top:0">⏰ Trả lời bù, báo cáo sáng, nhắc khách — ' + esc(accName(ar184Acc)) + '</h3>' +
    '<div class="ar184-row"><label class="chk"><input type="checkbox" data-ar184f="cu186"' + (c.cu186 !== false ? ' checked' : '') + '> <b>Trả lời bù khi mở tool</b>: đoạn chat có tin cuối là của khách (tool tắt lúc khách nhắn) → xem lần lượt, ai nhắn trước làm trước, cách nhau 35–50 giây. Tin cũ quá mốc ở ô "Tin cũ hơn" (thẻ Cách trả lời) thì báo anh, quá 7 ngày thì bỏ qua.</label></div>' +
    (Q ? '<p class="hint">Đang trả lời bù: còn ' + Q + ' đoạn chat chờ xem (bình thường, không phải lỗi).</p>' : '') +
    '<div class="ar184-row"><label class="chk"><input type="checkbox" data-ar184f="rep186.on"' + (R.on !== false ? ' checked' : '') + '> <b>Báo cáo sáng qua Telegram</b> lúc</label><select data-ar184f="rep186.h">' + [6, 7, 8, 9, 10].map(x => '<option value="' + x + '"' + ((+R.h || 8) === x ? ' selected' : '') + '>' + x + ' giờ</option>').join('') + '</select>' +
    '<span class="hint">(mở tool muộn vẫn gửi tới 12h; mỗi ngày 1 lần: khách hôm qua, lượt hỏi giá, bill, khách nhận phòng hôm nay / ngày mai, việc chờ anh; thứ 2 thêm số câu AI chưa trả lời được)' + (tg ? '' : ' <span style="color:#f59e0b">⚠ Chưa nối Telegram nên chưa gửi được — nối ở trang AI và Telegram.</span>') + (last ? ' · Lần gửi gần nhất: ' + esc(last) : '') + '</span><button class="btn sm" data-ar186b="rep">Xem trước báo cáo</button></div>' +
    '<pre id="ar186Rep" class="hint" style="white-space:pre-wrap" hidden></pre>' +
    '<div class="ar184-row"><label class="chk"><input type="checkbox" data-ar184f="rem186.on"' + (M.on !== false ? ' checked' : '') + '> <b>Nhắc khách trước ngày nhận phòng</b> (đơn đã xác nhận cọc, nhắn lúc 17h–21h hôm trước, mỗi đơn 1 lần; anh đang tự nhắn khách thì thôi)</label></div>' +
    '<div class="ar184-g">' + fv184('rem186.tpl', 'Tin nhắc nhận phòng — để trống = tắt. Dùng được {ngay_nhan} {ngay_tra} {toa_nha} {ten_can} {so_dem} {so_nguoi} {gio_den} {tong_tien} {tien_coc}', 'ta', REM186_DEF) + '</div>' +
    '<div class="ar184-row"><label><b>Nhắn lại khách im lặng</b> sau <select data-ar184f="fu186">' + [[0, 'Tắt'], [2, '2 giờ'], [3, '3 giờ'], [6, '6 giờ'], [12, '12 giờ']].map(([v, t]) => '<option value="' + v + '"' + (fu === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>' +
    '<span class="hint">Chỉ khi tin cuối là của tool, khách nhắn trong 3 ngày gần đây, im chưa quá 48 giờ; mỗi lần im chỉ nhắn lại 1 lần, 8h–21h, mỗi tài khoản tối đa 1 khách / 2 phút; khách đã gửi bill / đã cọc / đã hủy thì không nhắn. AI thấy cuộc trò chuyện đã xong thì không nhắn.' + (fu ? ' Hiện có ' + fl + ' khách đủ điều kiện.' : '') + '</span></div>' +
    '<span class="hint" id="ar184Saved">' + (ar184SavedAt ? '✓ Đã tự lưu lúc ' + hhmm(ar184SavedAt) : 'Mọi ô tự lưu khi anh gõ.') + '</span></div>';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ar186b]'); if (!b) return; e.preventDefault();
  if (b.dataset.ar186b === 'rep') { const p = $('ar186Rep'); if (p) { p.hidden = !p.hidden; p.textContent = rep186Text(ar184Acc); } } });
