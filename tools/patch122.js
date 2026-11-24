// fix122 (mục 26, anh chốt 12/11): ĐĂNG LẠI TỪ TRANG CÁ NHÂN — Đăng bài › Tài khoản cá nhân
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- khung chạy chung (thanh tiến trình, dừng) ----
rep("uid: 'Quét UID', sdt: 'Tra SĐT', w115: 'Viết bài từ Google' };", "uid: 'Quét UID', sdt: 'Tra SĐT', w115: 'Viết bài từ Google', rp126: 'Đăng lại từ trang cá nhân' };");
rep("p.kind === 'w115' ? 'Viết bài Google · ' :", "p.kind === 'w115' ? 'Viết bài Google · ' : p.kind === 'rp126' ? 'Đăng lại trang cá nhân · ' :");
rep("b.kind === 'sdt' || b.kind === 'w115' ? b.next", "b.kind === 'sdt' || b.kind === 'w115' || b.kind === 'rp126' ? b.next");
rep("if (parts[0] === 'w115') { p95('w115', parts[1], { msg: 'Đang dừng...' }); ti49Stop.add(ti51K('w115', parts[1])); ti32Say('Đang dừng Viết bài từ Google sau bước hiện tại...'); return; }",
  "if (parts[0] === 'w115' || parts[0] === 'rp126') { p95(parts[0], parts[1], { msg: 'Đang dừng...' }); ti49Stop.add(ti51K(parts[0], parts[1])); ti32Say('Đang dừng ' + (TI51_NAME[parts[0]] || '') + ' sau bước hiện tại...'); return; }");
// ---- giao diện: thẻ riêng trên cùng trang Đăng bài › Tài khoản cá nhân ----
rep('<section class="tab" id="tab-dangcanhan"><div class="card"><div id="pbody-dangcanhan"></div></div></section>',
  '<section class="tab" id="tab-dangcanhan"><div class="card" id="rp126card"></div><div class="card"><div id="pbody-dangcanhan"></div></div></section>');
// ---- lệnh Telegram + hướng dẫn ----
rep("  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy",
  "  dang_lai_trang_ca_nhan: { mo_ta: 'Đăng bài › Tài khoản cá nhân › ĐĂNG LẠI TỪ TRANG CÁ NHÂN: đọc lần lượt các link trang cá nhân Facebook (của đội anh) anh đã dán, trang đầu tiên có bài MỚI (chính chủ tự đăng, trong 72 giờ, chưa lấy) thì lấy bài mới nhất, AI viết lại lời giữ nguyên thông tin, thay SĐT / Zalo / tên / link liên hệ bằng của anh theo hồ sơ ngành, kèm nguyên ảnh / video, đăng CÔNG KHAI lên trang cá nhân các tài khoản đã chọn (mỗi tài khoản 1 bản viết khác). Không có trang nào có bài mới thì báo anh, không đăng. tham_so: {chay_ngay: true/false (false = chỉ xem / đổi cài đặt), gio: \"HH:MM\" giờ tự chạy mỗi ngày, tu_dong: true/false, tai_khoan: tên hoặc [..] hoặc \"tat_ca\" (bỏ trống = tài khoản đã chọn)}', outward: true, run: async a => {   // bản 5.90 fix122\n" +
  "    const c = rp126C(); if (a.gio) { const g = normT590(String(a.gio)); if (g) c.time = g; } if (typeof a.tu_dong === 'boolean') c.auto = a.tu_dong; save(); try { rp126Render(); } catch (e) {}\n" +
  "    const info = rp126Links(c.links).length + ' link trang · tự chạy ' + (c.auto ? 'lúc ' + c.time + ' mỗi ngày' : 'TẮT') + ' · tài khoản: ' + (rp126Accts().map(accName).join(', ') || 'chưa chọn') + '.';\n" +
  "    if (a.chay_ngay === false || a.chay_ngay === 'false') { const h = (c.hist || [])[0]; return info + (h ? ' Lần gần nhất ' + new Date(h.at).toLocaleString('vi-VN') + ': ' + (h.msg || '') : ''); }\n" +
  "    let ids = null; if (a.tai_khoan !== undefined && a.tai_khoan !== null && a.tai_khoan !== '') { const r = ag35Accs(/^(tất cả|tat ca|tat_ca|all)$/i.test(String(a.tai_khoan).trim()) ? 'tat_ca' : a.tai_khoan); if (r.err) return r.err; ids = r.ids; }\n" +
  "    return info + ' ' + rp126Start(ids);\n" +
  "  } },\n" +
  "  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy");
rep("Google hiện kiểm tra robot hoặc Gemini chưa đăng nhập thì tool dừng, anh tự xử lý.",
  "Google hiện kiểm tra robot hoặc Gemini chưa đăng nhập thì tool dừng, anh tự xử lý. ĐĂNG LẠI TỪ TRANG CÁ NHÂN (Đăng bài › Tài khoản cá nhân, lệnh dang_lai_trang_ca_nhan): anh dán link trang cá nhân của đội (mỗi dòng 1 trang, tool nhớ lần gần nhất), mỗi ngày tự chạy lúc giờ anh đặt: đọc link 1, có bài mới (chính chủ tự đăng, trong 72 giờ, chưa lấy) thì lấy bài mới nhất, không thì sang link 2, 3…; hết danh sách không có bài mới thì báo anh và không đăng; AI viết lại lời giữ nguyên thông tin, thay SĐT / Zalo / tên / link liên hệ bằng của anh theo hồ sơ ngành, ảnh / video giữ nguyên (video không tải được thì bỏ bài đó lấy bài kế), đăng Công khai, mỗi tài khoản 1 bản viết khác, cách nhau vài phút.");
