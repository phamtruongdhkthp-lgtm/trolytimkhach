// fix110 (anh chốt 11/11 "Build mục 12" — CHỈ mục 12): thẻ 7 — file ⬇ UID + SĐT chỉ còn 3 cột UID <tab> SĐT <tab> Tên Facebook,
// bỏ chữ nguồn; UID nhiều số -> mỗi số 1 dòng (lặp UID + tên). Lưu tên Facebook khi tra; UID cũ có số mà chưa có tên -> lấy tên
// từ danh sách khách nếu có, còn lại tra lại trang cá nhân CHỈ để lấy tên (giữ nguyên số).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// --- xuất 3 cột, mỗi số 1 dòng ---
rep("  const rows = L.filter(k => R[k] && R[k].p).map(k => { const S = sdt109Src(R[k]), ps = String(R[k].p).split(',').filter(Boolean); return k + '\\t' + ps.join(', ') + '\\t' + ps.map(p => SDT109_LB[S[p]] || 'Liên hệ').join(', '); });",
  "  try { sdt110LeadNames(); } catch (e) {}   // bản 5.90 fix110: UID + SĐT + Tên Facebook, mỗi số 1 dòng\n" +
  "  const rows = []; for (const k of L) { const x = R[k]; if (!x || !x.p) continue; const nm = sdt110Clean(x.n); for (const p of String(x.p).split(',').filter(Boolean)) rows.push(k + '\\t' + p + '\\t' + nm); }\n" +
  "  const noName = L.filter(k => R[k] && R[k].p && !sdt110Clean(R[k].n)).length; if (noName) toast(noName + ' UID chưa có tên (bấm ▶ Tra SĐT để tool lấy tên) — các dòng đó để trống cột tên.', 7000);");
rep("h94Export(rows.length + ' dòng UID + SĐT', { name: 'UID_SDT_' + stamp + '.txt'", "h94Export(rows.length + ' dòng UID + SĐT + Tên', { name: 'UID_SDT_' + stamp + '.txt'");
rep("UID [tab] SĐT [tab] nguồn\" để đối chiếu (chỉ các UID có số); ", "UID [tab] SĐT [tab] Tên Facebook\" (UID có nhiều số thì mỗi số 1 dòng; chỉ các UID có số); ");

// --- lưu tên khi tra ---
rep("        c.res[k] = { p: ph.join(','), s: ph.length ? src[ph[0]] : '', src, d: deep ? 1 : 0, at: Date.now(), by: acct, e: nf ?",
  "        c.res[k] = { p: ph.join(','), n: sdt110Clean(nmP || nmW0), s: ph.length ? src[ph[0]] : '', src, d: deep ? 1 : 0, at: Date.now(), by: acct, e: nf ?");
rep("        let r = await sdt108Read(acct, tab, k, 'about'), own = false, nf = false, nmP = '', bioP = '';",
  "        let r = await sdt108Read(acct, tab, k, 'about'), own = false, nf = false, nmP = '', bioP = '', nmW0 = '';");
rep("              if (NP) { const pn = sdt109PostNums(", "              nmW0 = nmW || '';\n              if (NP) { const pn = sdt109PostNums(");

// --- danh sách việc: UID chưa tra + UID có số mà chưa có tên (làm trước) ---
rep("  const todo = () => (c.list || []).filter(k => !c.res[k] && !SDT106_CLAIM.has(k));\n  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');",
  "  try { sdt110LeadNames(); } catch (e) {}\n" +
  "  const needN = k => { const x = c.res[k]; return !!(x && x.p && x.n === undefined); };   // bản 5.90 fix110: có số mà chưa lấy tên\n" +
  "  const todo = () => { const L = (c.list || []).filter(k => !SDT106_CLAIM.has(k)); return L.filter(needN).concat(L.filter(k => !c.res[k])); };\n" +
  "  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');");
