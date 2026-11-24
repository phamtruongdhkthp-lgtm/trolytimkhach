// fix108 (anh 11/11 "tìm thêm phương pháp khác để được nhiều số hơn, build luôn"): Tra SĐT công khai — thêm nguồn số CÔNG KHAI + sửa theo mẫu trang thật.
// Số liệu thật bản fix107 (400 hồ sơ): 5 có số, 259 "không thấy mục Liên hệ" (chờ hết ~10 giây mỗi hồ sơ), 117 "Facebook mở trang khác".
// Mẫu trang thật (diag 11/11): Facebook dùng giao diện Giới thiệu mới (…/directory_contact_info/), và nhiều người ghi SĐT ngay ở DÒNG TIỂU SỬ dưới tên.
// Thêm: (1) đọc dòng tiểu sử ở đầu trang cá nhân (người đó tự viết, công khai); (2) hồ sơ bị chuyển trang thì mở lại trang cá nhân thường để đọc tiểu sử;
// (3) nhận ra trang Giới thiệu đã tải xong mà không có mục Liên hệ -> đi tiếp ngay (nhanh hơn nhiều); (4) nút xuất số khách TỰ GHI trong bài / bình luận đã quét.
// Vẫn giữ ranh giới: chỉ số người đó tự công khai trên Facebook, không nguồn nào khác.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, t) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('cut: ' + a.slice(0, 60)); s = s.slice(0, i) + t + s.slice(j); };

// 1) JS đọc trang (theo mẫu trang thật 11/11)
cut("const SDT107_JS = k => `", "function sdt106Url(k)",
`const SDT107_JS = k => \`(() => { const K = \${JSON.stringify(String(k))}, NL = String.fromCharCode(10);
  const m = document.querySelector('[role="main"]') || document.body;
  const all = (document.body.innerText || '').slice(0, 30000), mt = m.innerText || '';
  const lines = mt.split(NL).map(x => x.trim()).filter(Boolean);
  /* đầu trang cá nhân: các dòng giữa hàng nút (Nhắn tin / Thêm bạn bè / Theo dõi / Tìm kiếm) và hàng thẻ "Tất cả · Giới thiệu" = tiểu sử người đó tự viết */
  const tabRe = /^(Tất cả|All)$/i, abRe = /^(Giới thiệu|About)$/i, btnRe = /^(Tìm kiếm|Search|Nhắn tin|Message|Thêm bạn bè|Add friend|Theo dõi|Follow|Bạn bè|Friends|Đang theo dõi|Following|Phản hồi|Respond|Hủy lời mời|Cancel request)$/i;
  let iTab = -1; for (let i = 0; i < lines.length - 1 && i < 80; i++) if (tabRe.test(lines[i]) && abRe.test(lines[i + 1])) { iTab = i; break; }
  let bio = [];
  if (iTab > 0) { let iB = -1; for (let i = iTab - 1; i >= 0 && i >= iTab - 16; i--) if (btnRe.test(lines[i])) { iB = i; break; }
    if (iB >= 0) bio = lines.slice(iB + 1, iTab).filter(x => !/^(Xem thêm|See more|·|•)$/i.test(x)).slice(0, 12); }
  /* trang Giới thiệu kiểu mới: sau hàng thẻ có danh sách mục (Hạng mục, Thông tin cá nhân, Công việc, Thông tin liên hệ…) */
  const rest = iTab >= 0 ? lines.slice(iTab + 2) : lines;
  const ab = rest.some(x => /^(Hạng mục|Thông tin cá nhân|Chi tiết|Công việc|Học vấn|Category|Categories|Personal details|Details|Work|Education)$/i.test(x));
  const hs = /^(Thông tin liên hệ|Contact info)$/i;
  const i0 = rest.findIndex(x => hs.test(x)); const sec = i0 >= 0 ? rest.slice(i0 + 1, i0 + 60) : [];
  const tel = i0 >= 0 ? [...m.querySelectorAll('a[href^="tel:"]')].map(a => a.getAttribute('href')) : [];
  const none = /Không có thông tin liên hệ để hiển thị|No contact info to show/i.test(mt);
  const nf = /Bạn hiện không xem được nội dung này|Trang này không hiển thị|Nội dung này hiện không hiển thị|This content isn.t available|This page isn.t available/i.test(all);
  const wr = /tạm thời bị chặn|Bạn tạm thời|đang dùng tính năng này quá nhanh|temporarily blocked|going too fast|You.re Temporarily Blocked/i.test(all);
  const own = /^[0-9]+$/.test(K) ? document.documentElement.innerHTML.indexOf('"' + K + '"') >= 0 : decodeURIComponent(location.pathname).toLowerCase().indexOf('/' + K.toLowerCase()) === 0;
  return JSON.stringify({ sec: i0 >= 0, t: sec.join(NL), tel, none, nf, wr, own, ab, hd: iTab >= 0, bio: bio.join(NL), u: location.href }); })()\`;
`);

// 2) số ở tiểu sử cũng tính (vẫn bỏ số của anh + số dùng chung)
rep("  sdt107Norm(r.t).forEach(add);\n  return out;", "  sdt107Norm(r.t).forEach(add);\n  sdt107Norm(r.bio).forEach(add);   // bản 5.90 fix108: dòng tiểu sử dưới tên (người đó tự viết)\n  return out;");

