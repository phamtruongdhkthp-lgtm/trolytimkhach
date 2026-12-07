// fix184 (mục 95 đợt 1, anh chốt 08/12): Tự trả lời tin nhắn Facebook cá nhân — chèn module m184.js, nút menu, Hôm nay "Cần anh xử lý", lệnh Agent, hướng dẫn, phiên bản
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const M = fs.readFileSync(path.join(__dirname, 'm184.js'), 'utf8');
if (M.includes('</script')) throw new Error('m184 có </script');
// 1. module
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn', M + '\n// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');
// 2. nút menu sau "Công cụ"
const NAV_A = '<span class="nav-txt"><b>Công cụ</b><small>UID, tương tác, SĐT, viết bài</small></span>\n      </button>\n';
rep(NAV_A, NAV_A +
  '      <button class="nav-item" data-tab="traloi184">\n' +
  '        <span class="nav-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg></span>\n' +
  '        <span class="nav-txt"><b>Tự trả lời tin nhắn</b><small>Messenger: AI trả lời như anh</small></span>\n' +
  '      </button>\n');
rep("lab('CÔNG CỤ'), ti('congcu'), lab('HỆ THỐNG')", "lab('CÔNG CỤ'), ti('congcu'), g('traloi184'), lab('HỆ THỐNG')");
// 2b. đồng bộ: máy chủ chưa nhận loại "ar"/"chat" (chưa cập nhật) -> bỏ qua 2 loại này, các mục khác vẫn đồng bộ bình thường
rep("    await cl166Api('/api/sync/push', { items: b.map(x => ({ k: x.k, id: x.id, d: x.d })) });\n    for (const x of b) {",
  "    let b2 = cl166.skip184 ? b.filter(x => !cl166.skip184.has(x.k)) : b;   // bản 5.90 fix184\n" +
  "    try { if (b2.length) await cl166Api('/api/sync/push', { items: b2.map(x => ({ k: x.k, id: x.id, d: x.d })) }); }\n" +
  "    catch (e) { if (!/Mục không hợp lệ: (ar|chat)\\//.test(String((e && e.message) || e))) throw e;\n" +
  "      cl166.skip184 = new Set(['ar', 'chat']); addLog('dulieu', 'Đồng bộ: máy chủ chưa cập nhật nên tạm chưa đồng bộ cài đặt Tự trả lời tin nhắn giữa các máy (bình thường, không phải lỗi — các dữ liệu khác vẫn đồng bộ).');\n" +
  "      b2 = b.filter(x => !cl166.skip184.has(x.k)); if (b2.length) await cl166Api('/api/sync/push', { items: b2.map(x => ({ k: x.k, id: x.id, d: x.d })) }); }\n" +
  "    for (const x of b2) {");
// 3. Hôm nay — Cần anh xử lý
rep("  let bars = []; try { bars = (renderProgStack83.last || []).filter(x => !x.done77); } catch (e) {}\n  const kind = { scan: 'Quét',",
  "  try { for (const x of ar184TodoList()) todo.push(it(x.cls, x.ic, x.txt, x.btn)); } catch (e) { /* bản 5.90 fix184: tin nhắn cần anh xử lý */ }\n" +
  "  let bars = []; try { bars = (renderProgStack83.last || []).filter(x => !x.done77); } catch (e) {}\n  const kind = { scan: 'Quét',");
