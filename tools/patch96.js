// fix96 (anh chốt 07/11): Quét nhóm — khách hạng S và A: lấy UID, quét xong TỰ GỬI lên Google Sheet của ngành (qua ứng dụng web Apps Script),
// mỗi hàng: UID · Tên Facebook · Hạng · Ngành · Link bài · Tên nhóm. Mỗi ngành 1 ô đường dẫn riêng (trống = không gửi). Cho gửi trùng giữa các lượt
// (trong 1 lượt mỗi UID 1 hàng). Gửi lỗi -> giữ hàng, lần sau gửi bù, báo Nhật ký + Telegram. Link dạng tên -> UID bằng phiên của Chrome quét.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep('    <div id="dm80"></div>', '    <div id="dm80"></div>\n    <div id="sheet96"></div>');
// gửi khi quét xong (cùng chỗ báo "Quét xong")
rep("    if (typeof tgNotify === 'function') tgNotify('scan', '✅ ' + summary);\n    toast(summary, 6000);",
  "    if (typeof tgNotify === 'function') tgNotify('scan', '✅ ' + summary);\n" +
  "    try { if (typeof sheet96AfterScan === 'function') sheet96AfterScan(scanStartAt, ACC).catch(e => addLog('loi', 'Gửi Google Sheet lỗi: ' + e.message)); } catch (e96) {}   // bản 5.90 fix96\n" +
  "    toast(summary, 6000);");

