// fix93 (anh dặn 06/11): Kết nối AI
// 1) khung chi tiết tài khoản ChatGPT (hiện khi bấm 1 ô) có nút "✕ Thu gọn"
// 2) bỏ các ô tick "Tool tự báo sang Telegram": ẩn hết, mặc định bật tất cả; muốn đổi thì nhắn bot (lệnh bao_telegram)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (1) thanh trên của khung chi tiết
rep("'<div id=\"ai89Add\" class=\"ai89add\" hidden></div><div id=\"ai89Detail\"></div>",
  "'<div id=\"ai89Add\" class=\"ai89add\" hidden></div><div id=\"ai89Detail\"><div class=\"ai93bar\" id=\"ai93Bar\" hidden><b id=\"ai93Who\"></b><button type=\"button\" class=\"btn sm\" id=\"ai93Close\">✕ Thu gọn</button></div></div>");
rep("  rows.forEach((el, k) => { el.style.display = ai89Sel && R[k] && R[k].a.id === ai89Sel ? '' : 'none'; });",
  "  rows.forEach((el, k) => { el.style.display = ai89Sel && R[k] && R[k].a.id === ai89Sel ? '' : 'none'; });\n" +
  "  { const sel = ai89Sel && R.find(r => r.a.id === ai89Sel), bar = $('ai93Bar'); if (bar) { bar.hidden = !sel; if (sel) $('ai93Who').textContent = sel.label; } }   // bản 5.90 fix93");
rep("  if (t.closest('#ai89More')) {",
  "  if (t.closest('#ai93Close')) { e.preventDefault(); ai89Sel = null; renderAi89(); return; }   // bản 5.90 fix93: thu gọn chi tiết\n  if (t.closest('#ai89More')) {");
rep("#ai89Detail #codexAccts{display:block!important;margin-top:8px}",
  "#ai89Detail #codexAccts{display:block!important;margin-top:0}\n" +
  ".ai93bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding:6px 10px;border:1px solid var(--line2);border-bottom:none;border-radius:10px 10px 0 0;background:rgba(20,184,166,.08)}.ai93bar b{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  ".ai93bar:not([hidden])+#codexAccts>.krow{border-top-left-radius:0;border-top-right-radius:0}");
// (2) ẩn các ô tick báo Telegram, bật hết 1 lần
rep("#ai89TgBody #tgBox41>h2{display:none}", "#ai89TgBody #tgBox41>h2{display:none}#tgBox41>h3,#tgKinds41{display:none!important}");
rep("{ const rt89 = renderTg41;",
  "setTimeout(() => { try { if (window.__tlkReady !== false && db && db.settings && !db.settings.tgAll93) { db.settings.tgAll93 = true; Object.keys(TG_KINDS).forEach(k => { db.settings['tgN_' + k] = true; }); save(); } } catch (e) {} }, 4000);   // bản 5.90 fix93: mặc định báo tất cả (1 lần)\n{ const rt89 = renderTg41;");
// lệnh bot đổi loại tin báo
rep("  tin_nhan_tu_dong: { mo_ta:",
  "  bao_telegram: { mo_ta: 'Xem / bật / tắt các loại tin tool TỰ BÁO sang Telegram (mặc định bật hết). tham_so: {bat: [\"loai\"], tat: [\"loai\"]}; bỏ trống = xem. loai: khach_moi (khách mới hạng S/A kèm nút Gửi), quet_xong (tóm tắt khi quét xong), xac_minh (Facebook đòi đăng nhập / xác minh / mã PIN), loi_gui (lỗi gửi bình luận / tin nhắn / đăng bài), dang_xong (đăng bài xong), ma_pin (tool tự nhập mã PIN Messenger), tat_ca', run: async a => {   // bản 5.90 fix93\n" +
  "    const M = { khach_moi: 'lead', quet_xong: 'scan', xac_minh: 'alert', loi_gui: 'err', dang_xong: 'post', ma_pin: 'pin' }, ks = n => String(n) === 'tat_ca' || /^(tất cả|tat ca|all)$/i.test(String(n)) ? Object.keys(TG_KINDS) : [M[n] || n].filter(k => TG_KINDS[k]);\n" +
  "    let ch = 0; for (const n of ag35List(a.bat)) for (const k of ks(n)) { db.settings['tgN_' + k] = true; ch++; } for (const n of ag35List(a.tat)) for (const k of ks(n)) { db.settings['tgN_' + k] = false; ch++; }\n" +
  "    if (ch) { save(); addLog('tg', 'Agent đổi loại tin tự báo Telegram.'); }\n" +
  "    return (ch ? 'Đã đổi. ' : '') + 'Tool tự báo Telegram: ' + Object.entries(TG_KINDS).map(([k, t]) => (db.settings['tgN_' + k] !== false ? '✓ ' : '✗ ') + t).join(' · ') + '.';\n" +
  "  } },\n" +
  "  tin_nhan_tu_dong: { mo_ta:");
rep("  '- (bản fix80) TIN NHẮN TỰ ĐỘNG",
  "  '- (bản fix93) Các loại tin tool TỰ BÁO sang Telegram (khách mới S/A, quét xong, Facebook đòi xác minh / PIN, lỗi gửi, đăng xong, tự nhập PIN) mặc định bật hết, không còn ô tick trong tool: anh muốn bật / tắt loại nào thì dùng lệnh bao_telegram.\\n' +\n" +
  "  '- (bản fix80) TIN NHẮN TỰ ĐỘNG");
fs.writeFileSync(f, s);
console.log('ok');
