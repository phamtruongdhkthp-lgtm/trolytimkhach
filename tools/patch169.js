// fix169 (anh 01/12 "Làm tiếp đợt 3" — mục 84, ĐỢT 3): trang riêng "Up và Đăng lại" (menu ĐĂNG BÀI).
// - Bảng Up: mọi bài đã đăng vào nhóm / đã bật Up: trạng thái, khung giờ, tài khoản, số nhóm đang up, lượt up hôm nay, lượt kế, công tắc Up,
//   nút ✎ mở đúng bài ở Lịch đăng để sửa khung giờ / câu up (cài đặt Up vẫn nằm trong bài như cũ). Báo "đã dừng toàn bộ Up" + nút Mở lại up,
//   tài khoản đang dừng vì Facebook xác minh.
// - Khối "Đăng lại từ trang cá nhân" chuyển từ Lịch đăng sang trang này (giữ nguyên mọi thứ bên trong).
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// trang mới + chuyển khối Đăng lại
rep('<section class="tab" id="tab-dangcanhan"><div class="card" id="rp126card"></div><div class="card"><div id="pbody-dangcanhan"></div></div></section>',
  '<section class="tab" id="tab-dangcanhan"><div class="card"><div id="pbody-dangcanhan"></div></div></section>\n<section class="tab" id="tab-updanglai"><div class="card" id="up169card"></div><div class="card" id="rp126card"></div></section>');
rep("  khobai: ['Kho bài', 'KHO BÀI',", "  updanglai: ['Up và Đăng lại', 'ĐĂNG BÀI', 'Up: đẩy bài đã đăng lên đầu nhóm theo khung giờ của từng bài. Đăng lại: lấy bài cũ trên trang cá nhân đăng lại vào nhóm.'],   // bản 5.90 fix169\n  khobai: ['Kho bài', 'KHO BÀI',");
{ const a = '<button class="nav-item" data-tab="khobai">\n'; const i = s.indexOf(a); if (i < 0 || s.split(a).length !== 2) throw new Error('nav khobai');
  const j = s.indexOf('</button>\n', i) + '</button>\n'.length;
  s = s.slice(0, j) + '      <button class="nav-item" data-tab="updanglai">\n' +
    '        <span class="nav-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M6 11l6-6 6 6"/><path d="M5 21h14"/></svg></span>\n' +
    '        <span class="nav-txt"><b>Up và Đăng lại</b><small>Đẩy bài lên đầu nhóm, đăng lại bài cũ</small></span>\n' +
    '      </button>\n' + s.slice(j); }
rep("g('khobai'), lab('TÀI KHOẢN')", "g('khobai'), g('updanglai'), lab('TÀI KHOẢN')");
rep('<span class="nav-txt"><b>Lịch đăng</b><small>Đăng theo lịch, Up, Đăng lại</small></span>', '<span class="nav-txt"><b>Lịch đăng</b><small>Đăng vào nhóm theo lịch</small></span>');
rep("if (psm) psm.textContent = 'Đăng theo lịch, Up, Đăng lại';", "if (psm) psm.textContent = 'Đăng vào nhóm theo lịch';");
rep("{ const st122 = window.showTab; window.showTab = tab => { st122(tab); if (tab === 'dangcanhan') { try { rp126Render(); } catch (e) { console.error(e); } } }; }",
  "{ const st122 = window.showTab; window.showTab = tab => { st122(tab); if (tab === 'updanglai') { try { rp126Render(); } catch (e) { console.error(e); } try { up169Render(); } catch (e) { console.error(e); } } }; }   // bản 5.90 fix169: khối Đăng lại ở trang Up và Đăng lại");

