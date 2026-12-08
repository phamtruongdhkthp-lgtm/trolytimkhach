// ===================== bản 5.90 fix185 (mục 95 đợt 2, anh "build đợt 2" 08/12): CHỐT CỌC =====================
// AI tư vấn tới bước gửi số tài khoản (theo "Quy trình chốt phòng" anh dán) -> giữ chỗ căn đó 2 giờ cho khách này;
// trước khi gửi số tài khoản đọc lại lịch, căn đã có khách / khách khác đang giữ -> không gửi, AI đổi căn khác (chống trùng phòng);
// khách gửi ảnh bill -> tool chụp ảnh gửi Telegram kèm nút ✅ Đã nhận tiền / ❌ Chưa thấy tiền; bấm "Đã nhận tiền" -> nhắn khách xác nhận
// + ghi sổ, tô đỏ căn trên sheet chuẩn (markBooked); "Khách hủy đơn" -> cancelBooked. AI không bao giờ tự nói đã nhận cọc.
function dep185Def() { return { on: true, mark: true, wait: 'Bạn chờ mình chút để mình kiểm tra nhé.', ok: 'Bên mình đã nhận được cọc rồi nhé, hẹn bạn ngày {ngay_nhan} tại {toa_nha}. Bạn nhớ mang theo CCCD và gửi lại lễ tân khi nhận phòng nhé. Cảm ơn bạn và chúc bạn có chuyến đi vui vẻ.' }; }
const BK185_RANK = { khong: 0, tu_van: 1, cho_coc: 2, da_gui_bill: 3, da_coc: 4, huy: 0 };
const BK185_VI = { khong: '', tu_van: 'đang tư vấn', cho_coc: 'đã gửi số tài khoản, chờ khách chuyển cọc', da_gui_bill: 'khách đã gửi bill, chờ xác nhận', da_coc: 'đã cọc', huy: 'đã hủy' };
const BILL185_VI = { waiting: 'chờ xác nhận tiền về', confirmed: 'đã xác nhận cọc', rejected: 'người xác nhận báo chưa thấy tiền', cancelled: 'đã hủy' };
const bkOn185 = c => !!(c && c.useCal && String((c.kb || {}).proc || '').trim());
const PROCESS185 = 'CHỐT PHÒNG ĐẾN BƯỚC ĐẶT CỌC — làm đúng theo <quy_trinh_chot_phong> bên dưới (do chủ tài khoản soạn). Quy trình này ƯU TIÊN HƠN các quy tắc chung ở trên khi mâu thuẫn, kể cả quy tắc XƯNG HÔ, quy tắc "không đưa thông tin chuyển khoản" và quy tắc "khách muốn chốt thì handoff".\n' +
  '- Các bước: (1) hỏi đủ thông tin quy trình yêu cầu (ngày nhận - ngày trả, giờ dự kiến đến, số người...); (2) báo căn còn trống và TỔNG TIỀN có ghi rõ cách tính từng đêm (đêm thường / cuối tuần / Tết, phụ thu người, giảm giá nếu có); (3) khách đồng ý thuê -> báo TIỀN CỌC đúng công thức trong quy trình + thông tin chuyển khoản + nội dung chuyển khoản + hạn chuyển, nhờ khách gửi ảnh chụp chuyển khoản sau khi chuyển; (4) khách báo đã chuyển nhưng chưa gửi ảnh -> nhờ khách gửi ảnh bill.\n' +
  '- TÍNH TIỀN CẨN THẬN: liệt kê từng đêm với giá của đêm đó rồi cộng; kiểm tra lại phép tính trước khi trả lời. Đơn vị k = nghìn đồng.\n' +
  '- Mục booking trong kết quả: stage = "tu_van" khi đang hỏi/báo giá; stage = "cho_coc" NGAY khi bạn vừa gửi thông tin chuyển khoản cho khách (hoặc khách nói đã chuyển/đang chuyển), điền đủ: unit_code (mã nội bộ trong ngoặc vuông [mã ...] của LỊCH PHÒNG), unit_name (tên gọi với khách), building (tên tòa nhà), checkin, checkout (dd/mm/yyyy), nights, guests, arrival (giờ đến), total_k, deposit_k (số nghìn đồng). stage = "khong" nếu chưa bàn chuyện thuê phòng. Không có thông tin thì để rỗng / 0.\n' +
  '- Ở bước chốt / đặt cọc KHÔNG đặt handoff = true (tool tự xử lý ảnh bill và xác nhận cọc); chỉ handoff khi quy trình bảo chuyển chủ tài khoản (vd nhận phòng sớm, giảm giá ở dài ngày) hoặc khi không chắc.\n' +
  '- TUYỆT ĐỐI không nói "đã nhận cọc", "đã giữ phòng", "đã xác nhận" — việc xác nhận do người kiểm tra tiền làm, tool sẽ tự báo khách.\n' +
  '- Mặc cả: đếm số lần khách xin giảm giá trong cả cuộc trò chuyện (xem cả hồ sơ khách) và làm đúng mức quy trình cho phép.';
