// fix186 (mục 95 đợt 3, anh "build đợt 3" 08/12): trả lời bù khi mở tool, báo cáo sáng Telegram, nhắc khách trước ngày nhận phòng, nhắn lại khách im, Dạy AI
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const M = fs.readFileSync(path.join(__dirname, 'm186.js'), 'utf8');
if (M.includes('</script')) throw new Error('m186 có </script');
// 1. cài đặt mặc định
rep("host: '', hostName: '', at: 0 });", "host: '', hostName: '', at: 0, cu186: true, rep186: { on: true, h: 8 }, rem186: { on: true, tpl: REM186_DEF }, fu186: 3 });");
rep("c.dep = Object.assign(d.dep, c.dep || {});", "c.dep = Object.assign(d.dep, c.dep || {}); c.rep186 = Object.assign(d.rep186, c.rep186 || {}); c.rem186 = Object.assign(d.rem186, c.rem186 || {});");
rep("if (/^(maxDay|markup\\.|tet\\.)/.test(p))", "if (/^(maxDay|markup\\.|tet\\.|rep186\\.h|fu186)/.test(p))");
// 2. trả lời bù: đoạn chat trong hàng chờ trả lời bù tính giờ tin khách theo vạch giờ Messenger như lần đầu thấy; quá 7 ngày thì bỏ qua (không báo)
rep("  if (m.first && lastSep) for (const h of pend) h.at = lastSep;", "  if ((m.first || x.cu186) && lastSep) for (const h of pend) if (m.first || !h.at || lastSep < h.at) h.at = lastSep;");
rep("  if (m.first && lastSep && now - lastSep > (c.catchupH || 12) * 3600e3)",
  "  if ((m.first || x.cu186) && lastSep && now - lastSep > 7 * 864e5) { ch.doneKey = key; save(); return 'old7'; }   // bản 5.90 fix186\n  if ((m.first || x.cu186) && lastSep && now - lastSep > (c.catchupH || 12) * 3600e3)");
rep("  S.read = Date.now(); S.nList = list.length;", "  S.read = Date.now(); S.nList = list.length; S.list = list; S.listAt = Date.now();");
// 3. số liệu cho báo cáo sáng
rep("ch.lastAi = { intent: res.intent, conf: res.conf, at: Date.now(), ms: res.ms };", "ch.lastAi = { intent: res.intent, conf: res.conf, at: Date.now(), ms: res.ms }; try { st186(acct, ch, res); } catch (e) { /* bỏ qua */ }");
// 4. thẻ cài đặt + nút Dạy AI ở Hôm nay
rep(`dep185Html() + '<div class="card"><h3 style="margin-top:0">🧪 Chat thử`, `dep185Html() + h186Html() + '<div class="card"><h3 style="margin-top:0">🧪 Chat thử`);
rep(`data-goto41="traloi184">Xem</button><button type="button" class="btn sm pri" data-ar184act="ar184:d:' + esc(ch.id)`,
  `data-goto41="traloi184">Xem</button>' + (canTeach186(ch) ? '<button type="button" class="btn sm" data-t186="' + esc(ch.id) + '">📝 Dạy AI</button>' : '') + '<button type="button" class="btn sm pri" data-ar184act="ar184:d:' + esc(ch.id)`);
// 5. module
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn', M + '\n// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');
// 6. lệnh Agent
rep('  coc_phong: { mo_ta: ',
  "  day_ai: { mo_ta: 'Dạy AI tự trả lời tin nhắn câu nó chưa trả lời được: thêm Hỏi/Đáp vào \"Câu hỏi thường gặp\" của tài khoản. tham_so: {khach: \"tên Facebook khách có câu AI chuyển anh\", dap: \"câu trả lời đúng\", hoi: \"(không bắt buộc) câu hỏi viết gọn lại\"}; không tham số = xem các câu đang chờ dạy.', run: async a => {   // bản 5.90 fix186\n" +
  "    const L = ch184L().filter(canTeach186);\n" +
  "    if (!a.khach) return L.length ? L.slice(0, 10).map(ch => (ch.name || '?') + ' (' + accName(ch.acct) + '): \"' + String((ch.todo && ch.todo.q) || '').replace(/\\s+/g, ' ').slice(0, 120) + '\" — ' + (ch.todo.why || '')).join('\\n') : 'Không có câu nào đang chờ dạy AI.';\n" +
  "    const ch = L.find(x => ag35Like(x.name || '', a.khach)); if (!ch) return 'Không thấy câu chờ dạy của khách \"' + a.khach + '\".';\n" +
  "    if (!a.dap) return 'Khách ' + (ch.name || '?') + ' hỏi: \"' + String((ch.todo && ch.todo.q) || '') + '\". Anh nói câu trả lời đúng để em thêm vào kho.';\n" +
  "    return teach186(ch, a.hoi || (ch.todo && ch.todo.q) || '', a.dap);\n" +
  "  } },\n" +
  "  bao_cao_tin_nhan: { mo_ta: 'Báo cáo tự trả lời tin nhắn (như báo cáo sáng): khách hôm qua, lượt hỏi giá, bill cọc, khách nhận phòng hôm nay / ngày mai, việc chờ anh. tham_so: {tai_khoan: \"tên tài khoản\" (không bắt buộc)}.', run: async a => {   // bản 5.90 fix186\n" +
  "    let L = ar184L().filter(c => c && c.on); if (a.tai_khoan) L = accounts41().filter(x => ag35Like(x.name, a.tai_khoan) || x.id === String(a.tai_khoan)).map(x => ar184Cfg(x.id));\n" +
  "    if (!L.length) return a.tai_khoan ? 'Không thấy tài khoản \"' + a.tai_khoan + '\".' : 'Chưa bật tự trả lời tin nhắn cho tài khoản nào.';\n" +
  "    return L.map(c => rep186Text(c.id)).join('\\n\\n');\n" +
  "  } },\n" +
  '  coc_phong: { mo_ta: ');
// 7. hướng dẫn + phiên bản
rep("  '- (bản fix185) ", "  '- (bản fix186) Tự trả lời tin nhắn — đợt 3: mở tool thì trả lời bù các đoạn chat tin cuối là của khách (ai nhắn trước làm trước, cách 35–50 giây; quá mốc thì báo anh, quá 7 ngày bỏ qua); báo cáo sáng qua Telegram (6–10 giờ, mặc định 8 giờ); nhắc khách đã cọc lúc 17h–21h trước ngày nhận phòng; nhắn lại khách im 2/3/6/12 giờ (mặc định 3, 8h–21h, mỗi lần im 1 lần); nút \"📝 Dạy AI câu này\" thêm Hỏi/Đáp vào kho. Lệnh day_ai, bao_cao_tin_nhan.\\n' +\n  '- (bản fix185) ");
rep("ver: 'bản 5.90 fix185'", "ver: 'bản 5.90 fix186'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix185)' + bs + 'n', b = '(bản 5.90 fix186)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.185.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.185.0').join('5.90.186.0')); }
console.log('patch186 OK');
