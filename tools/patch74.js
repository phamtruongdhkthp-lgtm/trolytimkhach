// fix74 (anh chốt 06/11, build cả 6 điểm): trang Tiện ích gọn — thanh tiêu đề cân 2 bên (Cách chạy / Dừng tất cả), tài khoản dạng chip
// 1 hàng (+ Chọn hết), 7 tính năng thành lưới thẻ (trạng thái, ▶ Chạy, ⚙ Cài đặt), thẻ đang chạy có viền + thanh tiến trình cùng màu,
// bấm Cài đặt mở khung cài đặt ngay dưới lưới (mỗi lúc 1 tính năng). Cài đặt + cách chạy giữ nguyên.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) card(): chỉ vẽ khung cài đặt của tính năng đang mở
rep("  const card = (t, body, btns, hint) => '<div class=\"card ti68card\" style=\"margin-top:12px\"><h2 class=\"ti68h\" style=\"margin:0 0 6px\">' + t + '</h2>' + (hint ? '<p class=\"hint\">' + hint + '</p>' : '') + '<div class=\"row\" style=\"flex-wrap:wrap;gap:10px;align-items:center\">' + body + '</div><div class=\"btns\" style=\"margin-top:8px\">' + btns + '</div></div>';",
  "  const card = (t, body, btns, hint) => { const it74 = TI74[parseInt(t, 10) - 1]; if (!it74 || ti74Open !== it74.k) return '';   // bản 5.90 fix74: chỉ mở khung cài đặt của 1 tính năng\n" +
  "    return '<div class=\"card ti68card ti74panel\" id=\"ti74Panel\" style=\"margin-top:12px\"><div style=\"display:flex;align-items:center;gap:10px\"><h2 class=\"ti68h\" style=\"margin:0 0 6px;flex:1\">' + t + '</h2><button class=\"btn sm\" data-ti74open=\"' + it74.k + '\">✕ Thu gọn</button></div>' + (hint ? '<p class=\"hint\">' + hint + '</p>' : '') + '<div class=\"row\" style=\"flex-wrap:wrap;gap:10px;align-items:center\">' + body + '</div><div class=\"btns\" style=\"margin-top:8px\">' + btns + '</div></div>'; };");