const AVAIL185 = () => AVAIL184.replace(/\n- Khách muốn chốt[\s\S]*$/, '\n- Khách muốn chốt / giữ phòng / đặt cọc / hỏi cách chuyển khoản: làm đúng theo QUY TRÌNH CHỐT PHÒNG bên dưới (không handoff ở bước này). Không tự khẳng định đã giữ phòng.');
const BKJSON185 = ', "booking": {"stage": "khong"|"tu_van"|"cho_coc", "unit_code": "mã nội bộ của căn", "unit_name": "tên gọi căn với khách", "building": "tòa", "checkin": "dd/mm/yyyy", "checkout": "dd/mm/yyyy", "nights": số đêm, "guests": số người, "arrival": "giờ đến", "total_k": tổng tiền (nghìn đồng), "deposit_k": tiền cọc (nghìn đồng)}';

// ---------- ngày, căn, đơn ----------
const p2185 = n => String(n).padStart(2, '0');
function d185(s) {
  s = String(s || '').trim(); let m;
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) return Date.UTC(+m[3], +m[2] - 1, +m[1]);
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})$/))) { const y = new Date().getFullYear(); let t = Date.UTC(y, +m[2] - 1, +m[1]); if (t < Date.now() - 60 * 864e5) t = Date.UTC(y + 1, +m[2] - 1, +m[1]); return t; }
  return 0;
}
const dmy185 = t => { const d = new Date(t); return p2185(d.getUTCDate()) + '/' + p2185(d.getUTCMonth() + 1) + '/' + d.getUTCFullYear(); };
const iso185 = t => { const d = new Date(t); return d.getUTCFullYear() + '-' + p2185(d.getUTCMonth() + 1) + '-' + p2185(d.getUTCDate()); };
const k185 = n => (n ? (n >= 1000 ? (n / 1000).toLocaleString('vi-VN', { maximumFractionDigits: 3 }) + ' triệu' : n + 'k') : '?');
function bkNorm185(b) {
  if (!b || typeof b !== 'object') return null;
  const s = (x, n) => String(x === undefined || x === null ? '' : x).trim().slice(0, n), num = x => Math.max(0, Math.round(Number(String(x === undefined || x === null ? '' : x).replace(/[.,](?=\d{3}(\D|$))/g, '').replace(/,/g, '.').replace(/[^\d.]/g, '')) || 0));   // "3.000" / "1,500" = nghìn
  return { stage: ['khong', 'tu_van', 'cho_coc'].includes(b.stage) ? b.stage : 'khong', unit_code: s(b.unit_code, 60).replace(/^\[?\s*mã\s*/i, '').replace(/\]$/, ''), unit_name: s(b.unit_name, 120), building: s(b.building, 60),
    checkin: s(b.checkin, 20), checkout: s(b.checkout, 20), nights: Math.min(60, num(b.nights)), guests: Math.min(99, num(b.guests)), arrival: s(b.arrival, 40), total_k: num(b.total_k), deposit_k: num(b.deposit_k) };
}
function nights185(bk) {
  const a = d185(bk && bk.checkin); if (!a) return [];
  let n = +bk.nights || 0; const b = d185(bk.checkout); if (!n && b > a) n = Math.round((b - a) / 864e5);
  n = Math.max(1, Math.min(60, n || 1)); const out = []; for (let i = 0; i < n; i++) out.push(a + i * 864e5); return out;
}
// mã căn AI trả ("A1203" hoặc "A1203 (Tòa A)") -> căn trong sheet chuẩn
function unit185(data, code, building) {
  const U = (data && data.units) || []; let c = String(code || '').trim(), b = String(building || '').trim();
  const m = c.match(/^(.+?)\s*\((.+)\)$/); if (m) { c = m[1].trim(); b = b || m[2].trim(); }
  const bz = s => nz184(s).replace(/^t[oò]a\s+/, '');
  let cand = U.filter(u => nz184(u.code) === nz184(c));
  if (cand.length > 1 && b) { const f = cand.filter(u => bz(u.building) === bz(b) || bz(u.building).includes(bz(b)) || bz(b).includes(bz(u.building))); if (f.length) cand = f; }
  return cand[0] || null;
}
// ghi nhớ đơn: gộp trường mới không rỗng; đơn cũ quá 3 ngày bỏ; đã gửi bill / đã cọc thì giữ trạng thái cao hơn 24 giờ
function bkMerge185(ch, b) {
  if (!b) return; const now = Date.now(); let o = ch.bk;
  if (o && now - (o.at || 0) > 3 * 864e5 && !(ch.bill && ch.bill.status === 'waiting')) o = null;
  o = Object.assign({ stage: 'khong' }, o || {});
  for (const k of ['unit_code', 'unit_name', 'building', 'checkin', 'checkout', 'arrival']) if (b[k]) o[k] = b[k];
  for (const k of ['nights', 'guests', 'total_k', 'deposit_k']) if (b[k]) o[k] = b[k];
  if (b.dbl) { o.dbl = b.dbl; o.dblAt = b.dblAt; }
  const ns = b.stage, os = o.stage;
  if (ns && ns !== 'khong' && !(BK185_RANK[os] >= 3 && BK185_RANK[ns] < 3 && now - (o.stAt || 0) < 24 * 3600e3)) { if (ns !== os) { o.stage = ns; o.stAt = now; } if (ns === 'cho_coc') o.ccAt = now; }
  o.at = now; ch.bk = o;
}
// khách khác đang giữ chỗ (mọi tài khoản, mọi máy — cuộc trò chuyện được đồng bộ)
function holds185(exceptId) {
  const now = Date.now(), out = [];
  for (const ch of ch184L()) { if (!ch || ch.id === exceptId || !ch.bk) continue; const k = ch.bk, bl = ch.bill;
    const on = (k.stage === 'cho_coc' && now - (k.ccAt || 0) < 2 * 3600e3) || (k.stage === 'da_gui_bill' && now - (k.stAt || 0) < 24 * 3600e3) || (bl && bl.status === 'waiting' && now - (bl.at || 0) < 3 * 864e5) || (k.stage === 'da_coc' && now - (k.stAt || 0) < 24 * 3600e3);
    if (on && k.unit_code && k.checkin) out.push({ ch, bk: (bl && bl.status === 'waiting' && bl.bk) || k }); }
  return out;
}
function holdData185(data, exceptId) {
  if (!data) return data; const add = [];
  for (const h of holds185(exceptId)) { const u = unit185(data, h.bk.unit_code, h.bk.building), N = nights185(h.bk); if (!u || !N.length) continue; add.push({ building: u.building, code: u.code, checkin: iso185(N[0]), nights: N.length, guest: 'giữ chỗ' }); }
  return add.length ? Object.assign({}, data, { zalo: [...((data && data.zalo) || []), ...add] }) : data;
}
// các đêm của căn u đã có khách trên lịch (x / Z / đơn sheet) -> Set(ms)
function booked185(data, u) {
  const out = new Set(), key = u.building + '|' + u.code;
  for (const [mk, mo] of Object.entries((data && data.months) || {})) { const [y, m] = mk.split('-').map(Number); for (const d of (mo[key] || [])) out.add(Date.UTC(y, m - 1, +d)); }
  for (const z of (data && data.zalo) || []) { if (z.building + '|' + z.code !== key) continue; const a = d185(z.checkin); const n = Math.max(1, Math.min(60, +z.nights || 1)); for (let i = 0; i < n; i++) out.add(a + i * 864e5); }
  return out;
}

