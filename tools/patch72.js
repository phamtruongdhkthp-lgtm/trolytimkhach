// fix72 (anh chốt 06/11): BỎ việc cụm nhóm gắn với ngành. Cụm chỉ là danh sách nhóm; ngành = ngành anh đang làm việc
// (ngoài không gian ngành: ngành của tài khoản quét). Mọi nơi lọc / hiển thị cụm theo ngành đều bỏ.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) nhóm của 1 ngành = TẤT CẢ nhóm (theo thứ tự cụm)
rep("  for (const c of (db.clusters || []).filter(x => x.prof === pid)) for (const gid of (c.gids || [])) {",
  "  /* bản 5.90 fix72: cụm không gắn ngành — mọi ngành dùng chung các cụm nhóm */ for (const c of (db.clusters || [])) for (const gid of (c.gids || [])) {");
rep("  for (const g of (db.groups || [])) if (!seen.has(g.id) && profOfGroup529(g) === pid) { seen.add(g.id); out.push(g); }",
  "  for (const g of (db.groups || [])) if (!seen.has(g.id)) { seen.add(g.id); out.push(g); }");
// thẻ ngành ở cổng chọn ngành: bỏ dòng "x cụm nhóm" theo ngành
rep("        '<p class=\"prof-meta\">' + cs.length + ' cụm nhóm' + (cs.length ? ': ' + cs.map(c => esc(c.name) + ' (' + c.gids.length + ')').join(', ') : '') + '</p>' +\n        '<p class=\"prof-meta\">' + gs.length + ' nhóm · ' + pend + ' khách chờ duyệt</p>' +",
  "        '<p class=\"prof-meta\">' + pend + ' khách chờ duyệt</p>' +   /* bản 5.90 fix72: cụm nhóm không gắn ngành */");
// thanh ngành: bỏ các chip "Cụm ...: n nhóm" lọc theo ngành
rep("      cs.map(c => '<span class=\"hint\" style=\"border:1px solid var(--line2);border-radius:999px;padding:3px 10px\">Cụm ' + esc(c.name) + ': ' + c.gids.length + ' nhóm</span>').join('') +\n", "");
// tổng quan / bảng nhóm: không lọc nhóm theo ngành
rep("G = (db.groups || []).filter(g => db.viewProfile === 'all' || profOfGroup529(g) === db.viewProfile);\n  const pending", "G = (db.groups || []);   // bản 5.90 fix72\n  const pending");
rep("  const G = wsProf529 ? groupsOfProf529(wsProf529) : (db.groups || []).filter(g => db.viewProfile === 'all' || profOfGroup529(g) === db.viewProfile);",
  "  const G = groupsOfProf529(wsProf529);   // bản 5.90 fix72: cụm / nhóm không gắn ngành");
// hẹn giờ theo ngành: nhóm đã tick lần trước, không lọc theo ngành
rep("  if (accs.length) { const p = schedPick28(accs[0]); gs = p.groups.filter(g => profOfGroup529(g) === pid); }",
  "  if (accs.length) { const p = schedPick28(accs[0]); gs = p.groups; }   // bản 5.90 fix72");

// 2) ngành khi quét: không lấy theo cụm nữa
rep("  const cls = m && Array.isArray(m.cl) ? C.filter(c => m.cl.includes(c.id)) : C.filter(c => c.prof === accProf44(acc));",
  "  const cls = m && Array.isArray(m.cl) ? C.filter(c => m.cl.includes(c.id)) : C.filter(c => !c.sys);   // bản 5.90 fix72");
rep("  for (const c of cls) { if (c.prof) pids.add(c.prof); for (const gid of c.gids) {",
  "  pids.add(accProf44(acc));   // bản 5.90 fix72: ngành = ngành của tài khoản quét (không theo cụm)\n  for (const c of cls) { for (const gid of c.gids) {");
rep("    const ws71 = wsProf529 && profiles().some(p => p.id === wsProf529) ? [wsProf529] : null;",
  "    const ws71 = wsProf529 && profiles().some(p => p.id === wsProf529) ? [wsProf529] : [accProf44(cp44Multi55 ? cp44Multi55[0] : cp44Acc)];   // bản 5.90 fix72: ngoài ngành -> ngành của tài khoản quét");
rep("  const useC = c => { if (c.prof) pids.add(c.prof); (c.gids || []).forEach(id => add(grp44(id))); };",
  "  const useC = c => { (c.gids || []).forEach(id => add(grp44(id))); };   // bản 5.90 fix72: ngành theo tài khoản quét, không theo cụm");

// 3) hộp quét: không chia cụm theo ngành
rep("  return pickState44('scan', clusters44().filter(c => c.prof === (o.prof || accProf44(acc))).map(c => c.id));",
  "  return pickState44('scan', clusters44().filter(c => !c.sys && (c.gids || []).length).map(c => c.id));   // bản 5.90 fix72: lần đầu tick hết cụm");
