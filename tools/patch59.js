// fix59: mỗi ngành cài đặt riêng — Tự bình luận / Tự gửi tin / Tối đa khách/ngày / Số ngày quét / Hẹn giờ quét (bằng các tài khoản đã tick)
'use strict';
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'app.html');
let h = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error('match ' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); };

// ---------- 1) bộ đọc cài đặt theo ngành ----------
rep("const autoFlag = k => db.settings[k] === '1';", `// bản 5.90 fix59 (anh chốt 2026-11-05): MỖI NGÀNH cài đặt riêng — Tự bình luận / Tự gửi tin nhắn / Tối đa khách/ngày / Số ngày quét / Hẹn giờ quét.
// Lưu ở P.set59 của ngành. Lần đầu chạy bản này: mọi ngành chép giá trị chung đang dùng (không đổi gì so với trước). Ngành tạo sau lấy giá trị chung gần nhất.
const SET59_KEYS = ['autoComment', 'autoDM', 'autoDaily', 'scanDays'], SET59_DEF = { autoComment: '', autoDM: '', autoDaily: '10', scanDays: '7' };
function uiProf59() { return pfById(wsProf529 || (db.settings.scanProfiles || [])[0] || pfView().id); }
function mig59() {
  if (!db || !db.settings || db.settings.mig59) return;
  for (const P of (db.profiles || [])) { if (!P) continue; P.set59 = P.set59 || {}; for (const k of SET59_KEYS) if (P.set59[k] === undefined) { const g = db.settings[k]; P.set59[k] = g !== undefined && g !== '' ? String(g) : SET59_DEF[k]; } }
  db.settings.mig59 = 1;
}
function pset59(P, k) { mig59(); const s = P && P.set59; if (s && s[k] !== undefined && (s[k] !== '' || k === 'autoComment' || k === 'autoDM')) return String(s[k]); const g = db.settings[k]; return g !== undefined && g !== '' ? String(g) : SET59_DEF[k]; }
function setP59(P, k, v) { if (!P) return; mig59(); P.set59 = P.set59 || {}; P.set59[k] = String(v); db.settings[k] = String(v); /* giá trị chung = lần đặt gần nhất, cho ngành tạo sau */ }
const autoFlag = (k, l) => pset59(l ? profOf(l) : (curPF || uiProf59()), k) === '1';
const autoFlagP59 = (k, pid) => pset59(pfById(pid), k) === '1';
const autoAny59 = k => profiles().some(P => pset59(P, k) === '1');
const dayLim59 = l => Math.min(200, Math.max(1, parseInt(pset59(l ? profOf(l) : uiProf59(), 'autoDaily'), 10) || 10));
const days59 = pid => Math.min(3650, Math.max(1, parseInt(pset59(pfById(pid), 'scanDays'), 10) || 7));`);