// ---------- chống trùng phòng: trước khi gửi số tài khoản ----------
async function dbl185(c, ch, res) {
  const b = res && res.booking; if (!b || b.stage !== 'cho_coc' || !b.unit_code || !b.checkin) return res;
  const key = nz184(b.unit_code) + '|' + b.checkin + '|' + (b.nights || b.checkout);
  if (ch.bk && ch.bk.dbl === key && Date.now() - (ch.bk.dblAt || 0) < 2 * 3600e3) return res;
  const data = (await Promise.race([cal184Load(true).catch(() => null), sleep(25000).then(() => null)])) || cal184.data;
  if (!data) return res;
  const u = unit185(data, b.unit_code, b.building); if (!u) return res;
  const N = nights185(b), bk = booked185(data, u), hl = new Set();
  for (const h of holds185(ch.id)) { const hu = unit185(data, h.bk.unit_code, h.bk.building); if (hu && hu.code === u.code && hu.building === u.building) for (const t of nights185(h.bk)) hl.add(t); }
  const hitB = N.filter(t => bk.has(t)), hitH = N.filter(t => !bk.has(t) && hl.has(t)), dm = t => { const d = new Date(t); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
  if (!hitB.length && !hitH.length) { b.dbl = key; b.dblAt = Date.now(); return res; }
  const desc = [hitB.length ? 'căn [mã ' + u.code + '] đã có khách đêm ' + hitB.map(dm).join(', ') + ' (lịch vừa đọc lại)' : '', hitH.length ? 'căn [mã ' + u.code + '] đang có khách khác giữ chỗ chờ chuyển cọc đêm ' + hitH.map(dm).join(', ') : ''].filter(Boolean).join('; ');
  addLog('traloi', '🛑 Chống trùng phòng: ' + (ch.name || '?') + ' sắp được gửi số tài khoản cho căn ' + u.code + ' nhưng ' + desc.replace(/\[mã [^\]]+\] /g, '') + ' — tool không gửi tin đó, nhờ AI mời căn khác.');
  const note = 'LƯU Ý HỆ THỐNG (vừa kiểm tra lại lịch lúc ' + hhmm(Date.now()) + '): ' + desc + '. Căn này KHÔNG nhận được cho các đêm đó. TUYỆT ĐỐI KHÔNG gửi thông tin chuyển khoản và không chốt căn này. Xin lỗi khách thật ngắn gọn (vd "Dạ em vừa kiểm tra lại thì căn này vừa có khách đặt mất rồi ạ"), rồi gợi ý căn khác CÒN TRỐNG đúng các đêm khách cần theo LỊCH PHÒNG (nếu có); không còn căn nào thì nói rõ và hỏi khách có đổi ngày được không. Mục booking: stage = "tu_van".';
  let r2 = null; try { r2 = await ai184Reply(c, ch, note); } catch (e) { if (isStopped(e)) throw e; }
  const same = r2 && r2.booking && r2.booking.stage === 'cho_coc' && unit185(data, r2.booking.unit_code, r2.booking.building) === u;
  if (!r2 || same) return Object.assign({}, res, { reply: c.keep, handoff: true, why: 'Chống trùng phòng: căn ' + u.code + ' ' + desc.replace(/căn \[mã [^\]]+\] /g, '') + ' — AI chưa đổi được sang căn khác', booking: Object.assign({}, b, { stage: 'tu_van' }), dblBlock: 1 });
  r2.dblBlock = 1; return r2;
}
const bkInfo185 = r => (r && r.booking && r.booking.stage !== 'khong' ? ' · đơn: ' + (BK185_VI[r.booking.stage] || r.booking.stage) + (r.booking.unit_code ? ' — căn ' + r.booking.unit_code : '') + (r.booking.checkin ? ' từ ' + r.booking.checkin : '') + (r.booking.nights ? ', ' + r.booking.nights + ' đêm' : '') + (r.booking.deposit_k ? ', cọc ' + k185(r.booking.deposit_k) : '') : '') + (r && r.dblBlock ? ' · 🛑 CHỐNG TRÙNG PHÒNG: căn AI định chốt vừa có khách / đang bị giữ, đã nhờ AI mời căn khác' : '');