// 3) 1 lần: hồ sơ chưa có số ở bản fix107 -> tra lại (để đọc thêm tiểu sử + thử lại hồ sơ bị chuyển trang)
rep("function sdt106Stat() { try { sdt107Mig(); } catch (e) {} const c = ti32().sdt,", "function sdt106Stat() { try { sdt107Mig(); sdt108Mig(); } catch (e) {} const c = ti32().sdt,");

// 4) vòng chạy
cut("async function sdt106Run0(acct) {", "function sdt106Card() {",
`function sdt108Mig() {
  const c = (db.ti32 || {}).sdt; if (!c || c.v108) return; c.v108 = 1; let n = 0;
  for (const k of Object.keys(c.res || {})) if (!c.res[k].p) { delete c.res[k]; n++; }
  if (n) addLog('tienich', 'Tra SĐT: bản fix108 đọc thêm dòng tiểu sử + thử lại hồ sơ bị chuyển trang — ' + n + ' hồ sơ chưa có số sẽ được tra lại.');
  try { save(); } catch (e) {}
}
async function sdt108Read(acct, tab, k, need) {   // chờ thông minh: need='about' (trang Giới thiệu) | 'head' (đầu trang cá nhân)
  let r = null, abSeen = 0; await sleep(900);
  for (let w = 0; w < 14; w++) {
    let x = null; try { x = JSON.parse(await tabEval71(acct, tab, SDT107_JS(k)) || 'null'); } catch (e) { x = null; }
    if (x) r = x;
    if (x && (x.sec || x.none || x.nf || x.wr)) break;
    if (x && need === 'head' && x.hd) { if (++abSeen >= 2) break; }
    if (x && need === 'about' && x.ab) { if (++abSeen >= 2) break; }   // Giới thiệu đã hiện mà không có mục Liên hệ -> không chờ nữa
    await sleep(650);
  }
  return r;
}
async function sdt106Run0(acct) {
  try { sdt107Mig(); sdt108Mig(); } catch (e) {}
  const c = ti32().sdt, K = ti51K('sdt', acct), cap = Math.max(1, +c.max || 100), day = sdt106Day(acct);
  const g1 = Math.max(1, +c.gapFrom || 3), g2 = Math.max(g1, +c.gapTo || 8);
  if (day.warn) return 'Facebook đã cảnh báo hôm nay ("' + String(day.warn).slice(0, 100) + '"): tài khoản này không tra tiếp đến ngày mai';
  if (day.n >= cap) return 'đã đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)';
  c.res = c.res || {};
  const todo = () => (c.list || []).filter(k => !c.res[k] && !SDT106_CLAIM.has(k));
  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');
  let n = 0, found = 0, nBio = 0, wrong = 0, slow = 0, why = '', diag = false, diagW = false; const t0 = Date.now();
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
        let r = await sdt108Read(acct, tab, k, 'about');
        if (r && !r.own && !r.nf && !r.wr) {   // Facebook chuyển sang trang khác: mở lại trang cá nhân thường để đọc dòng tiểu sử
          if (!diagW) { diagW = true; const file = await tabDiag72(acct, tab); if (file) addLog('tienich', 'Tra SĐT: ' + k + ' bị Facebook chuyển sang trang khác (' + String(r.u || '').slice(0, 90) + ') — đã lưu mẫu trang: ' + file + '. Tool mở lại trang cá nhân thường.'); }
          await tabEval71(acct, tab, 'location.href = ' + JSON.stringify(/^[0-9]+$/.test(k) ? 'https://www.facebook.com/profile.php?id=' + k : 'https://www.facebook.com/' + encodeURIComponent(k)) + '; "ok"').catch(() => {});
          const r2 = await sdt108Read(acct, tab, k, 'head'); if (r2) r = Object.assign({}, r2, { sec: false, t: '', tel: [] });
        }
        if (!r || (!r.sec && !r.none && !r.nf && !r.wr && !r.ab && !r.hd)) {
          slow++; const g = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => '');
          if (g === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý');
          if (g === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook');
          if (slow === 3) { const file = await tabDiag72(acct, tab); addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': 3 hồ sơ không đọc được trang (tải chậm hoặc Facebook đổi giao diện)' + (file ? ' — đã lưu mẫu trang để chỉnh: ' + file : '') + '.'); }
        }
        if (r && r.wr) {
          const file = await tabDiag72(acct, tab); day.warn = 'Facebook tạm chặn / báo dùng quá nhanh'; save();
          const m = 'Tra SĐT: Facebook cảnh báo tài khoản ' + accName(acct) + ' (tạm chặn / dùng quá nhanh) — tài khoản này DỪNG tra cả hôm nay để giữ an toàn.' + (file ? ' Mẫu trang: ' + file : '');
          addLog('loi', m); try { tgNotify('alert', m); } catch (e) {} why = 'Facebook cảnh báo'; break;
        }
        const okPage = !!(r && r.own && !r.nf);   // phải đúng là trang của UID đang tra
        if (r && !r.own && !r.nf) wrong++;
        let ph = okPage ? sdt106Phones(r) : [];
        const lh = okPage && r.sec ? sdt107Norm(r.t).concat((r.tel || []).flatMap(h => sdt107Norm(String(h).replace(/^tel:/i, '')))) : [];
        if (ph.length) ph = sdt107Shared(k, ph);
        const src = !ph.length ? '' : ph.some(p => lh.includes(p)) ? 'lh' : 'bio';
        c.res[k] = { p: ph.join(','), s: src, at: Date.now(), by: acct, e: !r ? 'không đọc được trang' : r.nf ? 'không xem được trang cá nhân' : !r.own ? 'Facebook mở trang khác, không phải trang của UID này' : (!r.sec && !r.ab && !r.hd && !r.none) ? 'trang không tải xong' : '' };
        day.n++; n++; if (ph.length) { found++; if (src === 'bio') nBio++; }
        if (ph.length) {
          addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': ' + k + ' công khai ' + ph.join(', ') + (src === 'bio' ? ' (ở dòng tiểu sử)' : ' (ở mục Liên hệ)') + '.');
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
  return 'đã xem ' + n + ' hồ sơ (' + (n ? ((Date.now() - t0) / 1000 / n).toFixed(1) : '0') + ' giây/hồ sơ), ' + found + ' hồ sơ có SĐT công khai' + (nBio ? ' (' + nBio + ' số ở dòng tiểu sử)' : '') + (wrong ? ', ' + wrong + ' hồ sơ Facebook không cho xem (chuyển trang khác)' : '') + (slow ? ', ' + slow + ' hồ sơ không tải xong' : '') + ' — dừng vì ' + (why || 'xong') + ' (hôm nay ' + day.n + '/' + cap + '; cả danh sách: đã tra ' + st.done + '/' + st.total + ', có số ' + st.found + ')';
}
// bản 5.90 fix108: số khách TỰ GHI trong bài / bình luận tool đã quét (không tính người bán / đối thủ hạng X, không tính số của anh)
function sdt108Leads() {
  const mine = sdt107Mine(), M = new Map();
  for (const l of db.leads || []) {
    if (!l || l.tier === 'X') continue;
    const ph = sdt107Norm(l.text).filter(p => !mine.has(p)); if (!ph.length) continue;
    const u = String(l.profileUrl || ''), id = (u.match(/\\/user\\/([0-9]+)/) || u.match(/[?&]id=([0-9]+)/) || u.match(/facebook\\.com\\/([A-Za-z0-9.]{3,})\\/?(?:[?#]|$)/) || [])[1] || String(l.author || l.name || '?');
    const o = M.get(id) || { id, name: String(l.author || l.name || ''), ph: [] }; for (const p of ph) if (!o.ph.includes(p)) o.ph.push(p); M.set(id, o);
  }
  return [...M.values()];
}
`);

