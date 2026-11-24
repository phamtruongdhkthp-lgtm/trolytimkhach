// fix109 (anh chốt 11/11 "Build luôn · đọc 10 bài gần nhất · có lấy số fanpage họ quản lý" — CHỈ mục 11): Tra SĐT ĐÀO SÂU trang cá nhân.
// Vẫn CHỈ đọc thứ người đó tự công khai trên Facebook của chính họ. Nguồn + mức tin cậy:
//   mức 1: mục Liên hệ (lh), link Zalo / WhatsApp / nút gọi (link)
//   mức 2: tên hiển thị (ten), dòng tiểu sử (bio), các mục Giới thiệu khác (gt), Fanpage họ quản lý (trang)
//   mức 3: 10 bài gần nhất do CHÍNH CHỦ đăng (bai) — bỏ bài chia sẻ, bỏ bình luận; số phải có từ gợi ý (zalo, sđt, lh…) hoặc lặp ở >= 2 bài
// Sửa nhận diện "đúng trang": bỏ trang chủ / trang của chính tài khoản đang tra (có nút "Chỉnh sửa trang cá nhân"), không bắt buộc thấy UID trong HTML.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, t) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('cut: ' + a.slice(0, 60)); s = s.slice(0, i) + t + s.slice(j); };

rep("  sdt: { max: 100, gapFrom: 3, gapTo: 8, list: [], file: '', res: {}, dayBy: {}, block: [] },",
  "  sdt: { max: 100, gapFrom: 3, gapTo: 8, list: [], file: '', res: {}, dayBy: {}, block: [], mode: 'sau', posts: 10, page: true, minLv: 3 },   // bản 5.90 fix109: + chế độ Sâu");
rep("|vidFrom|vidTo|gapFrom)$/.test(b)", "|vidFrom|vidTo|gapFrom|posts|minLv)$/.test(b)");
rep("if (/^(max|gapFrom|gapTo)$/.test(b)) c[b] = Math.max(1, parseInt(t.value, 10) || 0); });",
  "if (/^(max|gapFrom|gapTo)$/.test(b)) c[b] = Math.max(1, parseInt(t.value, 10) || 0); else if (b === 'posts') c[b] = Math.max(0, Math.min(50, parseInt(t.value, 10) || 0)); });");

// ---- 1) đọc trang Giới thiệu / đầu trang cá nhân ----
// LỖI GỐC (trang thật 11/11): Facebook dính tiêu đề với chữ sau ("Thông tin liên hệTên") -> so khớp chính xác trượt -> 1.454/2.341 hồ sơ "không thấy mục Liên hệ"
rep("  const hs = /^(Thông tin liên hệ|Contact info)$/i;", "  const hs = /^(Thông tin liên hệ|Contact info)/i;   /* bản 5.90 fix109: tiêu đề có thể dính chữ phía sau */");
rep("  const tel = i0 >= 0 ? [...m.querySelectorAll('a[href^=\"tel:\"]')].map(a => a.getAttribute('href')) : [];",
  "  const tel = i0 >= 0 ? [...m.querySelectorAll('a[href^=\"tel:\"]')].map(a => a.getAttribute('href')) : [];\n" +
  "  /* bản 5.90 fix109: link Zalo / WhatsApp / nút gọi ngoài bài viết, tên hiển thị, các thẻ Giới thiệu khác, chữ của mục Giới thiệu */\n" +
  "  const lk = [...m.querySelectorAll('a[href]')].filter(a => !a.closest('[role=\"article\"]')).map(a => { let h = a.getAttribute('href') || ''; try { const u = new URL(a.href); if (u.hostname.indexOf('l.facebook.com') >= 0 && u.searchParams.get('u')) h = u.searchParams.get('u'); } catch (e) {} return h; }).filter(h => /zalo[.]me|wa[.]me|api[.]whatsapp|^tel:/i.test(h)).slice(0, 12);\n" +
  "  const nm = (((m.querySelector('h1') || {}).innerText || '').trim() || (iTab > 0 ? (lines.find(x => !/^(Chỉ báo trạng thái|Số thông báo|Thông báo|[0-9]+$)/i.test(x)) || '') : '')).slice(0, 120);\n" +
  "  const DO = ['directory_names', 'directory_personal_details', 'directory_intro', 'directory_work', 'directory_education', 'directory_places'];\n" +
  "  const dirs = [...new Set([...m.querySelectorAll('a[href*=\"/directory_\"]')].map(a => a.href.split('?')[0].replace(/[/]$/, '')))].filter(h => DO.some(x => h.endsWith(x))).sort((a, b) => DO.findIndex(x => a.endsWith(x)) - DO.findIndex(x => b.endsWith(x))).slice(0, 4);\n" +
  "  const rt = rest.slice(0, 80).join(NL).slice(0, 5000);\n" +
  "  const headT = lines.slice(0, iTab > 0 ? iTab : 40).join(' ');\n" +
  "  const self = /Chỉnh sửa trang cá nhân|Edit profile|Thêm vào tin|Add to story/i.test(headT);\n" +
  "  const pth = location.pathname, home = pth === '/' || pth.indexOf('/home') === 0 || pth.indexOf('/login') === 0 || pth.indexOf('/checkpoint') === 0;");
