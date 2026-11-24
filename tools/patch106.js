// fix106 (anh chốt 11/11 "Build đi" — CHỈ mục 7 của danh sách chờ build): Tiện ích 7 "Tra SĐT công khai từ UID".
// Đầu vào: file .txt mỗi dòng 1 UID. Tool mở trang cá nhân của từng UID, mục Giới thiệu › Thông tin liên hệ, CHỈ đọc số điện thoại
// người đó TỰ CÔNG KHAI (đúng như tài khoản Facebook đang dùng nhìn thấy). Không dùng nguồn nào khác. Trần hồ sơ/ngày anh tự điền.
// Xuất: "UID <tab> SĐT" để đối chiếu + nút "Chỉ SĐT" (mỗi dòng 1 số).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// --- khóa / tên / dữ liệu ---
rep("const TI103_KEYS = ['nuoi', 'uid', 'harvest', 'grp', 'friend', 'gcmt'];",
  "const TI103_KEYS = ['nuoi', 'uid', 'harvest', 'grp', 'friend', 'gcmt', 'sdt'];   // bản 5.90 fix106: + sdt");
rep("friend: 'friend', gcmt: 'gcmt' };", "friend: 'friend', gcmt: 'gcmt', sdt: 'sdt' };");
rep("  gcmt: { links: '', text: '', ai: true,",
  "  sdt: { max: 100, gapFrom: 8, gapTo: 20, list: [], file: '', res: {}, dayBy: {} },   // bản 5.90 fix106: tra SĐT công khai từ UID\n  gcmt: { links: '', text: '', ai: true,");
rep("gcmt: 'Bình luận vào bài nhóm', uid: 'Quét UID' };", "gcmt: 'Bình luận vào bài nhóm', uid: 'Quét UID', sdt: 'Tra SĐT' };");
rep("title: (p.kind === 'nuoi' ? 'Nuôi · ' : 'Quét tương tác · ')", "title: (p.kind === 'nuoi' ? 'Nuôi · ' : p.kind === 'sdt' ? 'Tra SĐT · ' : 'Quét tương tác · ')");

// --- thẻ trong lưới ---
rep("  { k: 'gcmt', name: 'Bình luận bài nhóm', d: 'Bình luận nội dung của anh vào bài trong nhóm', run: 'gcmt', kind: 'gcmt' }\n];",
  "  { k: 'gcmt', name: 'Bình luận bài nhóm', d: 'Bình luận nội dung của anh vào bài trong nhóm', run: 'gcmt', kind: 'gcmt' },\n" +
  "  { k: 'sdt', name: 'Tra SĐT công khai', d: 'Từ file UID, đọc SĐT người dùng tự công khai ở mục Giới thiệu trên trang cá nhân', run: 'sdt', kind: 'sdt' }   // bản 5.90 fix106\n];");
rep("nuoi: '#ec4899', reply: '#14b8a6', harvest: '#f97316' };", "nuoi: '#ec4899', reply: '#14b8a6', harvest: '#f97316', sdt: '#3b82f6' };");
rep("    if (it.k === 'gcmt') return gc68Groups(c.gcmt.links).length",
  "    if (it.k === 'sdt') { const st = sdt106Stat(); return st.total ? st.total.toLocaleString('vi-VN') + ' UID · đã tra ' + st.done.toLocaleString('vi-VN') + ' · có số ' + st.found.toLocaleString('vi-VN') : 'Chưa chọn file UID'; }\n" +
  "    if (it.k === 'gcmt') return gc68Groups(c.gcmt.links).length");
rep("(it.kind === 'nuoi' || it.kind === 'harvest') ? progBars95()", "(it.kind === 'nuoi' || it.kind === 'harvest' || it.kind === 'sdt') ? progBars95()");
rep("pausable = ['friend', 'join', 'gcmt', 'uid'].includes(it.kind)", "pausable = ['friend', 'join', 'gcmt', 'uid', 'sdt'].includes(it.kind)");
rep("if (kind === 'nuoi' || kind === 'harvest') p95(kind, a, { msg: 'Đang dừng...' });", "if (kind === 'nuoi' || kind === 'harvest' || kind === 'sdt') p95(kind, a, { msg: 'Đang dừng...' });");
rep("b.kind === 'nuoi' || b.kind === 'harvest' ? b.next", "b.kind === 'nuoi' || b.kind === 'harvest' || b.kind === 'sdt' ? b.next");

