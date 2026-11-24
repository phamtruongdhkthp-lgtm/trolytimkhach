// fix107 (anh chốt 11/11 "Build mục 8" — CHỈ mục 8 của danh sách chờ build): Tra SĐT (Tiện ích 7) — sửa số sai + tăng tốc.
// LỖI: bản fix106 đọc cả vùng chính của trang nên bắt nhầm số KHÔNG thuộc mục Liên hệ (7/12 số là số của chính anh).
// Sửa: chỉ đọc khối "Thông tin liên hệ" + kiểm tra đúng trang của UID + loại số của anh + số lặp ở >= 3 UID; xóa kết quả cũ.
// Nhanh: chờ thông minh (không chờ cố định), không tải ảnh/video, giãn cách mặc định 3–8 giây.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, t) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('cut: ' + a.slice(0, 60)); s = s.slice(0, i) + t + s.slice(j); };

rep("  sdt: { max: 100, gapFrom: 8, gapTo: 20, list: [], file: '', res: {}, dayBy: {} },",
  "  sdt: { max: 100, gapFrom: 3, gapTo: 8, list: [], file: '', res: {}, dayBy: {}, block: [] },");

// 1) JS đọc trang: CHỈ khối "Thông tin liên hệ", kèm kiểm tra trang đúng là của UID đang tra
cut("const SDT106_JS = `", "function sdt106Url(k)",
`const SDT107_JS = k => \`(() => { const K = \${JSON.stringify(String(k))}, NL = String.fromCharCode(10);
  const m = document.querySelector('[role="main"]') || document.body;
  const all = (document.body.innerText || '').slice(0, 30000), mt = m.innerText || '';
  const lines = mt.split(NL).map(x => x.trim()).filter(Boolean);
  const hs = /^(Thông tin liên hệ|Contact info)$/i, he = /^(Các trang web và liên kết xã hội|Trang web và liên kết xã hội|Thông tin cơ bản|Websites and social links|Basic info|Danh mục|Categories)$/i;
  const i0 = lines.findIndex(x => hs.test(x)); const sec = [];
  if (i0 >= 0) for (let i = i0 + 1; i < lines.length && i < i0 + 40 && !he.test(lines[i]); i++) sec.push(lines[i]);
  const tel = [...m.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href'));
  const none = /Không có thông tin liên hệ để hiển thị|No contact info to show/i.test(mt);
  const nf = /Bạn hiện không xem được nội dung này|Trang này không hiển thị|Nội dung này hiện không hiển thị|This content isn.t available|This page isn.t available/i.test(all);
  const wr = /tạm thời bị chặn|Bạn tạm thời|đang dùng tính năng này quá nhanh|temporarily blocked|going too fast|You.re Temporarily Blocked/i.test(all);
  const own = /^[0-9]+$/.test(K) ? document.documentElement.innerHTML.indexOf('"' + K + '"') >= 0 : decodeURIComponent(location.pathname).toLowerCase().indexOf('/' + K.toLowerCase()) === 0;
  return JSON.stringify({ sec: i0 >= 0, t: sec.join(NL), tel, none, nf, wr, own, u: location.href }); })()\`;
`);