rep("  const own = /^[0-9]+$/.test(K) ? document.documentElement.innerHTML.indexOf('\"' + K + '\"') >= 0 : decodeURIComponent(location.pathname).toLowerCase().indexOf('/' + K.toLowerCase()) === 0;\n" +
  "  return JSON.stringify({ sec: i0 >= 0, t: sec.join(NL), tel, none, nf, wr, own, ab, hd: iTab >= 0, bio: bio.join(NL), u: location.href }); })()`;",
  "  const idOk = /^[0-9]+$/.test(K) ? (location.href.indexOf(K) >= 0 || document.documentElement.innerHTML.indexOf('\"' + K + '\"') >= 0) : decodeURIComponent(pth).toLowerCase().indexOf('/' + K.toLowerCase()) === 0;\n" +
  "  const own = !home && !self && (idOk || iTab >= 0 || i0 >= 0 || ab);   /* bản 5.90 fix109: bỏ trang chủ + trang của CHÍNH tài khoản đang tra */\n" +
  "  return JSON.stringify({ sec: i0 >= 0, t: sec.join(NL), tel, lk, nm, dirs, rt, self, none, nf, wr, own, ab, hd: iTab >= 0, bio: bio.join(NL), u: location.href }); })()`;");

// ---- 2) vòng chạy mới ----
cut("async function sdt106Run0(acct) {", "// bản 5.90 fix108: số khách TỰ GHI",
`// ---- bản 5.90 fix109: ĐÀO SÂU trang cá nhân ----
const SDT109_LV = { lh: 1, link: 1, ten: 2, bio: 2, gt: 2, trang: 2, bai: 3 };
const SDT109_LB = { lh: 'Liên hệ', link: 'Link Zalo/WhatsApp/nút gọi', ten: 'Tên', bio: 'Tiểu sử', gt: 'Giới thiệu', trang: 'Fanpage', bai: 'Bài tự đăng' };
const SDT109_WALL_JS = \`(() => { const NL = String.fromCharCode(10);
  const m = document.querySelector('[role="main"]') || document.body;
  const L0 = (m.innerText || '').split(NL).map(x => x.trim()).filter(x => x && !/^(Chỉ báo trạng thái|Số thông báo|Thông báo|[0-9]+$)/i.test(x));
  const nm = (((m.querySelector('h1') || {}).innerText || '').trim() || L0[0] || '').slice(0, 120);
  const isC = a => /^(Bình luận|Phản hồi|Comment|Reply)/i.test(a.getAttribute('aria-label') || '');
  const arts = [...document.querySelectorAll('[role="article"]')].filter(a => !isC(a) && !(a.parentElement && a.parentElement.closest('[role="article"]')));
  const posts = arts.map(a => {
    const mine = x => x.closest('[role="article"]') === a;
    const msg = [...a.querySelectorAll('[data-ad-preview="message"],[data-ad-comet-preview="message"]')].filter(mine).map(x => x.innerText || '').join(NL).slice(0, 3000);
    const hx = [...a.querySelectorAll('h2,h3,h4,strong')].filter(mine)[0];
    const au = hx ? (hx.innerText || '').trim().split(NL)[0].slice(0, 120) : '';
    const top = (a.innerText || '').slice(0, 260);
    const share = /đã chia sẻ|shared a |shared an /i.test(top) || [...a.querySelectorAll('[role="article"]')].some(x => !isC(x));
    return { au, msg, share };
  }).filter(p => p.msg);
  const pg = [...m.querySelectorAll('a[href]')].filter(a => !a.closest('[role="article"]')).map(a => { const t = (a.innerText || '').trim(); const box = a.parentElement && a.parentElement.parentElement ? a.parentElement.parentElement : a; return { h: a.href, t: t.slice(0, 120), ctx: (box.innerText || '').replace(/[ ]+/g, ' ').slice(0, 220) }; })
    .filter(x => x.t && x.t.length > 1 && /^https:[/][/](www|web|m)[.]facebook[.]com[/]/.test(x.h) && !/[/](groups|hashtag|photo|photos|friends|followers|following|reel|reels|videos|watch|events|stories|messages|marketplace|search|notifications|settings|help|privacy|policies|about|directory_)/.test(x.h) && x.h.indexOf('sk=') < 0);
  return JSON.stringify({ nm, posts, pg: pg.slice(0, 30), n: arts.length }); })()\`;
function sdt109Same(a, b) { const f = x => String(x || '').toLowerCase().normalize('NFC').replace(/\\s+/g, ' ').trim(); const A = f(a), B = f(b); return !!A && !!B && (A === B || A.startsWith(B) || B.startsWith(A)); }
function sdt109PostNums(posts, nm, N) {   // số trong bài tự đăng: phải có từ gợi ý ngay cạnh, hoặc lặp ở >= 2 bài
  const H = /(zalo|sđt|sdt|đt|lh|liên hệ|lien he|hotline|call|alo|gọi|goi|phone|tel|inbox|ib|nhắn|whatsapp|viber)/i;
  const re = /(?<![0-9])(?:\\+?84|0)[ .-]?(?:[35789][0-9]|2[0-9])(?:[ .-]?[0-9]){7,8}(?![0-9])/g;
  const cnt = {}, hint = {}; let used = 0;
  for (const p of posts) {
    if (used >= N) break; if (p.share || !sdt109Same(p.au, nm)) continue; used++;
    const seen = new Set(), msg = String(p.msg || '');
    for (const mm of msg.matchAll(re)) {
      const d = sdt107Norm(mm[0])[0]; if (!d || seen.has(d)) continue; seen.add(d); cnt[d] = (cnt[d] || 0) + 1;
      const ctx = msg.slice(Math.max(0, mm.index - 30), mm.index) + ' ' + msg.slice(mm.index + mm[0].length, mm.index + mm[0].length + 15);
      if (H.test(ctx)) hint[d] = 1;
    }
  }
  return { used, nums: Object.keys(cnt).filter(d => hint[d] || cnt[d] >= 2) };
}
function sdt109PickPage(pg, bio, nm, k) {   // Fanpage người đó quản lý / làm việc: link ở phần giới thiệu kèm từ "làm việc tại / chủ / quản lý…", hoặc tên nằm trong tiểu sử
  const K = /(làm việc tại|works at|chủ sở hữu|owner|founder|sáng lập|quản lý|manager|giám đốc|ceo|admin|quản trị|kinh doanh tại|cửa hàng|công ty|fanpage)/i;
  for (const x of pg || []) {
    if (nm && sdt109Same(x.t, nm)) continue;
    if (String(x.h).indexOf(String(k)) >= 0) continue;
    if (K.test(x.ctx) || (bio && x.t.length >= 3 && bio.indexOf(x.t) >= 0)) return x;
  }
  return null;
}
function sdt109PageUrl(h) {
  try { const u = new URL(h), seg = u.pathname.split('/').filter(Boolean);
    if (u.pathname === '/profile.php' && u.searchParams.get('id')) return 'https://www.facebook.com/profile.php?id=' + u.searchParams.get('id') + '&sk=about_contact_and_basic_info';
    if (seg[0] === 'people' && seg[2]) return 'https://www.facebook.com/profile.php?id=' + seg[2] + '&sk=about_contact_and_basic_info';
    if (seg[0] && /^[A-Za-z0-9.]{3,}$/.test(seg[0])) return 'https://www.facebook.com/' + seg[0] + '/about_contact_and_basic_info';
  } catch (e) {}
  return '';
}
function sdt109Clean(arr) { const mine = sdt107Mine(), blk = new Set(ti32().sdt.block || []); return (arr || []).filter(p => p && !mine.has(p) && !blk.has(p)); }
function sdt109LinkNums(r) { return sdt107Norm((r.lk || []).concat(r.tel || []).map(h => String(h).replace(/^tel:/i, ' ')).join(' ')); }
function sdt109Src(x) { if (!x || !x.p) return {}; if (x.src) return x.src; const o = {}; String(x.p).split(',').forEach(p => { if (p) o[p] = x.s === 'bio' ? 'bio' : 'lh'; }); return o; }
function sdt109Mig() {   // 1 lần: hồ sơ chưa có số -> tra lại bằng chế độ Sâu
  const c = (db.ti32 || {}).sdt; if (!c || c.v109) return; c.v109 = 1; let n = 0;
  for (const k of Object.keys(c.res || {})) if (!c.res[k].p) { delete c.res[k]; n++; }
  if (n) addLog('tienich', 'Tra SĐT: bản fix109 đào sâu trang cá nhân (Giới thiệu, tên, link Zalo, 10 bài tự đăng, Fanpage) — ' + n + ' hồ sơ chưa có số sẽ được tra lại.');
  try { save(); } catch (e) {}
}
async function sdt106Run0(acct) {
  try { sdt107Mig(); sdt108Mig(); sdt109Mig(); } catch (e) {}
  const c = ti32().sdt, K = ti51K('sdt', acct), cap = Math.max(1, +c.max || 100), day = sdt106Day(acct);
  const g1 = Math.max(1, +c.gapFrom || 3), g2 = Math.max(g1, +c.gapTo || 8), deep = c.mode !== 'nhanh', NP = Math.max(0, Math.min(50, c.posts === undefined ? 10 : +c.posts || 0)), wantPage = c.page !== false;
  if (day.warn) return 'Facebook đã cảnh báo hôm nay ("' + String(day.warn).slice(0, 100) + '"): tài khoản này không tra tiếp đến ngày mai';
  if (day.n >= cap) return 'đã đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)';
  c.res = c.res || {};
  const todo = () => (c.list || []).filter(k => !c.res[k] && !SDT106_CLAIM.has(k));
  if (!todo().length) return 'không còn UID nào chưa tra trong ' + (c.file || 'danh sách');
  let n = 0, found = 0, wrong = 0, slow = 0, why = '', diag = false, dWall = false, dPage = false; const bySrc = {}; const t0 = Date.now();
  const tot = () => n + Math.min(todo().length, Math.max(0, cap - day.n));
  p95('sdt', acct, { n: 0, total: tot(), msg: 'mở Chrome...' });
  await ti32Tab(acct, 'https://www.facebook.com/', async tab => {
    const noimg = await tabNoImg79(acct, tab).catch(() => false);
    addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': bắt đầu chế độ ' + (deep ? 'SÂU (Liên hệ + Giới thiệu + tên + link Zalo + ' + NP + ' bài tự đăng' + (wantPage ? ' + Fanpage' : '') + ')' : 'NHANH (Liên hệ + tiểu sử + tên + link)') + (noimg ? ', không tải ảnh / video' : '') + ', giãn cách ' + g1 + '–' + g2 + ' giây.');
    const go = u => tabEval71(acct, tab, 'location.href = ' + JSON.stringify(u) + '; "ok"').catch(() => {});
    const warnStop = async () => { const file = await tabDiag72(acct, tab); day.warn = 'Facebook tạm chặn / báo dùng quá nhanh'; save();
      const m = 'Tra SĐT: Facebook cảnh báo tài khoản ' + accName(acct) + ' (tạm chặn / dùng quá nhanh) — tài khoản này DỪNG tra cả hôm nay để giữ an toàn.' + (file ? ' Mẫu trang: ' + file : '');
      addLog('loi', m); try { tgNotify('alert', m); } catch (e) {} why = 'Facebook cảnh báo'; };
    for (;;) {
      await ti50Hold(K); if (ti49S(K)) { why = 'anh bấm dừng'; break; }
      if (day.n >= cap) { why = 'đủ ' + cap + ' hồ sơ hôm nay (trần anh đặt)'; break; }
      const k = todo()[0]; if (!k) { why = 'hết danh sách'; break; }
      SDT106_CLAIM.add(k);
      let stop = false;
      try {
        p95('sdt', acct, { n, total: tot(), msg: 'đang xem ' + k + ' · có số ' + found });
        const C = [];
        const addC = (arr, src) => { for (const p of sdt109Clean(arr)) { const o = C.find(x => x.p === p); if (!o) C.push({ p, s: src }); else if (SDT109_LV[src] < SDT109_LV[o.s]) o.s = src; } };
        const fromHead = r => { addC(sdt109LinkNums(r), 'link'); addC(sdt107Norm(r.nm), 'ten'); addC(sdt107Norm(r.bio), 'bio'); };
        // 1) mục Liên hệ
        await go(sdt106Url(k));
        let r = await sdt108Read(acct, tab, k, 'about'), own = false, nf = false, nmP = '', bioP = '';
        if (r && r.wr) { await warnStop(); stop = true; }
        if (!stop && r && r.nf) nf = true;
        if (!stop && r && r.own && !r.nf) { own = true; nmP = r.nm || ''; bioP = r.bio || ''; if (r.sec) addC(sdt107Norm(r.t), 'lh'); fromHead(r); }
        // 2) các mục Giới thiệu khác (chế độ Sâu)
        if (!stop && own && deep) for (const u of (r.dirs || []).slice(0, 4)) {
          if (ti49S(K)) break; await go(u); const r3 = await sdt108Read(acct, tab, k, 'about');
          if (r3 && r3.wr) { await warnStop(); stop = true; break; }
          if (r3 && r3.own) addC(sdt107Norm(r3.rt), 'gt');
        }
        // 3) trang cá nhân thường: tiểu sử + tên + link (khi bị chuyển trang) và 10 bài tự đăng + Fanpage (chế độ Sâu)
        if (!stop && !nf && (deep || !own) && !ti49S(K)) {
          await go(/^[0-9]+$/.test(k) ? 'https://www.facebook.com/profile.php?id=' + k : 'https://www.facebook.com/' + encodeURIComponent(k));
          const r2 = await sdt108Read(acct, tab, k, 'head');
          if (r2 && r2.wr) { await warnStop(); stop = true; }
          else if (r2 && r2.own && !r2.nf) {
            own = true; nmP = nmP || r2.nm || ''; bioP = bioP || r2.bio || ''; fromHead(r2);
            if (deep) {
              const P = new Map(); let pgs = [], nmW = nmP;
              for (let s2 = 0; s2 < 10 && !ti49S(K); s2++) {
                let w = null; try { w = JSON.parse(await tabEval71(acct, tab, SDT109_WALL_JS) || 'null'); } catch (e) { w = null; }
                if (w) { nmW = nmW || w.nm; for (const p of w.posts || []) { const key = String(p.msg).slice(0, 200); if (!P.has(key)) P.set(key, p); } if (!pgs.length && (w.pg || []).length) pgs = w.pg;
                  if (!NP || [...P.values()].filter(p => !p.share && sdt109Same(p.au, nmW)).length >= NP) break; }
                await tabEval71(acct, tab, 'window.scrollBy(0, 1600); "ok"').catch(() => {}); await sleep(1100 + Math.random() * 900);
              }
              if (NP) { const pn = sdt109PostNums([...P.values()], nmW, NP); addC(pn.nums, 'bai'); if (!dWall && P.size) { dWall = true; const file = await tabDiag72(acct, tab); if (file) addLog('tienich', 'Tra SĐT: đã lưu mẫu trang tường (bài tự đăng) để đối chiếu: ' + file + ' (' + pn.used + ' bài của chính chủ).'); } }
              // 4) Fanpage người đó quản lý / làm việc
              const x = wantPage ? sdt109PickPage(pgs, bioP, nmW, k) : null, pu = x ? sdt109PageUrl(x.h) : '';
              if (pu && !ti49S(K)) {
                await go(pu); const r4 = await sdt108Read(acct, tab, 'page', 'about');
                if (r4 && r4.wr) { await warnStop(); stop = true; }
                else if (r4 && r4.own && !r4.nf) { const before = C.length; if (r4.sec) addC(sdt107Norm(r4.t), 'trang'); addC(sdt109LinkNums(r4), 'trang'); addC(sdt107Norm(r4.bio), 'trang');
                  if (C.length > before && !dPage) { dPage = true; const file = await tabDiag72(acct, tab); if (file) addLog('tienich', 'Tra SĐT: ' + k + ' — lấy số Fanpage "' + x.t + '"; đã lưu mẫu trang: ' + file); } }
              }
            }
          }
        }
        if (!stop && !own && !nf) {
          wrong++; slow++; const g = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => '');
          if (g === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý');
          if (g === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook');
          if (slow === 3) { const file = await tabDiag72(acct, tab); addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': 3 hồ sơ không mở được đúng trang' + (file ? ' — đã lưu mẫu trang để chỉnh: ' + file : '') + '.'); }
        }
        if (stop) break;
        // gộp: bỏ số lặp ở >= 3 UID, giữ nguồn tin cậy nhất của mỗi số
        let ph = C.map(x => x.p); if (ph.length) ph = sdt107Shared(k, ph);
        const src = {}; for (const p of ph) src[p] = C.find(x => x.p === p).s;
        ph.sort((a, b) => SDT109_LV[src[a]] - SDT109_LV[src[b]]);
        c.res[k] = { p: ph.join(','), s: ph.length ? src[ph[0]] : '', src, d: deep ? 1 : 0, at: Date.now(), by: acct, e: nf ? 'không xem được trang cá nhân' : !own ? 'Facebook không cho xem đúng trang của UID này' : '' };
        day.n++; n++; if (ph.length) { found++; for (const p of ph) bySrc[src[p]] = (bySrc[src[p]] || 0) + 1; }
        if (ph.length) {
          addLog('tienich', 'Tra SĐT · ' + accName(acct) + ': ' + k + ' → ' + ph.map(p => p + ' (' + SDT109_LB[src[p]] + ')').join(', ') + '.');
          if (!diag) { diag = true; const file = await tabDiag72(acct, tab); if (file) addLog('tienich', 'Tra SĐT: đã lưu mẫu trang có số để đối chiếu: ' + file); }
        }
        save();
        p95('sdt', acct, { n, total: tot(), msg: 'đã xem ' + n + ' · có số ' + found + ' · ' + ((Date.now() - t0) / 1000 / n).toFixed(1) + ' giây/hồ sơ' + (ph.length ? ' · vừa thấy ' + ph[0] : '') });
      } finally { SDT106_CLAIM.delete(k); }
      if (todo().length && day.n < cap && !ti49S(K)) await ti32Sleep(g1 * 1000, g2 * 1000);
    }
  }, { park: true });
  save(); try { renderTi32(); } catch (e) {}
  const st = sdt106Stat(), srcTxt = Object.keys(bySrc).map(x => SDT109_LB[x] + ' ' + bySrc[x]).join(', ');
  return 'đã xem ' + n + ' hồ sơ (' + (n ? ((Date.now() - t0) / 1000 / n).toFixed(1) : '0') + ' giây/hồ sơ, chế độ ' + (deep ? 'Sâu' : 'Nhanh') + '), ' + found + ' hồ sơ có SĐT công khai' + (srcTxt ? ' — số lấy từ: ' + srcTxt : '') + (wrong ? '; ' + wrong + ' hồ sơ Facebook không cho xem đúng trang' : '') + ' — dừng vì ' + (why || 'xong') + ' (hôm nay ' + day.n + '/' + cap + '; cả danh sách: đã tra ' + st.done + '/' + st.total + ', có số ' + st.found + ')';
}
`);
rep("function sdt106Stat() { try { sdt107Mig(); sdt108Mig(); } catch (e) {}", "function sdt106Stat() { try { sdt107Mig(); sdt108Mig(); sdt109Mig(); } catch (e) {}");