const CODE = String.raw`
// ===================== Bản 5.90 fix96 (anh chốt 07/11): GỬI UID KHÁCH S/A LÊN GOOGLE SHEET =====================
const SHEET96_CODE = [
  '// Trợ lý Tìm Khách: nhận UID khách S/A và ghi vào trang tính đầu tiên của Sheet này',
  'function doPost(e) {',
  '  var data = JSON.parse((e && e.postData && e.postData.contents) || "{}");',
  '  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];',
  '  if (sh.getLastRow() === 0) sh.appendRow(["UID", "Tên Facebook", "Hạng", "Ngành", "Link bài", "Tên nhóm"]);',
  '  var rows = data.rows || [];',
  '  if (rows.length) {',
  '    var r0 = sh.getLastRow() + 1;',
  '    sh.getRange(r0, 1, rows.length, 1).setNumberFormat("@");',
  '    sh.getRange(r0, 1, rows.length, rows[0].length).setValues(rows);',
  '  }',
  '  return ContentService.createTextOutput(JSON.stringify({ ok: true, n: rows.length })).setMimeType(ContentService.MimeType.JSON);',
  '}',
  'function doGet() {',
  '  return ContentService.createTextOutput(JSON.stringify({ ok: true, n: 0 })).setMimeType(ContentService.MimeType.JSON);',
  '}'].join('\n');
const SHEET96_RE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
function sheet96Cfg(P) { if (!P.sheet96 || typeof P.sheet96 !== 'object') P.sheet96 = { url: '', last: null }; return P.sheet96; }
function sheet96Q(pid) { db.settings.sheet96Q = db.settings.sheet96Q || {}; return (db.settings.sheet96Q[pid] = db.settings.sheet96Q[pid] || []); }
// UID của khách: link dạng số -> có ngay; link dạng tên -> đổi bằng phiên Chrome quét (evalFn); ẩn danh / biệt danh -> không có
async function sheet96Uids(leads, evalFn) {
  const need = new Map();
  for (const l of leads) {
    if (l.uid96) continue;
    if (typeof isAnon === 'function' && isAnon(l.author)) continue;
    const p = typeof h94Parse === 'function' ? h94Parse(l.profileUrl || '') : null; if (!p) continue;
    if (p.uid) l.uid96 = p.uid; else if (evalFn) { if (!need.has(p.slug)) need.set(p.slug, []); need.get(p.slug).push(l); }
  }
  const slugs = [...need.keys()], mine = new Set(accounts41().map(a => String(a.uid || '')).filter(Boolean));
  for (let i = 0; i < slugs.length; i += 10) {
    const part = slugs.slice(i, i + 10); let mp = {};
    try { mp = JSON.parse((await evalFn(H94_RESOLVE_JS(part))) || '{}'); } catch (e) { mp = {}; }
    for (const sl of part) if (mp[sl] && !mine.has(mp[sl])) for (const l of need.get(sl)) l.uid96 = mp[sl];
  }
}
function sheet96Rows(leads, P) {
  const seen = new Set(), rows = [];
  for (const l of leads) { if (!l.uid96 || seen.has(l.uid96)) continue; seen.add(l.uid96); rows.push([String(l.uid96), String(l.author || '').slice(0, 80), String(l.tier || ''), pfShort(P), String(l.postUrl || ''), String(l.group || '').slice(0, 120)]); }
  return rows;
}
async function sheet96Send(pid, rows, why) {
  const P = profiles().find(p => p.id === pid); if (!P) return { err: 'không thấy ngành' };
  const cfg = sheet96Cfg(P); if (!SHEET96_RE.test(cfg.url || '')) return { err: 'ngành chưa có đường dẫn Apps Script' };
  const Q = sheet96Q(pid), all = Q.concat(rows);
  if (!all.length) return { n: 0 };
  const r = await api('/api/sheet96', JSON.stringify({ url: cfg.url, rows: all })).catch(e => ({ ok: false, error: e.message }));
  if (r && r.ok) {
    Q.length = 0; cfg.last = { at: Date.now(), n: all.length, err: '' }; save();
    addLog('nhom', 'Google Sheet ngành ' + pfShort(P) + ': đã gửi ' + all.length + ' hàng UID khách S/A' + (why ? ' (' + why + ')' : '') + '.');
    try { renderSheet96(); } catch (e) {}
    return { n: all.length };
  }
  const err = (r && r.error) || 'lỗi không rõ';
  if (rows.length) { Q.push(...rows); if (Q.length > 5000) Q.splice(0, Q.length - 5000); }
  cfg.last = { at: Date.now(), n: 0, err }; save();
  addLog('loi', 'Google Sheet ngành ' + pfShort(P) + ': chưa gửi được ' + all.length + ' hàng (' + err + '). Tool giữ lại, lần sau gửi bù.');
  try { tgNotify('err', '❌ Chưa gửi được UID khách S/A lên Google Sheet ngành ' + pfShort(P) + ': ' + err); } catch (e) {}
  try { renderSheet96(); } catch (e) {}
  return { err };
}
// quét xong: khách S/A tìm được trong lượt này (của tài khoản này), chia theo ngành, gửi
async function sheet96AfterScan(t0, acc) {
  const L = (db.leads || []).filter(l => (l.createdAt || 0) >= t0 && leadAcc(l) === acc && (l.tier === 'S' || l.tier === 'A'));
  const by = {}; for (const l of L) (by[l.prof] = by[l.prof] || []).push(l);
  for (const pid of Object.keys(by)) {
    const P = profiles().find(p => p.id === pid); if (!P || !SHEET96_RE.test(sheet96Cfg(P).url || '')) continue;
    await sheet96Uids(by[pid], js => api('/api/cdp/eval', js).then(r => r.ok ? r.value : '').catch(() => ''));
    save();
    const rows = sheet96Rows(by[pid], P), miss = by[pid].length - by[pid].filter(l => l.uid96).length;
    if (miss) addLog('nhom', 'Google Sheet ngành ' + pfShort(P) + ': ' + miss + ' khách S/A không lấy được UID (ẩn danh / biệt danh trong nhóm / không đổi được link tên).');
    await sheet96Send(pid, rows, 'quét xong');
  }
}
// ---- giao diện (thẻ Quét nhóm, ngay dưới hộp Tin nhắn tự động) ----
let sheet96Help = false;
function renderSheet96() {
  const el = $('sheet96'); if (!el) return;
  const P = cmtProf39(); if (!P) return;
  if (document.activeElement && document.activeElement.id === 'sheet96Url' && el.dataset.pid === P.id) return;
  el.dataset.pid = P.id; const cfg = sheet96Cfg(P), q = sheet96Q(P.id).length, ok = SHEET96_RE.test(cfg.url || ''), last = cfg.last;
  el.innerHTML = '<div style="margin-top:10px;padding:10px 12px;border:1px solid var(--line,#2a3550);border-radius:10px">' +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px"><b>📄 Gửi UID khách S/A lên Google Sheet</b><span class="hint">ngành ' + esc(pfShort(P)) + ' · quét xong tool tự gửi · mỗi hàng: UID, tên Facebook, hạng, ngành, link bài, tên nhóm</span></div>' +
    '<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><input type="text" id="sheet96Url" placeholder="Dán đường dẫn ứng dụng web Apps Script: https://script.google.com/macros/s/…/exec" value="' + esc(cfg.url || '') + '" style="flex:1 1 380px;min-width:0">' +
    '<button class="btn sm" type="button" data-sheet96="code">📋 Chép mã Apps Script</button><button class="btn sm" type="button" data-sheet96="help">' + (sheet96Help ? '▴ Ẩn hướng dẫn' : 'ⓘ Hướng dẫn') + '</button></div>' +
    (sheet96Help ? '<ol class="hint" style="margin:8px 0 0 18px;padding:0;line-height:1.6"><li>Mở Google Sheet của ngành này › menu <b>Tiện ích mở rộng › Apps Script</b>.</li><li>Xóa hết chữ có sẵn, dán mã vừa chép (nút 📋), bấm 💾 Lưu.</li><li>Bấm <b>Triển khai › Tùy chọn triển khai mới</b> › loại <b>Ứng dụng web</b> · Thực thi với tư cách: <b>Tôi</b> · Người có quyền truy cập: <b>Bất kỳ ai</b> › Triển khai (lần đầu Google hỏi cấp quyền: chọn tài khoản › Nâng cao › Cho phép).</li><li>Chép <b>URL ứng dụng web</b> (đuôi /exec) dán vào ô trên, bấm <b>Gửi thử</b>.</li></ol>' : '') +
    '<div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button class="btn sm" type="button" data-sheet96="test"' + (ok ? '' : ' disabled') + '>Gửi thử</button><button class="btn sm" type="button" data-sheet96="all"' + (ok ? '' : ' disabled') + '>Gửi lại tất cả khách S/A</button>' +
    '<span class="hint" style="margin:0">' + (!cfg.url ? 'Chưa có đường dẫn: ngành này chưa gửi Google Sheet.' : !ok ? '<span style="color:#ffb84d">⚠ Đường dẫn chưa đúng (cần dạng https://script.google.com/macros/s/…/exec).</span>' :
      last ? (last.err ? '<span style="color:#f87171">⚠ Lần gửi ' + new Date(last.at).toLocaleString('vi-VN') + ' lỗi: ' + esc(String(last.err).slice(0, 140)) + '</span>' : '✓ Lần gửi gần nhất: ' + last.n + ' hàng lúc ' + new Date(last.at).toLocaleString('vi-VN')) : 'Đã nối: quét xong tool tự gửi.') +
      (q ? ' · <b>' + q + '</b> hàng chờ gửi bù' : '') + '</span></div></div>';
}
document.addEventListener('change', e => {
  const t = e.target; if (!t || t.id !== 'sheet96Url') return;
  const P = profiles().find(p => p.id === ($('sheet96') || {}).dataset.pid); if (!P) return;
  const v = String(t.value || '').trim(); sheet96Cfg(P).url = v; save(); renderSheet96();
  addLog('caidat', 'Google Sheet ngành ' + pfShort(P) + ': ' + (v ? 'đặt đường dẫn Apps Script' + (SHEET96_RE.test(v) ? '' : ' (chưa đúng dạng)') : 'bỏ đường dẫn') + '.');
});
document.addEventListener('click', async e => {
  const b = e.target && e.target.closest && e.target.closest('[data-sheet96]'); if (!b) return; e.preventDefault();
  const P = profiles().find(p => p.id === ($('sheet96') || {}).dataset.pid); if (!P) return; const k = b.dataset.sheet96;
  if (k === 'help') { sheet96Help = !sheet96Help; renderSheet96(); return; }
  if (k === 'code') { try { await navigator.clipboard.writeText(SHEET96_CODE); toast('Đã chép mã Apps Script. Mở Google Sheet › Tiện ích mở rộng › Apps Script, dán vào rồi Triển khai (xem ⓘ Hướng dẫn).', 9000); } catch (er) { toast('Không chép được, anh bấm ⓘ Hướng dẫn rồi chép tay.'); } return; }
  if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  b.disabled = true;
  try {
    if (k === 'test') { const r = await sheet96Send(P.id, [['TEST', 'Gửi thử từ Trợ lý Tìm Khách', '', pfShort(P), '', new Date().toLocaleString('vi-VN')]], 'gửi thử'); toast(r.err ? 'Gửi thử lỗi: ' + r.err : '✓ Đã gửi thử ' + r.n + ' hàng: mở Google Sheet xem hàng TEST.', 8000); }
    if (k === 'all') {
      const L = (db.leads || []).filter(l => l.prof === P.id && (l.tier === 'S' || l.tier === 'A'));
      if (!L.length) { toast('Ngành này chưa có khách S/A nào.'); return; }
      toast('Đang lấy UID ' + L.length + ' khách S/A...', 5000);
      await sheet96Uids(L, js => api('/api/cdp/eval', js).then(r => r.ok ? r.value : '').catch(() => '')); save();
      const rows = sheet96Rows(L, P), r = await sheet96Send(P.id, rows, 'anh bấm gửi lại tất cả');
      toast(r.err ? 'Gửi lỗi: ' + r.err : '✓ Đã gửi ' + r.n + ' hàng (' + (L.length - rows.length) + ' khách không có UID / trùng).', 9000);
    }
  } finally { b.disabled = false; }
});
{ const rc96 = renderCmt39; renderCmt39 = function () { rc96.apply(this, arguments); try { renderSheet96(); } catch (e) {} }; }
setTimeout(() => { try { renderSheet96(); } catch (e) {} }, 1700);
`;
rep("setTimeout(() => { try { renderDm80(); } catch (e) { /* chưa có dữ liệu */ } }, 1600);\n",
  "setTimeout(() => { try { renderDm80(); } catch (e) { /* chưa có dữ liệu */ } }, 1600);\n" + CODE);