// bảng Up
rep('function rerenderPost41() {', [
  '// ---------- bản 5.90 fix169: bảng Up ở trang "Up và Đăng lại" ----------',
  'function up169Rows() {',
  "  const C = db.upCfg73 || {}, U = db.up73 || {}, dk = new Date().toISOString().slice(0, 10), now = Date.now();",
  '  const out = [];',
  '  for (const p of posts41()) {',
  '    const cfg = C[p.id]; let runs = []; try { runs = bumpRuns72(p.id); } catch (e) { runs = []; }',
  "    const pre = p.id + '|', all = Object.keys(U).filter(k => k.startsWith(pre)), k4 = all.filter(k => k.split('|').length === 4), keys = k4.length ? k4 : all;",
  '    if (!(cfg && cfg.on) && !keys.length && !runs.length) continue;',
  '    const S = keys.map(k => U[k]).filter(Boolean), on = S.filter(x => x.on && x.link);',
  '    let today = 0; for (const x of S) if (x.dayKey === dk && x.winCounts73) for (const v of Object.values(x.winCounts73)) today += +v || 0;',
  '    const nx = on.map(x => x.nextUpAt || 0).filter(t => t > 0).sort((a, b) => a - b)[0] || 0, last = Math.max(0, ...S.map(x => x.lastUpAt || 0));',
  "    const acc = [...new Set(keys.map(k => k.split('|')[2]).concat(runs.map(r => r.acct || 'main')))].map(accName);",
  '    let wins = []; try { wins = cfg ? upWindows73(cfg).filter(upWinOk73) : []; } catch (e) { wins = []; }',
  '    const errs = S.filter(x => x.lastError && !(x.on && x.link)).length;',
  '    out.push({ p, cfg, on: !!(cfg && cfg.on), nOn: on.length, nGroups: Math.max(runs.length, keys.length), today, nx, last, acc, wins, errs, perDay: wins.reduce((a, w) => a + upWinMax73(w), 0) });',
  '  }',
  '  return out.sort((a, b) => (b.on - a.on) || (b.last - a.last));',
  '}',
  'function up169Html() {',
  "  const R = up169Rows(), stop = upStop73(), cpA = (() => { try { return Object.keys(cp166()).filter(a => cp166()[a]); } catch (e) { return []; } })(), now = Date.now();",
  "  const nOn = R.filter(r => r.on).length, today = R.reduce((a, r) => a + r.today, 0);",
  "  const hm = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + (new Date(t).toDateString() === new Date().toDateString() ? '' : ' ' + d.getDate() + '/' + (d.getMonth() + 1)); };",
  "  const row = r => { const st = !r.on ? ['Tắt', 'off'] : stop ? ['Đã dừng', 'stop'] : r.nOn ? ['Đang up', 'run'] : ['Chờ link', 'wait'];",
  "    const win = r.wins.length ? r.wins.map(w => w.from + '–' + w.to + ' ×' + upWinMax73(w)).join(', ') : '<span class=\"up169warn\">chưa đặt khung giờ</span>';",
  "    const next = !r.on ? '—' : stop ? 'chờ anh mở lại' : r.nx ? (r.nx <= now ? 'sắp up' : hm(r.nx)) : (r.today >= r.perDay && r.perDay ? 'đủ lượt hôm nay' : '—');",
  "    return '<tr class=\"up169' + st[1] + '\"><td><b title=\"' + esc(postName78(r.p)) + '\">' + esc(postName78(r.p)) + '</b><small>' + esc(r.acc.join(', ') || '—') + '</small></td>' +",
  "      '<td><span class=\"up169pill ' + st[1] + '\">' + st[0] + '</span>' + (r.on && r.errs ? '<small class=\"up169warn\">' + r.errs + ' nhóm chưa lấy được link</small>' : '') + '</td>' +",
  "      '<td>' + r.nOn + '/' + r.nGroups + ' nhóm</td><td>' + win + '</td><td><b>' + r.today + '</b>' + (r.perDay ? '<small>tối đa ' + r.perDay + '</small>' : '') + '</td><td>' + next + (r.last ? '<small>lần cuối ' + hm(r.last) + '</small>' : '') + '</td>' +",
  "      '<td class=\"up169act\"><label class=\"camp-switch\" title=\"Bật / tắt Up bài này\"><input type=\"checkbox\" data-up73toggle=\"' + r.p.id + '\"' + (r.on ? ' checked' : '') + '><span></span></label><button type=\"button\" class=\"btn sm\" data-up169edit=\"' + r.p.id + '\" title=\"Sửa khung giờ, số lần, câu up của bài này (mở ở Lịch đăng)\">✎</button></td></tr>'; };",
  "  return '<div class=\"up169head\"><h2>⬆ Up bài</h2><span class=\"up169sum\">' + nOn + ' bài đang bật · ' + today + ' lượt up hôm nay</span></div>' +",
  "    (stop ? '<div class=\"up169stop\"><b>⛔ Đã dừng toàn bộ Up:</b> ' + esc(stop.reason || '') + (stop.detail ? ' — ' + esc(stop.detail) : '') + ' (từ ' + hm(stop.at) + '). Xử lý xong trên Facebook rồi bấm <button type=\"button\" class=\"btn sm pri\" data-up73resume=\"1\">Mở lại up</button></div>' : '') +",
  "    (cpA.length ? '<div class=\"up169cp\">Tài khoản đang dừng vì Facebook xác minh: <b>' + esc(cpA.map(accName).join(', ')) + '</b> — Up của tài khoản này tạm dừng. Xử lý xong thì bấm \"✓ Đã xử lý\" ở trang <a href=\"#\" data-goto41=\"taikhoan\">Tài khoản</a>.</div>' : '') +",
  "    (R.length ? '<div class=\"up169wrap\"><table class=\"up169t\"><thead><tr><th>Bài</th><th>Trạng thái</th><th>Nhóm đang up</th><th>Khung giờ · tối đa</th><th>Hôm nay</th><th>Lượt kế</th><th>Up</th></tr></thead><tbody>' + R.map(row).join('') + '</tbody></table></div>' : '<p class=\"hint\">Chưa có bài nào đăng vào nhóm. Bài đăng xong ở Lịch đăng sẽ hiện ở đây để bật Up.</p>') +",
  "    '<p class=\"hint\" style=\"margin:10px 0 0\">Khung giờ, số lần và câu up là của từng bài: bấm ✎ để sửa (mở bài đó ở Lịch đăng). Up chỉ chạy cho bài đăng trong 7 ngày gần nhất; mỗi bài cách nhau ít nhất 15 phút.</p>';",
  '}',
  'function up169Render() {',
  "  const el = $('up169card'); if (!el || currentTab !== 'updanglai') return;",
  '  if (el.contains(document.activeElement) && document.activeElement.tagName !== \'BODY\' && document.activeElement.type !== \'checkbox\') return;',
  '  const h = up169Html(); if (el.dataset.sig === h) return; el.dataset.sig = h; el.innerHTML = h;',
  '}',
  "setInterval(() => { if ((typeof LANE !== 'undefined' && LANE) || document.hidden || currentTab !== 'updanglai') return; try { up169Render(); } catch (e) { /* bỏ qua */ } }, 5000);",
  "document.addEventListener('click', e => {",
  "  const b = e.target.closest && e.target.closest('[data-up169edit]'); if (!b) return; e.preventDefault();",
  "  const id = b.dataset.up169edit; showTab('dangcanhan'); editPost72 = id; rerenderPost41();",
  "  setTimeout(() => { const ed = document.querySelector('[data-ed72wrap]'); if (ed) { editSnap82 = snapEdit82(); const up = [...ed.querySelectorAll('h3')].find(h => /Up bài/.test(h.textContent)); (up || ed).scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 120);",
  '});',
  "document.addEventListener('change', e => { if (e.target && e.target.dataset && e.target.dataset.up73toggle && currentTab === 'updanglai') setTimeout(() => { try { const el = $('up169card'); if (el) el.dataset.sig = ''; up169Render(); } catch (er) {} }, 1500); });",
  "try { document.head.insertAdjacentHTML('beforeend', '<style id=\"up169css\">' +",
  "  '#up169card{margin-bottom:14px}.up169head{display:flex;align-items:center;gap:12px;margin-bottom:10px}.up169head h2{margin:0;flex:1}.up169sum{color:var(--muted);font-size:13px}' +",
  "  '.up169stop{padding:10px 12px;border-radius:10px;background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.45);margin-bottom:10px;font-size:13.5px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +",
  "  '.up169cp{padding:9px 12px;border-radius:10px;background:rgba(245,158,11,.08);border:1px solid rgba(245,158,11,.4);margin-bottom:10px;font-size:13px}' +",
  "  '.up169wrap{overflow-x:auto}.up169t{width:100%;border-collapse:collapse;font-size:13px}.up169t th{text-align:left;font-weight:500;color:var(--muted);padding:8px 10px;border-bottom:1px solid var(--line2)}' +",
  "  '.up169t td{padding:9px 10px;border-top:1px solid rgba(120,160,255,.12);vertical-align:middle}.up169t td small{display:block;color:var(--muted);font-size:11.5px;margin-top:2px}' +",
  "  '.up169t td:first-child b{display:block;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.up169t tr.up169off td{opacity:.72}' +",
  "  '.up169act{white-space:nowrap}.up169act .camp-switch{display:inline-flex;vertical-align:middle;margin-right:8px}' +",
  "  '.up169pill{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;background:rgba(148,163,184,.15);color:#cbd5e1}.up169pill.run{background:rgba(20,184,166,.16);color:#5eead4}.up169pill.stop{background:rgba(239,68,68,.16);color:#fca5a5}.up169pill.wait{background:rgba(245,158,11,.14);color:#fbbf24}' +",
  "  '.up169warn{color:#fbbf24}html.theme-light .up169pill{color:#334155}html.theme-light .up169pill.run{color:#0f766e}html.theme-light .up169pill.stop{color:#b91c1c}html.theme-light .up169pill.wait{color:#b45309}' +",
  "  '</style>'); } catch (e) {}",
  'function rerenderPost41() {'].join('\n'));
rep("if (POSTF.includes(currentTab)) renderPostTab(currentTab); updCnt41();", "if (POSTF.includes(currentTab)) renderPostTab(currentTab); if (currentTab === 'updanglai') try { up169Render(); } catch (e169) {} updCnt41();");

// agent
rep("  '- (bản fix162) ", "  '- (bản fix169) Trang mới \"Up và Đăng lại\" (menu ĐĂNG BÀI, dưới Kho bài): bảng Up của mọi bài đã đăng vào nhóm (đang up / tắt / đã dừng, khung giờ, lượt up hôm nay, lượt kế, công tắc Up, nút ✎ mở bài ở Lịch đăng để sửa khung giờ và câu up); khối \"Đăng lại từ trang cá nhân\" chuyển từ Lịch đăng sang trang này." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");

rep("ver: 'bản 5.90 fix168'", "ver: 'bản 5.90 fix169'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix168)' + bs + 'n', b = '(bản 5.90 fix169)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.168.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.168.0').join('5.90.169.0')); }
console.log('patch169 OK');