// ---- 3) xuất file: thêm cột nguồn; "Chỉ SĐT" theo mức tin cậy anh chọn ----
cut("function sdt106Export(onlyPhone) {", "const SDT106_CLAIM = new Set();",
`function sdt106Export(onlyPhone) {
  const c = ti32().sdt, L = c.list || [], R = c.res || {}, minLv = Math.max(1, Math.min(3, +c.minLv || 3));
  if (!L.length) { toast('Chưa có danh sách UID: bấm 📂 Chọn file UID trước.'); return; }
  const d = new Date(), z = n => String(n).padStart(2, '0'), stamp = d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes());
  if (onlyPhone) { const P = []; for (const k of L) { const x = R[k]; if (!x || !x.p) continue; const S = sdt109Src(x); for (const p of String(x.p).split(',')) if (p && !P.includes(p) && (SDT109_LV[S[p]] || 1) <= minLv) P.push(p); }
    if (!P.length) { toast('Chưa có SĐT nào ở mức tin cậy đã chọn: bấm ▶ Tra SĐT trước (hoặc chọn "mọi mức").'); return; }
    h94Export(P.length + ' SĐT', { name: 'SDT_' + stamp + '.txt', text: P.join('\\r\\n') + '\\r\\n' }); return; }
  const rows = L.filter(k => R[k] && R[k].p).map(k => { const S = sdt109Src(R[k]), ps = String(R[k].p).split(',').filter(Boolean); return k + '\\t' + ps.join(', ') + '\\t' + ps.map(p => SDT109_LB[S[p]] || 'Liên hệ').join(', '); });
  if (!rows.length) { toast('Chưa có UID nào có SĐT công khai: bấm ▶ Tra SĐT trước.'); return; }
  h94Export(rows.length + ' dòng UID + SĐT', { name: 'UID_SDT_' + stamp + '.txt', text: rows.join('\\r\\n') + '\\r\\n' });
}
`);

