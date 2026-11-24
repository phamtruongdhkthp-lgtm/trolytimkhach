// fix89 (anh chốt mẫu 06/11 "oke. Build"):
// A) Trang Kết nối AI dạng lưới: 4 ô số liệu (tài khoản đang dùng + thanh usage còn lại, đã đăng nhập, còn hạn mức, Telegram) ·
//    ô ① Tài khoản ChatGPT: lưới 6 cột, 2 hàng, mỗi ô = Gmail + chấm trạng thái + thanh hạn mức còn lại; "Xem tất cả" mở hết; bấm ô = xem chi tiết
//    (đăng nhập / kiểm tra / làm mới / dùng lại ngay / xóa / đổi tên — chính bảng cũ, chỉ hiện đúng tài khoản đó) · ô ② Telegram ngay bên dưới.
//    Bỏ hẳn khung "Mô hình ChatGPT" + "Khi hết hạn mức": giữ nguyên như hiện tại, không cho chỉnh.
// B) (anh dặn trước) Tiện ích: xóa mục 5 "Macro câu chữ"; các mục sau đánh số lại 1–6. macro32() vẫn giữ (mục bình luận bài nhóm / kết bạn dùng).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---------- B) Tiện ích: bỏ Macro ----------
rep("  { k: 'macro', name: 'Macro câu chữ', d: 'Mẫu câu ngẫu nhiên {A|B}, {you}, emoji', run: null, kind: null },\n", "");
rep("    card('5. Macro câu chữ (thử)', '<div style=\"flex-basis:100%\">' + ti32Field('macroTest', 'Gõ thử', 'area') + '</div><div id=\"ti32MacroOut\" class=\"hint\" style=\"flex-basis:100%\"></div>',\n" +
  "      btn('macro', 'Xem 3 kết quả'),\n" +
  "      '{A|B|C} chọn ngẫu nhiên (lồng nhau được) · {you} tên người đang tương tác · {me} tên mình · {r} emoji ngẫu nhiên (rrr = 3 cái) · {r1} mặt cười · {r2} đồ ăn / hoạt động · {r3} biểu tượng · {ra} 1 chữ cái · {rn} 1 chữ số. Chỉ áp dụng trong danh mục Tiện ích.') +\n", "");
rep("card('6. Kết bạn", "card('5. Kết bạn");
rep("card('7. Tự bình luận", "card('6. Tự bình luận");
rep("5) Macro câu chữ; 6) Kết bạn", "5) Kết bạn");
rep("7) Tự bình luận vào bài", "6) Tự bình luận vào bài");
rep("Tiện ích 7: tự bình luận", "Tiện ích 6: tự bình luận");