// 5) nút xuất + lời hướng dẫn
rep("  if (k === 'sdtexp1') { sdt106Export(true); return; }",
  "  if (k === 'sdtexp1') { sdt106Export(true); return; }\n" +
  "  if (k === 'sdtleads') { const L = sdt108Leads(); if (!L.length) { toast('Chưa có khách nào tự ghi SĐT trong bài / bình luận đã quét.'); return; } const d = new Date(), z = n => String(n).padStart(2, '0'); h94Export(L.length + ' khách tự ghi SĐT khi quét', { name: 'SDT_khach_tu_ghi_' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()) + '.txt', text: L.map(x => x.id + '\\t' + x.ph.join(', ') + '\\t' + x.name).join('\\r\\n') + '\\r\\n' }); return; }   // bản 5.90 fix108");
rep("<button class=\"btn\" data-ti32run=\"sdtexp1\">⬇ Chỉ SĐT</button>",
  "<button class=\"btn\" data-ti32run=\"sdtexp1\">⬇ Chỉ SĐT</button><button class=\"btn\" data-ti32run=\"sdtleads\" title=\"Khách (không tính người bán) tự ghi số trong bài / bình luận mà tool đã quét ở các nhóm\">⬇ SĐT khách tự ghi khi quét (' + sdt108Leads().length + ')</button>");
rep("mục <b>Giới thiệu › Thông tin liên hệ</b>, và <b>chỉ đọc số điện thoại người đó tự công khai</b>",
  "đọc <b>mục Giới thiệu › Thông tin liên hệ</b> và <b>dòng tiểu sử dưới tên</b>, và <b>chỉ lấy số điện thoại người đó tự công khai</b>");
rep("Tool chỉ lấy số nằm trong khối Thông tin liên hệ,", "Tool chỉ lấy số nằm trong khối Thông tin liên hệ hoặc dòng tiểu sử của đúng người đó,");
rep("mục Giới thiệu › Thông tin liên hệ) và CHỈ lấy số người đó tự công khai,", "mục Giới thiệu › Thông tin liên hệ + dòng tiểu sử dưới tên) và CHỈ lấy số người đó tự công khai,");

rep('(bản 5.90 fix107)\\n', '(bản 5.90 fix108)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix108');