// ---- 4) khung cài đặt ----
rep("    '<span class=\"ti32g\">' + ti32Field('sdt.gapFrom', 'Cách nhau từ', 'text', 50) + ti32Field('sdt.gapTo', 'đến', 'text', 50, 'giây') + '</span>' +\n    (acs.length ?",
  "    '<span class=\"ti32g\">' + ti32Field('sdt.gapFrom', 'Cách nhau từ', 'text', 50) + ti32Field('sdt.gapTo', 'đến', 'text', 50, 'giây') + '</span>' +\n" +
  "    '<label class=\"ti32f\"><span>Chế độ</span><select data-ti32f=\"sdt.mode\"><option value=\"sau\"' + (c.mode !== 'nhanh' ? ' selected' : '') + '>Sâu — Liên hệ + Giới thiệu + tên + link Zalo + bài tự đăng + Fanpage</option><option value=\"nhanh\"' + (c.mode === 'nhanh' ? ' selected' : '') + '>Nhanh — Liên hệ + tiểu sử + tên + link Zalo</option></select></label>' +   // bản 5.90 fix109\n" +
  "    ti32Field('sdt.posts', 'Đọc', 'text', 50, 'bài gần nhất do chính chủ đăng (chế độ Sâu)') + ti32Field('sdt.page', 'Lấy cả số Fanpage người đó quản lý / làm việc', 'check') +\n" +
  "    '<label class=\"ti32f\"><span>Nút \"Chỉ SĐT\" lấy</span><select data-ti32f=\"sdt.minLv\">' + [[3, 'mọi mức (cả số trong bài tự đăng)'], [2, 'mức 1–2 (bỏ số trong bài)'], [1, 'chỉ mức 1 (Liên hệ + link Zalo / nút gọi)']].map(([v, t]) => '<option value=\"' + v + '\"' + ((+c.minLv || 3) === v ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></label>' +\n" +
  "    (acs.length ?");