// ---------- A) Kết nối AI dạng lưới ----------
const CODE = String.raw`
// ===================== Bản 5.90 fix89 (anh chốt mẫu 06/11): TRANG KẾT NỐI AI DẠNG LƯỚI =====================
let ai89All = false, ai89Sel = null;
function ai89Rows() {
  const P = 'codex', A = codexAccounts(P), I = gptInfo48();
  return A.map((a, idx) => { const c = subStates.codex[a.id] || {}, st = keyStat(acctKey(a.id, P)), i = I[a.id] || {}, used = usedPct48(i);
    const rest = st.restUntil > Date.now(), left = used === null ? null : Math.max(0, 100 - used);
    const kind = !c.loggedIn ? 'login' : rest || (used !== null && used >= 100) ? 'out' : i.err ? 'err' : left !== null && left <= 15 ? 'low' : 'ok';
    const tip = kind === 'login' ? 'chưa đăng nhập / cần đăng nhập lại' : kind === 'out' ? 'hết lượt' + (st.restUntil > Date.now() ? ', mở lại ' + hm48(st.restUntil) : '') : kind === 'err' ? 'lỗi: ' + String(i.err).slice(0, 80) : (left === null ? 'chưa đọc hạn mức' : left + '% hạn mức còn');
    return { a, idx, c, i, st, left, kind, tip, mail: i.email || '', label: i.email || a.name || a.id }; });
}
const ai89Col = k => k === 'out' ? '#ef4444' : k === 'login' || k === 'low' || k === 'err' ? '#f59e0b' : '#34d399';
function renderAi89() {
  const tab = $('tab-ai'); if (!tab || LANE) return;
  let box = $('ai89'); const hero = tab.querySelector('.card.hero');
  if (!box) {
    if (!hero) return;
    hero.insertAdjacentHTML('beforebegin', '<div id="ai89"><div class="ai89stats" id="ai89Stats"></div>' +
      '<div class="ai89card" id="ai89Acc"><div class="ai89h"><span class="ai89n">1</span><b>Tài khoản ChatGPT</b><span class="hint">bấm 1 ô để xem chi tiết: đăng nhập, kiểm tra, làm mới, xóa</span><span class="ai89tools" id="ai89Tools"></span></div>' +
      '<div class="ai89grid" id="ai89Grid"></div><div class="ai89foot"><span class="hint"><i class="ai89dot" style="background:#34d399"></i> còn lượt · <i class="ai89dot" style="background:#f59e0b"></i> sắp hết / cần đăng nhập lại · <i class="ai89dot" style="background:#ef4444"></i> hết lượt</span><a href="#" id="ai89More" class="ai89lnk"></a></div>' +
      '<div id="ai89Add" class="ai89add" hidden></div><div id="ai89Detail"></div><div class="ai89btns" id="ai89Btns"></div></div>' +
      '<div class="ai89card" id="ai89Tg"><div class="ai89h"><span class="ai89n">2</span><b>Telegram</b><span class="hint">nhắn lệnh cho tool qua bot Telegram</span><span id="ai89TgSt" style="margin-left:auto"></span></div><div id="ai89TgBody"></div></div></div>');
    box = $('ai89');
    // chuyển các phần dùng thật vào khung mới (giữ nguyên nút / xử lý cũ)
    const rot = $('codexRotate') && $('codexRotate').closest('label'); if (rot) $('ai89Tools').appendChild(rot);
    $('ai89Tools').insertAdjacentHTML('beforeend', '<button class="btn sm" type="button" id="ai89AddBtn">＋ Thêm tài khoản</button>');
    const addRow = $('newAcctName') && $('newAcctName').closest('.row'); if (addRow) $('ai89Add').appendChild(addRow);
    const det = $('codexAccts'); if (det) { $('ai89Detail').appendChild(det); det.style.display = ''; }
    for (const id of ['btnTestAI', 'btnSaveAI']) if ($(id)) $('ai89Btns').appendChild($(id));
    hero.style.display = 'none';
    const g = $('gpt48Card'); if (g) g.style.display = 'none';
  }
  const tg = $('tgBox41'); if (tg && tg.parentElement !== $('ai89TgBody')) { $('ai89TgBody').appendChild(tg); tg.classList.add('ai89tgin'); const p0 = tg.querySelector('p.hint'); if (p0 && !p0.dataset.ai89) { p0.dataset.ai89 = '1'; p0.hidden = true; $('ai89TgSt').insertAdjacentHTML('beforebegin', '<a href="#" class="ai89lnk" data-ai89tghelp="1" style="margin-left:auto">ⓘ Cách tạo bot</a>'); $('ai89TgSt').style.marginLeft = '10px'; } }
  for (const c of [...$('tab-ai').children]) if (c !== box && c.classList.contains('card') && c.style.display !== 'none' && !c.contains($('codexAccts'))) c.style.display = 'none';
  // ---- số liệu ----
  const R = ai89Rows(), P = 'codex', usedK = (db.activeKey || {})[P], actId = usedK ? keyAcct(usedK) : codexActive(P), act = R.find(r => r.a.id === actId) || R[0];
  const logged = R.filter(r => r.c.loggedIn), shared = logged.filter(r => r.a.share !== false), free = shared.filter(r => !(r.st.restUntil > Date.now()));
  const al = act && act.left !== null ? act.left : null, acol = act ? ai89Col(act.kind) : '#64748b';
  const tgS = typeof tgStat41 !== 'undefined' && tgStat41 ? tgStat41 : {}, paired = !!db.settings.tgChat;
  $('ai89Stats').innerHTML =
    '<div class="ai89stat"><span>Tài khoản đang dùng</span><b class="ai89mail" title="' + esc(act ? act.label : '') + '">' + esc(act ? act.label : '—') + '</b>' +
      '<div class="ai89ubar"><i style="width:' + (al === null ? 0 : al) + '%;background:' + acol + '"></i></div><div class="ai89sub"><span>Usage còn lại</span><b style="color:' + acol + '">' + (act && act.kind === 'login' ? 'cần đăng nhập' : al === null ? '—' : al + '%') + '</b></div></div>' +
    '<div class="ai89stat"><span>Đã đăng nhập</span><b class="ai89big">' + logged.length + '<small>/' + R.length + '</small></b><div class="ai89sub">' + (R.length - logged.length ? (R.length - logged.length) + ' tài khoản cần đăng nhập lại' : 'tất cả đã đăng nhập') + '</div></div>' +
    '<div class="ai89stat"><span>Còn hạn mức</span><b class="ai89big" style="color:' + (free.length ? '#34d399' : '#ef4444') + '">' + free.length + '<small>/' + shared.length + '</small></b><div class="ai89ubar"><i style="width:' + (shared.length ? Math.round(free.length * 100 / shared.length) : 0) + '%;background:#14b8a6"></i></div></div>' +
    '<div class="ai89stat"><span>Telegram</span><b style="font-size:15px">' + (paired ? 'Đã ghép nối' : tgS.running ? 'Chưa ghép nối' : tgS.hasToken ? 'Đang kết nối' : 'Chưa cài') + '</b><div class="ai89sub" style="color:' + (paired && tgS.running ? '#34d399' : '#f59e0b') + '">' + (tgS.running ? '● bot @' + esc(tgS.bot || '') + ' đang chạy' : '● bot chưa chạy') + '</div></div>';
  // ---- lưới tài khoản: 2 hàng (12 ô), "Xem tất cả" mở hết ----
  const show = ai89All ? R : R.slice(0, 12);
  $('ai89Grid').innerHTML = show.map(r => '<div class="ai89acc' + (act && r.a.id === act.a.id ? ' on' : '') + (ai89Sel === r.a.id ? ' sel' : '') + '" data-ai89acc="' + esc(r.a.id) + '" title="' + esc((r.mail || r.a.name) + (r.mail && r.a.name ? ' (' + r.a.name + ')' : '') + ' · ' + r.tip) + '">' +
    '<div class="ai89t"><i class="ai89dot" style="background:' + ai89Col(r.kind) + '"></i><span>' + esc(r.label) + '</span></div>' +
    '<div class="ai89bar"><i style="width:' + (r.kind === 'login' || r.kind === 'out' ? (r.kind === 'out' ? 100 : 0) : (r.left === null ? 0 : r.left)) + '%;background:' + ai89Col(r.kind) + '"></i></div></div>').join('');
  $('ai89More').textContent = R.length > 12 ? (ai89All ? 'Thu gọn ▴' : 'Xem tất cả ' + R.length + ' ▾') : '';
  $('ai89TgSt').innerHTML = paired ? '<span style="color:#34d399;font-size:12.5px">● Đã ghép nối ' + esc(db.settings.tgWho || '') + '</span>' : '<span style="color:#f59e0b;font-size:12.5px">● Chưa ghép nối</span>';
  // ---- chi tiết: bảng cũ, chỉ hiện tài khoản đang chọn ----
  const rows = [...(($('codexAccts') || {}).children || [])];
  rows.forEach((el, k) => { el.style.display = ai89Sel && R[k] && R[k].a.id === ai89Sel ? '' : 'none'; });
}
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const c = t.closest('[data-ai89acc]'); if (c) { e.preventDefault(); ai89Sel = ai89Sel === c.dataset.ai89acc ? null : c.dataset.ai89acc; try { renderCodexAccts(); } catch (er) { renderAi89(); } return; }
  if (t.closest('#ai89More')) { e.preventDefault(); ai89All = !ai89All; renderAi89(); return; }
  if (t.closest('#ai89AddBtn')) { e.preventDefault(); const a = $('ai89Add'); a.hidden = !a.hidden; if (!a.hidden) { const i = $('newAcctName'); if (i) i.focus(); } return; }
  if (t.closest('[data-ai89tghelp]')) { e.preventDefault(); const p = $('tgBox41') && $('tgBox41').querySelector('p.hint[data-ai89]'); if (p) p.hidden = !p.hidden; return; }
});
{ const rc89 = renderCodexAccts; renderCodexAccts = function () { rc89.apply(this, arguments); try { renderAi89(); } catch (e) { console.error(e); } }; }
{ const rt89 = renderTg41; renderTg41 = function () { rt89.apply(this, arguments); try { renderAi89(); } catch (e) {} }; }
{ const st89 = window.showTab; window.showTab = tab => { st89(tab); if (tab === 'ai') { try { renderAI48(); } catch (e) {} try { renderAi89(); } catch (e) {} } }; }
setTimeout(() => { try { renderAi89(); } catch (e) {} }, 2500);
`;
// đặt sau init48 (cùng khối script với renderCodexAccts / renderTg41)
rep("\n// ===================== Bản 4.9 (anh duyệt 2026-10-21: \"build tất cả các mục sửa được 1–13\") =====================",
  CODE + "\n// ===================== Bản 4.9 (anh duyệt 2026-10-21: \"build tất cả các mục sửa được 1–13\") =====================");