// ---------- 2) dùng theo khách (ngành của khách) ----------
rep("(!!l.ib51 && autoFlag('autoComment') && autoFlag('autoDM') && l.status === 'new'", "(!!l.ib51 && autoFlag('autoComment', l) && autoFlag('autoDM', l) && l.status === 'new'");
rep("const autoOn = () => autoFlag('autoComment') || autoFlag('autoDM');", "const autoOn = l => l ? (autoFlag('autoComment', l) || autoFlag('autoDM', l)) : (autoAny59('autoComment') || autoAny59('autoDM'));   // fix59: không truyền khách = có ngành nào đang bật");
rep("const autoNeedCBase = l => autoFlag('autoComment') && l.status", "const autoNeedCBase = l => autoFlag('autoComment', l) && l.status");
rep("const autoNeedD = l => autoFlag('autoDM') && dmNeed45(l)", "const autoNeedD = l => autoFlag('autoDM', l) && dmNeed45(l)");
rep("(isVpsFlagged(l) ? autoFlag('autoDM') : (autoFlag('autoComment') && autoFlag('autoDM')))", "(isVpsFlagged(l) ? autoFlag('autoDM', l) : (autoFlag('autoComment', l) && autoFlag('autoDM', l)))");
rep("        if (autoFlag('autoDM')) {\n          let nBu = 0;", "        if (scanPids.some(pid => autoFlagP59('autoDM', pid))) {   // fix59: theo ngành của lượt quét\n          let nBu = 0;");
// số ngày quét theo ngành của lượt quét
rep("    const maxDays = numIn('scanDays', 7, 1, 3650), ALWAYS = 5, OLD_RUN = 5;", "    const ALWAYS = 5, OLD_RUN = 5;   // fix59: maxDays theo ngành, tính ngay sau khi biết ngành của lượt quét");
rep("    if (!scanPids.length) scanPids.push(profiles()[0].id);\n    scanPidsNow = scanPids.slice();", "    if (!scanPids.length) scanPids.push(profiles()[0].id);\n    const maxDays = Math.max(...scanPids.map(days59));   // bản 5.90 fix59: số ngày quét riêng từng ngành\n    scanPidsNow = scanPids.slice();");
// hàng chờ tự gửi: trần khách/ngày theo ngành của khách
rep("    if (autoDayRec().n >= numIn('autoDaily', 10, 1, 200)) { addLog('nhom', '🤖 Đã đủ ' + autoDayRec().n + ' khách hôm nay, không tự làm thêm.'); autoQueue.length = 0; break; }",
  "    if (autoQueue.every(x => autoDayRec().n >= dayLim59(x))) { addLog('nhom', '🤖 Đã đủ ' + autoDayRec().n + ' khách hôm nay (tối đa theo ngành), không tự làm thêm.'); autoQueue.length = 0; break; }   // fix59");
rep("    const l = autoQueue.splice(wi, 1)[0];\n    if (!autoEligible(l)) { vpsSkipLog86(l); continue; }\n    scanMsg('🤖 Tự ' + [autoFlag('autoComment') && 'bình luận', autoFlag('autoDM') && 'nhắn tin']",
  "    const l = autoQueue.splice(wi, 1)[0];\n    if (autoDayRec().n >= dayLim59(l)) { addLog('nhom', '🤖 Ngành ' + pfShort(profOf(l)) + ' đã đủ ' + dayLim59(l) + ' khách hôm nay: không tự làm cho ' + (l.author || '?') + '.'); continue; }   // fix59\n    if (!autoEligible(l)) { vpsSkipLog86(l); continue; }\n    scanMsg('🤖 Tự ' + [autoFlag('autoComment', l) && 'bình luận', autoFlag('autoDM', l) && 'nhắn tin']");

// ---------- 3) ô Tự bình luận / Tự gửi tin / Tối đa: hiện + lưu theo ngành đang mở ----------
rep(`  $('autoComment').checked = autoFlag('autoComment'); $('autoDM').checked = autoFlag('autoDM');
  if (db.settings.autoDaily) $('autoDaily').value = db.settings.autoDaily;
  const day = autoDayRec(), lim = numIn('autoDaily', 10, 1, 200);
  $('autoInfo').textContent = autoOn()
    ? 'Đang bật: lúc quét, thấy khách từ 80 điểm trở lên là tool tự ' + [autoFlag('autoComment') && 'bình luận', autoFlag('autoDM') && 'nhắn tin'].filter(Boolean).join(' và ') +
      ', mỗi người 1 lần, cách nhau theo ô Giãn cách. Hôm nay đã tự làm ' + day.n + '/' + lim + ' khách.'
    : 'Đang tắt. Bật lên khi anh bận: tool tự bình luận / nhắn tin cho chủ bài đang cần đúng thứ anh cung cấp ngay lúc quét thấy.';`,
`  const P59 = uiProf59(), c59 = pset59(P59, 'autoComment') === '1', d59 = pset59(P59, 'autoDM') === '1';   // bản 5.90 fix59: theo ngành đang mở
  $('autoComment').checked = c59; $('autoDM').checked = d59;
  if (document.activeElement !== $('autoDaily')) $('autoDaily').value = pset59(P59, 'autoDaily');
  const day = autoDayRec(), lim = dayLim59(null), ng59 = 'Ngành ' + pfShort(P59) + ' ';
  $('autoInfo').textContent = (c59 || d59)
    ? ng59 + 'đang bật: lúc quét, thấy khách từ 80 điểm trở lên là tool tự ' + [c59 && 'bình luận', d59 && 'nhắn tin'].filter(Boolean).join(' và ') +
      ', mỗi người 1 lần, cách nhau theo ô Giãn cách. Hôm nay đã tự làm ' + day.n + '/' + lim + ' khách.'
    : ng59 + 'đang tắt. Bật lên khi anh bận: tool tự bình luận / nhắn tin cho chủ bài đang cần đúng thứ anh cung cấp ngay lúc quét thấy.';`);