rep("recent.map(k => '<div style=\"padding:2px 0;border-bottom:1px solid var(--line2)\">' + esc(k) + ' <span style=\"color:var(--muted)\">→</span> <b style=\"color:#3b82f6\">' + esc(String(R[k].p).split(',').join(', ')) + '</b></div>')",
  "recent.map(k => { const S = sdt109Src(R[k]); return '<div style=\"padding:2px 0;border-bottom:1px solid var(--line2)\">' + esc(k) + ' <span style=\"color:var(--muted)\">→</span> ' + String(R[k].p).split(',').filter(Boolean).map(p => '<b style=\"color:#3b82f6\">' + esc(p) + '</b> <span class=\"hint\">(' + esc(SDT109_LB[S[p]] || 'Liên hệ') + ')</span>').join(', ') + '</div>'; })");
rep("const hint = 'Tool mở trang cá nhân của từng UID, đọc <b>mục Giới thiệu › Thông tin liên hệ</b> và <b>dòng tiểu sử dưới tên</b>, và <b>chỉ lấy số điện thoại người đó tự công khai</b>",
  "const hint = '<b>Chế độ Sâu</b> (mặc định): tool đọc trên trang Facebook của chính người đó — <b>mức 1</b>: mục Liên hệ, link Zalo / WhatsApp / nút gọi; <b>mức 2</b>: tên hiển thị, dòng tiểu sử, các mục Giới thiệu khác, Fanpage họ quản lý / làm việc; <b>mức 3</b>: các bài gần nhất do chính chủ đăng (bỏ bài chia sẻ và bình luận của người khác; số phải đi kèm chữ zalo / sđt / lh / liên hệ / hotline… hoặc lặp ở ít nhất 2 bài). Mỗi số ghi rõ lấy ở đâu. <b>Chế độ Nhanh</b>: chỉ mức 1–2 ở đầu trang. Tool mở trang cá nhân của từng UID, đọc <b>mục Giới thiệu › Thông tin liên hệ</b> và <b>dòng tiểu sử dưới tên</b>, và <b>chỉ lấy số điện thoại người đó tự công khai</b>");
