// fix182 (anh 07/12, mục 96): ô "⏱ Khách cần theo thời gian" riêng từng ngành — quét lặp, AI đọc ngày khách cần, xếp độ gấp, bỏ khách đã qua ngày cần.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. ô cài đặt trong thẻ "🗓 Phạm vi và lịch quét"
rep('<span class="hint" id="scanSchedInfo"></span></div>', '<span class="hint" id="scanSchedInfo"></span></div>\n        <div id="t182Bar" class="ws76row"></div>');
rep('function renderSet59() {', 'function renderSet59() {\n  try { render182(); } catch (e182) { /* bản 5.90 fix182 */ }');

// 2. AI: giờ đăng bài + giờ hiện tại, luật ngày khách cần (chỉ ngành đã tick)
rep("const postDataOf = ({ p, c }) => ({ postText: p.text, postAuthor: p.author, postUrl: p.postUrl, group: c.g.name, profileUrl: p.profileUrl, comments: p.comments });",
  "const postDataOf = ({ p, c }) => ({ postText: p.text, postAuthor: p.author, postUrl: p.postUrl, group: c.g.name, profileUrl: p.profileUrl, comments: p.comments, postedAt: p._postedAt || 0 });   // bản 5.90 fix182: kèm giờ đăng");
rep("      nhom: pd.group || '', chu_bai: pd.postAuthor || '', noi_dung_bai: (pd.postText || '').slice(0, 4000),\n",
  "      nhom: pd.group || '', chu_bai: pd.postAuthor || '', noi_dung_bai: (pd.postText || '').slice(0, 4000), ...t182In(s, pd),\n");
rep("const bai = pds.map((pd, k) => ({ so: k + 1, ", "const bai = pds.map((pd, k) => ({ so: k + 1, ...t182In(s, pd), ");
rep("    lean ? 'CHỈ PHÂN LOẠI thật chính xác.", "    t182Rules(s),   // bản 5.90 fix182\n    lean ? 'CHỈ PHÂN LOẠI thật chính xác.");
rep("    if (l.tier === 'X' && l.agent.role === 'khong_lien_quan') continue; // không lưu người không liên quan",
  "    try { need182(l, p, pd, P); } catch (e182) { /* bản 5.90 fix182 */ }\n    if (l.tier === 'X' && l.agent.role === 'khong_lien_quan') continue; // không lưu người không liên quan");

// 3. lượt quét lặp: chỉ đọc bài mới từ lượt trước
rep("const maxDays = Math.max(...scanPids.map(days59));", "const maxDays = Math.max(...scanPids.map(win182));   // bản 5.90 fix182: quét lặp chỉ đọc bài mới từ lượt trước");
rep("maxDays + ' ngày", "dtx182(maxDays) + '", 6);

// 4. nhãn ngày khách cần cạnh hạng khách
rep("  const tag = '<span class=\"tier ' + l.tier + '\">' + l.tier + '</span> ';", "  const tag = '<span class=\"tier ' + l.tier + '\">' + l.tier + '</span> ' + chip182(l);   // bản 5.90 fix182");

// 5. hàng gửi: khách cần gấp lên đầu, khách đã qua ngày cần / đã tìm được không gửi
rep("    const wi = autoQueue.findIndex(x => x._auto === undefined);", "    try { pri182(autoQueue); } catch (e182) { /* bản 5.90 fix182 */ }\n    const wi = autoQueue.findIndex(x => x._auto === undefined);");
rep("const sendQueueAll = () => db.leads.filter(l => willSend(l) && (l.postUrl || groupUrlOf(l.group)) && (l.reply || '').trim() && !isTpl45(l)).sort((a, b) => (a.approvedAt || a.seenAt || 0) - (b.approvedAt || b.seenAt || 0));",
  "const sendQueueAll = () => db.leads.filter(l => willSend(l) && (l.postUrl || groupUrlOf(l.group)) && (l.reply || '').trim() && !isTpl45(l) && !block182(l)).sort((a, b) => (rank182(a) - rank182(b)) || ((a.approvedAt || a.seenAt || 0) - (b.approvedAt || b.seenAt || 0)));   // bản 5.90 fix182");
rep("      if (!willSend(l) || isTpl45(l)) continue;", "      if (!willSend(l) || isTpl45(l)) continue;\n      if (block182(l)) { addLog('duyet', 'Không gửi cho ' + (l.author || '?') + ': ' + (st182(l) === 'done' ? 'khách đã tìm được chỗ' : 'đã qua ngày khách cần') + ' (bình thường, không phải lỗi).'); continue; }   // bản 5.90 fix182");

// 6. tóm tắt cuối lượt + lượt quét lặp không báo Telegram / toast khi không có khách
rep("    const summary = (scanStop || stopReason ? 'Đã dừng. ' : 'Quét xong. ') + done + ' nhóm, ' + totalPosts + ' bài, ' + totalGood + ' khách tiềm năng mới' +",
  "    const lp182 = loopNow182(scanStartAt).length > 0, s182 = sum182(scanStartAt);   // bản 5.90 fix182\n    const summary = (lp182 ? '⏱ Quét lặp ' + hhmm(scanStartAt) + ': ' : '') + (scanStop || stopReason ? 'Đã dừng. ' : 'Quét xong. ') + done + ' nhóm, ' + totalPosts + ' bài, ' + totalGood + ' khách tiềm năng mới' +");