// --- khung cài đặt ---
rep("    ti74Head() +   // bản 5.90 fix74\n", "    ti74Head() + sdt106Card() +   // bản 5.90 fix74 · fix106\n");
rep("|reels|reelFrom|reelTo|videos|vidFrom|vidTo)$/.test(b)", "|reels|reelFrom|reelTo|videos|vidFrom|vidTo|gapFrom)$/.test(b)");

// --- nút ---
rep("  if (k === 'harvest') return ti32Run('Quét người tương tác', a, () => ti32Harvest(a), 'harvest');",
  "  if (k === 'sdtpick') { sdt106Pick(); return; }   // bản 5.90 fix106\n" +
  "  if (k === 'sdtexp') { sdt106Export(false); return; }\n" +
  "  if (k === 'sdtexp1') { sdt106Export(true); return; }\n" +
  "  if (k === 'sdtclr') { if (!confirm('Quên kết quả đã tra SĐT? Lần chạy sau tool tra lại từ đầu các UID trong file.')) return; c.sdt.res = {}; save(); renderTi32(); toast('Đã quên kết quả tra SĐT.'); return; }\n" +
  "  if (k === 'sdt') { sdt106Commit(); if (!c.sdt.list.length) { toast('Chọn file UID (.txt) trước: bấm 📂 Chọn file UID.', 7000); return; } return ti49Multi('Tra SĐT công khai', x => sdt106Run(x), null, 'sdt'); }\n" +
  "  if (k === 'harvest') return ti32Run('Quét người tương tác', a, () => ti32Harvest(a), 'harvest');");

// --- lệnh agent + hướng dẫn ---
rep("  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy (chạy ngay). tham_so: {}',",
  "  tra_sdt: { mo_ta: 'Tiện ích 7: tra SĐT người dùng TỰ CÔNG KHAI ở mục Giới thiệu › Thông tin liên hệ trên trang cá nhân Facebook, theo danh sách UID anh đã nạp bằng file .txt ở Tiện ích (bot không nạp file được). KHÔNG lấy SĐT từ nguồn nào khác. tham_so: {toi_da_ngay: số hồ sơ tối đa mỗi ngày cho MỖI tài khoản, cach_tu_giay, cach_den_giay, tai_khoan: tên hoặc [..] hoặc \"tat_ca\" (bỏ trống = tài khoản đã chọn cho tiện ích này), chay_ngay: true/false (false = chỉ đổi cài đặt / xem tiến độ)}', run: async a => {   // bản 5.90 fix106\n" +
  "    const c = ti32().sdt; ag35Set(c, 'max', a.toi_da_ngay, 1, 100000); ag35Set(c, 'gapFrom', a.cach_tu_giay, 3, 3600); ag35Set(c, 'gapTo', a.cach_den_giay, 3, 3600); save(); try { renderTi32(); } catch (e) {}\n" +
  "    const st = sdt106Stat(), info = 'Danh sách ' + (c.file || '(chưa nạp file)') + ': ' + st.total + ' UID, đã tra ' + st.done + ', có SĐT ' + st.found + ', còn ' + (st.total - st.done) + '. Trần ' + c.max + ' hồ sơ/ngày mỗi tài khoản, cách nhau ' + c.gapFrom + '–' + c.gapTo + ' giây.';\n" +
  "    if (a.chay_ngay === false || a.chay_ngay === 'false') return info;\n" +
  "    if (!st.total) return info + ' Anh vào Tiện ích › Tra SĐT công khai, bấm 📂 Chọn file UID trước.';\n" +
  "    let ids = null; if (a.tai_khoan !== undefined && a.tai_khoan !== null && a.tai_khoan !== '') { const r = ag35Accs(/^(tất cả|tat ca|tat_ca|all)$/i.test(String(a.tai_khoan).trim()) ? 'tat_ca' : a.tai_khoan); if (r.err) return r.err; ids = r.ids; } else { ids = ti49Accts('sdt'); if (!ids.length) return info + ' Chưa chọn tài khoản cho tiện ích này.'; }\n" +
  "    const n = await ti49Multi('Tra SĐT công khai', x => sdt106Run(x), ids, 'sdt'); return info + (n ? ' Đã bắt đầu tra bằng ' + ids.map(accName).join(', ') + '.' : '');\n" +
  "  } },\n" +
  "  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy (chạy ngay). tham_so: {}',");