rep('(bản 5.90 fix121)\\n', '(bản 5.90 fix122)\\n', 2);

const MAIN = String.raw`
// ===================== Bản 5.90 fix122 (mục 26, anh chốt 12/11): ĐĂNG LẠI TỪ TRANG CÁ NHÂN =====================
// Link trang cá nhân của ĐỘI ANH (anh đã hỏi ý họ). Mỗi ngày 1 bài: link 1 có bài mới thì lấy, không thì link 2, 3…; không trang nào có thì báo, không đăng.
// Bài mới = chính chủ tự đăng (bỏ chia sẻ / người khác đăng lên tường / được gắn thẻ), trong 72 giờ, chưa lấy; nhiều bài thì lấy mới nhất.
const RP126_DEF = { links: '', accts: [], time: '08:00', auto: true, gapFrom: 2, gapTo: 5, done: {}, hist: [], ranDay: '' };
function rp126C() { db.settings = db.settings || {}; const c = db.settings.rp126 = db.settings.rp126 || {}; for (const [k, v] of Object.entries(RP126_DEF)) if (c[k] === undefined) c[k] = JSON.parse(JSON.stringify(v)); return c; }
let rp126Live = null;
const rp126Accts = ids => { const all = accounts41().map(x => x.id); return (ids || rp126C().accts || []).filter(x => all.includes(x)); };
function rp126Norm(u) { let t = String(u || '').trim(); if (!t) return ''; if (!/^https?:/i.test(t)) t = 'https://www.facebook.com/' + t.replace(/^[/]+/, '').replace(/^(www[.])?facebook[.]com[/]/i, '');
  try { const x = new URL(t); if (!/(^|[.])facebook[.]com$/i.test(x.hostname)) return ''; const id = x.searchParams.get('id'); x.hostname = 'www.facebook.com'; x.hash = ''; x.search = id && /profile[.]php/.test(x.pathname) ? '?id=' + id : ''; return x.href.replace(/[/]$/, ''); } catch (e) { return ''; } }
const rp126Links = txt => [...new Set(String(txt || '').split(/\r?\n/).map(rp126Norm).filter(Boolean))];
function rp126Key(u) { try { const x = new URL(u); const sf = x.searchParams.get('story_fbid'), id = x.searchParams.get('id'); if (sf) return 'sf:' + sf + ':' + (id || ''); const m = x.pathname.match(/(pfbid[0-9A-Za-z]+|[/]posts[/][0-9A-Za-z]+|[/]videos[/][0-9]+|[/]permalink[/][0-9]+|[/]reel[/][0-9]+)/); return m ? m[1].replace(/^[/]/, '') : x.pathname; } catch (e) { return String(u || ''); } }
// tuổi bài từ chữ giờ Facebook (VD "3 giờ", "Hôm qua lúc 20:15", "2 ngày", "10 tháng 11 lúc 08:00"); không hiểu -> null
function rp126Age(t, now) {
  now = now || Date.now(); const s = String(t || '').toLowerCase().trim(); if (!s) return null;
  if (/vừa xong|just now/.test(s)) return 0;
  let m;
  if (/^(hôm qua|yesterday)/.test(s)) return 24 * 3600e3;
  if ((m = s.match(/^([0-9]+)\s*(phút|giờ|ngày|tuần|minutes?|mins?|hours?|hrs?|days?|weeks?|p|g|h|d|m|w)(?![a-zà-ỹđ])/))) {
    const u = m[2], n = +m[1];
    if (/^(phút|min|p$|m$)/.test(u)) return n * 60e3; if (/^(giờ|hour|hr|g$|h$)/.test(u)) return n * 3600e3; if (/^(ngày|day|d$)/.test(u)) return n * 864e5; return n * 7 * 864e5; }
  if ((m = s.match(/([0-9]{1,2})\s*tháng\s*([0-9]{1,2})(?:[,\s]*(?:năm\s*)?([0-9]{4}))?(?:\s*lúc\s*([0-9]{1,2}):([0-9]{2}))?/))) {
    const d = new Date(now); const y = m[3] ? +m[3] : d.getFullYear(); let dt = new Date(y, +m[2] - 1, +m[1], m[4] ? +m[4] : 12, m[5] ? +m[5] : 0).getTime(); if (!m[3] && dt > now + 864e5) dt = new Date(y - 1, +m[2] - 1, +m[1]).getTime(); return Math.max(0, now - dt); }
  return null;
}
const RP126_LIST_JS = ` + '`' + String.raw`(async () => { const NL = String.fromCharCode(10), wait = ms => new Promise(r => setTimeout(r, ms));
  const t0 = (document.title || '').split(' | ')[0].replace(/^[(][0-9+]+[)]/, '').trim();
  const owner = ((document.querySelector('[role="main"] h1') || document.querySelector('h1') || {}).innerText || '').split(NL)[0].trim() || (t0 && !/^facebook$/i.test(t0) ? t0 : '');
  for (let i = 0; i < 4; i++) { window.scrollBy(0, Math.round(innerHeight * 1.4)); await wait(1600); }
  const LINK = /[/]posts[/]|[/]permalink[/]|story_fbid=|[/]videos[/]|pfbid|[/]reel[/]/;
  let arts = [...document.querySelectorAll('[role="main"] div[aria-posinset]')];
  if (!arts.length) arts = [...document.querySelectorAll('[role="main"] [role="article"]')].filter(a => !a.parentElement || !a.parentElement.closest('[role="article"]'));
  const out = [];
  for (const p of arts.slice(0, 12)) {
    const L = [...p.querySelectorAll('a[href]')].find(a => LINK.test(a.href) && !/comment_id=/.test(a.href));
    const hEl = p.querySelector('h2, h3, h4') || p.querySelector('strong');
    const head = ((hEl && hEl.innerText) || '').split(NL).join(' ').replace(/[ ]+/g, ' ').trim();
    const time = L ? String(L.getAttribute('aria-label') || L.innerText || '').split(NL).join(' ').trim() : '';
    out.push({ url: L ? L.href : '', head: head.slice(0, 200), time: time.slice(0, 80), shared: /đã chia sẻ|shared a |shared an |shared this|đã chia sẻ một/i.test(head) });
  }
  return JSON.stringify({ owner, href: location.href, n: arts.length, posts: out }); })()` + '`' + String.raw`;
const RP126_POST_JS = ` + '`' + String.raw`(async () => { const NL = String.fromCharCode(10), wait = ms => new Promise(r => setTimeout(r, ms));
  document.querySelectorAll('div[role="button"],span[role="button"]').forEach(b => { const t = (b.innerText || '').trim().toLowerCase(); if (t === 'xem thêm' || t === 'see more') { try { b.click(); } catch (e) {} } });
  await wait(1500);
  const root = document.querySelector('[role="dialog"] [role="article"]') || document.querySelector('[role="main"] div[aria-posinset]') || document.querySelector('[role="main"] [role="article"]') || document.querySelector('[role="main"]') || document.body;
  const msgEl = root.querySelector('[data-ad-rendering-role="story_message"], [data-ad-comet-preview="message"], [data-ad-preview="message"]');
  const text = msgEl ? (msgEl.innerText || '').trim() : '';
  const html = document.documentElement.innerHTML;
  const un = x => { try { return JSON.parse('"' + x + '"'); } catch (e) { return ''; } };
  const ct = +((html.match(/"creation_time":([0-9]{10})/) || [])[1] || 0);
  const imgs = [...new Set([...root.querySelectorAll('a[href*="/photo"] img, img[data-visualcompletion="media-vc-image"]')].map(i => i.currentSrc || i.src || '').filter(u => /fbcdn[.]net/.test(u)))];
  const plusT = [...root.querySelectorAll('a[href*="/photo"]')].map(a => (a.innerText || '').trim()).find(t => /^[+][0-9]+$/.test(t)) || '';
  const viewer = [...new Set([...html.matchAll(/"viewer_image":[{]"height":[0-9]+,"width":[0-9]+,"uri":"([^"]+)"/g)].map(m => un(m[1])).filter(Boolean))];
  const hasVideo = !!root.querySelector('video');
  let vurl = ''; for (const k of ['browser_native_hd_url', 'playable_url_quality_hd', 'browser_native_sd_url', 'playable_url']) { const m = html.match(new RegExp('"' + k + '":"([^"]+)"')); if (m) { vurl = un(m[1]); if (vurl) break; } }
  const head = (((root.querySelector('h2, h3, h4') || root.querySelector('strong') || {}).innerText) || '').split(NL).join(' ').trim();
  return JSON.stringify({ href: location.href, text, ct, imgs, plus: plusT ? +plusT.slice(1) : 0, viewer, hasVideo, vurl, head: head.slice(0, 200) }); })()` + '`' + String.raw`;
async function rp126Load(acct, tab, ms) { const end = Date.now() + (ms || 20000); while (Date.now() < end) { await sleep(1000); const r = await tabEval71(acct, tab, 'document.readyState').catch(() => ''); if (r === 'complete') return true; } return false; }
const rp126Nz = x => String(x || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
const rp126File = u => { try { return new URL(u).pathname.split('/').pop(); } catch (e) { return u; } };
// đọc 1 trang: trả bài mới nhất hợp lệ (đã đủ chữ + link ảnh / video) hoặc null
async function rp126Scan(acct, link, c, stop, say) {
  const tab = await tabOpen71(acct, link, 'park');
  try {
    await rp126Load(acct, tab, 25000); await sleep(2500);
    const g = await tabEval71(acct, tab, TAB_GUARD_JS).catch(() => ''); if (g === 'checkpoint' || g === 'login') throw new Error('STOP:' + g);
    const L = JSON.parse(await tabEval71(acct, tab, RP126_LIST_JS) || '{}');
    if (!L.posts || !L.posts.length) { const fd = await tabDiag72(acct, tab); addLog('dangbai', 'Đăng lại từ trang cá nhân: không đọc được bài nào ở ' + link + (fd ? ' (mẫu trang: ' + fd + ')' : '') + '.'); return null; }
    let own = rp126Nz(L.owner);
    if (!own) { const hs = L.posts.map(p => rp126Nz(p.head)).filter(Boolean); own = hs.slice().sort((x, y) => x.length - y.length).find(h => hs.filter(z => z.startsWith(h)).length >= Math.ceil(hs.length / 2)) || ''; }   // không có tên chủ trang ở tiêu đề: lấy tên người đăng chung của đa số bài
    const cands = L.posts.filter(p => p.url && !p.shared && !c.done[rp126Key(p.url)] && (!own || rp126Nz(p.head).startsWith(own)) && !/▶|►/.test(p.head) && !/cập nhật ảnh đại diện|cập nhật ảnh bìa|profile picture|cover photo/i.test(p.head));
    say('trang ' + (L.owner || link) + ': ' + L.posts.length + ' bài, ' + cands.length + ' bài chính chủ chưa lấy');
    for (const p of cands.slice(0, 8)) {
      if (stop()) return null;
      const age0 = rp126Age(p.time);
      if (age0 !== null && age0 > 72 * 3600e3 + 3600e3) continue;   // chắc chắn cũ (thêm 1 giờ dư cho chữ "3 ngày")
      await tabNav72(acct, tab, p.url); await rp126Load(acct, tab, 25000); await sleep(2500);
      const d = JSON.parse(await tabEval71(acct, tab, RP126_POST_JS) || '{}');
      const age = d.ct ? Date.now() - d.ct * 1000 : age0;
      if (age === null) { addLog('dangbai', 'Đăng lại từ trang cá nhân: chưa đọc được giờ đăng của bài ' + p.url + ' (chữ giờ: "' + p.time + '") — bỏ qua.', true); continue; }
      if (age > 72 * 3600e3) continue;
      // ảnh: bản lớn nhất (viewer_image cùng tên file), album "+N" thì lấy thêm từ dữ liệu trang; thiếu thì bỏ bài (không đăng thiếu)
      const vByFile = {}; for (const u of d.viewer || []) vByFile[rp126File(u)] = u;
      let imgs = (d.imgs || []).map(u => vByFile[rp126File(u)] || u);
      if (d.plus > 0) { const extra = (d.viewer || []).filter(u => !imgs.some(x => rp126File(x) === rp126File(u))); if (extra.length < d.plus) { addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' có ' + (imgs.length + d.plus) + ' ảnh nhưng chỉ lấy được ' + (imgs.length + extra.length) + ' — bỏ bài này (không đăng thiếu), lấy bài kế.'); continue; } imgs = imgs.concat(extra.slice(0, d.plus)); }
      if (d.hasVideo && !d.vurl) { addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' có video nhưng không lấy được file video — bỏ bài này, lấy bài kế.'); continue; }
      if (!d.text && !imgs.length && !d.vurl) continue;
      return { link, owner: L.owner, url: d.href || p.url, key: rp126Key(p.url), age, text: d.text, imgs, vurl: d.hasVideo ? d.vurl : '' };
    }
    return null;
  } finally { await tabClose71(acct, tab); }
}
// tải ảnh / video về máy (nguyên bản)
async function rp126Media(post, say) {
  const files = [];
  for (let i = 0; i < post.imgs.length; i++) { say('tải ảnh ' + (i + 1) + '/' + post.imgs.length + '...'); const r = await api('/api/media126', JSON.stringify({ url: post.imgs[i], kind: 'img' })); if (!r.ok) throw new Error('không tải được ảnh ' + (i + 1) + ': ' + r.error); files.push(r.path); }
  if (post.vurl) { say('tải video...'); const r = await api('/api/media126', JSON.stringify({ url: post.vurl, kind: 'video' })); if (!r.ok) throw new Error('VIDEO:' + r.error); files.push(r.path); post.vsize = r.size; }
  return files;
}
const RP126_PHONE = /(?:\+?84|0)(?:[\s.-]?[0-9]){9}/g;
function rp126Fix(text, P) {
  const ph = String(P.phone || '').trim(), phD = ph.replace(/[^0-9]/g, '');
  let t = String(text || '').replace(/\*\*|__/g, '').split(String.fromCharCode(96)).join('').replace(/^#{1,6}\s*/gm, '');
  if (phD) { t = t.replace(/zalo[.]me[/][0-9+]+/gi, 'zalo.me/' + phD); t = t.replace(RP126_PHONE, m => (m.replace(/[^0-9]/g, '').slice(-9) === phD.slice(-9) ? m : ph)); }
  t = t.replace(/https?:[/][/](www[.]|m[.])?(facebook|fb)[.](com|me)[/][^\s]*/gi, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  if (phD && !t.replace(/[^0-9]/g, '').includes(phD)) t += '\n\n📞 ' + [P.contact, P.company].filter(Boolean).join(' · ') + (P.contact || P.company ? ': ' : '') + ph;
  return t;
}
// AI viết lại: giữ thông tin, đổi lời, thay liên hệ; mỗi tài khoản 1 bản khác
async function rp126Write(post, P, prev) {
  const contact = [P.contact && 'tên liên hệ: ' + P.contact, P.company && 'đơn vị: ' + P.company, P.phone && 'SĐT / Zalo: ' + P.phone].filter(Boolean).join(', ') || 'không có';
  const nums = t => (String(t || '').replace(RP126_PHONE, ' ').match(/[0-9][0-9.,]*[0-9]|[0-9]/g) || []).map(x => x.replace(/[.,]/g, '')).filter(x => x.length >= 2);
  if (!String(post.text || '').trim()) {
    const one = (await w115AI([{ role: 'system', content: 'Viết 1 câu ngắn (tối đa 25 chữ), tự nhiên, tiếng Việt, để đăng kèm ảnh / video trên trang cá nhân Facebook. Không hashtag, không ngoặc kép. Chỉ trả về câu đó.' + (prev.length ? ' Khác các câu đã viết: ' + prev.map(x => '"' + x.slice(0, 80) + '"').join('; ') + '.' : '') }, { role: 'user', content: 'Bài chỉ có ' + (post.vurl ? 'video' : post.imgs.length + ' ảnh') + ' từ trang ' + (post.owner || '') + '.' }], 300)).trim().split('\n')[0];
    return rp126Fix(one, P);
  }
  const sys = 'Bạn viết lại bài đăng Facebook bằng tiếng Việt cho trang cá nhân của tôi. Bắt buộc:\n' +
    '- GIỮ NGUYÊN toàn bộ thông tin: giá, diện tích, địa chỉ, số liệu, thông số, ưu đãi, thời gian, tên sản phẩm / dự án / dịch vụ. Không thêm thông tin không có trong bài gốc, không bỏ thông tin.\n' +
    '- Chỉ đổi cách diễn đạt cho tự nhiên và khác bản gốc; giữ bố cục xuống dòng, emoji vừa phải như bài gốc.\n' +
    '- THAY mọi thông tin liên hệ của người đăng gốc (số điện thoại, Zalo, tên người liên hệ / chữ ký, link trang / nhóm / website, email) bằng thông tin liên hệ của tôi: ' + contact + '. Không giữ lại số / tên / link của người đăng gốc.\n' +
    '- Không ghi nguồn, không nhắc tới người đăng gốc. Không dùng ** hay # kiểu markdown.\n' +
    (prev.length ? '- Bản này phải khác cách diễn đạt các bản đã viết trước (mở bài, câu chữ): ' + prev.map(x => '"' + x.slice(0, 120) + '"').join('; ') + '.\n' : '') +
    'Chỉ trả về nội dung bài viết lại, không giải thích.';
  let msgs = [{ role: 'system', content: sys }, { role: 'user', content: post.text }], out = '', miss = [];
  const need = [...new Set(nums(post.text))];
  for (let t = 0; t < 2; t++) {
    out = String(await w115AI(msgs, 3000) || '').split(String.fromCharCode(96)).join('').replace(/^(json|text|markdown)\s*\n/i, '').trim();
    const have = new Set(nums(out)); miss = need.filter(x => !have.has(x));
    if (!miss.length) break;
    msgs = [...msgs, { role: 'assistant', content: out.slice(0, 6000) }, { role: 'user', content: 'Bản vừa rồi làm MẤT các con số của bài gốc: ' + miss.join(', ') + '. Viết lại, giữ đủ mọi con số / thông tin của bài gốc (trừ số điện thoại của người đăng gốc).' }];
  }
  if (!out) throw new Error('AI không viết lại được bài');
  if (miss.length) addLog('dangbai', '⚠ Đăng lại từ trang cá nhân: bản viết lại vẫn thiếu ' + miss.length + ' con số của bài gốc (' + miss.slice(0, 6).join(', ') + ') — anh xem lại bài sau khi đăng.');
  return rp126Fix(out, P);
}
async function rp126Post(a, text, files, key, stop, hasVideo) {
  for (let s2 = 0; s2 < 200 && [...activeAccts590.values()].includes(a); s2++) { if (stop()) return { cancelled: true }; await sleep(3000); }
  const st = await openBrowser('windowq', null, a); if (!st || !st.ok) throw new Error('không mở được Chrome của tài khoản: ' + ((st && st.error) || ''));
  await sleep(2500);
  const run = { id: uid(), postId: 'rp126', w115: true, w115key: key, acct: a, target: { type: 'me', id: a, name: 'Trang cá nhân ' + accName(a), url: 'https://www.facebook.com/me' }, text };   // w115: dùng chung đường đăng đã sửa (Công khai, đặt con trỏ, bấm dự phòng)
  activeAccts590.set(run.id, a);
  try { return await postToMain590(run, hasVideo ? { upload: 60, uploadTo: 120 } : { upload: 8, uploadTo: 15 }, files); }
  finally { activeAccts590.delete(run.id); }
}
function rp126Start(ids) {
  if (!DESKTOP) return 'Chỉ dùng được trong bản TroLyTimKhach.exe.';
  if (rp126Live) return 'Đang chạy Đăng lại từ trang cá nhân, chờ xong.';
  const c = rp126C(), links = rp126Links(c.links), L = rp126Accts(ids);
  if (!links.length) return 'Chưa có link trang cá nhân nào: dán vào ô ở Đăng bài › Tài khoản cá nhân.';
  if (!L.length) return 'Chưa chọn tài khoản đăng.';
  ti32Run('Đăng lại từ trang cá nhân', L[0], () => rp126Run(L, links), 'rp126');
  return 'Bắt đầu: đọc ' + links.length + ' trang, lấy bài mới, đăng bằng ' + L.map(accName).join(', ') + '.';
}
async function rp126Run(L, links) {
  const c = rp126C(), key = ti51K('rp126', L[0]), stop = () => ti49S(key);
  const total = links.length + 2 + L.length * 2; let n = 0, posted = 0;
  const say = (msg, inc) => { if (inc) n++; p95('rp126', L[0], { n: Math.min(n, total), total, msg }); ti32Say('<b>Đăng lại từ trang cá nhân</b>: ' + esc(msg)); try { rp126Status(); } catch (e) {} };
  const hist = (msg, extra) => { c.hist = [{ at: Date.now(), msg, ...(extra || {}) }, ...(c.hist || [])].slice(0, 30); save(); };
  rp126Live = { key, at: Date.now() };
  try {
    let post = null;
    for (let i = 0; i < links.length && !post; i++) {
      if (stop()) return 'đã dừng';
      say('đọc trang ' + (i + 1) + '/' + links.length + '...', true);
      try { post = await rp126Scan(L[0], links[i], c, stop, m => say(m)); }
      catch (e) { if (/^STOP:/.test(e.message)) throw new Error('Facebook hỏi xác minh / mất đăng nhập ở tài khoản đọc trang (' + accName(L[0]) + ')'); addLog('loi', 'Đăng lại từ trang cá nhân: lỗi khi đọc ' + links[i] + ': ' + e.message); }
      if (!post && i < links.length - 1) await sleep(2000 + Math.random() * 3000);
    }
    if (!post) {
      const m = 'Không có bài mới (chính chủ đăng trong 72 giờ, chưa lấy) ở cả ' + links.length + ' trang — hôm nay không đăng gì.';
      addLog('dangbai', '📭 Đăng lại từ trang cá nhân: ' + m); tgNotify('post', '📭 Đăng lại từ trang cá nhân: ' + m); hist(m); return m;
    }
    addLog('dangbai', 'Đăng lại từ trang cá nhân: lấy bài của ' + (post.owner || post.link) + ' (' + Math.round(post.age / 3600e3) + ' giờ trước, ' + post.imgs.length + ' ảnh' + (post.vurl ? ' + video' : '') + '): ' + post.url);
    let files;
    try { say('tải ảnh / video...', true); files = await rp126Media(post, m => say(m)); }
    catch (e) { const m = 'Không tải được ' + (/^VIDEO:/.test(e.message) ? 'video' : 'ảnh') + ' của bài ' + post.url + ' (' + e.message.replace(/^VIDEO:/, '') + ') — không đăng (không đăng thiếu).'; addLog('loi', 'Đăng lại từ trang cá nhân: ' + m); hist(m, { src: post.url }); return m; }
    c.done[post.key] = Date.now(); save();
    const prev = [];
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; if (stop()) break;
      if (i) { const w = Math.round((Math.max(0, +c.gapFrom || 0) + Math.random() * Math.max(0, (+c.gapTo || 0) - (+c.gapFrom || 0))) * 60000); const end = Date.now() + w; while (Date.now() < end && !stop()) { say(accName(a) + ': chờ ' + Math.ceil((end - Date.now()) / 60000) + ' phút rồi đăng...'); await sleep(5000); } if (stop()) break; }
      try {
        say(accName(a) + ': AI viết lại bài...', true);
        const P = pfById(accProf44(a)) || {};
        const text = await rp126Write(post, P, prev); prev.push(text);
        say(accName(a) + ': đăng lên trang cá nhân...', true);
        const r = await rp126Post(a, text, files, key, stop, !!post.vurl);
        if (r.cancelled) break;
        if (r.stop) { addLog('loi', '⛔ Đăng lại từ trang cá nhân: ' + accName(a) + ' — Facebook hỏi xác minh / mất đăng nhập, bỏ tài khoản này.'); continue; }
        posted++; addLog('dangbai', '✓ Đăng lại từ trang cá nhân: đã đăng lên trang cá nhân ' + accName(a) + (r.note ? ' (' + r.note + ')' : '') + ': ' + (r.url || ''));
        tgNotify('post', '🔁 Đã đăng lại bài của ' + (post.owner || 'trang đội') + ' lên trang cá nhân ' + accName(a) + '\n' + (r.url || ''));
        hist('Đã đăng lên ' + accName(a), { src: post.url, url: r.url || '', acct: a });
      } catch (e) { if (isStopped(e) || stop()) break; addLog('loi', '✗ Đăng lại từ trang cá nhân (' + accName(a) + '): ' + e.message); tgNotify('err', '❌ Đăng lại từ trang cá nhân (' + accName(a) + '): ' + e.message); hist('Lỗi ' + accName(a) + ': ' + e.message.slice(0, 160), { src: post.url, acct: a }); }
    }
    return 'đã đăng ' + posted + '/' + L.length + ' tài khoản';
  } finally { rp126Live = null; p95('rp126', L[0], null); save(); try { rp126Render(); } catch (e) {} }
}
// --- giao diện ---
function rp126Status() { const el = $('rp126st'); if (!el) return; const c = rp126C(), h = (c.hist || [])[0]; el.innerHTML = rp126Live ? '● Đang chạy…' : h ? 'Lần gần nhất ' + esc(new Date(h.at).toLocaleString('vi-VN')) + ': ' + esc(h.msg) + (h.url ? ' · <a href="#" data-rp126go="' + esc(h.url) + '">mở bài</a>' : '') : 'Chưa chạy lần nào.'; }
function rp126Render() {
  const el = $('rp126card'); if (!el) return; const c = rp126C(), sel = new Set(c.accts || []), A = accounts41(), AV = ['#2b4c9b', '#0e7a5f', '#8a5a00', '#7c3aed', '#b91c1c', '#0369a1'];
  const card = (x, xi) => { const on = sel.has(x.id), nm = String(x.name || x.id), u = x.uid || '';
    const img = x.avatar ? '<img src="/api/avatar?id=' + encodeURIComponent(x.id) + '&v=' + (x.avAt590 || 0) + '&token=' + encodeURIComponent(window.__TLK_TOKEN || '') + '" alt="" onerror="this.remove()">' : '';
    return '<label class="ws82acc' + (on ? ' on' : '') + '" title="' + esc(nm) + '"><input type="checkbox" data-rp126a="' + esc(x.id) + '"' + (on ? ' checked' : '') + '><span class="ws82av" style="background:' + AV[xi % AV.length] + '">' + esc(nm.trim().charAt(0).toUpperCase() || '?') + img + '<i class="ws82ok">✓</i></span><span class="ws82t"><span class="ws82n">' + esc(nm) + '</span><span class="ws82u">' + esc(u) + '</span></span></label>'; };
  const H = (c.hist || []).slice(0, 8);
  el.innerHTML = '<h3 style="margin:0 0 6px">🔁 Đăng lại từ trang cá nhân <span class="hint" style="font-weight:400">· mỗi ngày 1 bài từ trang của đội, AI viết lại, ảnh / video giữ nguyên</span></h3>' +
    '<details class="ti112how"><summary>ⓘ Cách hoạt động</summary><p class="hint">Mỗi ngày tool đọc <b>link 1</b>: có bài mới thì lấy, không thì sang link 2, 3… tới khi có bài mới thì dừng. Không trang nào có bài mới thì báo anh (Nhật ký + Telegram) và <b>không đăng gì</b>. ' +
    '<b>Bài mới</b> = chính chủ trang tự đăng (bỏ bài chia sẻ, bài người khác đăng lên tường, bài được gắn thẻ), trong <b>72 giờ</b>, chưa từng lấy; trang có nhiều bài mới thì lấy <b>bài mới nhất</b>. ' +
    'AI viết lại lời nhưng <b>giữ nguyên thông tin</b> (giá, diện tích, địa chỉ, số liệu…), <b>thay SĐT / Zalo / tên / link liên hệ</b> của người đăng gốc bằng của anh theo hồ sơ ngành của tài khoản đăng, không ghi nguồn. Ảnh lấy đủ bản gốc, video giữ nguyên; video không tải được (hoặc album lấy thiếu ảnh) thì bỏ bài đó, lấy bài kế. Bài chỉ có ảnh / video thì kèm 1 câu ngắn AI viết. ' +
    'Đăng <b>Công khai</b> lên trang cá nhân các tài khoản đã chọn, mỗi tài khoản 1 bản viết khác, cách nhau theo ô phút bên dưới. Trang đọc bằng tài khoản chọn đầu tiên.</p></details>' +
    '<label>Link trang cá nhân Facebook <span class="hint">(mỗi dòng 1 trang, đọc từ trên xuống; tool nhớ lần gần nhất)</span></label><textarea id="rp126links" rows="4" placeholder="https://www.facebook.com/ten.trang.1&#10;https://www.facebook.com/profile.php?id=1000...">' + esc(c.links || '') + '</textarea>' +
    '<div style="margin:8px 0 4px"><span class="hint">Đăng bằng (' + sel.size + '/' + A.length + ')</span></div><div class="ws82grid">' + A.map(card).join('') + '</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;margin-top:10px"><label class="chk" style="margin:0;flex:0 0 auto"><input type="checkbox" id="rp126auto"' + (c.auto ? ' checked' : '') + '> Tự chạy mỗi ngày lúc</label>' + t590Html('id="rp126time" style="width:72px;flex:0 0 72px;margin:0"', c.time) +
    '<span class="hint">· các tài khoản cách nhau</span><input type="text" id="rp126g1" value="' + esc(String(c.gapFrom)) + '" style="width:50px;flex:0 0 50px;margin:0"><span class="hint">–</span><input type="text" id="rp126g2" value="' + esc(String(c.gapTo)) + '" style="width:50px;flex:0 0 50px;margin:0"><span class="hint">phút</span></div>' +
    '<div class="btns" style="margin-top:10px"><button class="btn pri" data-rp126run="1"' + (rp126Live ? ' disabled' : '') + '>▶ Chạy ngay</button><button class="btn" data-rp126forget="1" title="Quên danh sách bài đã lấy (lần sau có thể lấy lại bài cũ trong 72 giờ)">Quên bài đã lấy (' + Object.keys(c.done || {}).length + ')</button></div>' +
    '<p class="hint" id="rp126st" style="margin:8px 0 0"></p>' +
    (H.length > 1 ? '<details style="margin-top:6px"><summary class="hint">Lịch sử</summary><div style="font-size:13px">' + H.map(x => '<div style="padding:3px 0;border-bottom:1px solid var(--line2)"><span class="hint">' + esc(new Date(x.at).toLocaleString('vi-VN')) + '</span> ' + esc(x.msg) + (x.url ? ' · <a href="#" data-rp126go="' + esc(x.url) + '">mở bài</a>' : '') + (x.src ? ' · <a href="#" data-rp126go="' + esc(x.src) + '">bài gốc</a>' : '') + '</div>').join('') + '</div></details>' : '');
  rp126Status();
}
document.addEventListener('change', e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#rp126card')) return; const c = rp126C();
  if (t.id === 'rp126links') { c.links = t.value; save(); addLog('caidat', 'Đăng lại từ trang cá nhân: lưu ' + rp126Links(c.links).length + ' link trang.'); return; }
  if (t.dataset.rp126a !== undefined) { const set = new Set(c.accts || []); if (t.checked) set.add(t.dataset.rp126a); else set.delete(t.dataset.rp126a); c.accts = accounts41().map(x => x.id).filter(x => set.has(x)); save(); rp126Render(); return; }
  if (t.id === 'rp126auto') { c.auto = t.checked; save(); return; }
  if (t.id === 'rp126time') { const v = normT590(t.value); if (v === null) { toast('Giờ chưa đúng dạng (vd 8, 830, 08:00) — giữ giờ cũ.'); t.value = c.time; return; } c.time = v; t.value = v; save(); return; }
  if (t.id === 'rp126g1' || t.id === 'rp126g2') { const n = Math.max(0, parseInt(t.value, 10) || 0); c[t.id === 'rp126g1' ? 'gapFrom' : 'gapTo'] = n; t.value = n; save(); return; }
});
document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'rp126links') { rp126C().links = t.value; save(); } });
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('[data-rp126run]')) { e.preventDefault(); const ta = $('rp126links'); if (ta) rp126C().links = ta.value; save(); toast(rp126Start(null), 8000); setTimeout(rp126Render, 300); return; }
  if (t.closest('[data-rp126forget]')) { e.preventDefault(); if (!confirm('Quên danh sách bài đã lấy? Lần sau tool có thể lấy lại các bài cũ còn trong 72 giờ.')) return; rp126C().done = {}; save(); rp126Render(); return; }
  const g = t.closest('[data-rp126go]'); if (g) { e.preventDefault(); openLink(g.dataset.rp126go); }
});
{ const st122 = window.showTab; window.showTab = tab => { st122(tab); if (tab === 'dangcanhan') { try { rp126Render(); } catch (e) { console.error(e); } } }; }
setTimeout(() => { try { rp126Render(); } catch (e) {} }, 0);
// tự chạy mỗi ngày: tới giờ anh đặt, ngày đó chưa chạy -> chạy 1 lần
setInterval(() => {
  try {
    if (LANE || !DESKTOP || !window.__tlkReady || rp126Live) return; const c = rp126C(); if (!c.auto) return;
    const d = new Date(), today = d.toDateString(); if (c.ranDay === today) return;
    const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); if (hm < (c.time || '08:00')) return;
    if (!rp126Links(c.links).length || !rp126Accts().length) return;
    c.ranDay = today; save(); addLog('dangbai', 'Đăng lại từ trang cá nhân: tới giờ chạy hằng ngày (' + c.time + ').'); rp126Start(null);
  } catch (e) { console.error(e); }
}, 60000);
try { document.head.insertAdjacentHTML('beforeend', '<style id="fix122css">#rp126card{margin-bottom:14px}#gProgStack .prog83.rp126{border:1px solid #a855f7;background:#1a0f2e}#gProgStack .prog83.rp126 .gp-txt{color:#f3e8ff}#gProgStack .prog83.rp126 .gp-pct{color:#c084fc}#gProgStack .prog83.rp126 .gp-track{background:#2a1647}#gProgStack .prog83.rp126 .gp-fill{background:linear-gradient(90deg,#7e22ce,#a855f7,#d8b4fe)}</style>'); } catch (e) {}
`;
rep('function sdt106Card() {', MAIN + '\nfunction sdt106Card() {');
fs.writeFileSync(f, s);
console.log('ok fix122');