rep("<b>⬇ UID + SĐT</b>: mỗi dòng \"UID [tab] SĐT\" để đối chiếu (chỉ các UID có số);", "<b>⬇ UID + SĐT</b>: mỗi dòng \"UID [tab] SĐT [tab] nguồn\" để đối chiếu (chỉ các UID có số);");

// ---- 5) lệnh bot ----
rep("chay_ngay: true/false (false = chỉ đổi cài đặt / xem tiến độ)}'",
  "chay_ngay: true/false (false = chỉ đổi cài đặt / xem tiến độ), che_do: \"sau\" (đọc thêm Giới thiệu, tên, link Zalo, bài tự đăng, Fanpage) hoặc \"nhanh\", so_bai: số bài tự đăng gần nhất cần đọc, lay_fanpage: true/false}'");
rep("ag35Set(c, 'gapTo', a.cach_den_giay, 1, 3600);",
  "ag35Set(c, 'gapTo', a.cach_den_giay, 1, 3600); if (a.che_do) c.mode = /nhanh/i.test(String(a.che_do)) ? 'nhanh' : 'sau'; ag35Set(c, 'posts', a.so_bai, 0, 50); if (a.lay_fanpage !== undefined && a.lay_fanpage !== null && a.lay_fanpage !== '') c.page = !(a.lay_fanpage === false || a.lay_fanpage === 'false');");

rep('(bản 5.90 fix108)\\n', '(bản 5.90 fix109)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix109');