// 2) nhận dạng số + loại số của anh + số dùng chung
cut("function sdt106Phones(r) {", "function sdt106Day(a)",
`function sdt107Norm(text) {   // mọi số Việt Nam đúng định dạng trong 1 đoạn chữ, chuẩn hóa về 0xxxxxxxxx
  const out = [];
  const add = raw => { let d = String(raw || '').replace(/[^0-9+]/g, ''); if (d.startsWith('+84')) d = '0' + d.slice(3); else if (d.startsWith('84') && (d.length === 11 || d.length === 12)) d = '0' + d.slice(2);
    if ((/^0[35789][0-9]{8}$/.test(d) || /^02[0-9]{9}$/.test(d)) && !out.includes(d)) out.push(d); };
  const re = /(?<![0-9])(?:\\+?84|0)[ .-]?(?:[35789][0-9]|2[0-9])(?:[ .-]?[0-9]){7,8}(?![0-9])/g;
  for (const x of String(text || '').match(re) || []) add(x);
  return out;
}
let sdt107MineC = null, sdt107MineAt = 0;
function sdt107Mine() {   // số của CHÍNH ANH (trong hồ sơ sản phẩm, Kho bài, mẫu bình luận / tin nhắn, cài đặt) — không bao giờ tính là số của khách
  if (sdt107MineC && Date.now() - sdt107MineAt < 60000) return sdt107MineC;
  let txt = ''; try { const t = Object.assign({}, db.ti32 || {}); delete t.sdt; txt = JSON.stringify([db.profiles, db.posts, db.settings, db.postCfg72, db.cmtLast39, db.dmLast80, t]).split('\\\\n').join(' '); } catch (e) { txt = ''; }
  sdt107MineC = new Set(sdt107Norm(txt)); sdt107MineAt = Date.now(); return sdt107MineC;
}
function sdt106Phones(r) {   // CHỈ số nằm trong khối "Thông tin liên hệ" (+ nút gọi tel:), bỏ số của anh và số đã bị loại vì dùng chung
  const mine = sdt107Mine(), blk = new Set(ti32().sdt.block || []), out = [];
  const add = d => { if (!mine.has(d) && !blk.has(d) && !out.includes(d)) out.push(d); };
  (r.tel || []).forEach(h => sdt107Norm(String(h).replace(/^tel:/i, '')).forEach(add));
  sdt107Norm(r.t).forEach(add);
  return out;
}
function sdt107Shared(k, ph) {   // 1 số hiện ở >= 3 UID khác nhau = không phải số cá nhân -> loại khỏi mọi kết quả
  const c = ti32().sdt, R = c.res || {}, kept = [];
  for (const p of ph) {
    const others = Object.keys(R).filter(u => u !== k && String(R[u].p || '').split(',').includes(p));
    if (others.length < 2) { kept.push(p); continue; }
    c.block = c.block || []; if (!c.block.includes(p)) c.block.push(p);
    for (const u of others) R[u].p = String(R[u].p).split(',').filter(x => x !== p).join(',');
    addLog('tienich', 'Tra SĐT: số ' + p + ' hiện ở ' + (others.length + 1) + ' UID khác nhau — không phải số cá nhân, đã loại khỏi kết quả.');
  }
  return kept;
}
function sdt107Mig() {   // 1 lần: kết quả tra bằng bản fix106 có thể sai (đọc nhầm số ngoài mục Liên hệ) -> xóa để tra lại; giãn cách mặc định cũ 8–20 -> 3–8
  const c = (db.ti32 || {}).sdt; if (!c || c.v107) return; c.v107 = 1;
  const n = Object.keys(c.res || {}).length; c.res = {}; c.block = c.block || [];
  if (+c.gapFrom === 8 && +c.gapTo === 20) { c.gapFrom = 3; c.gapTo = 8; }
  if (n) addLog('tienich', 'Tra SĐT: đã xóa ' + n + ' kết quả tra bằng bản fix106 (bản đó có thể ghi nhầm số không thuộc mục Liên hệ) — các UID này sẽ được tra lại.');
  try { save(); } catch (e) {}
}
`);
rep("function sdt106Stat() { const c = ti32().sdt,", "function sdt106Stat() { try { sdt107Mig(); } catch (e) {} const c = ti32().sdt,");