rep(`  if (e.target.checked && !await ask(id === 'autoComment'
      ? 'Bật TỰ BÌNH LUẬN?\\nLúc quét, tool tự bình luận (gắn thẻ tên) dưới bài của chủ bài đang cần đúng thứ anh cung cấp, bằng tài khoản Facebook trong cửa sổ quét.'
      : 'Bật TỰ GỬI TIN NHẮN?\\nLúc quét, tool tự nhắn Messenger cho chủ bài đang cần đúng thứ anh cung cấp, bằng tài khoản Facebook trong cửa sổ quét.', { ok: 'Bật' })) { e.target.checked = false; return; }
  db.settings[id] = e.target.checked ? '1' : ''; save(); renderAutoBar();
  addLog('caidat', (e.target.checked ? 'Bật ' : 'Tắt ') + (id === 'autoComment' ? 'tự bình luận' : 'tự gửi tin nhắn') + '.');`,
`  const P59 = uiProf59();   // bản 5.90 fix59: chỉ đổi cho ngành đang mở
  if (e.target.checked && !await ask((id === 'autoComment'
      ? 'Bật TỰ BÌNH LUẬN?\\nLúc quét, tool tự bình luận (gắn thẻ tên) dưới bài của chủ bài đang cần đúng thứ anh cung cấp, bằng tài khoản Facebook trong cửa sổ quét.'
      : 'Bật TỰ GỬI TIN NHẮN?\\nLúc quét, tool tự nhắn Messenger cho chủ bài đang cần đúng thứ anh cung cấp, bằng tài khoản Facebook trong cửa sổ quét.') + '\\nChỉ áp dụng cho ngành ' + pfShort(P59) + '.', { ok: 'Bật' })) { e.target.checked = false; return; }
  setP59(P59, id, e.target.checked ? '1' : ''); save(); renderAutoBar();
  addLog('caidat', (e.target.checked ? 'Bật ' : 'Tắt ') + (id === 'autoComment' ? 'tự bình luận' : 'tự gửi tin nhắn') + ' cho ngành ' + pfShort(P59) + '.');`);
rep("$('autoDaily').addEventListener('change', () => { db.settings.autoDaily = String(numIn('autoDaily', 10, 1, 200)); save(); renderAutoBar(); });",
  "$('autoDaily').addEventListener('change', () => { const P59 = uiProf59(), v = String(numIn('autoDaily', 10, 1, 200)); setP59(P59, 'autoDaily', v); save(); renderAutoBar(); addLog('caidat', 'Tối đa tự xử lý ngành ' + pfShort(P59) + ': ' + v + ' khách/ngày.', false); });   // fix59");
// số ngày quét: lưu theo ngành đang mở
rep("$('scanDays').addEventListener('change', () => { const n = parseInt($('scanDays').value, 10); $('scanDays').value = String(isNaN(n) || n < 1 ? 1 : Math.min(n, 3650)); });",
  "$('scanDays').addEventListener('change', () => { const n = parseInt($('scanDays').value, 10); $('scanDays').value = String(isNaN(n) || n < 1 ? 1 : Math.min(n, 3650)); const P59 = uiProf59(); setP59(P59, 'scanDays', $('scanDays').value); save(); addLog('caidat', 'Ngành ' + pfShort(P59) + ': chỉ quét bài trong ' + $('scanDays').value + ' ngày gần đây.', false); });   // fix59: theo ngành");

