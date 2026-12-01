// fix171 (anh 01/12 "build luôn" — mục 85 + 86): Up bài AI
// - Ô "Tối đa" của 1 khung = mỗi TÀI KHOẢN up tối đa N lần trong khung đó cho bài, TÍNH GỘP mọi lượt đăng của bài
//   (mọi nhóm, kể cả nhiều lượt trong cùng 1 nhóm), chia đều: lượt ít up nhất trong khung đi trước, rồi lượt chưa up lần nào, rồi lượt chờ lâu nhất.
//   Bài tick 2 tài khoản -> mỗi tài khoản N lần, tổng 2N.
// - 15 phút tính riêng cho TỪNG LƯỢT ĐĂNG (bỏ chặn 15 phút theo cả bài của 5.89 / fix62).
// - Nhãn ô đổi thành "Tối đa lần up / tài khoản trong khung".
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// bộ đếm theo bài × tài khoản × khung, theo ngày giờ máy
rep('async function runUp73(post, run, st, cfg, win88) {',
  '// bản 5.90 fix171: đếm lượt up theo BÀI × TÀI KHOẢN × KHUNG trong ngày (giờ máy). upInfl171 = lượt đã giữ chỗ, đang chạy\n' +
  'const upInfl171 = {};\n' +
  "function upDk171() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }\n" +
  "function upCntK171(pid, acct, wid) { return pid + '|' + (acct || 'main') + '|' + wid; }\n" +
  'function upWinDb171() {\n' +
  '  const dk = upDk171();\n' +
  '  if (!db.upWin171 || db.upWin171.dk !== dk) {\n' +
  '    const seed = !db.upWin171; db.upWin171 = { dk, c: {} };\n' +
  "    if (seed) { const iso = new Date().toISOString().slice(0, 10); for (const [k, st] of Object.entries(db.up73 || {})) { if (!st || st.dayKey !== iso || !st.winCounts73) continue; const p = k.split('|'); if (p.length < 3) continue; for (const [wid, n] of Object.entries(st.winCounts73)) { const ck = upCntK171(p[0], p[2], wid); db.upWin171.c[ck] = (db.upWin171.c[ck] || 0) + (+n || 0); } } }   // lần đầu: lấy số đã up hôm nay của bản cũ\n" +
  '  }\n' +
  '  return db.upWin171;\n' +
  '}\n' +
  'function upCnt171(pid, acct, wid) { const k = upCntK171(pid, acct, wid); return (upWinDb171().c[k] || 0) + (upInfl171[k] || 0); }\n' +
  'function upCntAdd171(pid, acct, wid) { const W = upWinDb171(), k = upCntK171(pid, acct, wid); W.c[k] = (W.c[k] || 0) + 1; }\n' +
  'async function runUp73(post, run, st, cfg, win88) {');

// up xong -> cộng bộ đếm bài × tài khoản; log ghi số theo tài khoản
rep("    addLog('daybai', '✓ Đã up bài \"' + postTitle72(post) + '\" ở ' + (run.target.name || '') + ': \"' + text + '\" (' + (win88 ? ((st.winCounts73[win88.id] || 0) + '/' + upWinMax73(win88) + ' khung ' + win88.from + '–' + win88.to) : (st.dayCount + '')) + ' hôm nay)');",
  "    if (win88) upCntAdd171(post.id, run.acct || 'main', win88.id);   // bản 5.90 fix171\n" +
  "    addLog('daybai', '✓ Đã up bài \"' + postTitle72(post) + '\" ở ' + (run.target.name || '') + ': \"' + text + '\" (' + (win88 ? ('tài khoản này ' + upCnt171(post.id, run.acct || 'main', win88.id) + '/' + upWinMax73(win88) + ' lần khung ' + win88.from + '–' + win88.to) : (st.dayCount + '')) + ' hôm nay)');");

// chọn lượt: bỏ chặn theo bài, trần theo bài × tài khoản × khung
rep("        if (upRunningPost73.has(postId)) continue; // bản 5.89-fix1 (B3): bài đang up dở ở nhóm khác thì nhóm này chờ (đồng hồ theo bài chỉ ghi khi up xong nên không chặn được)\n",
  "        // bản 5.90 fix171: bỏ chặn theo BÀI — các lượt đăng khác của bài vẫn up được; 15 phút tính riêng từng lượt (st.nextUpAt)\n");
rep("const curWins88 = validWins88.filter(w => inFrame571(w, new Date()) && (st.winCounts73[w.id] || 0) < upWinMax73(w));",
  "const curWins88 = validWins88.filter(w => inFrame571(w, new Date()) && upCnt171(postId, r.acct || 'main', w.id) < upWinMax73(w));   // bản 5.90 fix171: tối đa theo bài × tài khoản");
rep("for (const w of validWins88) { if ((st.winCounts73[w.id] || 0) >= upWinMax73(w)) continue; const s88",
  "for (const w of validWins88) { if (upCnt171(postId, r.acct || 'main', w.id) >= upWinMax73(w)) continue; const s88");