// 4. lệnh Agent
rep('  gui_sheet: { mo_ta: ',
  "  tu_tra_loi: { mo_ta: 'Tự trả lời tin nhắn Messenger Facebook cá nhân bằng AI (theo kho tài liệu + lịch phòng của từng tài khoản). tham_so: {tai_khoan: \"tên tài khoản\", bat: true/false, che_do: \"goi_y\" (AI soạn, anh bấm Gửi) | \"tu_gui\" (AI tự gửi)}; không tham số = xem tình trạng.', outward: true, run: async a => {   // bản 5.90 fix184\n" +
  "    const A = accounts41(); let L = A;\n" +
  "    if (a.tai_khoan) { L = A.filter(x => ag35Like(x.name, a.tai_khoan) || x.id === String(a.tai_khoan) || x.uid === String(a.tai_khoan)); if (!L.length) return 'Không thấy tài khoản \"' + a.tai_khoan + '\".'; }\n" +
  "    const ch = [];\n" +
  "    if (a.bat !== undefined || a.che_do) { if (!a.tai_khoan && L.length > 1) return 'Anh nói rõ tài khoản nào (có ' + L.length + ' tài khoản).';\n" +
  "      const c = ar184Cfg(L[0].id);\n" +
  "      if (a.che_do) { const m = /tu/.test(String(a.che_do)) && !/goi/.test(String(a.che_do)) ? 'tu' : 'goiy'; if (c.mode !== m) { c.mode = m; ch.push('đổi sang chế độ ' + (m === 'tu' ? 'Tự gửi' : 'Gợi ý')); } }\n" +
  "      if (a.bat !== undefined) { const on = !!a.bat && a.bat !== 'false'; if (on && !mine184(c) && c.on) return 'Tài khoản này đang tự trả lời ở máy \"' + (c.hostName || 'khác') + '\" — vào trang Tự trả lời tin nhắn bấm \"Chuyển về máy này\" nếu muốn.';\n" +
  "        if (on !== !!c.on) { c.on = on; if (on) { c.host = mid184(); c.hostName = host184(); ar184.last[c.id] = 0; } ch.push(on ? 'bật tự trả lời' : 'tắt tự trả lời'); } }\n" +
  "      if (ch.length) { c.at = Date.now(); save(); addLog('traloi', 'Agent: tự trả lời tin nhắn ' + accName(c.id) + ' — ' + ch.join(', ') + '.'); try { renderAr184(); } catch (e) { /* chưa mở trang */ } } }\n" +
  "    const lines = L.map(x => { const c = ar184Cfg(x.id, false); const S = ar184.st[x.id]; return accName(x.id) + ': ' + (c && c.on ? 'BẬT (' + (c.mode === 'tu' ? 'Tự gửi' : 'Gợi ý') + ', ' + c.from + '–' + c.to + (mine184(c) ? '' : ', chạy ở máy ' + (c.hostName || 'khác')) + ')' : 'tắt') + (S && S.msg ? ' — ' + S.msg : ''); });\n" +
  "    const wait = ch184L().filter(c => c && L.some(x => x.id === c.acct) && ((c.todo && c.todo.open) || c.sug)).length;\n" +
  "    return (ch.length ? 'Đã ' + ch.join(', ') + '. ' : '') + lines.join('\\n') + (wait ? '\\n' + wait + ' đoạn chat chờ anh xử lý (xem trang Hôm nay).' : '');\n" +
  "  } },\n" +
  '  gui_sheet: { mo_ta: ');
// 5. hướng dẫn + phiên bản
rep("  '- (bản fix183) ", "  '- (bản fix184) Tự trả lời tin nhắn Messenger Facebook cá nhân (menu \"Tự trả lời tin nhắn\"): mỗi tài khoản có kho tài liệu riêng, chế độ Gợi ý (AI soạn, anh bấm Gửi trên tool/Telegram) hoặc Tự gửi; đọc lịch phòng sheet chuẩn + Google Sheet số liệu; hồ sơ khách; Chat thử; tin cần anh xử lý hiện ở Hôm nay. Lệnh tu_tra_loi.\\n' +\n  '- (bản fix183) ");
rep("ver: 'bản 5.90 fix183'", "ver: 'bản 5.90 fix184'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix183)' + bs + 'n', b = '(bản 5.90 fix184)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.183.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.183.0').join('5.90.184.0')); }
console.log('patch184 OK');