// ô bình luận tự động: kiểm theo từng ngành
rep("  if (!autoFlag('autoComment')) return '';\n  const ids = (pids && pids.length ? pids : (db.settings.scanProfiles || []).length ? db.settings.scanProfiles : [cmtProf39().id]);\n  const bad = [...new Set(ids)].map(id => profiles().find(p => p.id === id)).filter(P => P && cmtEmpty39(P));",
  "  const ids = (pids && pids.length ? pids : (db.settings.scanProfiles || []).length ? db.settings.scanProfiles : [cmtProf39().id]);\n  const bad = [...new Set(ids)].filter(id => autoFlagP59('autoComment', id)).map(id => profiles().find(p => p.id === id)).filter(P => P && cmtEmpty39(P));   // fix59: chỉ ngành đang bật Tự bình luận");
rep("  if (!autoFlag('autoComment')) { n.innerHTML = 'Đang tắt \"Tự bình luận\"", "  if (!autoFlagP59('autoComment', P.id)) { n.innerHTML = 'Ngành ' + esc(pfShort(P)) + ' đang tắt \"Tự bình luận\"");

// ---------- 4) hẹn giờ quét theo ngành ----------
rep(`      <label style="margin:0">bằng <select id="scanOnceAcc28" style="width:auto"></select></label>`,
  `      <label style="margin:0" id="schedAccLbl59">bằng <select id="scanOnceAcc28" style="width:auto"></select></label>
      <span id="schedAccWrap59" hidden style="margin:0">bằng <b id="schedAccs59"></b> <span class="hint">(các tài khoản đã tick ở "Tài khoản quét")</span></span>`);
rep(`Bản 5.90 fix28: không còn lịch quét hàng ngày. Anh chọn giờ + tài khoản rồi tick "Hẹn quét 1 lần"`, `Bản 5.90 fix59: mỗi ngành hẹn giờ riêng — trong một ngành, tool quét bằng các tài khoản đã tick ở "Tài khoản quét" (chia đều nhóm như nút Bắt đầu quét). Bản 5.90 fix28: không còn lịch quét hàng ngày. Anh chọn giờ + tài khoản rồi tick "Hẹn quét 1 lần"`);
rep("function updSchedInfo560() {\n  const el = $('scanSchedInfo'); if (!el) return;",
  "function updSchedInfo560() {\n  const el = $('scanSchedInfo'); if (!el) return;\n  if ($('schedAccLbl59')) { $('schedAccLbl59').hidden = !!wsProf529; $('schedAccWrap59').hidden = !wsProf529; }\n  if (wsProf529) return updSched59();   // bản 5.90 fix59: đang ở trong 1 ngành -> hẹn giờ riêng của ngành");