// 2) phần đầu trang: thay khung tài khoản + đoạn giải thích dài bằng ti74Head()
{
  const a = "    '<div class=\"card\"><b>Chạy bằng tài khoản</b><div class=\"ti50acc\">";
  const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('đầu khung tài khoản không duy nhất');
  const endA = "Facebook hỏi xác minh hoặc mất đăng nhập thì tool dừng ngay, không tự vượt.</p></div>' +\n";
  const j = s.indexOf(endA, i); if (j < 0) throw new Error('không thấy cuối khung tài khoản');
  s = s.slice(0, i) + "    ti74Head() +   // bản 5.90 fix74\n" + s.slice(j + endA.length);
}
// 3) hàm mới
const NEW = `
// ---------- bản 5.90 fix74 (anh chốt): trang Tiện ích dạng lưới thẻ ----------
let ti74Open = null, ti74Help = false, ti74Sig = '';
const TI74 = [
  { k: 'nuoi', name: 'Nuôi tài khoản', d: 'Lướt bảng tin, like ngẫu nhiên, nhận lời mời kết bạn', run: 'nuoi', kind: 'nuoi' },
  { k: 'reply', name: 'Trả lời bình luận', d: 'Trả lời khách dưới bài mình đã đăng', run: 'reply', kind: 'reply' },
  { k: 'harvest', name: 'Quét người tương tác', d: 'Lấy người like, bình luận bài / Page đối thủ', run: 'harvest', kind: 'harvest' },
  { k: 'grp', name: 'Tham gia nhóm', d: 'Tìm nhóm theo từ khóa hoặc link, AI trả lời câu hỏi admin', run: null, kind: 'join' },
  { k: 'macro', name: 'Macro câu chữ', d: 'Mẫu câu ngẫu nhiên {A|B}, {you}, emoji', run: null, kind: null },
  { k: 'friend', name: 'Kết bạn thành viên', d: 'Kết bạn người có bạn chung trong nhóm', run: 'friend', kind: 'friend' },
  { k: 'gcmt', name: 'Bình luận bài nhóm', d: 'Bình luận nội dung của anh vào bài trong nhóm', run: 'gcmt', kind: 'gcmt' }
];
const TI74_COLOR = { gcmt: '#ef4444', friend: '#eab308', join: '#b45309', nuoi: '#14b8a6', reply: '#14b8a6', harvest: '#14b8a6' };
function ti74Status(it) {
  const c = ti32();
  try {
    if (it.k === 'nuoi') { const t = c.nuoi.last && c.nuoi.last[c.acct]; return t ? 'Lần gần nhất ' + ago73(t) : 'Chưa chạy lần nào'; }
    if (it.k === 'reply') return 'Bài đăng trong ' + (c.reply.days || '?') + ' ngày · tối đa ' + (c.reply.max || '?') + ' câu / lượt';
    if (it.k === 'harvest') return 'Đã có ' + (c.harvest.list || []).length + ' người';
    if (it.k === 'grp') return (c.grp.found || []).length ? (c.grp.found || []).length + ' nhóm đã tìm' : 'Theo từ khóa hoặc link nhóm';
    if (it.k === 'macro') return 'Gõ thử mẫu câu';
    if (it.k === 'friend') { const ac = ti49Accts(), n = ac.reduce((a, x) => a + (ti49Day(x).n || 0), 0); return 'Hôm nay ' + n + '/' + (Math.max(1, +c.friend.max || 10) * ac.length) + ' lời mời'; }
    if (it.k === 'gcmt') return gc68Groups(c.gcmt.links).length + ' nhóm · đã bình luận ' + Object.keys(c.gcmt.done || {}).length + ' bài';
  } catch (e) { /* dữ liệu chưa có */ }
  return '';
}
function ti74Run(it) {   // các tài khoản đang chạy việc này + tiến độ gộp
  if (!it.kind) return null;
  const keys = [...ti32Busy].filter(k => k.split('|')[0] === it.kind); if (!keys.length) return null;
  let bars = []; try { bars = (it.kind === 'friend' ? progFriendBars41() : it.kind === 'join' ? progJoinBars45() : it.kind === 'gcmt' ? progGcBars70() : []); } catch (e) { bars = []; }
  const dn = bars.reduce((a, b) => a + (b.dn || 0), 0), total = bars.reduce((a, b) => a + (b.total || 0), 0);
  return { keys, paused: keys.every(k => ti50Pause.has(k)), dn, total, pct: total ? Math.min(100, Math.round(dn * 100 / total)) : null, msg: bars[0] && bars[0].next ? String(bars[0].next) : '' };
}
function ti74Grid() {
  return TI74.map((it, i) => {
    const r = ti74Run(it), col = TI74_COLOR[it.kind] || '#14b8a6', pausable = ['friend', 'join', 'gcmt'].includes(it.kind), open = ti74Open === it.k;
    const st = r ? (r.total ? r.dn + '/' + r.total + (r.msg ? ' · ' + r.msg : '') : 'Đang chạy bằng ' + r.keys.map(k => accName(ti51Acc(k))).join(', ')) : ti74Status(it);
    const btns = r ? ((pausable ? '<button class="btn sm" data-ti74pause="' + it.kind + '">' + (r.paused ? '▶ Chạy tiếp' : '⏸ Tạm dừng') + '</button>' : '') + '<button class="btn sm" data-ti74stop="' + it.kind + '" style="color:var(--bad)">■ Dừng</button>')
      : (it.run ? '<button class="btn sm pri" data-ti32run="' + it.run + '">▶ Chạy</button>' : '');
    return '<div class="ti74c' + (r ? ' run' : '') + (open ? ' open' : '') + '" style="' + (r ? '--c74:' + col : '') + '">' +
      '<div class="ti74t"><span class="ti74n">' + (i + 1) + '</span><b>' + esc(it.name) + '</b>' + (r ? '<span class="ti74live">' + (r.paused ? 'Tạm dừng' : 'Đang chạy') + '</span>' : '') + '</div>' +
      '<div class="ti74d">' + esc(it.d) + '</div>' +
      (r && r.pct !== null ? '<div class="ti74bar"><i style="width:' + r.pct + '%"></i></div>' : '') +
      '<div class="ti74s" title="' + esc(st) + '">' + esc(st) + '</div>' +
      '<div class="ti74b">' + btns + '<button class="btn sm" data-ti74open="' + it.k + '">' + (open ? '✕ Thu gọn' : (it.run || r ? '⚙ Cài đặt' : '⚙ Mở')) + '</button></div></div>';
  }).join('');
}
function ti74Head() {
  const ac = new Set(ti49Accts()), A = accounts41();
  const tail = x => { const u = String(x.uid || x.id || ''); return u.length > 4 ? '…' + u.slice(-4) : u; };
  return '<div id="ti74Top">' + ti74Top() + '</div>' +
    (ti74Help ? '<div class="card ti74help"><p class="hint" style="margin:0"><b>Tick nhiều tài khoản:</b> Kết bạn, Tham gia nhóm và Bình luận bài nhóm chạy CÙNG LÚC bằng mọi tài khoản đã tick (mỗi tài khoản Chrome riêng, bắt đầu lệch nhau 20–40 giây, mỗi tài khoản 1 thanh tiến trình + nút Dừng riêng). Mục 1–3 chạy bằng tài khoản tick đầu tiên. Danh mục thử nghiệm, tách riêng hoàn toàn: các tính năng quét / đăng / up cũ không đổi. Mỗi việc mở 1 cửa sổ riêng trong Chrome chính của tài khoản (đậu ngoài màn hình), chỉ chạy khi anh bấm. Facebook hỏi xác minh hoặc mất đăng nhập thì tool dừng ngay, không tự vượt.</p></div>' : '') +
    '<div class="ti74accs"><span class="hint" style="margin-right:2px">Chạy bằng</span>' + A.map(x => '<label class="ti74ch' + (ac.has(x.id) ? ' on' : '') + '" title="' + esc((x.name || x.id) + ' · ID: ' + (x.uid || x.id)) + '"><input type="checkbox" data-ti49a="' + x.id + '"' + (ac.has(x.id) ? ' checked' : '') + '>' + (ac.has(x.id) ? '✓ ' : '') + esc(x.name || x.id) + ' <span class="ti74id">' + esc(tail(x)) + '</span></label>').join('') +
    (A.length > 1 && ac.size < A.length ? '<a href="#" class="ti74all" data-ti74all="1">Chọn hết</a>' : '') + '</div>' +
    '<div class="hint" id="ti32Status" style="min-height:0;margin:0 0 8px"></div>' +
    '<div class="ti74grid" id="ti74Grid">' + ti74Grid() + '</div>';
}
function ti74Top() {
  const busy = ti32Busy.size;
  return '<div class="ti74bar0"><div class="ti74side"><span class="ti74pill ti74title">🧰 Tiện ích</span><span class="ti74pill">▦ ' + TI74.length + ' tính năng</span><span class="ti74pill' + (busy ? ' ti74on' : '') + '">' + (busy ? '● ' + busy + ' đang chạy' : '○ Không có việc chạy') + '</span></div>' +
    '<div class="ti74side"><button class="btn" data-ti74help="1">ⓘ Cách chạy</button>' + (busy ? '<button class="btn" data-ti32run="stop" style="color:var(--bad);border-color:rgba(239,68,68,.55)">■ Dừng tất cả</button>' : '') + '</div></div>';
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const op = t.closest('[data-ti74open]');
  if (op) { e.preventDefault(); const k = op.dataset.ti74open; ti74Open = ti74Open === k ? null : k; renderTi32(); if (ti74Open) setTimeout(() => { const p = $('ti74Panel'); if (p) p.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 30); return; }
  if (t.closest('[data-ti74help]')) { e.preventDefault(); ti74Help = !ti74Help; renderTi32(); return; }
  if (t.closest('[data-ti74all]')) { e.preventDefault(); const c = ti32(); c.accts = accounts41().map(x => x.id); c.acct = c.accts[0]; save(); renderTi32(); toast('Đã chọn hết ' + c.accts.length + ' tài khoản.'); return; }
  const ps = t.closest('[data-ti74pause]');
  if (ps) { e.preventDefault(); const kind = ps.dataset.ti74pause, keys = [...ti32Busy].filter(k => k.split('|')[0] === kind), all = keys.every(k => ti50Pause.has(k));
    keys.forEach(k => { if (all) ti50Pause.delete(k); else ti50Pause.add(k); }); addLog('tienich', (TI51_NAME[kind] || kind) + ': ' + (all ? 'chạy tiếp' : 'tạm dừng (sau bước đang làm)') + ' — ' + keys.map(k => accName(ti51Acc(k))).join(', ') + '.');
    try { renderProgStack83(); } catch (er) {} ti74Live(true); return; }
  const sp = t.closest('[data-ti74stop]');
  if (sp) { e.preventDefault(); const kind = sp.dataset.ti74stop, keys = [...ti32Busy].filter(k => k.split('|')[0] === kind);
    keys.forEach(k => { ti49Stop.add(k); ti50Pause.delete(k); const a = ti51Acc(k); if (kind === 'gcmt') gc70P(a, { msg: 'Đang dừng...' }); if (kind === 'friend' && ti41Progs[a]) ti41P(a, 'Đang dừng...'); if (kind === 'join' && ti45Progs[a]) ti45P(a, ti45Progs[a].n, ti45Progs[a].total, 'Đang dừng...'); });
    ti32Say('Đang dừng ' + esc(TI51_NAME[kind] || kind) + ' sau bước hiện tại...'); ti74Live(true); return; }
});
function ti74Live(force) {   // cập nhật lưới thẻ (đang chạy / tiến độ) mà không vẽ lại khung cài đặt đang gõ dở
  const g = $('ti74Grid'); if (!g || !g.offsetParent) return;
  const html = ti74Grid(), sig = html + '|' + ti32Busy.size;
  if (!force && sig === ti74Sig) return; ti74Sig = sig; g.innerHTML = html;
  const top = $('ti74Top'); if (top) top.innerHTML = ti74Top();   // thanh trên cùng (số việc đang chạy, nút Dừng tất cả) — không có ô nhập nên vẽ lại an toàn
}
setInterval(() => { try { ti74Live(false); } catch (e) { /* trang chưa vẽ */ } }, 1500);
`;
rep("function renderTi32() {", NEW + "function renderTi32() {");
// 4) CSS
rep("<style>.ti68card{border-left:5px solid #14b8a6 !important;",
  "<style>" +
  ".ti74bar0{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.ti74side{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
  ".ti74bar0 .btn,.ti74pill{height:38px;box-sizing:border-box;padding:0 14px;border-radius:10px;font-size:14px;display:inline-flex;align-items:center;gap:7px}" +
  ".ti74pill{border:1px solid var(--line2);background:var(--card2);color:var(--muted);white-space:nowrap}" +
  ".ti74pill.ti74title{color:var(--ink);font-weight:700;font-size:16px;border-color:rgba(20,184,166,.5);background:rgba(20,184,166,.12)}" +
  ".ti74pill.ti74on{color:#34d399;border-color:rgba(52,211,153,.5)}" +
  ".ti74help{margin:0 0 12px;padding:12px 14px}" +
  ".ti74accs{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}" +
  ".ti74ch{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line2);background:var(--card2);cursor:pointer;font-size:13.5px;margin:0;white-space:nowrap}" +
  ".ti74ch input{display:none}.ti74ch .ti74id{color:var(--muted);font-size:12px;font-family:ui-monospace,Consolas,monospace}" +
  ".ti74ch.on{border-color:#60a5fa;background:rgba(77,163,255,.16);color:var(--ink);font-weight:600}.ti74ch:hover{border-color:rgba(77,163,255,.6)}" +
  ".ti74all{font-size:13px;color:#60a5fa;margin-left:4px}" +
  ".ti74grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}" +
  ".ti74c{border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;background:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 55%);padding:12px 14px;display:flex;flex-direction:column;gap:6px;min-width:0}" +
  ".ti74c.open{box-shadow:0 0 0 1px rgba(20,184,166,.6)}" +
  ".ti74c.run{border-color:var(--c74);border-left-color:var(--c74);background-image:none;box-shadow:0 0 0 1px var(--c74)}" +
  ".ti74t{display:flex;align-items:center;gap:8px;min-width:0}.ti74t b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ti74n{flex:none;width:24px;height:24px;border-radius:7px;background:rgba(20,184,166,.18);color:#2dd4bf;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700}" +
  ".theme-light .ti74n{color:#0f766e}" +
  ".ti74live{margin-left:auto;font-size:12px;color:var(--c74);font-weight:600;white-space:nowrap}" +
  ".ti74d{font-size:12.5px;color:var(--muted);line-height:1.45}" +
  ".ti74s{font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
  ".ti74bar{height:5px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}.theme-light .ti74bar{background:rgba(0,0,0,.08)}.ti74bar i{display:block;height:100%;background:var(--c74);border-radius:3px}" +
  ".ti74b{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:4px}" +
  ".ti68card{border-left:5px solid #14b8a6 !important;");
fs.writeFileSync(f, s);
console.log('ok');