rep("    jobs.sort((a, b) => (((a[2].count || 0) === 0 ? 0 : 1) - ((b[2].count || 0) === 0 ? 0 : 1)) || ((a[2].nextUpAt || 0) - (b[2].nextUpAt || 0)));   // bản 5.90 fix14: ưu tiên bài chưa có lượt up nào, rồi tới lượt tới sớm nhất",
  "    // bản 5.90 fix171: chia đều — lượt ít up nhất trong khung đang chạy đi trước, rồi lượt chưa up lần nào, rồi lượt tới giờ sớm nhất\n" +
  "    const wc171 = j => ((j[2].winCounts73 || {})[j[4].id] || 0);\n" +
  "    jobs.sort((a, b) => (wc171(a) - wc171(b)) || (((a[2].count || 0) === 0 ? 0 : 1) - ((b[2].count || 0) === 0 ? 0 : 1)) || ((a[2].nextUpAt || 0) - (b[2].nextUpAt || 0)));");
rep("      const pid88 = j[0].id;\n      const last = Math.max(db.upLastPost73[pid88] || 0, reserved[pid88] || 0);",
  "      const pid88 = j[0].id, w171 = j[4], ck171 = upCntK171(pid88, ua, w171.id);\n" +
  "      if (upCnt171(pid88, ua, w171.id) >= upWinMax73(w171)) continue;   // bản 5.90 fix171: tài khoản này đã đủ số lần của bài trong khung (tính cả lượt đã giữ chỗ)\n" +
  "      const last = 0;   // bản 5.90 fix171: bỏ giãn cách 15 phút theo cả bài (fix62) — 15 phút giờ tính riêng từng lượt đăng");
rep("      reserved[pid88] = now; runJobs.push(j);",
  "      reserved[pid88] = now; upInfl171[ck171] = (upInfl171[ck171] || 0) + 1; j[5] = ck171; runJobs.push(j);");
rep("      for (const [post, r, st, cfg, win88] of list) { const key = bumpKeyRun72(post.id, r.target.id, r.acct, r.id); try { await runUp73(post, r, st, cfg, win88); } catch (e) {} finally { upRunning73.delete(key);",
  "      for (const [post, r, st, cfg, win88, ck171] of list) { const key = bumpKeyRun72(post.id, r.target.id, r.acct, r.id); try { await runUp73(post, r, st, cfg, win88); } catch (e) {} finally { if (ck171) upInfl171[ck171] = Math.max(0, (upInfl171[ck171] || 0) - 1); upRunning73.delete(key);");

// nhãn + chữ hướng dẫn
rep('<label>Tối đa lần/ngày</label>', '<label title="Mỗi tài khoản up bài này tối đa bấy nhiêu lần trong khung giờ này, chia đều cho mọi nhóm bài đã đăng">Tối đa lần up / tài khoản trong khung</label>');
rep('Giãn cách tối thiểu 15 phút/bài · ', 'Ô "Tối đa" = số lần MỖI tài khoản up bài này trong khung đó, chia đều cho mọi nhóm đã đăng (2 tài khoản = gấp đôi) · Mỗi lượt đăng (bài trong 1 nhóm) cách nhau tối thiểu 15 phút · ');

// bảng Up ở trang Up và Đăng lại
rep("perDay: wins.reduce((a, w) => a + upWinMax73(w), 0) });", "perDay: wins.reduce((a, w) => a + upWinMax73(w), 0) * Math.max(1, acc.length) });   // bản 5.90 fix171: tối đa theo từng tài khoản");
rep("r.wins.map(w => w.from + '–' + w.to + ' ×' + upWinMax73(w)).join(', ')", "r.wins.map(w => w.from + '–' + w.to + ' ×' + upWinMax73(w) + '/tk').join(', ')");

// agent
rep("toi_da: số lần}], cau: [\"câu up mẫu\"]}'", "toi_da: số lần MỖI tài khoản trong khung, chia đều mọi nhóm của bài}], cau: [\"câu up mẫu\"]}'");
rep("' (tối đa ' + upWinMax73(w) + ' lần)'", "' (tối đa ' + upWinMax73(w) + ' lần/tài khoản)'");
rep("  '- (bản fix162) ", "  '- (bản fix171) Up bài: ô Tối đa của mỗi khung giờ = số lần MỖI tài khoản up bài đó trong khung, tính gộp mọi nhóm (chia đều, nhóm ít up đi trước); bài tick 2 tài khoản thì gấp đôi. 15 phút giãn cách tính riêng từng lượt đăng (bài trong 1 nhóm), các nhóm khác của bài không phải chờ." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");

rep("ver: 'bản 5.90 fix170'", "ver: 'bản 5.90 fix171'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix170)' + bs + 'n', b = '(bản 5.90 fix171)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.170.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.170.0').join('5.90.171.0')); }
console.log('patch171 OK');