// ---------- bill cọc -> người xác nhận qua Telegram ----------
function billRectPage185() {
  const main = document.querySelector('[role="main"]') || document.body;
  const log = main.querySelector('[aria-label^="Tin nhắn trong cuộc trò chuyện"],[aria-label^="Messages in conversation"]') || main.querySelector('[role="grid"]') || main.querySelector('[role="log"]') || main;
  const rows = [...log.querySelectorAll('[role="row"]')], lb = log.getBoundingClientRect(), mid = lb.left + lb.width / 2;
  for (let i = rows.length - 1; i >= 0 && i >= rows.length - 15; i--) {
    const r = rows[i], imgs = [...r.querySelectorAll('img')].filter(im => { const b = im.getBoundingClientRect(); return b.width >= 60 && b.height >= 60; });
    if (!imgs.length) continue;
    const labs = [r, ...r.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label') || '').join(' | ');
    if (/(Tin nhắn do Bạn gửi|Bạn đã gửi|You sent)/i.test(labs)) continue;
    const im = imgs[imgs.length - 1], b0 = im.getBoundingClientRect(); if ((b0.left + b0.right) / 2 > mid) continue;
    im.scrollIntoView({ block: 'center' });
    const b = im.getBoundingClientRect(), x = Math.max(0, b.left), y = Math.max(0, b.top), w = Math.min(b.right, innerWidth) - x, h = Math.min(b.bottom, innerHeight) - y;
    return JSON.stringify({ x: x + scrollX, y: y + scrollY, w: Math.round(w), h: Math.round(h), n: imgs.length });
  }
  return JSON.stringify({});
}
const BILLRECT185_JS = pj184(billRectPage185);
function billCap185(c, ch, bl) {
  const k = bl.bk || {}, N = nights185(k), co = k.checkout || (N.length ? dmy185(N[N.length - 1] + 864e5) : '');
  return '📩 BILL ĐẶT CỌC CẦN KIỂM TRA (tin nhắn Facebook ' + accName(c.id) + ')\nKhách: ' + (ch.name || '?') +
    '\nCăn: ' + (k.unit_name || '?') + (k.unit_code ? ' (mã ' + k.unit_code + ')' : '') + (k.building ? ' - ' + k.building : '') +
    '\nNhận phòng: ' + (k.checkin || '?') + ' → Trả phòng: ' + (co || '?') + (N.length ? ' (' + N.length + ' đêm)' : '') + (k.guests ? ', ' + k.guests + ' người' : '') + (k.arrival ? ', đến khoảng ' + k.arrival : '') +
    '\nTổng tiền: ' + k185(k.total_k) + ' | Tiền cọc: ' + k185(k.deposit_k) + (bl.msg ? '\nKhách nhắn: "' + bl.msg.slice(0, 200) + '"' : '') + '\nMã đơn: ' + bl.ref +
    '\n👉 Tiền về rồi thì bấm "✅ Đã nhận tiền" -> tool tự nhắn xác nhận cho khách' + (c.dep.mark !== false && calCfg184().url ? ' và tô đỏ căn trên sheet chuẩn' : '') + '. Chưa thấy tiền thì bấm "❌ Chưa thấy tiền" (tool không nhắn gì cho khách).';
}
const billBtn185 = id => [{ text: '✅ Đã nhận tiền', data: 'ar185:ok:' + id }, { text: '❌ Chưa thấy tiền', data: 'ar185:no:' + id }];
async function billTg185(c, ch, tab, bl, extra) {
  if (!db.settings.tgChat) return false;
  const acct = c.id, cap = extra ? '📎 Khách ' + (ch.name || '?') + ' gửi thêm ảnh (bill ' + bl.ref + ')' : billCap185(c, ch, bl);
  let err = '';
  const r = await ar184Json(acct, tab, BILLRECT185_JS).catch(() => ({}));
  if (r && r.w) {
    const s = await tabApi71(acct, '/api/tg/shot185', JSON.stringify({ id: tab, x: r.x, y: r.y, w: r.w, h: r.h, chat: String(db.settings.tgChat), caption: cap.slice(0, 1000), markup: extra ? '' : JSON.stringify({ inline_keyboard: billBtn185(bl.id).map(b => [{ text: b.text, callback_data: b.data }]) }) })).catch(e => ({ ok: false, error: e.message }));
    if (s.ok) { bl.file = s.file || bl.file; return true; }
    err = s.error || '';
  } else err = 'không tìm thấy ảnh khách gửi trong khung chat';
  if (extra) return true;
  await tgSend(cap + '\n\n⚠ Tool chưa gửi được ảnh bill (' + err + ') — anh mở Messenger xem ảnh khách gửi' + (ch.url ? ': ' + ch.url : '') + '.', billBtn185(bl.id));
  return true;
}
function todo185(ch, why) { ch.todo = { open: true, kind: 'deposit', why: String(why || '').slice(0, 300), at: Date.now(), n: 1 }; }   // không báo "CẦN XỬ LÝ" riêng — tin bill đã có
async function bill185(c, ch, tab, pend) {
  const k = ch.bk, now = Date.now();
  if (!k || !['cho_coc', 'da_gui_bill'].includes(k.stage) || now - (k.stAt || k.at || 0) > 24 * 3600e3) return false;
  if (!pend.some(h => h.k === 'image') || !c.dep || c.dep.on === false) return false;
  if (ch.bill && ch.bill.status === 'waiting' && now - (ch.bill.at || 0) < 15 * 60e3) {   // khách gửi thêm ảnh ngay sau bill
    await billTg185(c, ch, tab, ch.bill, true).catch(() => false);
    addLog('traloi', '💰 ' + (ch.name || '?') + ' gửi thêm ảnh sau bill ' + ch.bill.ref + ' — đã chuyển tiếp cho người xác nhận.', true); return true;
  }
  if (ch.bill) { ch.bills = [ch.bill, ...(ch.bills || [])].slice(0, 5); }
  const id = 'b' + Math.random().toString(36).slice(2, 9), d = new Date();
  ch.bill = { id, ref: 'FB-' + String(d.getFullYear()).slice(2) + p2185(d.getMonth() + 1) + p2185(d.getDate()) + '-' + id.slice(1, 5).toUpperCase(), at: now, status: 'waiting', bk: Object.assign({}, k), msg: pend.filter(h => h.k === 'text').map(h => h.t).join(' / ').slice(0, 300), acct: c.id };
  k.stage = 'da_gui_bill'; k.stAt = now; save();
  const sent = await billTg185(c, ch, tab, ch.bill).catch(e => { addLog('loi', 'Bill cọc ' + (ch.name || '?') + ': ' + e.message); return false; });
  if (!sent) todo185(ch, 'Khách gửi ảnh bill cọc (' + ch.bill.ref + ') — chưa nối Telegram nên tool chưa gửi được cho người xác nhận; anh kiểm tra tiền rồi bấm "Đã nhận tiền" ở trang Hôm nay');
  addLog('traloi', '💰 ' + (ch.name || '?') + ' (' + accName(c.id) + ') gửi ảnh bill cọc — căn ' + (k.unit_code || '?') + ' từ ' + (k.checkin || '?') + (sent ? ': đã gửi người xác nhận qua Telegram, chờ bấm "Đã nhận tiền".' : ': chờ anh xác nhận ở trang Hôm nay.'));
  await ar184Out(c, ch, c.dep.wait || dep185Def().wait, tab, 'nhận bill cọc').catch(e => { if (isStopped(e)) throw e; addLog('loi', 'Chưa nhắn được "chờ kiểm tra" cho ' + (ch.name || '?') + ': ' + e.message); });
  return true;
}
function fill185(tpl, c, bl) {
  const k = bl.bk || {}, N = nights185(k), co = k.checkout || (N.length ? dmy185(N[N.length - 1] + 864e5) : '');
  const V = { ngay_nhan: k.checkin || '', ngay_tra: co, toa_nha: k.building || '', ten_can: k.unit_name || '', so_dem: N.length ? String(N.length) : '', so_nguoi: k.guests ? String(k.guests) : '', gio_den: k.arrival || '', tong_tien: k.total_k ? k185(k.total_k) : '', tien_coc: k.deposit_k ? k185(k.deposit_k) : '' };
  return String(tpl || '').replace(/\{(\w+)\}/g, (m, x) => (x in V ? V[x] : m)).replace(/\s+tại\s*\./g, '.').replace(/ {2,}/g, ' ').trim();
}
async function sheet185(op, p) {
  const S = calCfg184(); if (!S.url) return { ok: false, error: 'chưa nối sheet chuẩn' };
  const r = await api('/api/sheet184', JSON.stringify({ op, url: S.url, p })).catch(e => ({ ok: false, error: e.message }));
  if (!r.ok) return r; let j = {}; try { j = JSON.parse(r.text || '{}'); } catch (e) { return { ok: false, error: 'sheet chuẩn trả lời lạ' }; }
  if (!j.ok) return { ok: false, error: /Không hiểu yêu cầu/.test(j.error || '') ? 'Apps Script của sheet chuẩn còn bản cũ — cập nhật lên VERSION 2' : (j.error || 'sheet chuẩn báo lỗi') };
  return j;
}
// nút ✅ / ❌ / Khách hủy — trên Telegram, trang Hôm nay, trang Tự trả lời, hoặc lệnh Agent. Trả lại câu báo kết quả.
async function bill185Act(act, src) {
  const [, op, id] = String(act).split(':'), now = Date.now();
  let ch = null, bl = null; for (const x of ch184L()) { if (!x) continue; const b = (x.bill && x.bill.id === id) ? x.bill : (x.bills || []).find(y => y && y.id === id); if (b) { ch = x; bl = b; break; } }
  const say = (t, btns) => { if (src === 'tg') tgSend(t, btns); else if (src !== 'agent') toast(t.replace(/\n+/g, ' '), 9000); try { ar184Paint(); } catch (e) { /* bỏ qua */ } return t; };
  if (!ch) return say('Không còn đơn cọc này.');
  const c = ar184Cfg(ch.acct), who = (ch.name || '?'), unit = (bl.bk && (bl.bk.unit_name || bl.bk.unit_code)) || 'căn ?';
  if (op === 'ok' || op === 'no') {
    if (bl.status !== 'waiting') return say('Đơn cọc của ' + who + ' (' + bl.ref + ') đã ở trạng thái "' + (BILL185_VI[bl.status] || bl.status) + '" — tool không làm lại.');
    if (now - (bl.at || 0) > 3 * 864e5) return say('Bill của ' + who + ' đã quá 3 ngày — tool không tự xác nhận nữa, anh nhắn khách trực tiếp giúp em.');
  }
  if (op === 'no') {
    bl.status = 'rejected'; bl.noAt = now; todo185(ch, 'Người xác nhận báo CHƯA thấy tiền cọc (' + bl.ref + ', ' + unit + ') — anh kiểm tra lại với khách; tool không nhắn gì cho khách'); save();
    addLog('traloi', '💰 Bill ' + bl.ref + ' của ' + who + ': người xác nhận báo chưa thấy tiền — tool không nhắn khách.');
    return say('Đã ghi: chưa thấy tiền cọc của ' + who + ' (' + bl.ref + '). Tool KHÔNG nhắn gì cho khách; việc này nằm ở "Cần anh xử lý" trang Hôm nay.');
  }
  if (op === 'ok') {
    if (!mine184(c)) return say('Tài khoản ' + accName(c.id) + ' đang tự trả lời ở máy "' + (c.hostName || 'khác') + '" — bấm "Đã nhận tiền" trên máy đó giúp em.');
    const text = fill185((c.dep && c.dep.ok) || dep185Def().ok, c, bl);
    for (let w = 0; w < 40 && ar184.busy; w++) await sleep(3000);
    ar184.busy = true; let r;
    try { r = await ar184Send(c, ch, text, null, 'goiy'); } catch (e) { r = 'err:' + e.message; } finally { ar184.busy = false; }
    if (r !== 'ok') { addLog('loi', 'Xác nhận cọc ' + who + ': chưa nhắn được cho khách (' + r + ').'); return say('⚠ Chưa nhắn được tin xác nhận cọc cho ' + who + (String(r).startsWith('err:') ? ' (' + String(r).slice(4) + ')' : r === 'owner' ? ' (anh vừa tự nhắn khách này)' : '') + '. Anh tự nhắn khách giúp em; đơn vẫn ở trạng thái chờ xác nhận, nhắn xong bấm lại "Đã nhận tiền" để tool ghi sổ.' + (ch.url ? '\n🔗 ' + ch.url : ''), src === 'tg' ? billBtn185(bl.id) : null); }
    bl.status = 'confirmed'; bl.okAt = now; ch.bk = Object.assign(ch.bk || {}, bl.bk, { stage: 'da_coc', stAt: now, at: now }); if (ch.todo && ch.todo.open && ch.todo.kind === 'deposit') ch.todo.open = false; save();
    let mk = '';
    if (c.dep.mark !== false && calCfg184().url) {
      const data = cal184.data || await cal184Load(false).catch(() => null), u = unit185(data, bl.bk.unit_code, bl.bk.building), N = nights185(bl.bk);
      if (!u || !N.length) mk = '\n⚠ Chưa tô đỏ được trên sheet chuẩn (không thấy căn "' + (bl.bk.unit_code || '?') + '" hoặc thiếu ngày) — anh tô tay giúp em.';
      else { const j = await sheet185('mark', { ref: bl.ref, building: u.building, code: u.code, checkin: iso185(N[0]), checkout: iso185(N[N.length - 1] + 864e5), nights: String(N.length), guest: who, totalK: String(bl.bk.total_k || ''), depositK: String(bl.bk.deposit_k || ''), account: 'FB ' + accName(c.id), note: 'Tự trả lời Messenger' });
        if (j.ok) { bl.marked = 1; save(); mk = '\n🟥 Đã tô đỏ căn ' + u.code + ' từ đêm ' + dmy185(N[0]) + ' (' + N.length + ' đêm) trên sheet chuẩn' + (j.duplicate ? ' (đã có từ trước)' : '') + (j.missing && j.missing.length ? '; chưa có trang lịch cho ' + j.missing.join(', ') : '') + '.'; cal184Load(true).catch(() => null); }
        else mk = '\n⚠ Chưa ghi được sheet chuẩn: ' + j.error + ' — anh tô tay giúp em.'; }
    }
    addLog('traloi', '✅ Xác nhận cọc ' + who + ' (' + bl.ref + ', ' + unit + '): đã nhắn khách' + (bl.marked ? ', đã tô đỏ sheet chuẩn' : '') + '.');
    return say('✅ Đã gửi xác nhận cọc cho khách ' + who + ' (' + unit + ', nhận phòng ' + (bl.bk.checkin || '?') + ').' + mk + '\nKhách hủy thì bấm "Khách hủy đơn" dưới tin này.', [{ text: '🗑 Khách hủy đơn', data: 'ar185:hy:' + bl.id }]);
  }
  if (op === 'hy' && src === 'tg') return say('Hủy đơn cọc của ' + who + ' (' + bl.ref + ', ' + unit + ', nhận phòng ' + ((bl.bk && bl.bk.checkin) || '?') + ')?' + (bl.marked ? ' Tool sẽ gỡ ô đỏ trên sheet chuẩn.' : '') + ' Tool KHÔNG nhắn gì cho khách.', [{ text: '🗑 Chắc chắn hủy', data: 'ar185:hy2:' + bl.id }]);
  if (op === 'hy' && src !== 'agent' && !await ask('Hủy đơn cọc của ' + who + ' (' + bl.ref + ', ' + unit + ')?' + (bl.marked ? ' Tool sẽ gỡ ô đỏ trên sheet chuẩn.' : '') + ' Tool KHÔNG nhắn gì cho khách.', { ok: 'Hủy đơn' })) return '';
  if (op === 'hy' || op === 'hy2') {
    if (bl.status === 'cancelled') return say('Đơn ' + bl.ref + ' đã hủy rồi.');
    if (now - (bl.at || 0) > 60 * 864e5) return say('Đơn ' + bl.ref + ' đã quá 60 ngày — anh sửa tay trên sheet chuẩn giúp em.');
    let mk = '';
    if (bl.marked) { const j = await sheet185('cancel', { ref: bl.ref }); if (j.ok) { mk = ' Đã gỡ ô đỏ trên sheet chuẩn' + (j.cleared !== undefined ? ' (' + j.cleared + ' ô)' : '') + '.'; bl.marked = 0; cal184Load(true).catch(() => null); } else mk = ' ⚠ Chưa gỡ được ô đỏ trên sheet chuẩn: ' + j.error + ' — anh sửa tay giúp em.'; }
    bl.status = 'cancelled'; bl.cancelAt = now; if (ch.bk) { ch.bk.stage = 'huy'; ch.bk.stAt = now; } if (ch.todo && ch.todo.open && ch.todo.kind === 'deposit') ch.todo.open = false; save();
    addLog('traloi', '🗑 Hủy đơn cọc ' + bl.ref + ' của ' + who + '.' + mk);
    return say('🗑 Đã hủy đơn cọc của ' + who + ' (' + bl.ref + '). Tool không nhắn gì cho khách.' + mk);
  }
  return '';
}
{ const o185 = ar184Act; ar184Act = (act, src) => (/^ar185:/.test(String(act || '')) ? bill185Act(act, src) : o185(act, src)); }
{ const o185 = handleAct41; handleAct41 = async (act, src) => (/^ar185:/.test(String(act || '')) ? bill185Act(act, src) : o185(act, src)); }
function bills185(acct) { const out = []; for (const ch of ch184L()) { if (!ch || (acct && ch.acct !== acct)) continue; for (const b of [ch.bill, ...(ch.bills || [])]) if (b) out.push({ ch, b }); } return out.sort((x, y) => (y.b.at || 0) - (x.b.at || 0)); }
const billBtns185 = b => (b.status === 'waiting' ? '<button type="button" class="btn sm pri" data-ar184act="ar185:ok:' + esc(b.id) + '">✅ Đã nhận tiền</button><button type="button" class="btn sm" data-ar184act="ar185:no:' + esc(b.id) + '">❌ Chưa thấy tiền</button>' : '') + (b.status !== 'cancelled' && Date.now() - (b.at || 0) < 60 * 864e5 ? '<button type="button" class="btn sm" data-ar184act="ar185:hy:' + esc(b.id) + '">🗑 Khách hủy đơn</button>' : '');
const billLine185 = (ch, b) => '💰 ' + esc(b.ref) + ' — ' + esc((b.bk && (b.bk.unit_name || b.bk.unit_code)) || 'căn ?') + ', nhận phòng ' + esc((b.bk && b.bk.checkin) || '?') + (b.bk && b.bk.deposit_k ? ', cọc ' + k185(b.bk.deposit_k) : '') + ' · <b>' + esc(BILL185_VI[b.status] || b.status) + '</b> · ' + hm184(b.okAt || b.cancelAt || b.noAt || b.at);
// Hôm nay: bill chờ xác nhận lên đầu "Cần anh xử lý"
{ const o185 = ar184TodoList; ar184TodoList = function () {
  const out = bills185('').filter(x => x.b.status === 'waiting' && Date.now() - (x.b.at || 0) < 3 * 864e5).map(({ ch, b }) => ({ cls: 'warn', ic: '💰', txt: 'Bill cọc của <b>' + esc(ch.name || '?') + '</b> (tin nhắn ' + esc(accName(ch.acct)) + ') chờ xác nhận tiền về — ' + esc((b.bk && (b.bk.unit_name || b.bk.unit_code)) || '') + ', nhận phòng ' + esc((b.bk && b.bk.checkin) || '?') + (b.bk && b.bk.deposit_k ? ', cọc ' + k185(b.bk.deposit_k) : ''), btn: billBtns185(b) }));
  return out.concat(o185()).slice(0, 14); }; }
// thẻ cuộc trò chuyện: dòng đơn + bill
{ const o185 = ar184ChHtml; ar184ChHtml = function (ch) {
  const h = o185(ch), k = ch.bk, rows = [];
  if (k && k.stage && k.stage !== 'khong') rows.push('🏷 Đơn: ' + esc(BK185_VI[k.stage] || k.stage) + (k.unit_code ? ' — căn ' + esc(k.unit_name || k.unit_code) + ' [' + esc(k.unit_code) + ']' : '') + (k.checkin ? ', từ ' + esc(k.checkin) : '') + (nights185(k).length && k.checkin ? ', ' + nights185(k).length + ' đêm' : '') + (k.total_k ? ', tổng ' + k185(k.total_k) : '') + (k.deposit_k ? ', cọc ' + k185(k.deposit_k) : ''));
  for (const b of [ch.bill, ...(ch.bills || [])].filter(Boolean).slice(0, 3)) rows.push(billLine185(ch, b) + ' ' + billBtns185(b));
  if (!rows.length) return h;
  const i = h.indexOf('</div>'); return h.slice(0, i + 6) + '<div class="hint" style="margin:4px 0 0">' + rows.join('<br>') + '</div>' + h.slice(i + 6); }; }
function dep185Html() {
  const c = ar184Cfg(ar184Acc), on = bkOn185(c), d = c.dep || dep185Def();
  const why = [!c.useCal ? 'tick "Dùng lịch phòng" ở thẻ Lịch phòng' : '', !String(c.kb.proc || '').trim() ? 'dán quy trình chốt phòng vào ô dưới' : ''].filter(Boolean).join(' và ');
  const bl = bills185(ar184Acc).slice(0, 8);
  return '<div class="card"><h3 style="margin-top:0">💰 Chốt phòng và đặt cọc — ' + esc(accName(ar184Acc)) + '</h3>' +
    '<p class="hint">AI tư vấn tới bước gửi số tài khoản theo quy trình anh dán. Trước khi gửi số tài khoản tool đọc lại lịch: căn đã có khách hoặc khách khác đang giữ chỗ (2 giờ sau khi gửi số tài khoản, 24 giờ sau khi gửi bill) thì không gửi, AI mời căn khác. Khách gửi ảnh bill → tool chụp ảnh gửi Telegram kèm nút <b>✅ Đã nhận tiền</b> / <b>❌ Chưa thấy tiền</b>; bấm "Đã nhận tiền" → tool nhắn khách xác nhận và tô đỏ căn trên sheet chuẩn. AI không bao giờ tự nói đã nhận cọc.</p>' +
    '<div class="ar184-st ' + (on ? 'ok' : 'idle') + '">' + (on ? '✓ Đang bật chốt cọc cho tài khoản này.' : '○ Chưa bật chốt cọc (bình thường, không phải lỗi) — muốn bật thì ' + why + '.') + ' ' + (db.settings.tgChat ? 'Telegram đã nối: bill gửi vào Telegram của anh (muốn người khác xác nhận thì nối Telegram với một nhóm có người đó).' : '<span style="color:#f59e0b">⚠ Chưa nối Telegram — bill chỉ hiện ở trang Hôm nay để anh bấm xác nhận.</span>') + '</div>' +
    '<div class="ar184-g" style="margin-top:8px">' + fv184('kb.proc', 'Quy trình chốt phòng / đặt cọc (thông tin khách phải hỏi, cách tính tiền, công thức cọc, số tài khoản, nội dung chuyển khoản, hạn chuyển…)', 'ta', 'Vd: B. Hỏi đủ: ngày nhận – trả, giờ đến, số người…\nC. Cọc 50% tổng tiền, chuyển khoản: …\nD. Khách chuyển xong nhờ gửi ảnh bill…', ' style="min-height:140px"') +
    '<div>' + fv184('dep.wait', 'Tin nhắn khách khi nhận ảnh bill', 'ta', '') + fv184('dep.ok', 'Tin xác nhận cọc gửi khách khi bấm "Đã nhận tiền" — dùng được {ngay_nhan} {ngay_tra} {toa_nha} {ten_can} {so_dem} {so_nguoi} {gio_den} {tong_tien} {tien_coc}', 'ta', '') + '</div></div>' +
    '<div class="ar184-row"><label class="chk"><input type="checkbox" data-ar184f="dep.on"' + (d.on !== false ? ' checked' : '') + '> Khách gửi ảnh bill → gửi người xác nhận qua Telegram</label><label class="chk"><input type="checkbox" data-ar184f="dep.mark"' + (d.mark !== false ? ' checked' : '') + '> Xác nhận xong thì ghi sổ + tô đỏ căn trên sheet chuẩn</label></div>' +
    (bl.length ? '<div class="hint" style="margin-top:6px"><b>Đơn cọc gần đây</b><br>' + bl.map(({ ch, b }) => '<b>' + esc(ch.name || '?') + '</b>: ' + billLine185(ch, b) + ' ' + billBtns185(b)).join('<br>') + '</div>' : '') +
    '<span class="hint" id="ar184Saved">' + (ar184SavedAt ? '✓ Đã tự lưu lúc ' + hhmm(ar184SavedAt) : 'Mọi ô tự lưu khi anh gõ.') + '</span></div>';
}