rep("1 tài khoản không bình luận 2 lần vào cùng 1 bài.\\n' +",
  "1 tài khoản không bình luận 2 lần vào cùng 1 bài; 7) Tra SĐT công khai (lệnh tra_sdt): anh nạp file .txt mỗi dòng 1 UID ở Tiện ích, tool mở trang cá nhân từng UID (mục Giới thiệu › Thông tin liên hệ) và CHỈ lấy số người đó tự công khai, xuất file UID + SĐT và file chỉ SĐT; trần hồ sơ/ngày mỗi tài khoản anh tự đặt; Facebook cảnh báo thì tài khoản đó dừng cả ngày.\\n' +");

// --- phần chính ---
rep("async function h94Export(name, body) {",
  `// ===================== Bản 5.90 fix106 (anh chốt 11/11): TIỆN ÍCH 7 — TRA SĐT CÔNG KHAI TỪ UID =====================
// Chỉ đọc số điện thoại người dùng TỰ CÔNG KHAI ở trang cá nhân (Giới thiệu › Thông tin liên hệ), đúng như tài khoản đang dùng nhìn thấy.
// Không dùng nguồn nào khác, không đoán số. Nhịp ngẫu nhiên, trần/ngày anh tự đặt, Facebook cảnh báo thì tài khoản đó dừng cả ngày.
const SDT106_JS = \`(() => { const m = document.querySelector('[role="main"]') || document.body;
  const t = (m.innerText || '').slice(0, 20000), all = (document.body.innerText || '').slice(0, 30000);
  const tel = [...document.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href'));
  const nf = /Bạn hiện không xem được nội dung này|Trang này không hiển thị|Nội dung này hiện không hiển thị|This content isn.t available|This page isn.t available/i.test(all);
  const wr = /tạm thời bị chặn|Bạn tạm thời|đang dùng tính năng này quá nhanh|temporarily blocked|going too fast|You.re Temporarily Blocked/i.test(all);
  const ld = !!m.querySelector('[data-visualcompletion="loading-state"],[role="progressbar"]');
  return JSON.stringify({ t, tel, nf, wr, ld, u: location.href }); })()\`;
function sdt106Url(k) { return /^[0-9]+$/.test(k) ? 'https://www.facebook.com/profile.php?id=' + k + '&sk=about_contact_and_basic_info' : 'https://www.facebook.com/' + encodeURIComponent(k) + '/about_contact_and_basic_info'; }
function sdt106Parse(text) {   // mỗi dòng 1 UID (nhận cả link trang cá nhân / tên trang); bỏ trùng, giữ thứ tự
  const out = [], seen = new Set();
  for (let line of String(text || '').split(/\\r?\\n/)) {
    line = line.trim(); if (!line || line.startsWith('#')) continue;
    const tok = line.split(/[\\s,;|]+/)[0]; let k = '', m;
    if (/^[0-9]{5,20}$/.test(tok)) k = tok;
    else if ((m = tok.match(/[?&]id=([0-9]{5,20})/))) k = m[1];
    else if ((m = tok.match(/facebook\\.com\\/(?:people\\/[^/]+\\/)?([0-9]{5,20})(?:[/?#]|$)/))) k = m[1];
    else if ((m = tok.match(/facebook\\.com\\/([A-Za-z0-9.]{3,})\\/?(?:[?#]|$)/)) && !/^(profile\\.php|groups|pages|people|watch|reel|events)$/i.test(m[1])) k = m[1];
    else if (/^[A-Za-z][A-Za-z0-9.]{2,}$/.test(tok)) k = tok;
    if (k && !seen.has(k)) { seen.add(k); out.push(k); }
  }
  return out;
}
function sdt106Phones(r) {   // chỉ số Việt Nam đúng định dạng, chuẩn hóa về 0xxxxxxxxx
  const out = [];
  const add = raw => { let d = String(raw || '').replace(/[^0-9+]/g, ''); if (d.startsWith('+84')) d = '0' + d.slice(3); else if (d.startsWith('84') && (d.length === 11 || d.length === 12)) d = '0' + d.slice(2);
    if ((/^0[35789][0-9]{8}$/.test(d) || /^02[0-9]{9}$/.test(d)) && !out.includes(d)) out.push(d); };
  (r.tel || []).forEach(h => add(String(h).replace(/^tel:/i, '')));
  const re = /(?<![0-9])(?:\\+?84|0)[ .-]?(?:[35789][0-9]|2[0-9])(?:[ .-]?[0-9]){7,8}(?![0-9])/g;
  for (const x of String(r.t || '').match(re) || []) add(x);
  return out;
}
function sdt106Day(a) { const c = ti32().sdt, today = new Date().toDateString(); c.dayBy = c.dayBy || {}; if (!c.dayBy[a] || c.dayBy[a].d !== today) c.dayBy[a] = { d: today, n: 0 }; return c.dayBy[a]; }
function sdt106Stat() { const c = ti32().sdt, L = c.list || [], R = c.res || {}; let done = 0, found = 0, ph = 0; for (const k of L) { const x = R[k]; if (!x) continue; done++; if (x.p) { found++; ph += String(x.p).split(',').length; } } return { total: L.length, done, found, ph }; }
function sdt106Commit() { const c = ti32().sdt; document.querySelectorAll('#ti32Body [data-ti32f^="sdt."]').forEach(t => { const b = t.dataset.ti32f.split('.')[1]; if (/^(max|gapFrom|gapTo)$/.test(b)) c[b] = Math.max(b === 'max' ? 1 : 3, parseInt(t.value, 10) || 0); }); if ((+c.gapTo || 0) < (+c.gapFrom || 0)) c.gapTo = c.gapFrom; save(); }
function sdt106Pick() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.txt,text/plain'; i.style.display = 'none'; document.body.appendChild(i);
  i.onchange = () => { const fl = i.files && i.files[0]; i.remove(); if (!fl) return;
    fl.text().then(t => { const L = sdt106Parse(t), c = ti32().sdt; if (!L.length) { toast('File không có UID nào (mỗi dòng 1 UID).', 7000); return; }
      c.list = L; c.file = fl.name; save(); renderTi32(); const st = sdt106Stat();
      const m = 'Tra SĐT: nạp ' + fl.name + ' — ' + L.length.toLocaleString('vi-VN') + ' UID (bỏ trùng)' + (st.done ? ', trong đó ' + st.done + ' UID đã tra từ trước (giữ kết quả, không tra lại)' : '') + '.'; toast(m, 8000); addLog('tienich', m);
    }).catch(e => toast('Không đọc được file: ' + e.message)); };
  i.click();
}
function sdt106Export(onlyPhone) {
  const c = ti32().sdt, L = c.list || [], R = c.res || {};
  if (!L.length) { toast('Chưa có danh sách UID: bấm 📂 Chọn file UID trước.'); return; }
  const d = new Date(), z = n => String(n).padStart(2, '0'), stamp = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes());
  if (onlyPhone) { const P = []; for (const k of L) { const x = R[k]; if (x && x.p) for (const p of String(x.p).split(',')) if (p && !P.includes(p)) P.push(p); }
    if (!P.length) { toast('Chưa có SĐT nào: bấm ▶ Tra SĐT trước (hoặc các UID này không công khai số).'); return; }
    h94Export(P.length + ' SĐT', { name: 'SDT_' + stamp + '.txt', text: P.join('\\r\\n') + '\\r\\n' }); return; }
  const rows = L.filter(k => R[k] && R[k].p).map(k => k + '\\t' + String(R[k].p).split(',').join(', '));
  if (!rows.length) { toast('Chưa có UID nào có SĐT công khai: bấm ▶ Tra SĐT trước.'); return; }
  h94Export(rows.length + ' dòng UID + SĐT', { name: 'UID_SDT_' + stamp + '.txt', text: rows.join('\\r\\n') + '\\r\\n' });
}
const SDT106_CLAIM = new Set();   // UID đang được 1 tài khoản tra (nhiều tài khoản chia nhau, không tra trùng)
async function sdt106Run(acct) { try { return await sdt106Run0(acct); } finally { p95('sdt', acct, null); } }
async function sdt106Run0(acct) {
  const c = ti32().sdt, K = ti51K('sdt', acct), cap = Math.max(1, +c.max || 100), day = sdt106Day(acct);
  const g1 = Math.max(3, +c.gapFrom || 8), g2 = Math.max(g1, +c.gapTo || 20);
  if (day.warn) return 'Facebook đã cảnh báo hôm nay ("' + String(day.warn).slice(0, 100) + '"): tài khoản này không tra tiếp đến ngày mai';
  if (day.n >= cap) return 'đã đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)';
  c.res = c.res || {};
  const todo = () => (c.list || []).filter(k => !c.res[k] && !SDT106_CLAIM.has(k));
  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');
  let n = 0, found = 0, why = '';
  const tot = () => n + Math.min(todo().length, Math.max(0, cap - day.n));
  p95('sdt', acct, { n: 0, total: tot(), msg: 'mở Chrome...' });
  await ti32Tab(acct, 'https://www.facebook.com/', async tab => {
    for (;;) {
      await ti50Hold(K); if (ti49S(K)) { why = 'anh bấm dừng'; break; }
      if (day.n >= cap) { why = 'đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)'; break; }
      const k = todo()[0]; if (!k) { why = 'hết danh sách'; break; }
      SDT106_CLAIM.add(k);
      try {
        p95('sdt', acct, { n, total: tot(), msg: 'đang xem ' + k + ' · có số ' + found });
        await tabEval71(acct, tab, 'location.href = ' + JSON.stringify(sdt106Url(k)) + '; "ok"').catch(() => {});
        await ti32Sleep(4500, 6500);
        const g = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => '');
        if (g === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý');
        if (g === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook');
        let r = null;
        for (let w = 0; w < 3; w++) { try { r = JSON.parse(await tabEval71(acct, tab, SDT106_JS) || 'null'); } catch (e) { r = null; } if (r && !r.ld) break; await ti32Sleep(1500, 2500); }
        if (r && r.wr) {
          const file = await tabDiag72(acct, tab); day.warn = 'Facebook tạm chặn / báo dùng quá nhanh'; save();
          const m = 'Tra SĐT: Facebook cảnh báo tài khoản ' + accName(acct) + ' (tạm chặn / dùng quá nhanh) — tài khoản này DỪNG tra cả hôm nay để giữ an toàn.' + (file ? ' Mẫu trang: ' + file : '');
          addLog('loi', m); try { tgNotify('alert', m); } catch (e) {} why = 'Facebook cảnh báo'; break;
        }
        const ph = r ? sdt106Phones(r) : [];
        c.res[k] = { p: ph.join(','), at: Date.now(), by: acct, e: !r ? 'không đọc được trang' : r.nf ? 'không xem được trang cá nhân' : '' };
        day.n++; n++; if (ph.length) found++;
        if (ph.length) addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': ' + k + ' công khai ' + ph.join(', ') + '.');
        save();
        p95('sdt', acct, { n, total: tot(), msg: 'đã xem ' + n + ' · có số ' + found + (ph.length ? ' · vừa thấy ' + ph[0] : '') });
      } finally { SDT106_CLAIM.delete(k); }
      if (todo().length && day.n < cap && !ti49S(K)) await ti32Sleep(g1 * 1000, g2 * 1000);
    }
  }, { park: true });
  save(); try { renderTi32(); } catch (e) {}
  const st = sdt106Stat();
  return 'đã xem ' + n + ' hồ sơ, ' + found + ' hồ sơ có SĐT công khai — dừng vì ' + (why || 'xong') + ' (hôm nay ' + day.n + '/' + cap + '; cả danh sách: đã tra ' + st.done + '/' + st.total + ', có số ' + st.found + ')';
}
function sdt106Card() {
  if (typeof ti74Open === 'undefined' || ti74Open !== 'sdt') return '';
  const c = ti32().sdt, st = sdt106Stat(), R = c.res || {}, acs = ti49Accts('sdt');
  const recent = (c.list || []).filter(k => R[k] && R[k].p).sort((x, y) => (R[y].at || 0) - (R[x].at || 0)).slice(0, 8);
  const body = '<div style="flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center"><button class="btn" data-ti32run="sdtpick">📂 Chọn file UID (.txt)</button>' +
      (c.file ? '<span>📄 <b>' + esc(c.file) + '</b> — ' + st.total.toLocaleString('vi-VN') + ' UID · đã tra <b>' + st.done.toLocaleString('vi-VN') + '</b> · có số <b style="color:#3b82f6">' + st.found.toLocaleString('vi-VN') + '</b> · còn ' + (st.total - st.done).toLocaleString('vi-VN') + '</span>' : '<span class="hint">Chưa chọn file — mỗi dòng 1 UID (nhận cả link trang cá nhân)</span>') + '</div>' +
    ti32Field('sdt.max', 'Tối đa', 'text', 70, 'hồ sơ / ngày cho MỖI tài khoản') +
    '<span class="ti32g">' + ti32Field('sdt.gapFrom', 'Cách nhau từ', 'text', 50) + ti32Field('sdt.gapTo', 'đến', 'text', 50, 'giây') + '</span>' +
    (acs.length ? '<div class="hint" style="flex-basis:100%;margin:0">Hôm nay: ' + acs.map(x => { const d = sdt106Day(x); return esc(accName(x)) + ' ' + d.n + '/' + (Math.max(1, +c.max || 100)) + (d.warn ? ' <b style="color:var(--bad)">(Facebook cảnh báo, dừng đến mai)</b>' : ''); }).join(' · ') + '</div>' : '') +
    (recent.length ? '<div style="flex-basis:100%;max-height:180px;overflow:auto;font-size:13px;font-family:ui-monospace,Consolas,monospace">' + recent.map(k => '<div style="padding:2px 0;border-bottom:1px solid var(--line2)">' + esc(k) + ' <span style="color:var(--muted)">→</span> <b style="color:#3b82f6">' + esc(String(R[k].p).split(',').join(', ')) + '</b></div>').join('') + '</div>' : '');
  const btns = '<button class="btn pri" data-ti32run="sdt">▶ Tra SĐT</button><button class="btn" data-ti32run="sdtexp">⬇ UID + SĐT (' + st.found.toLocaleString('vi-VN') + ')</button><button class="btn" data-ti32run="sdtexp1">⬇ Chỉ SĐT</button><button class="btn" data-ti32run="sdtclr">Quên kết quả đã tra</button>';
  const hint = 'Tool mở trang cá nhân của từng UID, mục <b>Giới thiệu › Thông tin liên hệ</b>, và <b>chỉ đọc số điện thoại người đó tự công khai</b> (đúng như tài khoản Facebook đang dùng nhìn thấy) — không lấy từ nguồn nào khác, không đoán số. Chạy lặng ngoài màn hình, mỗi hồ sơ cách nhau ngẫu nhiên trong khoảng anh đặt; đủ trần/ngày thì dừng; Facebook cảnh báo (tạm chặn, quá nhanh) thì tài khoản đó dừng cả ngày và báo Telegram. Nhiều tài khoản đã chọn thì chia nhau danh sách, không tra trùng. UID đã tra thì nhớ, lần sau không tra lại. <b>⬇ UID + SĐT</b>: mỗi dòng "UID [tab] SĐT" để đối chiếu (chỉ các UID có số); <b>⬇ Chỉ SĐT</b>: mỗi dòng 1 số, không trùng. Lưu ý: đa số người dùng để SĐT ở chế độ "Chỉ mình tôi", nên thường chỉ vài % hồ sơ có số.';
  return '<div class="card ti68card ti74panel" id="ti74Panel" style="margin-top:12px"><div style="display:flex;align-items:center;gap:10px"><h2 class="ti68h" style="margin:0 0 6px;flex:1">7. Tra SĐT công khai từ UID</h2><button class="btn sm" data-ti74open="sdt">✕ Thu gọn</button></div><p class="hint">' + hint + '</p><div class="row" style="flex-wrap:wrap;gap:10px;align-items:center">' + body + '</div><div class="btns" style="margin-top:8px">' + btns + '</div></div>';
}
try { document.head.insertAdjacentHTML('beforeend', '<style id="fix106css">#gProgStack .prog83.sdt{border:1px solid #3b82f6;background:#0b1730}#gProgStack .prog83.sdt .gp-txt{color:#dbeafe}#gProgStack .prog83.sdt .gp-pct{color:#60a5fa}#gProgStack .prog83.sdt .gp-track{background:#0f2147}#gProgStack .prog83.sdt .gp-track::after{background:linear-gradient(90deg,transparent,rgba(96,165,250,.95),transparent)}#gProgStack .prog83.sdt .gp-fill{background:linear-gradient(90deg,#1d4ed8,#3b82f6,#93c5fd)}</style>'); } catch (e) {}
async function h94Export(name, body) {`);

rep('(bản 5.90 fix105)\\n', '(bản 5.90 fix106)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix106');