// 3) vòng chạy: không tải ảnh, chờ thông minh, kiểm tra đúng trang, số dùng chung
cut("async function sdt106Run0(acct) {", "function sdt106Card() {",
`async function sdt106Run0(acct) {
  try { sdt107Mig(); } catch (e) {}
  const c = ti32().sdt, K = ti51K('sdt', acct), cap = Math.max(1, +c.max || 100), day = sdt106Day(acct);
  const g1 = Math.max(1, +c.gapFrom || 3), g2 = Math.max(g1, +c.gapTo || 8);
  if (day.warn) return 'Facebook đã cảnh báo hôm nay ("' + String(day.warn).slice(0, 100) + '"): tài khoản này không tra tiếp đến ngày mai';
  if (day.n >= cap) return 'đã đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)';
  c.res = c.res || {};
  const todo = () => (c.list || []).filter(k => !c.res[k] && !SDT106_CLAIM.has(k));
  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');
  let n = 0, found = 0, wrong = 0, slow = 0, why = '', diag = false; const t0 = Date.now();
  const tot = () => n + Math.min(todo().length, Math.max(0, cap - day.n));
  p95('sdt', acct, { n: 0, total: tot(), msg: 'mở Chrome...' });
  await ti32Tab(acct, 'https://www.facebook.com/', async tab => {
    const noimg = await tabNoImg79(acct, tab).catch(() => false);
    addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': bắt đầu' + (noimg ? ' (không tải ảnh / video cho nhanh)' : '') + ', giãn cách ' + g1 + '–' + g2 + ' giây.');
    for (;;) {
      await ti50Hold(K); if (ti49S(K)) { why = 'anh bấm dừng'; break; }
      if (day.n >= cap) { why = 'đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)'; break; }
      const k = todo()[0]; if (!k) { why = 'hết danh sách'; break; }
      SDT106_CLAIM.add(k);
      try {
        p95('sdt', acct, { n, total: tot(), msg: 'đang xem ' + k + ' · có số ' + found });
        await tabEval71(acct, tab, 'location.href = ' + JSON.stringify(sdt106Url(k)) + '; "ok"').catch(() => {});
        // chờ thông minh: thấy mục Liên hệ / "không có thông tin" / trang không xem được là đọc ngay (tối đa ~10 giây)
        let r = null; await sleep(900);
        for (let w = 0; w < 14; w++) {
          let x = null; try { x = JSON.parse(await tabEval71(acct, tab, SDT107_JS(k)) || 'null'); } catch (e) { x = null; }
          if (x && (x.sec || x.none || x.nf || x.wr)) { r = x; break; }
          if (x) r = x; await sleep(650);
        }
        if (!r || (!r.sec && !r.none && !r.nf && !r.wr)) {
          slow++; const g = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => '');
          if (g === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý');
          if (g === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook');
          if (slow === 3) { const file = await tabDiag72(acct, tab); addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': 3 hồ sơ không thấy mục "Thông tin liên hệ" (trang tải chậm hoặc Facebook đổi giao diện)' + (file ? ' — đã lưu mẫu trang để chỉnh: ' + file : '') + '.'); }
        }
        if (r && r.wr) {
          const file = await tabDiag72(acct, tab); day.warn = 'Facebook tạm chặn / báo dùng quá nhanh'; save();
          const m = 'Tra SĐT: Facebook cảnh báo tài khoản ' + accName(acct) + ' (tạm chặn / dùng quá nhanh) — tài khoản này DỪNG tra cả hôm nay để giữ an toàn.' + (file ? ' Mẫu trang: ' + file : '');
          addLog('loi', m); try { tgNotify('alert', m); } catch (e) {} why = 'Facebook cảnh báo'; break;
        }
        const okPage = !!(r && r.own && !r.nf);   // phải đúng là trang của UID đang tra (Facebook chuyển sang trang khác thì không lấy số)
        if (r && !r.own && !r.nf) wrong++;
        let ph = okPage && r.sec ? sdt106Phones(r) : [];
        if (ph.length) ph = sdt107Shared(k, ph);
        c.res[k] = { p: ph.join(','), at: Date.now(), by: acct, e: !r ? 'không đọc được trang' : r.nf ? 'không xem được trang cá nhân' : !r.own ? 'Facebook mở trang khác, không phải trang của UID này' : !r.sec ? 'không thấy mục Thông tin liên hệ' : '' };
        day.n++; n++; if (ph.length) found++;
        if (ph.length) {
          addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': ' + k + ' công khai ' + ph.join(', ') + '.');
          if (!diag) { diag = true; const file = await tabDiag72(acct, tab); if (file) addLog('tienich', 'Tra SĐT: đã lưu mẫu trang có số để đối chiếu: ' + file); }
        }
        save();
        p95('sdt', acct, { n, total: tot(), msg: 'đã xem ' + n + ' · có số ' + found + ' · ' + ((Date.now() - t0) / 1000 / n).toFixed(1) + ' giây/hồ sơ' + (ph.length ? ' · vừa thấy ' + ph[0] : '') });
      } finally { SDT106_CLAIM.delete(k); }
      if (todo().length && day.n < cap && !ti49S(K)) await ti32Sleep(g1 * 1000, g2 * 1000);
    }
  }, { park: true });
  save(); try { renderTi32(); } catch (e) {}
  const st = sdt106Stat();
  return 'đã xem ' + n + ' hồ sơ (' + (n ? ((Date.now() - t0) / 1000 / n).toFixed(1) : '0') + ' giây/hồ sơ), ' + found + ' hồ sơ có SĐT công khai' + (wrong ? ', ' + wrong + ' hồ sơ Facebook mở sang trang khác (bỏ qua)' : '') + (slow ? ', ' + slow + ' hồ sơ tải chậm / không thấy mục Liên hệ' : '') + ' — dừng vì ' + (why || 'xong') + ' (hôm nay ' + day.n + '/' + cap + '; cả danh sách: đã tra ' + st.done + '/' + st.total + ', có số ' + st.found + ')';
}
`);

// 4) ô giãn cách: cho phép từ 1 giây; lời hướng dẫn
rep("c[b] = Math.max(b === 'max' ? 1 : 3, parseInt(t.value, 10) || 0); });", "c[b] = Math.max(1, parseInt(t.value, 10) || 0); });");
rep("ag35Set(c, 'gapFrom', a.cach_tu_giay, 3, 3600); ag35Set(c, 'gapTo', a.cach_den_giay, 3, 3600);", "ag35Set(c, 'gapFrom', a.cach_tu_giay, 1, 3600); ag35Set(c, 'gapTo', a.cach_den_giay, 1, 3600);");
rep("không lấy từ nguồn nào khác, không đoán số. Chạy lặng ngoài màn hình,",
  "không lấy từ nguồn nào khác, không đoán số. Tool chỉ lấy số nằm trong khối Thông tin liên hệ, tự bỏ số của chính anh (số trong mẫu trả lời, Kho bài, hồ sơ sản phẩm) và số lặp lại ở từ 3 UID trở lên. Muốn nhanh hơn: chọn thêm tài khoản ở hàng \"Chạy bằng\" (các tài khoản chia nhau danh sách) hoặc giảm giãn cách. Chạy lặng ngoài màn hình, không tải ảnh / video,");

rep('(bản 5.90 fix106)\\n', '(bản 5.90 fix107)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix107');