// CSS
rep(".post-card76 .camp-meta{color:var(--muted)}\n",
  ".post-card76 .camp-meta{color:var(--muted)}\n" +
  "/* bản 5.90 fix89: Kết nối AI dạng lưới */\n" +
  "#ai89{display:flex;flex-direction:column;gap:12px;margin-bottom:12px}\n" +
  ".ai89stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}@media(max-width:1000px){.ai89stats{grid-template-columns:repeat(2,minmax(0,1fr))}}\n" +
  ".ai89stat,.ai89card{border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;background-color:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.10),rgba(20,184,166,0) 55%);padding:10px 14px;min-width:0}\n" +
  ".ai89stat>span{display:block;color:var(--muted);font-size:12.5px}.ai89stat>b{display:block;margin-top:5px}.ai89mail{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  ".ai89big{font:700 22px var(--mono)}.ai89big small{font-size:13px;color:var(--muted);font-weight:400}.ai89sub{display:flex;justify-content:space-between;gap:6px;font-size:12px;color:var(--muted);margin-top:4px}\n" +
  ".ai89ubar{height:8px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:7px}.ai89ubar i{display:block;height:100%;border-radius:5px;transition:width .3s}\n" +
  "html.theme-light .ai89ubar,html.theme-light .ai89bar{background:rgba(0,0,0,.08)}\n" +
  ".ai89h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.ai89h b{font-size:15px}.ai89h .hint{margin:0}\n" +
  ".ai89n{flex:none;width:24px;height:24px;border-radius:7px;background:rgba(20,184,166,.18);color:#2dd4bf;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:700}\n" +
  ".ai89tools{margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.ai89tools label{margin:0;font-size:13px}\n" +
  ".ai89grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}@media(max-width:1250px){.ai89grid{grid-template-columns:repeat(4,minmax(0,1fr))}}\n" +
  ".ai89acc{border:1px solid var(--line2);border-radius:8px;background:var(--card);padding:5px 8px;display:flex;flex-direction:column;gap:4px;cursor:pointer;min-width:0;transition:border-color .15s}\n" +
  ".ai89acc:hover{border-color:rgba(91,140,255,.7)}.ai89acc.on{border-color:#5b8cff;background:#1d3a7a;box-shadow:0 0 0 2px rgba(47,107,255,.3)}.ai89acc.on .ai89t{color:#fff;font-weight:600}\n" +
  ".ai89acc.sel{outline:2px solid #14b8a6;outline-offset:1px}html.theme-light .ai89acc.on{background:#dbe7ff}html.theme-light .ai89acc.on .ai89t{color:#1e3a8a}\n" +
  ".ai89t{display:flex;align-items:center;gap:6px;font-size:12px;white-space:nowrap;min-width:0}.ai89t span{overflow:hidden;text-overflow:ellipsis}\n" +
  ".ai89dot{flex:none;display:inline-block;width:7px;height:7px;border-radius:50%;vertical-align:middle}\n" +
  ".ai89bar{height:3px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}.ai89bar i{display:block;height:100%;border-radius:3px}\n" +
  ".ai89foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}.ai89foot .hint{margin:0;font-size:12px}.ai89lnk{font-size:12.5px;color:#60a5fa}\n" +
  ".ai89add{margin-top:8px}.ai89add .row{margin:0}\n" +
  "#ai89Detail #codexAccts{display:block!important;margin-top:8px}#ai89Detail #codexAccts>.krow{margin:0}\n" +
  ".ai89btns{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}.ai89btns .btn{flex:0 0 auto;width:auto}\n" +
  "#ai89TgBody #tgBox41{margin:0;padding:0;border:0;background:none;box-shadow:none}#ai89TgBody #tgBox41>h2{display:none}\n");
rep("'Đăng nhập các tài khoản ChatGPT (tự xoay vòng theo hạn mức) và chọn mô hình cho việc khó / việc dễ.'",
  "'Các tài khoản ChatGPT (tự xoay vòng theo hạn mức) và Telegram.'");
fs.writeFileSync(f, s);
console.log('ok');