rep("  const myProf28 = key === 'scan' ? accProf44(cp44Acc) : null;", "  const myProf28 = null;   // bản 5.90 fix72: cụm không gắn ngành -> không còn mục \"cụm ngành khác\"");
rep("<span class=\"hint\">' + esc(pfShort(pfById(c.prof))) + ' · ' + rows.filter", "<span class=\"hint\">' + rows.filter");
rep("'<span class=\"hint\" style=\"flex:1\">Ngành: <b>' + esc(pfShort(pfById(accProf44(cp44Acc)))) + '</b> (đổi ở mục Tài khoản)</span></div>'",
  "'<span class=\"hint\" style=\"flex:1\">Phân tích theo ngành: <b>' + esc(pfShort(pfById(wsProf529 || accProf44(cp44Acc)))) + '</b></span></div>'");

// 4) trang Nhóm: bỏ nút ⇄ Ngành, bỏ ô Thuộc ngành, hộp Thêm nhóm không chia theo ngành
rep("      (c.sys === 'tray539' || profiles().length < 2 ? '' : '<button class=\"btn sm\" data-clmove71=\"' + c.id + '\" title=\"Cụm này thuộc ngành nào — bấm để chuyển sang ngành khác (bài đã đọc, khách đi theo)\">⇄ Ngành: ' + esc(pfShort(pfById(c.prof) || {})) + '</button>') +   // bản 5.90 fix71\n", "");
rep("    if ((b = q('[data-clmove71]'))) { e.stopPropagation(); openMoveCluster534(b.dataset.clmove71); return; }   // bản 5.90 fix71\n", "");
rep("    (() => { const PS = profiles(), d71 = [wsProf529, db.settings && db.settings.lastWs71].find(id => id && PS.some(p => p.id === id)) || (PS[0] || {}).id;   // bản 5.90 fix71: chọn ngành cho cụm (trước đây luôn gắn ngành đầu tiên)\n" +
  "      return '<label class=\"hint\">Thuộc ngành</label><select id=\"nc539Prof\" style=\"width:100%;margin:4px 0 12px\">' + PS.map(p => '<option value=\"' + p.id + '\"' + (p.id === d71 ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('') + '</select>'; })() +", "    '' +");
rep("prof = ($('nc539Prof') && $('nc539Prof').value) || (profiles()[0] || {}).id;", "prof = (profiles()[0] || {}).id;   // bản 5.90 fix72: cụm không gắn ngành (giữ trường nội bộ)");
rep("  const opts = PS.map(p => {\n    const cs = C.filter(c => c.prof === p.id); if (!cs.length) return '';\n    return '<optgroup label=\"' + esc(p.name) + '\">' + cs.map(c => '<option value=\"' + c.id + '\"' + (c.id === preCid ? ' selected' : '') + '>' + esc(c.sys === 'tray539' ? 'Chưa xếp cụm' : c.name) + ' (' + (c.gids || []).length + ' nhóm)</option>').join('') + '</optgroup>';\n  }).join('');",
  "  const opts = C.map(c => '<option value=\"' + c.id + '\"' + (c.id === preCid ? ' selected' : '') + '>' + esc(c.sys === 'tray539' ? 'Chưa xếp cụm' : c.name) + ' (' + (c.gids || []).length + ' nhóm)</option>').join('');   // bản 5.90 fix72: không chia theo ngành");
rep("    const c = C.find(x => x.prof === wsProf529 && !x.sys); if (c) return c.id;\n    const t = C.find(x => x.prof === wsProf529 && x.sys === 'tray539'); if (t) return t.id;\n", "");
rep("vào cụm \"' + c.name + '\" (ngành ' + pfShort(pfById(c.prof)) + ').');", "vào cụm \"' + c.name + '\".');", 2);
rep("  const targets = clusters44().filter(x => x.id !== cid && x.prof === c.prof);", "  const targets = clusters44().filter(x => x.id !== cid);   // bản 5.90 fix72");
rep("'<p class=\"hint\">Cụm này thuộc ngành <b>' + esc((pfById(c.prof) || {}).name || c.prof) + '</b> và có <b>'", "'<p class=\"hint\">Cụm này có <b>'");
rep("  let t = C.find(c => c.sys === 'tray539' && c.prof === prof);", "  let t = C.find(c => c.sys === 'tray539' && c.prof === prof) || C.find(c => c.sys === 'tray539');   // bản 5.90 fix72: một khay chung");
rep("Mỗi nhóm chỉ nằm trong đúng một cụm; mỗi cụm thuộc đúng một ngành. Nhóm chưa xếp cụm nằm ở khay \"Chưa xếp cụm\" của ngành đó.",
  "Mỗi nhóm chỉ nằm trong đúng một cụm. Cụm không gắn với ngành: vào ngành nào thì tool quét / phân tích theo ngành đó. Nhóm chưa xếp cụm nằm ở khay \"Chưa xếp cụm\".");

rep("          const gp = forced ? scanPids.slice() : [profOfGroup529(g)].filter(id => scanPids.includes(id)); // bản 5.29: ngành của nhóm = ngành của cụm chứa nó",
  "          const gp = scanPids.slice();   // bản 5.90 fix72: ngành = ngành đang quét, không theo cụm chứa nhóm");
// 5) Agent: bỏ ngành của cụm
rep("cum_nhom: C.map(c => ({ ten: c.name, nganh: pfShort(pfById(c.prof)), so_nhom:", "cum_nhom: C.map(c => ({ ten: c.name, so_nhom:");
fs.writeFileSync(f, s);
console.log('ok');
