// fix185 (mục 95 đợt 2, anh "build đợt 2" 08/12): chốt cọc — đơn đặt phòng, giữ chỗ, chống trùng phòng, bill -> Telegram, xác nhận / hủy + sheet chuẩn
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const M = fs.readFileSync(path.join(__dirname, 'm185.js'), 'utf8');
if (M.includes('</script')) throw new Error('m185 có </script');
// 1. cài đặt mặc định: quy trình chốt phòng + chốt cọc
rep("faq: '', policies: '', notes: '' },", "faq: '', policies: '', notes: '', proc: '' },");
rep("sheet: '', useCal: false, markup:", "dep: dep185Def(), sheet: '', useCal: false, markup:");
rep("c.kb = Object.assign(d.kb, c.kb || {});", "c.kb = Object.assign(d.kb, c.kb || {}); c.dep = Object.assign(d.dep, c.dep || {});");
rep("'Lưu ý thêm (dán quy trình chốt phòng vào đây)'", "'Lưu ý thêm'");
// 2. lời dặn AI: lịch trừ chỗ khách khác đang giữ, quy trình chốt phòng, mục booking
rep("async function kb184(c) {", "async function kb184(c, ch) {");
rep("const t = calText184(c, d, cal184.at || Date.now()); if (t) out += AVAIL184 + ", "const t = calText184(c, holdData185(d, ch && ch.id), cal184.at || Date.now()); if (t) out += (bkOn185(c) ? AVAIL185() : AVAIL184) + ");
rep(String.raw`+ '\n</lich_phong_trong>\n\n'; } }`, String.raw`+ '\n</lich_phong_trong>\n\n' + (bkOn185(c) ? PROCESS185 + '\n\n<quy_trinh_chot_phong>\n' + String(c.kb.proc).replace(/<\/?quy_trinh_chot_phong>/gi, '').trim().slice(0, 12000) + '\n</quy_trinh_chot_phong>\n\n' : ''); } }`);
rep("await kb184(c);", "await kb184(c, ch);");
rep(`"handoff_reason": "lý do ngắn cho chủ shop (rỗng nếu không chuyển)"}';`, `"handoff_reason": "lý do ngắn cho chủ shop (rỗng nếu không chuyển)"' + (bkOn185(c) ? BKJSON185 : '') + '}';`);
rep("return { intent, reply, handoff, why:", "return { booking: bkOn185(c) ? bkNorm185(j.booking) : null, intent, reply, handoff, why:");
// 3. vòng trả lời: ảnh bill khi đang chờ cọc; chống trùng phòng trước khi gửi số tài khoản; ghi nhớ đơn
rep("  const nonText = pend.filter(h => h.k !== 'text' && h.k !== 'sticker');", "  if (await bill185(c, ch, tab, pend)) { save(); return 'bill'; }   // bản 5.90 fix185\n  const nonText = pend.filter(h => h.k !== 'text' && h.k !== 'sticker');");
rep("  ch.lastAi = { intent: res.intent, conf: res.conf, at: Date.now(), ms: res.ms };", "  ch.lastAi = { intent: res.intent, conf: res.conf, at: Date.now(), ms: res.ms };\n  if (res.booking) { res = await dbl185(c, ch, res); bkMerge185(ch, res.booking); }   // bản 5.90 fix185");
// 4. Chat thử: cũng chạy chống trùng + hiện đơn
rep("try { const r = await ai184Reply(ar184Cfg(ar184Acc), ar184Test);", "try { let r = await ai184Reply(ar184Cfg(ar184Acc), ar184Test); if (r.booking) { r = await dbl185(ar184Cfg(ar184Acc), ar184Test, r); bkMerge185(ar184Test, r.booking); }");
rep("+ ' giây' + (split184(r.reply)", "+ ' giây' + bkInfo185(r) + (split184(r.reply)");
// 5. thẻ "Chốt phòng và đặt cọc" trên trang
rep(`'<div class="card"><h3 style="margin-top:0">🧪 Chat thử`, `dep185Html() + '<div class="card"><h3 style="margin-top:0">🧪 Chat thử`);
// 6. module
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn', M + '\n// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');
// 7. lệnh Agent
rep('  gui_sheet: { mo_ta: ',
  "  coc_phong: { mo_ta: 'Đơn cọc phòng từ tự trả lời Messenger (khách gửi bill). tham_so: {khach: \"tên Facebook khách\", viec: \"da_nhan\" (tiền đã về -> nhắn khách xác nhận + tô đỏ sheet chuẩn) | \"chua_nhan\" (chưa thấy tiền, không nhắn khách) | \"huy\" (khách hủy -> gỡ ô đỏ, không nhắn khách)}; không tham số = xem các đơn cọc gần đây.', outward: true, run: async a => {   // bản 5.90 fix185\n" +
  "    const L = bills185('');\n" +
  "    if (!a.khach) { if (!L.length) return 'Chưa có đơn cọc nào.'; return L.slice(0, 12).map(({ ch, b }) => (ch.name || '?') + ' — ' + b.ref + ', ' + ((b.bk && (b.bk.unit_name || b.bk.unit_code)) || 'căn ?') + ', nhận phòng ' + ((b.bk && b.bk.checkin) || '?') + ': ' + (BILL185_VI[b.status] || b.status)).join('\\n'); }\n" +
  "    const M = L.filter(({ ch, b }) => ag35Like(ch.name || '', a.khach) || b.ref === String(a.khach).trim().toUpperCase());\n" +
  "    if (!M.length) return 'Không thấy đơn cọc của \"' + a.khach + '\".';\n" +
  "    const v = String(a.viec || ''), op = /huy|hủy/i.test(v) ? 'hy' : /chua|chưa|khong|không/i.test(v) ? 'no' : /nhan|nhận|ok|ve|về/i.test(v) ? 'ok' : '';\n" +
  "    const x = op === 'hy' ? M.find(({ b }) => b.status !== 'cancelled') : M.find(({ b }) => b.status === 'waiting');\n" +
  "    if (!op || !x) return M.slice(0, 5).map(({ ch, b }) => (ch.name || '?') + ' — ' + b.ref + ': ' + (BILL185_VI[b.status] || b.status)).join('\\n') + (op ? '\\n(Không có đơn phù hợp để làm việc này.)' : '');\n" +
  "    return await bill185Act('ar185:' + op + ':' + x.b.id, 'agent');\n" +
  "  } },\n" +
  '  gui_sheet: { mo_ta: ');
// 8. hướng dẫn + phiên bản
rep("  '- (bản fix184) ", "  '- (bản fix185) Tự trả lời tin nhắn — chốt cọc: dán \"Quy trình chốt phòng\" + tick Dùng lịch phòng thì AI tư vấn tới bước gửi số tài khoản; trước đó tool đọc lại lịch, căn đã có khách / khách khác đang giữ chỗ thì AI mời căn khác (chống trùng phòng). Khách gửi ảnh bill -> tool chụp gửi Telegram kèm nút Đã nhận tiền / Chưa thấy tiền; Đã nhận tiền -> nhắn khách xác nhận + tô đỏ căn trên sheet chuẩn. Lệnh coc_phong.\\n' +\n  '- (bản fix184) ");
rep("ver: 'bản 5.90 fix184'", "ver: 'bản 5.90 fix185'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix184)' + bs + 'n', b = '(bản 5.90 fix185)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.184.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.184.0').join('5.90.185.0')); }
console.log('patch185 OK');
