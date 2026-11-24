// fix136 (anh 14/11 12:17, mục 32): bài bật đăng đủ số bài / ngày — (a) bật bài: bỏ lượt sót ngày cũ, xếp thêm cho đủ N hôm nay;
// (b) bài đang bật hết lượt mà còn khung giờ / sang ngày mới: tự xếp thêm (5 phút 1 lần); (c) thẻ: bật mà hết lượt = "Xong hôm nay"; (d) tránh nhóm bản sao đã / sẽ đăng hôm nay.
'use strict';
const fs = require('fs'), path = require('path');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rd = n => fs.readFileSync(path.join(__dirname, n), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const between = (a, b, mid) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không thấy khối: ' + a.slice(0, 80)); s = s.slice(0, i) + mid + s.slice(j); };

rep("// ---- Xếp lượt mới cho 1 bài từ cài đặt của nó", rd('p136_core.txt') + "// ---- Xếp lượt mới cho 1 bài từ cài đặt của nó");
// buildRuns72 nhận số lượt từng tài khoản (caps136) thay vì tự rút
rep("function buildRuns72(pc, startAt) {", "function buildRuns72(pc, startAt, caps136) {   // bản 5.90 fix136: caps136 = số lượt từng tài khoản (xếp thêm cho đủ N hôm nay)");
rep("for (const a of Object.keys(byAcct52)) capPre52[a] = drawBatch590(pc.cfg || {});", "for (const a of Object.keys(byAcct52)) capPre52[a] = caps136 && a in caps136 ? caps136[a] : drawBatch590(pc.cfg || {});");
rep("capByAcct25[r.acct] = (pc.capPre52 && pc.capPre52[r.acct]) || drawBatch590(pc.cfg || {});", "capByAcct25[r.acct] = caps136 && r.acct in caps136 ? caps136[r.acct] : (pc.capPre52 && pc.capPre52[r.acct]) || drawBatch590(pc.cfg || {});");

// (a) bật bài
between("  const pending = postRuns72().filter(x => x.postId === postId && x.status === 'pending');\n  if (pending.length) { planTimes41(pending",
  "  save(); rerenderPost41(); setTimeout(tick72, 500);\n}\nasync function postNow72",
  "  const tt136 = '\"' + postTitle72(posts41().find(p => p.id === postId)) + '\"';\n" +
  "  { const old136 = postRuns72().filter(x => x.postId === postId && x.status === 'pending' && !x.trial && (x.at || 0) < day0_136()).map(x => x.id);   // bản 5.90 fix136: lượt sót từ hôm trước -> bỏ, xếp mẻ hôm nay\n" +
  "    if (old136.length) { const so = new Set(old136); db.postRuns72 = postRuns72().filter(x => !so.has(x.id)); addLog('dangbai', 'Bỏ ' + old136.length + ' lượt chờ sót từ hôm trước của bài ' + tt136 + ', xếp mẻ mới cho hôm nay.'); } }\n" +
  "  const pending = postRuns72().filter(x => x.postId === postId && x.status === 'pending');\n" +
  "  if (pending.length) { planTimes41(pending, pc.cfg, Date.now() + 30000, pending.map(x => x.id)); const sched = pending.filter(r => r.status === 'pending'), drop = pending.length - sched.length; addLog('dangbai', 'Chạy tiếp bài ' + tt136 + ': xếp lại ' + sched.length + ' lượt chờ hôm nay' + (drop ? ', bỏ ' + drop + ' lượt (hết khung giờ, không dời sang ngày sau).' : '.')); }\n" +
  "  else pc.runFrom590 = Date.now();   // bản 5.90 fix12: tiến trình tính từ lần bật này\n" +
  "  const pend136 = postRuns72().filter(x => x.postId === postId && x.status === 'pending' && x.at);\n" +
  "  const add136 = topUp136(pc, pend136.length ? Math.max(...pend136.map(x => x.at)) + (pc.cfg.gap || 2) * 60000 : Date.now() + 60000);\n" +
  "  if (add136) addLog('dangbai', 'Bài ' + tt136 + ': xếp thêm ' + add136 + ' lượt cho đủ số bài hôm nay (' + Object.entries(dayN136(pc)).map(([a, n]) => accName(a) + ' ' + n + ' bài').join(', ') + ').');\n" +
  "  if (!postRuns72().some(x => x.postId === postId && x.status === 'pending')) { addLog('dangbai', 'Bài ' + tt136 + ' đã bật nhưng hôm nay không còn lượt nào để xếp (đã đủ số bài / hết khung giờ / không phải ngày đăng). Công tắc vẫn bật: sang ngày mới tool tự xếp lượt.'); toast('Hôm nay bài này đã đủ số bài hoặc hết khung giờ — sang ngày mới tool tự xếp lượt.', 6000); }\n");

// lưu cài đặt khi bài đang bật: xếp theo số bài hôm nay (đã đăng hôm nay được trừ)
rep("    const fresh = buildRuns72(pc, Date.now() + 60000);\n    postRuns72().push(...fresh);",
  "    delete pc.dayN136; const fresh = { length: topUp136(pc, Date.now() + 60000) };   // bản 5.90 fix136: số bài hôm nay trừ phần đã đăng hôm nay");

// (b) tự xếp thêm trong vòng đăng
rep("  const now = Date.now();\n  const due0 =postRuns72()", "  try { auto136(); } catch (e) { console.error(e); }   // bản 5.90 fix136\n  const now = Date.now();\n  const due0 =postRuns72()");

// (c) nhãn thẻ
rep("pc.on ? { t: 'Đang chạy', cls: 'run' } :", "pc.on ? (runs.some(x => ['pending', 'running'].includes(x.status)) ? { t: 'Đang chạy', cls: 'run' } : { t: 'Xong hôm nay', cls: 'done' }) :");
rep("nx ? 'Lượt tới: ' + fmtTime(nx.at) : runs.length ? 'Hết lượt chờ' : 'Chưa xếp lượt';",
  "nx ? 'Lượt tới: ' + fmtTime(nx.at) : pc && pc.on ? 'đủ bài / hết khung hôm nay, mai tự chạy từ ' + (pc.cfg.from || '08:00') : runs.length ? 'Hết lượt chờ' : 'Chưa xếp lượt';");

rep("  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)",
  "  '- (bản fix136) Đăng bài: bài BẬT thì mỗi ngày đăng đủ số bài / ngày / tài khoản đã cài (rút 1 số trong khoảng từ–đến mỗi ngày). Bật bài sẽ bỏ lượt sót từ hôm trước và xếp thêm cho đủ; bài đang bật mà hết lượt (còn khung giờ) hoặc sang ngày mới thì tool tự xếp thêm (5 phút kiểm 1 lần). Thẻ ghi \"Xong hôm nay\" khi đã đủ bài / hết khung. Hai bản của cùng 1 bài không xếp vào nhóm bản kia đã / sẽ đăng hôm nay.\\n' +\n" +
  "  '- Mã PIN Messenger (mục \"Tài khoản\" > Mã PIN Messenger)");
rep('(bản 5.90 fix135)\\n', '(bản 5.90 fix136)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch136 OK');
