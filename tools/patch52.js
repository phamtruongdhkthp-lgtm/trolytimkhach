// Bản vá fix52: ĐĂNG LẶP NHÓM — ít nhóm hơn số bài N thì quay vòng lại từ nhóm đầu cho đủ N; cùng 1 nhóm (cùng tài khoản) cách nhau >= 60 phút
'use strict';
const fs = require('fs');
const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); let miss = 0;
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) { console.log('MISS(' + n + '): ' + a.slice(0, 90)); miss++; return; } h = h.replace(a, () => b); };

rep("  const runs = targets.map((tg, i) => ({ id: uid(), postId: pc.postId, target: tg, acct: tg.forAcct || ((pc.kind === 'page' || pc.kind === 'pagegroup') ? accts[0] : accts[i % accts.length]), status: 'pending' }));",
`  let runs = targets.map((tg, i) => ({ id: uid(), postId: pc.postId, target: tg, acct: tg.forAcct || ((pc.kind === 'page' || pc.kind === 'pagegroup') ? accts[0] : accts[i % accts.length]), status: 'pending' }));
  // bản 5.90 fix52 (anh chốt 2026-11-04): ĐĂNG LẶP NHÓM — tài khoản có ít nhóm hơn số bài N rút được thì quay vòng lại từ nhóm đầu
  // (vòng 2, 3...) cho đủ N; tắt ô "Đăng lặp nhóm" thì như cũ (mỗi nhóm 1 lần / lượt). Cùng 1 nhóm cách nhau >= 60 phút (planTimes41).
  if ((pc.cfg || {}).repeat52 !== false && (pc.kind === 'group' || pc.kind === 'pagegroup')) {
    const byAcct52 = {}; for (const r of runs) (byAcct52[r.acct] = byAcct52[r.acct] || []).push(r);
    const capPre52 = {}; for (const a of Object.keys(byAcct52)) capPre52[a] = drawBatch590(pc.cfg || {});
    const more52 = [];
    for (const [a, list] of Object.entries(byAcct52)) for (let k = list.length; k < capPre52[a]; k++) { const src = list[k % list.length]; more52.push({ id: uid(), postId: pc.postId, target: src.target, acct: a, status: 'pending', repeat52: Math.floor(k / list.length) + 1 }); }
    runs = runs.concat(more52);
    pc.capPre52 = capPre52;
  }`);
rep("  const batch = runs.filter(r => { if (!(r.acct in capByAcct25)) capByAcct25[r.acct] = drawBatch590(pc.cfg || {});",
    "  const batch = runs.filter(r => { if (!(r.acct in capByAcct25)) capByAcct25[r.acct] = (pc.capPre52 && pc.capPre52[r.acct]) || drawBatch590(pc.cfg || {});");
rep("  planTimes41(batch, pc.cfg, startAt, []);\n  return batch;\n}", "  delete pc.capPre52;\n  planTimes41(batch, pc.cfg, startAt, []);\n  return batch;\n}");
// lịch: cùng 1 nhóm + cùng tài khoản cách nhau ít nhất 60 phút (chỉ ảnh hưởng khi có lượt lặp)
rep("  const from = hm41(cfg.from), to = hm41(cfg.to);\n  let t = startAt;\n  for (const it of items) {\n    const d = new Date(t), mins = d.getHours() * 60 + d.getMinutes();",
    "  const from = hm41(cfg.from), to = hm41(cfg.to);\n  let t = startAt;\n  const last52 = {};   // bản 5.90 fix52: lần đăng gần nhất vào mỗi nhóm (theo tài khoản) trong lượt xếp này\n  for (const it of items) {\n    { const k52 = (it.acct || '') + '|' + ((it.target && it.target.id) || ''); if (last52[k52] && t - last52[k52] < 60 * 60000) t = last52[k52] + 60 * 60000 + Math.random() * 10 * 60000; }\n    const d = new Date(t), mins = d.getHours() * 60 + d.getMinutes();");
rep("    it.at = t;\n    t += (cfg.gap", "    it.at = t; last52[(it.acct || '') + '|' + ((it.target && it.target.id) || '')] = t;\n    t += (cfg.gap");
// ô tick + đọc cài đặt (mặc định BẬT, nhớ theo từng bài + lần lưu gần nhất)
rep("    '<label class=\"chk\"><input type=\"checkbox\" id=\"p41Spin\"",
    "    '<label class=\"chk\"><input type=\"checkbox\" id=\"p41Rep52\"' + (cfg.repeat52 !== false ? ' checked' : '') + '> Đăng lặp nhóm: số nhóm đã tick ít hơn số bài thì quay vòng đăng lại từ nhóm đầu cho đủ số bài (cùng 1 nhóm cách nhau ít nhất 60 phút)</label>' +\n    '<label class=\"chk\"><input type=\"checkbox\" id=\"p41Spin\"");
rep("cfg.spin = $('p41Spin').checked; cfg.window = true;", "cfg.spin = $('p41Spin').checked; if ($('p41Rep52')) cfg.repeat52 = $('p41Rep52').checked; cfg.window = true;");
rep("'<div><p class=\"hint\" style=\"margin:0\">🎲 Mỗi lần lưu bài hoặc bật công tắc, tool chọn ngẫu nhiên N bài trong khoảng này để xếp lượt mới (không tính số bài đã đăng trước đó trong ngày). Muốn cố định thì điền 2 ô bằng nhau.</p></div></div>'",
    "'<div><p class=\"hint\" style=\"margin:0\">🎲 Mỗi lần lưu bài hoặc bật công tắc, tool chọn ngẫu nhiên N bài trong khoảng này để xếp lượt mới (không tính số bài đã đăng trước đó trong ngày). Muốn cố định thì điền 2 ô bằng nhau. Ít nhóm hơn N: bật \"Đăng lặp nhóm\" bên dưới để đủ N bài, tắt thì mỗi nhóm 1 bài.</p></div></div>'");
rep("(bản 5.90 fix51)\\nXuất", "(bản 5.90 fix52)\\nXuất"); rep("(bản 5.90 fix51)\\nNgày", "(bản 5.90 fix52)\\nNgày");
fs.writeFileSync(f, h); console.log(miss ? 'XONG, thiếu ' + miss : 'XONG, đủ');
