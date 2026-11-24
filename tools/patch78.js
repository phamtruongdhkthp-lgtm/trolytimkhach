// fix78 (anh chốt 06/11): Tiện ích mục 2 "Trả lời bình luận" -> "Quét UID thành viên nhóm": anh dán link nhóm, tool vào trang Thành viên,
// cuộn hết danh sách, lấy UID (số) của từng thành viên, xuất file .txt mỗi dòng 1 UID (mỗi nhóm 1 file) vào Downloads\UID nhom.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- dữ liệu ----
rep("  macroTest: '{Chào|Hi} {you}, {r}',",
  "  macroTest: '{Chào|Hi} {you}, {r}',\n  uid: { links: '', max: 0, last: {} },   // bản 5.90 fix78: quét UID thành viên nhóm (max 0 = lấy hết)");
rep("harvest: 'Quét tương tác', gcmt: 'Bình luận vào bài nhóm' };",
  "harvest: 'Quét tương tác', gcmt: 'Bình luận vào bài nhóm', uid: 'Quét UID' };");

// ---- phần chạy ----
const CODE = String.raw`
// ===================== Bản 5.90 fix78 (anh chốt 06/11): 2. QUÉT UID THÀNH VIÊN NHÓM (thay "Trả lời bình luận") =====================
// Anh dán link nhóm (mỗi dòng 1 nhóm). Nhóm chia cho các tài khoản đã tick (nhóm i -> tài khoản i % số tài khoản), mỗi tài khoản chạy lặng
// ngoài màn hình: mở trang Thành viên của nhóm, cuộn tới khi Facebook không tải thêm ai, lấy UID số từ link /groups/.../user/<UID> hoặc profile.php?id=<UID>.
// Mỗi nhóm 1 file .txt, mỗi dòng 1 UID (không trùng), lưu ở Downloads\UID nhom; cứ 300 UID mới lại ghi file 1 lần nên bấm Dừng giữa chừng vẫn có file.
// Chỉ đọc danh sách, không bấm gì trên Facebook. Facebook hỏi xác minh / mất đăng nhập thì dừng tài khoản đó.
const UID78_JS = ${'`'}(() => { const S = window.__u78 = window.__u78 || new Set(), out = [];
  for (const a of document.querySelectorAll('a[href*="/user/"],a[href*="profile.php?id="]')) {
    const h = a.href || '', m = h.match(/\\/groups\\/[^/]+\\/user\\/(\\d{5,})/) || h.match(/profile\\.php\\?id=(\\d{5,})/);
    if (m && !S.has(m[1])) { S.add(m[1]); out.push(m[1]); }
  }
  const t = ((document.querySelector('[role="main"]') || document.body).innerText || '').slice(0, 6000);
  const mm = t.match(/(?:Thành viên|Members)\\s*[·•]\\s*([\\d.,]+)/i);
  const name = (document.title || '').replace(/^\\(\\d+\\)\\s*/, '').replace(/\\s*\\|\\s*Facebook\\s*$/i, '').replace(/^(?:Thành viên|Members)\\s*[|·•-]\\s*/i, '').trim();
  window.scrollTo(0, document.documentElement.scrollHeight);
  return JSON.stringify({ add: out, total: mm ? parseInt(mm[1].replace(/[.,]/g, ''), 10) || 0 : 0, name }); })()${'`'};