// CSS: theo chuẩn ô
rep("#cmt39>div,#dm80>div{", "#cmt39>div,#dm80>div,#sheet96>div{");
// Agent
rep("  bao_telegram: { mo_ta:",
  "  gui_sheet: { mo_ta: 'Google Sheet nhận UID khách S/A của 1 ngành (quét xong tool tự gửi: UID, tên Facebook, hạng, ngành, link bài, tên nhóm). tham_so: {nganh: \"tên ngành\", link: \"https://script.google.com/macros/s/.../exec\" để đặt / \"\" để bỏ, gui_thu: true để gửi 1 hàng TEST, gui_lai: true để gửi lại tất cả khách S/A của ngành}; chỉ {nganh} để xem.', outward: true, run: async a => {   // bản 5.90 fix96\n" +
  "    const P = a.nganh ? profiles().find(p => ag35Like(p.name, a.nganh)) : cmtProf39(); if (!P) return 'Không thấy ngành \"' + a.nganh + '\".'; const cfg = sheet96Cfg(P);\n" +
  "    if (a.link !== undefined) { const v = String(a.link || '').trim(); if (v && !SHEET96_RE.test(v)) return 'Đường dẫn chưa đúng: cần đường dẫn ứng dụng web Apps Script dạng https://script.google.com/macros/s/.../exec (không phải link trang tính).'; cfg.url = v; save(); try { renderSheet96(); } catch (e) {} }\n" +
  "    let m = '';\n" +
  "    if (a.gui_thu) { const r = await sheet96Send(P.id, [['TEST', 'Gửi thử từ Trợ lý Tìm Khách', '', pfShort(P), '', new Date().toLocaleString('vi-VN')]], 'gửi thử'); m += r.err ? ' Gửi thử lỗi: ' + r.err + '.' : ' Đã gửi thử 1 hàng.'; }\n" +
  "    if (a.gui_lai) { const L = (db.leads || []).filter(l => l.prof === P.id && (l.tier === 'S' || l.tier === 'A')); await sheet96Uids(L, js => api('/api/cdp/eval', js).then(r => r.ok ? r.value : '').catch(() => '')); save(); const r = await sheet96Send(P.id, sheet96Rows(L, P), 'agent gửi lại'); m += r.err ? ' Gửi lại lỗi: ' + r.err + '.' : ' Đã gửi lại ' + r.n + ' hàng.'; }\n" +
  "    return 'Google Sheet ngành ' + pfShort(P) + ': ' + (cfg.url ? 'đã nối' : 'chưa có đường dẫn') + (cfg.last ? (cfg.last.err ? ', lần gửi gần nhất lỗi (' + cfg.last.err + ')' : ', lần gửi gần nhất ' + cfg.last.n + ' hàng') : '') + '.' + m;\n" +
  "  } },\n" +
  "  bao_telegram: { mo_ta:");
rep("  '- (bản fix93) Các loại tin tool TỰ BÁO sang Telegram",
  "  '- (bản fix96) GOOGLE SHEET (thẻ Quét nhóm, theo ngành): dán đường dẫn ứng dụng web Apps Script; quét xong tool tự lấy UID khách hạng S và A, gửi mỗi khách 1 hàng (UID, tên Facebook, hạng, ngành, link bài, tên nhóm); gửi lỗi thì giữ lại gửi bù. Xem / đặt link / gửi thử / gửi lại: lệnh gui_sheet.\\n' +\n" +
  "  '- (bản fix93) Các loại tin tool TỰ BÁO sang Telegram");
fs.writeFileSync(f, s);
console.log('ok');