rep("(skip181 ? ', ' + skip181 + ' bài không thuộc ngành không cần link' : '') : '') + '.';",
  "(skip181 ? ', ' + skip181 + ' bài không thuộc ngành không cần link' : '') : '') + '.' + s182;");
rep("    if (typeof tgNotify === 'function') tgNotify('scan', '✅ ' + summary);", "    if (typeof tgNotify === 'function' && !(lp182 && !totalGood)) tgNotify('scan', '✅ ' + summary);   // bản 5.90 fix182: quét lặp không có khách thì không báo");
rep("    toast(summary, 6000);", "    if (!(lp182 && !totalGood)) toast(summary, 6000);");

// 7. module
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn', fs.readFileSync(path.join(__dirname, 'm182.js'), 'utf8') + '// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');

// 8. lệnh Agent
rep("  gui_sheet: { mo_ta: ", "  thoi_gian_khach: { mo_ta: 'Xem / bật / tắt ô \"⏱ Khách cần theo thời gian\" của 1 ngành (thuê phòng, đặt chỗ…): quét lặp tự động mỗi N phút trong khung giờ, AI đọc ngày khách cần, khách đã qua ngày cần / đã tìm được thì không tự nhắn, khách cần hôm nay / mai lên đầu hàng gửi + báo Telegram. tham_so: {nganh: \"tên ngành\", bat: true/false, phut: 10–240, tu: \"HH:MM\", den: \"HH:MM\"}; chỉ {nganh} để xem', outward: true, run: async a => {   // bản 5.90 fix182\n" +
  "    const P = a.nganh ? profiles().find(p => ag35Like(p.name, a.nganh)) : uiProf59();\n" +
  "    if (!P) return 'Không thấy ngành \"' + a.nganh + '\".';\n" +
  "    const ch = []; P.t182 = P.t182 || {};\n" +
  "    if (typeof a.bat === 'boolean') { P.t182.on = a.bat; if (a.bat) { P.t182.loop = P.t182.loop || {}; P.t182.loop.prev = 0; } ch.push((a.bat ? 'bật' : 'tắt') + ' Khách cần theo thời gian'); }\n" +
  "    if (a.phut !== undefined && a.phut !== null && a.phut !== '') { const n = ag35N(a.phut, 10, 240); if (n === null) return 'Số phút quét lặp từ 10 đến 240.'; P.t182.min = n; ch.push('quét lặp mỗi ' + n + ' phút'); }\n" +
  "    for (const [k, v, nm] of [['from', a.tu, 'từ'], ['to', a.den, 'đến']]) if (v) { const t = normT590(String(v)); if (!t) return 'Giờ chưa đúng (vd 06:00).'; P.t182[k] = t; ch.push(nm + ' ' + t); }\n" +
  "    if (ch.length) { save(); try { render182(); } catch (e) { /* chưa mở trang */ } addLog('caidat', 'Agent đổi ⏱ ngành ' + pfShort(P) + ': ' + ch.join(', ') + '.'); if (on182(P)) setTimeout(checkLoop182, 1500); }\n" +
  "    const cf = cfg182(P), lp = (P.t182 && P.t182.loop) || {};\n" +
  "    return (ch.length ? 'Đã ' + ch.join(', ') + '. ' : '') + 'Ngành ' + pfShort(P) + ': Khách cần theo thời gian ' + (on182(P) ? 'BẬT — quét lặp mỗi ' + cf.min + ' phút từ ' + cf.from + ' đến ' + cf.to + ' bằng ' + (scanAccs55(P.id).map(accName).join(', ') || '(chưa tick tài khoản quét)') + (lp.last ? ', lượt gần nhất ' + hhmm(lp.last) : '') : 'TẮT (quét như bình thường)') + '.';\n" +
  "  } },\n  gui_sheet: { mo_ta: ");

// 9. hướng dẫn + phiên bản
rep("  '- (bản fix181) ", "  '- (bản fix182) Quét khách: ô \"⏱ Khách cần theo thời gian\" ở thẻ Phạm vi và lịch quét, RIÊNG từng ngành (thuê phòng, đặt chỗ…). Tick thì: quét lặp tự động mỗi 30 phút (sửa được) từ 06:00 đến 23:00 bằng các tài khoản đã tick, mỗi lượt chỉ đọc bài mới, nhóm 14 ngày chưa ra khách 2 giờ mới quét lại; AI đọc ngày khách cần (tối nay / mai tính theo lúc khách đăng); khách đã qua ngày cần hoặc đã tìm được thì KHÔNG tự bình luận / nhắn (nhãn xám, bình thường); khách cần hôm nay / mai có nhãn đỏ GẤP, lên đầu hàng gửi và báo Telegram; bài chào phòng có giá là người bán. Không tick thì ngành quét như cũ. Lệnh Agent: thoi_gian_khach.\\n' +\n  '- (bản fix181) ");
rep("ver: 'bản 5.90 fix181'", "ver: 'bản 5.90 fix182'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix181)' + bs + 'n', b = '(bản 5.90 fix182)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.181.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.181.0').join('5.90.182.0')); }
console.log('patch182 OK');