const uid78Progs = {};
function uid78P(acct, patch) { const p = uid78Progs[acct]; if (!p) return; Object.assign(p, patch || {}); try { renderProgStack83(); } catch (e) {} }
function progUidBars78() { return Object.values(uid78Progs).map(p => ({ paused: ti50Pause.has(ti51K('uid', p.acct)), kind: 'uid', id: p.acct, title: 'Quét UID · ' + accName(p.acct), dn: p.n || 0, total: p.total || 0, pct: p.total ? Math.min(100, Math.round((p.n || 0) * 100 / p.total)) : Math.min(95, Math.round((p.gi || 0) * 100 / (p.gn || 1))), next: p.msg || '', started: p.started })); }
const uid78Stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()); };
async function uid78Save(file, list) { const r = await api('/api/uid78/save', JSON.stringify({ name: file, text: list.join('\r\n') + '\r\n' })); if (!r || !r.ok) throw new Error((r && r.error) || 'không ghi được file'); return r.path; }
async function uid78Group(acct, g, K) {
  const c = ti32().uid, cap = Math.max(0, +c.max || 0), all = [], seenAll = new Set();
  let file = '', path = '', name = g, total = 0, saved = 0;
  await ti32Tab(acct, 'https://www.facebook.com/groups/' + g + '/members', async tab => {
    let idle = 0;
    for (let i = 0; i < 20000 && idle < 10; i++) {
      await ti50Hold(K); if (ti49S(K)) break;
      if (i && i % 25 === 0) { const gd = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => ''); if (gd === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý'); if (gd === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook'); }
      let r = null; try { r = JSON.parse(await tabEval71(acct, tab, UID78_JS) || 'null'); } catch (e) { r = null; }
      if (!r) { idle++; await ti32Sleep(2000, 3000); continue; }
      if (r.name && name === g) name = r.name; if (r.total) total = r.total;
      let nw = 0; for (const u of r.add) if (!seenAll.has(u)) { seenAll.add(u); all.push(u); nw++; }
      if (!file) file = 'UID_' + String(name).replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 60) + '_' + g + '_' + uid78Stamp() + '.txt';
      idle = nw ? 0 : idle + 1;
      uid78P(acct, { n: all.length, total: cap ? Math.min(cap, total || cap) : total, msg: String(name).slice(0, 40) + ': ' + all.length + (total ? '/' + total : '') + ' UID' });
      if (cap && all.length >= cap) break;
      if (all.length - saved >= 300) { path = await uid78Save(file, all); saved = all.length; }
      await ti32Sleep(idle ? 2500 : 1300, idle ? 4000 : 2400);
    }
    if (!all.length) { const d = await tabDiag72(acct, tab); throw new Error('không thấy thành viên nào (tài khoản chưa vào nhóm, hoặc nhóm ẩn danh sách thành viên)' + (d ? '. Mẫu trang: ' + d : '')); }
  }, { park: true });
  const list = cap ? all.slice(0, cap) : all;
  path = await uid78Save(file, list);
  c.last[g] = { name, n: list.length, total, path, file, at: Date.now(), by: acct }; save();
  return { name, n: list.length, total, path };
}
async function uid78Acct(acct, groups) {
  const K = ti51K('uid', acct); let ok = 0, sum = 0; const errs = [];
  uid78Progs[acct] = { acct, n: 0, total: 0, gi: 0, gn: groups.length, msg: 'Đang mở nhóm...', started: Date.now() }; uid78P(acct);
  try {
    for (let i = 0; i < groups.length; i++) {
      await ti50Hold(K); if (ti49S(K)) break;
      const g = groups[i]; uid78P(acct, { gi: i, n: 0, total: 0, msg: 'Nhóm ' + (i + 1) + '/' + groups.length + ': mở trang Thành viên' });
      ti32Say('<b>Quét UID</b> (' + esc(accName(acct)) + '): nhóm ' + esc(g) + ' — đang cuộn danh sách thành viên...');
      try {
        const r = await uid78Group(acct, g, K); ok++; sum += r.n;
        addLog('tienich', 'Quét UID (' + accName(acct) + '): nhóm ' + r.name + ' — ' + r.n + ' UID' + (r.total ? ' (nhóm ghi ' + r.total + ' thành viên)' : '') + (ti49S(K) ? ', dừng giữa chừng' : '') + '. File: ' + r.path);
      } catch (e) {
        if (/xác minh|mất đăng nhập/.test(e.message)) throw e;
        errs.push(g); addLog('tienich', 'Quét UID (' + accName(acct) + '): nhóm ' + g + ' bỏ qua — ' + e.message + '.');
      }
      try { renderTi32(); } catch (e) {}
    }
  } finally { delete uid78Progs[acct]; try { renderProgStack83(); } catch (e) {} }
  return 'đã quét ' + ok + '/' + groups.length + ' nhóm, ' + sum + ' UID' + (errs.length ? ', bỏ qua ' + errs.length + ' nhóm' : '') + ' — file ở Downloads\\UID nhom';
}
function uid78Start(ids) {
  const c = ti32().uid, groups = gc68Groups(c.links), accts = ids || ti49Accts();
  if (!groups.length) return 'Chưa có link nhóm hợp lệ (mỗi dòng 1 link facebook.com/groups/...).';
  const by = {}; accts.forEach((a, i) => { by[a] = groups.filter((_, j) => j % accts.length === i); });
  const use = accts.filter(a => by[a].length);
  ti49Multi('Quét UID thành viên nhóm', a => uid78Acct(a, by[a]), use, 'uid');
  return 'Bắt đầu quét UID ' + groups.length + ' nhóm: ' + use.map(a => accName(a) + ' ' + by[a].length + ' nhóm').join(', ') + '. File .txt (mỗi dòng 1 UID) lưu ở Downloads\\UID nhom.';
}
`;
rep("\n// ===================== Bản 5.90 fix68/fix69 (anh chốt 05/11): 7. TỰ BÌNH LUẬN VÀO BÀI TRONG NHÓM",
  CODE + "\n// ===================== Bản 5.90 fix68/fix69 (anh chốt 05/11): 7. TỰ BÌNH LUẬN VÀO BÀI TRONG NHÓM");

// ---- lưới thẻ ----
rep("  { k: 'reply', name: 'Trả lời bình luận', d: 'Trả lời khách dưới bài mình đã đăng', run: 'reply', kind: 'reply' },",
  "  { k: 'uid', name: 'Quét UID thành viên', d: 'Lấy UID thành viên nhóm, xuất file .txt mỗi dòng 1 UID', run: 'uid', kind: 'uid' },   // bản 5.90 fix78: thay Trả lời bình luận");
rep("const TI74_COLOR = { gcmt: '#ef4444',", "const TI74_COLOR = { uid: '#06b6d4', gcmt: '#ef4444',");
rep("    if (it.k === 'reply') return 'Bài đăng trong ' + (c.reply.days || '?') + ' ngày · tối đa ' + (c.reply.max || '?') + ' câu / lượt';",
  "    if (it.k === 'uid') { const L = Object.values(c.uid.last || {}); return gc68Groups(c.uid.links).length + ' nhóm · ' + (L.length ? 'đã xuất ' + L.length + ' file, ' + L.reduce((a, x) => a + (x.n || 0), 0).toLocaleString('vi-VN') + ' UID' : 'chưa quét'); }");
rep("it.kind === 'gcmt' ? progGcBars70() : []); } catch (e) { bars = []; }",
  "it.kind === 'gcmt' ? progGcBars70() : it.kind === 'uid' ? progUidBars78() : []); } catch (e) { bars = []; }");
rep("pausable = ['friend', 'join', 'gcmt'].includes(it.kind)", "pausable = ['friend', 'join', 'gcmt', 'uid'].includes(it.kind)");
rep("if (kind === 'gcmt') gc70P(a, { msg: 'Đang dừng...' });", "if (kind === 'gcmt') gc70P(a, { msg: 'Đang dừng...' }); if (kind === 'uid') uid78P(a, { msg: 'Đang dừng, ghi file...' });");
rep("Mục 1–3 chạy bằng tài khoản tick đầu tiên. Danh mục", "Quét UID chia nhóm cho các tài khoản đã tick. Mục 1 và 3 chạy bằng tài khoản tick đầu tiên. Danh mục");

// ---- khung cài đặt mục 2 ----
rep("    card('2. Trả lời bình luận trên bài mình đã đăng', ti32Field('reply.days', 'Bài đăng trong', 'text', 40, 'ngày') + ti32Field('reply.max', 'Tối đa', 'text', 50, 'câu / lượt') + '<div style=\"flex-basis:100%\">' + ti32Field('reply.text', 'Câu trả lời (dùng macro, {you} = tên người bình luận)', 'area') + '</div>',\n" +
  "      btn('reply', '▶ Trả lời ngay', true), 'Mở các bài tài khoản này đã đăng (có link trong lịch sử Đăng bài), trả lời mỗi người bình luận 1 lần (bấm \"Phản hồi\" ngay dưới bình luận của họ).') +",
  "    card('2. Quét UID thành viên nhóm', '<div style=\"flex-basis:100%\">' + ti32Field('uid.links', 'Link nhóm (mỗi dòng 1 nhóm)', 'area') + '</div>' + ti32Field('uid.max', 'Tối đa', 'text', 70, 'UID / nhóm (0 = lấy hết)') +   // bản 5.90 fix78\n" +
  "      (() => { const L = Object.entries(c.uid.last || {}).sort((x, y) => (y[1].at || 0) - (x[1].at || 0)).slice(0, 12); return L.length ? '<div style=\"flex-basis:100%;max-height:200px;overflow:auto;font-size:13px\">' + L.map(([g, x]) => '<div style=\"padding:3px 0;border-bottom:1px solid var(--line2)\">📄 <b>' + esc(x.name || g) + '</b> — ' + (x.n || 0).toLocaleString('vi-VN') + ' UID' + (x.total ? ' <span class=\"hint\">/ nhóm ghi ' + x.total.toLocaleString('vi-VN') + ' thành viên</span>' : '') + ' <span class=\"hint\">· ' + esc(accName(x.by)) + ' · ' + new Date(x.at).toLocaleString('vi-VN') + '</span> <a href=\"#\" data-ti32run=\"uidopen\" data-uidfile=\"' + esc(x.file || '') + '\">Mở file</a></div>').join('') + '</div>' : ''; })(),\n" +
  "      btn('uid', '▶ Quét UID', true) + btn('uidopen', '📂 Mở thư mục UID'), 'Tool vào trang <b>Thành viên</b> của từng nhóm (chạy lặng ngoài màn hình), cuộn tới khi Facebook không tải thêm ai, lấy UID số của từng thành viên. Mỗi nhóm xuất 1 file .txt, <b>mỗi dòng 1 UID</b>, không trùng, lưu ở thư mục <b>Downloads\\\\UID nhom</b> (tên file có tên nhóm + giờ quét). Nhiều tài khoản đã tick thì chia nhóm cho nhau, chạy song song. Bấm Dừng giữa chừng vẫn có file với số UID đã lấy. Tài khoản phải là thành viên nhóm (hoặc nhóm công khai cho xem danh sách); nhóm rất đông Facebook có thể ngừng tải trước khi đủ hết. Chỉ đọc danh sách, không bấm gì trên Facebook.') +");

// ---- nút ----
rep("  if (k === 'reply') return ti32Run('Trả lời bình luận', a, () => ti32Reply(a), 'reply');",
  "  if (k === 'uid') { document.querySelectorAll('#ti32Body [data-ti32f^=\"uid.\"]').forEach(t => { const f = t.dataset.ti32f.split('.')[1]; c.uid[f] = f === 'max' ? Math.max(0, parseInt(t.value, 10) || 0) : t.value; }); save(); const m = uid78Start(); toast(m, 8000); ti32Say('<b>Quét UID</b>: ' + esc(m)); addLog('tienich', 'Quét UID: ' + m); return; }   // bản 5.90 fix78\n" +
  "  if (k === 'uidopen') { if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; } api('/api/uid78/open', b.dataset.uidfile || '').then(r => { if (!r.ok) toast(r.error); }).catch(er => toast(er.message)); return; }");

// ---- chồng thanh tiến trình ----
rep("typeof progGcBars70 === 'function' ? progGcBars70() : [])", "typeof progGcBars70 === 'function' ? progGcBars70() : [], typeof progUidBars78 === 'function' ? progUidBars78() : [])");
rep("      const sub = b.kind === 'send' ? b.next : b.kind === 'gcmt' ?", "      const sub = b.kind === 'send' || b.kind === 'uid' ? b.next : b.kind === 'gcmt' ?");
rep("const pausable = b.kind === 'friend' || b.kind === 'join' || b.kind === 'gcmt', line", "const pausable = b.kind === 'friend' || b.kind === 'join' || b.kind === 'gcmt' || b.kind === 'uid', line");
rep("if (parts[0] === 'friend' || parts[0] === 'join' || parts[0] === 'gcmt') { const a49 = parts[1]; if (parts[0] === 'gcmt') gc70P(a49, { msg: 'Đang dừng...' });",
  "if (parts[0] === 'friend' || parts[0] === 'join' || parts[0] === 'gcmt' || parts[0] === 'uid') { const a49 = parts[1]; if (parts[0] === 'gcmt') gc70P(a49, { msg: 'Đang dừng...' }); if (parts[0] === 'uid') uid78P(a49, { msg: 'Đang dừng, ghi file...' });");
rep("#gProgStack .prog83.gcmt{border:1px solid #ef4444;background:#2a0b0b}",
  "#gProgStack .prog83.gcmt{border:1px solid #ef4444;background:#2a0b0b}\n" +
  "#gProgStack .prog83.uid{border:1px solid #06b6d4;background:#062126}   /* bản 5.90 fix78: Quét UID màu xanh ngọc */\n" +
  "#gProgStack .prog83.uid .gp-txt{color:#cffafe}\n#gProgStack .prog83.uid .gp-pct{color:#22d3ee}\n#gProgStack .prog83.uid .gp-track{background:#083640}\n" +
  "#gProgStack .prog83.uid .gp-track::after{background:linear-gradient(90deg,transparent,rgba(34,211,238,.95),transparent)}\n#gProgStack .prog83.uid .gp-fill{background:linear-gradient(90deg,#0e7490,#06b6d4,#67e8f9)}");

// ---- Agent ----
rep("2) Trả lời bình luận trên bài mình đã đăng (trong N ngày, tối đa N câu);",
  "2) Quét UID thành viên nhóm (lệnh quet_uid_nhom): link nhóm mỗi dòng 1 nhóm, tool vào trang Thành viên cuộn hết, xuất mỗi nhóm 1 file .txt mỗi dòng 1 UID ở Downloads\\\\UID nhom, chia nhóm cho các tài khoản đã tick;");
rep("tra_loi_binh_luan: ['Trả lời bình luận', a => ti32Reply(a)], ", "");
rep("viec: \"nuoi\"|\"tra_loi_binh_luan\"|\"quet_tuong_tac\"", "viec: \"nuoi\"|\"quet_tuong_tac\"");
rep("tra_loi_binh_luan: {so_ngay, toi_da, cau}; ", "");
rep("  dung_tien_ich: { mo_ta:",
  "  quet_uid_nhom: { mo_ta: 'Tiện ích 2: quét UID thành viên nhóm, xuất mỗi nhóm 1 file .txt (mỗi dòng 1 UID) vào Downloads\\\\UID nhom. tham_so: {links: [...link nhóm facebook.com/groups/...], toi_da: số UID tối đa mỗi nhóm (0 = lấy hết), tai_khoan: tên hoặc [\"tên 1\", \"tên 2\"] hoặc \"tat_ca\" (bỏ trống = các tài khoản đã tick ở Tiện ích; nhiều tài khoản thì chia nhóm)}', run: async a => {   // bản 5.90 fix78\n" +
  "    const c = ti32().uid; const L = ag35List(a.links).map(String).join('\\n'); if (L.trim()) c.links = L; ag35Set(c, 'max', a.toi_da, 0, 1e7);\n" +
  "    let ids = null; if (a.tai_khoan !== undefined && a.tai_khoan !== null && a.tai_khoan !== '') { const r = ag35Accs(/^(tất cả|tat ca|tat_ca|all)$/i.test(String(a.tai_khoan).trim()) ? 'tat_ca' : a.tai_khoan); if (r.err) return r.err; ids = r.ids; }\n" +
  "    save(); try { renderTi32(); } catch (e) {} return uid78Start(ids);\n" +
  "  } },\n" +
  "  dung_tien_ich: { mo_ta:");
rep("PAGES.tienich32 = ['Tiện ích', 'THỬ NGHIỆM', 'Nuôi tài khoản, trả lời bình luận, quét người tương tác",
  "PAGES.tienich32 = ['Tiện ích', 'THỬ NGHIỆM', 'Nuôi tài khoản, quét UID thành viên nhóm, quét người tương tác");

fs.writeFileSync(f, s);
console.log('ok');