rep("function saveSched560() {\n", "function saveSched560() {\n  if (wsProf529) return saveSched59();   // bản 5.90 fix59\n");
rep("// ---------------- Khởi động ----------------\nfunction init41() {", `// ===================== Bản 5.90 fix59: HẸN GIỜ QUÉT RIÊNG TỪNG NGÀNH =====================
// P.sched59 = { at }. Tới giờ: quét các nhóm của ngành (theo lựa chọn lần trước trong hộp Quét nhóm, không có thì tất cả nhóm của ngành)
// bằng các tài khoản ĐANG tick ở "Tài khoản quét" của ngành, chia đều nhóm (như nút Bắt đầu quét). Hẹn 1 lần, chạy xong thì xoá.
// Hẹn giờ đặt qua Agent (hen_gio_quet, 1 tài khoản) vẫn chạy như cũ.
const sched59 = P => (P && P.sched59 && P.sched59.at) ? P.sched59 : null;
function schedGroups59(pid) {
  const accs = scanAccs55(pid); let gs = [];
  if (accs.length) { const p = schedPick28(accs[0]); gs = p.groups.filter(g => profOfGroup529(g) === pid); }
  return gs.length ? gs : groupsOfProf529(pid);
}
function updSched59() {
  const P = pfById(wsProf529), o = sched59(P), el = $('scanSchedInfo'), accs = scanAccs55(P.id);
  $('schedAccs59').textContent = accs.length ? accs.map(accName).join(', ') : '(chưa tick tài khoản nào)';
  $('scanSchedOn').checked = !!o;
  let dayTxt = '';
  if (o) { const d = new Date(o.at), t0 = new Date(); t0.setHours(0, 0, 0, 0); const tm = d.getTime() - t0.getTime() >= 864e5; dayTxt = tm ? 'ngày mai' : 'hôm nay';
    if (document.activeElement !== $('scanSchedTime')) $('scanSchedTime').value = hhmm(o.at); $('scanOnceDay28').value = tm ? '1' : '0'; }
  const others = profiles().filter(x => x.id !== P.id && sched59(x)).map(x => pfShort(x) + ' ' + hhmm(x.sched59.at));
  const g = db.settings.scanOnce28;
  el.textContent = (o ? 'Đã hẹn ngành ' + pfShort(P) + ': ' + hhmm(o.at) + ' ' + dayTxt + ' bằng ' + (accs.length ? accs.map(accName).join(', ') : '(chưa tick tài khoản)') + ' · ' + schedGroups59(P.id).length + ' nhóm' + (o.waitLogged ? ' · đang chờ tài khoản rảnh' : '')
    : 'Ngành ' + pfShort(P) + ' chưa hẹn — tool chỉ quét khi anh bấm Bắt đầu quét.') +
    (others.length ? ' · Ngành khác đã hẹn: ' + others.join(', ') : '') + (g ? ' · Hẹn qua Agent: ' + hhmm(g.at) + ' bằng ' + accName(g.acc) : '');
}
function saveSched59() {
  const P = pfById(wsProf529), on = $('scanSchedOn').checked, t = normT590($('scanSchedTime').value) || '', day = +$('scanOnceDay28').value || 0;
  if (t) db.settings.scanSchedTime = t;
  if (!on) { if (sched59(P)) addLog('caidat', 'Hủy hẹn giờ quét ngành ' + pfShort(P) + '.'); delete P.sched59; save(); updSched59(); return; }
  const at = schedAt28(t, day);
  if (at === null) { $('scanSchedOn').checked = !!sched59(P); toast('Giờ quét chưa đúng dạng giờ:phút (vd 07:00).'); return; }
  if (at <= Date.now()) { $('scanSchedOn').checked = !!sched59(P); toast('Giờ này hôm nay đã qua. Chọn "ngày mai" hoặc giờ muộn hơn.', 6000); return; }
  const accs = scanAccs55(P.id);
  if (!accs.length) { $('scanSchedOn').checked = !!sched59(P); toast('Ngành ' + pfShort(P) + ' chưa tick tài khoản quét nào. Tick ít nhất 1 tài khoản ở "Tài khoản quét" rồi hẹn lại.', 7000); return; }
  const gs = schedGroups59(P.id);
  if (!gs.length) { $('scanSchedOn').checked = !!sched59(P); toast('Ngành ' + pfShort(P) + ' chưa có nhóm nào để quét.', 6000); return; }
  P.sched59 = { at }; save(); updSched59();
  addLog('caidat', 'Hẹn giờ quét ngành ' + pfShort(P) + ' lúc ' + hhmm(at) + (day === 1 ? ' ngày mai' : ' hôm nay') + ' bằng ' + accs.map(accName).join(', ') + ': ' + gs.length + ' nhóm; quét xong thì thôi.');
}
function checkSched59(now) {
  try {
    if (!DESKTOP || !window.__tlkReady || LANE) return false;
    const t = now && now.getTime ? now.getTime() : Date.now();
    let ran = false;
    for (const P of profiles()) {
      const o = sched59(P); if (!o || t < o.at) continue;
      const accs = scanAccs55(P.id);
      if (!accs.length) { addLog('nhom', 'Hẹn giờ quét ngành ' + pfShort(P) + ': không còn tài khoản nào được tick, hủy hẹn.'); delete P.sched59; save(); continue; }
      const busy = a => a === 'main' ? (scanning || sending) : accBusy44(a);
      if (accs.every(busy)) { if (!o.waitLogged) { o.waitLogged = Date.now(); save(); addLog('nhom', 'Hẹn giờ quét ngành ' + pfShort(P) + ' ' + hhmm(o.at) + ': các tài khoản đã tick đang quét / gửi tin — chờ xong rồi tự quét.'); } continue; }
      const gs = schedGroups59(P.id);
      delete P.sched59; save();   // hẹn 1 lần: xoá TRƯỚC khi chạy
      if (!gs.length) { addLog('nhom', 'Hẹn giờ quét ngành ' + pfShort(P) + ': ngành không còn nhóm nào — không quét.'); continue; }
      addLog('nhom', 'Hẹn giờ quét ngành ' + pfShort(P) + ': tới giờ ' + hhmm(o.at) + ', bắt đầu quét ' + gs.length + ' nhóm bằng ' + accs.map(accName).join(', ') + '.');
      if (typeof tgNotify === 'function') tgNotify('scan', '🕒 Hẹn giờ quét ngành ' + pfShort(P) + ': bắt đầu quét ' + gs.length + ' nhóm bằng ' + accs.map(accName).join(', ') + '.');
      startScanMulti55(accs, gs, [P.id], 'hẹn giờ ' + hhmm(o.at));
      ran = true;
    }
    if (ran || wsProf529) try { updSchedInfo560(); } catch (e) {}
    return ran;
  } catch (e) { console.error(e); return false; }
}
// vẽ lại các ô cài đặt theo ngành đang mở (vào / ra ngành, đổi tick tài khoản)
function renderSet59() {
  try { renderAutoBar(); } catch (e) {}
  if ($('scanDays') && document.activeElement !== $('scanDays')) $('scanDays').value = pset59(uiProf59(), 'scanDays');
  try { updSchedInfo560(); } catch (e) {}
}
setInterval(checkSched59, 60000);
setTimeout(() => { try { renderSet59(); } catch (e) {} }, 1600);
// ---------------- Khởi động ----------------
function init41() {`);
// vào / ra ngành, đổi tick tài khoản quét -> vẽ lại
rep("  try { if (typeof renderCmt39 === 'function') renderCmt39(); } catch (e58) {}   // bản 5.90 fix58", "  try { if (typeof renderSet59 === 'function') renderSet59(); } catch (e59) {}   // bản 5.90 fix59: cài đặt riêng của ngành mới\n  try { if (typeof renderCmt39 === 'function') renderCmt39(); } catch (e58) {}   // bản 5.90 fix58");
rep("  renderProfGate529(); renderScanProfRow(); renderProfStrip();\n  try { if (typeof renderCmt39 === 'function') renderCmt39(); } catch (e58) {}\n}", "  renderProfGate529(); renderScanProfRow(); renderProfStrip();\n  try { if (typeof renderSet59 === 'function') renderSet59(); } catch (e59) {}\n  try { if (typeof renderCmt39 === 'function') renderCmt39(); } catch (e58) {}\n}");
rep("  save(); renderProfGate529();\n  addLog('hethong', 'Tài khoản quét ngành \"'", "  save(); renderProfGate529(); try { updSchedInfo560(); } catch (e59) {}\n  addLog('hethong', 'Tài khoản quét ngành \"'");