rep("      SDT106_CLAIM.add(k);\n      let stop = false;\n      try {\n",
  "      SDT106_CLAIM.add(k);\n      let stop = false;\n" +
  "      if (needN(k)) {   // bản 5.90 fix110: chỉ lấy tên (giữ nguyên số đã có)\n" +
  "        try {\n" +
  "          p95('sdt', acct, { n, total: tot(), msg: 'lấy tên ' + k });\n" +
  "          await go(/^[0-9]+$/.test(k) ? 'https://www.facebook.com/profile.php?id=' + k : 'https://www.facebook.com/' + encodeURIComponent(k));\n" +
  "          const rn = await sdt108Read(acct, tab, k, 'head');\n" +
  "          if (rn && rn.wr) { await warnStop(); stop = true; }\n" +
  "          else { c.res[k].n = rn && rn.own && !rn.nf ? sdt110Clean(rn.nm) : ''; day.n++; n++; nNm++; save(); }\n" +
  "        } finally { SDT106_CLAIM.delete(k); }\n" +
  "        if (stop) break;\n" +
  "        if (todo().length && day.n < cap && !ti49S(K)) await ti32Sleep(g1 * 1000, g2 * 1000);\n" +
  "        continue;\n" +
  "      }\n" +
  "      try {\n");
rep("  let n = 0, found = 0, wrong = 0, slow = 0, why = '', diag = false, dWall = false, dPage = false; const bySrc = {}; const t0 = Date.now();",
  "  let n = 0, found = 0, wrong = 0, slow = 0, why = '', diag = false, dWall = false, dPage = false, nNm = 0; const bySrc = {}; const t0 = Date.now();");
rep("  return 'đã xem ' + n + ' hồ sơ (' + (n ? ((Date.now() - t0) / 1000 / n).toFixed(1) : '0') + ' giây/hồ sơ, chế độ ' + (deep ? 'Sâu' : 'Nhanh') + '), ' + found + ' hồ sơ có SĐT công khai'",
  "  return 'đã xem ' + n + ' hồ sơ (' + (n ? ((Date.now() - t0) / 1000 / n).toFixed(1) : '0') + ' giây/hồ sơ, chế độ ' + (deep ? 'Sâu' : 'Nhanh') + ')' + (nNm ? ', lấy tên ' + nNm + ' hồ sơ đã có số' : '') + ', ' + found + ' hồ sơ có SĐT công khai'");

// --- hàm phụ ---
rep("// bản 5.90 fix108: số khách TỰ GHI trong bài / bình luận tool đã quét",
  "// ---- bản 5.90 fix110: tên Facebook cho file UID + SĐT ----\n" +
  "function sdt110Clean(t) { const NL = String.fromCharCode(10); return String(t || '').split(NL)[0].replace(/[\\t\\r]+/g, ' ').replace(/\\s+/g, ' ').trim().slice(0, 80); }\n" +
  "function sdt110LeadNames() {   // UID có số mà chưa có tên: lấy tên khách tool đã quét (cùng UID) thay vì mở lại trang\n" +
  "  const c = ti32().sdt, R = c.res || {}, need = Object.keys(R).filter(k => R[k].p && !R[k].n); if (!need.length) return 0;\n" +
  "  const M = new Map();\n" +
  "  for (const l of db.leads || []) { if (!l) continue; const nm = sdt110Clean(l.author || l.name); if (!nm) continue; const u = String(l.profileUrl || '');\n" +
  "    const id = String(l.uid96 || '') || (u.match(/\\/user\\/([0-9]+)/) || u.match(/[?&]id=([0-9]+)/) || u.match(/facebook\\.com\\/([0-9]{5,})(?:[/?#]|$)/) || u.match(/facebook\\.com\\/([A-Za-z0-9.]{3,})\\/?(?:[?#]|$)/) || [])[1] || '';\n" +
  "    if (id && !M.has(id)) M.set(id, nm); }\n" +
  "  let n = 0; for (const k of need) if (M.has(k)) { R[k].n = M.get(k); n++; }\n" +
  "  if (n) { addLog('tienich', 'Tra SĐT: lấy tên Facebook của ' + n + ' UID từ danh sách khách đã quét.'); try { save(); } catch (e) {} }\n" +
  "  return n;\n" +
  "}\n" +
  "// bản 5.90 fix108: số khách TỰ GHI trong bài / bình luận tool đã quét");

rep('(bản 5.90 fix109)\\n', '(bản 5.90 fix110)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix110');