// ---------- 5) Agent: lệnh cài đặt theo ngành + dòng hướng dẫn ----------
rep("  cau_chao_hang: { mo_ta:", `  cai_dat_nganh: { mo_ta: 'Xem / đổi cài đặt RIÊNG của 1 ngành ở thẻ Quét nhóm (mỗi ngành riêng): tự bình luận, tự nhắn tin, tối đa khách/ngày, số ngày quét, hẹn giờ quét (bằng các tài khoản đã tick ở Tài khoản quét của ngành). tham_so: {nganh: "tên ngành", tu_binh_luan: true/false, tu_nhan_tin: true/false, toi_da: số, so_ngay: số, hen_gio: "HH:MM", ngay: "hom_nay"|"ngay_mai", huy_hen: true}; chỉ {nganh} để xem', outward: true, run: async a => {
    const P = a.nganh ? profiles().find(p => ag35Like(p.name, a.nganh)) : uiProf59();
    if (!P) return 'Không thấy ngành "' + a.nganh + '".';
    const ch = [];
    for (const [k, v, nm] of [['autoComment', a.tu_binh_luan, 'tự bình luận'], ['autoDM', a.tu_nhan_tin, 'tự nhắn tin']]) if (typeof v === 'boolean') { setP59(P, k, v ? '1' : ''); ch.push((v ? 'bật ' : 'tắt ') + nm); }
    if (a.toi_da !== undefined && a.toi_da !== null && a.toi_da !== '') { const n = ag35N(a.toi_da, 1, 200); if (n === null) return 'Số khách tối đa chưa đúng (1–200).'; setP59(P, 'autoDaily', n); ch.push('tối đa ' + n + ' khách/ngày'); }
    if (a.so_ngay !== undefined && a.so_ngay !== null && a.so_ngay !== '') { const n = ag35N(a.so_ngay, 1, 3650); if (n === null) return 'Số ngày quét chưa đúng (tối thiểu 1).'; setP59(P, 'scanDays', n); ch.push('quét bài trong ' + n + ' ngày'); }
    if (a.huy_hen) { if (sched59(P)) { delete P.sched59; ch.push('hủy hẹn giờ quét'); } }
    else if (a.hen_gio) {
      const t = normT590(String(a.hen_gio)); if (!t) return 'Giờ quét chưa đúng (vd 07:00).';
      const accs = scanAccs55(P.id); if (!accs.length) return 'Ngành ' + pfShort(P) + ' chưa tick tài khoản quét nào — anh tick ở ô "Tài khoản quét" trước.';
      let day = a.ngay === 'ngay_mai' ? 1 : 0, at = schedAt28(t, day);
      if (at <= Date.now()) { if (a.ngay === 'hom_nay') return 'Giờ ' + t + ' hôm nay đã qua.'; day = 1; at = schedAt28(t, 1); }
      P.sched59 = { at }; ch.push('hẹn quét ' + t + (day ? ' ngày mai' : ' hôm nay') + ' bằng ' + accs.map(accName).join(', '));
    }
    if (ch.length) { save(); renderSet59(); addLog('caidat', 'Agent đổi cài đặt ngành ' + pfShort(P) + ': ' + ch.join(', ') + '.'); }
    const o = sched59(P);
    return (ch.length ? 'Đã ' + ch.join(', ') + '. ' : '') + 'Ngành ' + pfShort(P) + ': tự bình luận ' + (pset59(P, 'autoComment') === '1' ? 'BẬT' : 'tắt') + ', tự nhắn tin ' + (pset59(P, 'autoDM') === '1' ? 'BẬT' : 'tắt') + ', tối đa ' + pset59(P, 'autoDaily') + ' khách/ngày, quét bài trong ' + pset59(P, 'scanDays') + ' ngày, ' + (o ? 'hẹn quét ' + hhmm(o.at) : 'chưa hẹn giờ quét') + '.';
  } },
  cau_chao_hang: { mo_ta:`);
rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)", "  '- (bản fix59) MỖI NGÀNH CÀI ĐẶT RIÊNG ở thẻ Quét nhóm: Tự bình luận, Tự gửi tin nhắn, Tối đa khách/ngày, Chỉ quét bài trong N ngày, Hẹn giờ quét (tới giờ quét bằng các tài khoản đã tick ở Tài khoản quét của ngành đó, chia đều nhóm). Đổi ngành là các ô hiện cài đặt của ngành đó. Anh nhắn \"ngành BĐS tắt tự nhắn tin\", \"hẹn quét Cloud 7h sáng mai\" thì dùng lệnh cai_dat_nganh (có nganh). Lệnh bat_tu_dong / cai_dat_gui đổi cho ngành đang mở trong tool.\\n' +\n  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");

// nhãn phiên bản
const n0 = (h.match(/\(bản 5\.90 fix58\)\\n/g) || []).length; if (n0 !== 2) throw new Error('version labels ' + n0);
h = h.replace(/\(bản 5\.90 fix58\)\\n/g, '(bản 5.90 fix59)\\n');
fs.writeFileSync(f, h, 'utf8');
console.log('patched ok');
