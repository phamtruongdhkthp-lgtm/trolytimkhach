// fix115 (mục 23): Tiện ích 8 — tìm Google theo từ khóa hôm nay, đọc 5 bài đầu, AI viết bài 3 phần có số liệu + nguồn + hashtag,
// Gemini (trang web, tài khoản Google dùng chung) tạo ảnh, đăng CÔNG KHAI lên trang cá nhân của từng tài khoản đã chọn (mỗi tài khoản 1 bài khác nhau).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- khung Tiện ích: khóa, tên, màu, thanh tiến trình, dừng ----
rep("const TI103_KEYS = ['nuoi', 'uid', 'harvest', 'grp', 'friend', 'gcmt', 'sdt'];", "const TI103_KEYS = ['nuoi', 'uid', 'harvest', 'grp', 'friend', 'gcmt', 'sdt', 'w115'];   // bản 5.90 fix115: + w115");
rep("friend: 'friend', gcmt: 'gcmt', sdt: 'sdt' };", "friend: 'friend', gcmt: 'gcmt', sdt: 'sdt', w115: 'w115' };");
rep("  gcmt: { links: '', text: '', ai: true, media: null,", "  w115: { gapFrom: 2, gapTo: 5, hist: [] },   // bản 5.90 fix115: viết bài từ Google (từ khóa KHÔNG lưu ở đây)\n  gcmt: { links: '', text: '', ai: true, media: null,");
rep("uid: 'Quét UID', sdt: 'Tra SĐT' };", "uid: 'Quét UID', sdt: 'Tra SĐT', w115: 'Viết bài từ Google' };");
rep("title: (p.kind === 'nuoi' ? 'Nuôi · ' : p.kind === 'sdt' ? 'Tra SĐT · ' :", "title: (p.kind === 'nuoi' ? 'Nuôi · ' : p.kind === 'sdt' ? 'Tra SĐT · ' : p.kind === 'w115' ? 'Viết bài Google · ' :");
rep("  { k: 'sdt', name: 'Tra SĐT công khai', d: 'Từ file UID, đọc SĐT người dùng tự công khai ở mục Giới thiệu trên trang cá nhân', run: 'sdt', kind: 'sdt' }   // bản 5.90 fix106\n];",
  "  { k: 'sdt', name: 'Tra SĐT công khai', d: 'Từ file UID, đọc SĐT người dùng tự công khai ở mục Giới thiệu trên trang cá nhân', run: 'sdt', kind: 'sdt' },   // bản 5.90 fix106\n" +
  "  { k: 'w115', name: 'Viết bài từ Google', d: 'Tìm Google theo từ khóa, đọc 5 bài đầu, AI viết bài 3 phần có số liệu + ảnh Gemini, đăng công khai lên trang cá nhân', run: 'w115', kind: 'w115' }   // bản 5.90 fix115\n];");
rep("harvest: '#f97316', sdt: '#3b82f6' };", "harvest: '#f97316', sdt: '#3b82f6', w115: '#a855f7' };");
rep("    if (it.k === 'gcmt') return gc68Groups(c.gcmt.links).length",
  "    if (it.k === 'w115') { const H = c.w115.hist || [], ok = H.filter(x => x.url); return w115Live ? 'Đang chạy' : ok.length ? 'Lần gần nhất ' + ago73(ok[0].at) + ' · đã đăng ' + ok.length + ' bài' : 'Chưa đăng bài nào'; }   // bản 5.90 fix115\n" +
  "    if (it.k === 'gcmt') return gc68Groups(c.gcmt.links).length");
rep("(it.kind === 'nuoi' || it.kind === 'harvest' || it.kind === 'sdt') ? progBars95()", "(it.kind === 'nuoi' || it.kind === 'harvest' || it.kind === 'sdt' || it.kind === 'w115') ? progBars95()");
rep("if (kind === 'nuoi' || kind === 'harvest' || kind === 'sdt') p95(kind, a, { msg: 'Đang dừng...' });", "if (kind === 'nuoi' || kind === 'harvest' || kind === 'sdt' || kind === 'w115') p95(kind, a, { msg: 'Đang dừng...' });");
rep("const sub = b.kind === 'send' || b.kind === 'uid' || b.kind === 'nuoi' || b.kind === 'harvest' || b.kind === 'sdt' ? b.next", "const sub = b.kind === 'send' || b.kind === 'uid' || b.kind === 'nuoi' || b.kind === 'harvest' || b.kind === 'sdt' || b.kind === 'w115' ? b.next");
rep("  if (st) { const parts = (st.dataset.progstop83 || '').split(':'); if (parts[0] === 'friend'",
  "  if (st) { const parts = (st.dataset.progstop83 || '').split(':'); if (parts[0] === 'w115') { p95('w115', parts[1], { msg: 'Đang dừng...' }); ti49Stop.add(ti51K('w115', parts[1])); ti32Say('Đang dừng Viết bài từ Google sau bước hiện tại...'); return; }   /* bản 5.90 fix115 */ if (parts[0] === 'friend'");
rep("    ti74Head() + sdt106Card() +", "    ti74Head() + sdt106Card() + w115Card() +   // bản 5.90 fix115");
rep("  if (k === 'sdtpick') { sdt106Pick(); return; }",
  "  if (k === 'w115') { const m = w115Start(null); toast(m, 8000); return; }   // bản 5.90 fix115\n" +
  "  if (k === 'w115gem') { w115Gem(); return; }\n" +
  "  if (k === 'sdtpick') { sdt106Pick(); return; }");

// ---- đăng: lượt của tiện ích 8 không thuộc chiến dịch nào; dừng theo nút Dừng của tiện ích ----
rep("const postStillRunning72 = (postId, acct, run) => {\n  const c = postCfg72(postId);",
  "const postStillRunning72 = (postId, acct, run) => {\n  if (run && run.w115) return !ti49S(run.w115key);   // bản 5.90 fix115\n  const c = postCfg72(postId);");
rep("    // ảnh / video TRƯỚC (Facebook dựng lại ô soạn khi thêm ảnh, làm mất chữ đã gõ)\n    if (files.length) {\n      const setF",
  "    if (run.w115) await w115Public(ev, P);   // bản 5.90 fix115: bài trang cá nhân để Công khai\n" +
  "    // ảnh / video TRƯỚC (Facebook dựng lại ô soạn khi thêm ảnh, làm mất chữ đã gõ)\n    if (files.length) {\n      const setF");

// ---- lệnh Telegram + hướng dẫn cho Trợ lý ----
rep("  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy",
  "  viet_bai_google: { mo_ta: 'Tiện ích 8: tìm Google theo TỪ KHÓA anh đưa, đọc 5 bài báo/trang web đầu tiên (bỏ quảng cáo, YouTube, bài Facebook), AI viết bài 3 phần (tiêu đề IN HOA, số liệu cụ thể lấy từ các bài, ghi nguồn, 3–5 hashtag), Gemini tạo ảnh, đăng CÔNG KHAI lên trang cá nhân của từng tài khoản (mỗi tài khoản 1 bài khác nhau). Từ khóa không được lưu lại. tham_so: {tu_khoa: \"...\", tai_khoan: tên hoặc [..] hoặc \"tat_ca\" (bỏ trống = tài khoản đã chọn cho tiện ích này)}', outward: true, run: async a => {   // bản 5.90 fix115\n" +
  "    const kw = String(a.tu_khoa || '').trim(); if (!kw) return 'Anh cho em từ khóa cần viết bài nhé.';\n" +
  "    let ids = null; if (a.tai_khoan !== undefined && a.tai_khoan !== null && a.tai_khoan !== '') { const r = ag35Accs(/^(tất cả|tat ca|tat_ca|all)$/i.test(String(a.tai_khoan).trim()) ? 'tat_ca' : a.tai_khoan); if (r.err) return r.err; ids = r.ids; }\n" +
  "    return w115Start(kw, ids);\n" +
  "  } },\n" +
  "  dung_tien_ich: { mo_ta: 'Dừng việc Tiện ích đang chạy");
rep("Facebook cảnh báo thì tài khoản đó dừng cả ngày.\\n' +\n  '- \"Kết nối AI\"",
  "Facebook cảnh báo thì tài khoản đó dừng cả ngày; 8) Viết bài từ Google (lệnh viet_bai_google): anh điền từ khóa hôm nay (chạy xong tool tự xóa, không lưu), tool tìm Google, đọc 5 bài báo/web đầu (bỏ quảng cáo, YouTube, Facebook), AI viết mỗi tài khoản 1 bài khác nhau: tiêu đề IN HOA, 3 phần Vấn đề → Phân tích số liệu → Giải pháp, 300–500 chữ, ghi nguồn, 3–5 hashtag; ảnh do Gemini (trang gemini.google.com, 1 tài khoản Google dùng chung, anh tự đăng nhập 1 lần bằng nút 🔑 Mở Gemini) tạo; đăng CÔNG KHAI lên trang cá nhân của chính tài khoản đó, các tài khoản cách nhau vài phút. Google hiện kiểm tra robot hoặc Gemini chưa đăng nhập thì tool dừng, anh tự xử lý.\\n' +\n  '- \"Kết nối AI\"");
rep('(bản 5.90 fix114)\\n', '(bản 5.90 fix115)\\n', 2);

// ---- phần chính ----
const MAIN = String.raw`
// ===================== Bản 5.90 fix115 (mục 23, anh chốt 11/11): TIỆN ÍCH 8 — VIẾT BÀI TỪ GOOGLE → TRANG CÁ NHÂN =====================
// Từ khóa: anh điền mỗi ngày, CHỈ giữ trong bộ nhớ (không ghi data.json, không ghi nhật ký); đăng xong ít nhất 1 bài thì tự xóa.
// Google + 5 bài báo + Gemini chạy trong 1 Chrome riêng "gemini" (1 tài khoản Google dùng chung, anh tự đăng nhập 1 lần).
// Không vượt kiểm tra robot của Google, không đăng nhập hộ: gặp là dừng, mở cửa sổ cho anh tự xử lý.
const W115_PROF = 'gemini';
let w115Kw = '', w115Live = null;
const W115_SKIP = /(^|[.])(google[.][a-z.]+|googleusercontent[.]com|youtube[.]com|youtu[.]be|facebook[.]com|fb[.]com|fb[.]watch|instagram[.]com|tiktok[.]com|twitter[.]com|x[.]com|threads[.]net|zalo[.]me|linkedin[.]com|pinterest[.][a-z.]+|reddit[.]com|shopee[.]vn|lazada[.]vn|tiki[.]vn)$/i;
const W115_ANGLES = ['chuyên gia phân tích: đọc số liệu, chỉ ra xu hướng chính', 'người trong cuộc: tác động tới túi tiền và cuộc sống hằng ngày của người đọc', 'cảnh báo: rủi ro, hiểu lầm và sai lầm thường gặp cần tránh', 'cơ hội: ai được lợi, nên làm gì ngay lúc này', 'so sánh: trước – sau, nơi này – nơi khác, con số chênh lệch', 'hỏi – đáp: trả lời 3 thắc mắc người đọc hay gặp'];
const W115_CAPTCHA = 'Google đang hiện kiểm tra "Tôi không phải người máy". Em đã mở cửa sổ Google lên màn hình: anh tự bấm qua rồi bấm ▶ Viết + đăng lại (từ khóa vẫn giữ trong ô). Tool không tự vượt bước này.';
const W115_LOGIN = 'Gemini chưa đăng nhập tài khoản Google: anh bấm 🔑 Mở Gemini ở Tiện ích 8, đăng nhập 1 lần rồi chạy lại.';
const W115_SERP_JS = ` + '`' + String.raw`(() => { const h = location.href, body = ((document.body && document.body.innerText) || '').slice(0, 4000);
  if (h.includes('/sorry/') || document.querySelector('#captcha-form, form[action*="sorry"], iframe[src*="recaptcha"]') || /unusual traffic|lưu lượng truy cập bất thường|không phải là rô-bốt|không phải người máy|not a robot/i.test(body)) return JSON.stringify({ captcha: true });
  const root = document.querySelector('#rso') || document.querySelector('#search') || document.body, out = [], seen = new Set();
  for (const a of root.querySelectorAll('a[href]')) {
    const h3 = a.querySelector('h3'); if (!h3) continue;
    if (a.closest('#tads,#tadsb,#bottomads,[data-text-ad],[aria-label="Quảng cáo"],[aria-label="Ads"],[aria-label="Sponsored"],[aria-label="Được tài trợ"],g-accordion-expander,.related-question-pair,video-voyager,g-scrolling-carousel')) continue;
    let u = a.href || ''; try { const x = new URL(u); if (/google[.]/.test(x.hostname) && x.pathname === '/url') u = x.searchParams.get('q') || x.searchParams.get('url') || ''; } catch (e) { continue; }
    if (!/^https?:/.test(u) || seen.has(u)) continue; seen.add(u);
    /* Google bọc link thật trong /goto?url=... (mã hóa) -> lấy tên trang ở dòng cite để lọc trước; mở link thì Google tự chuyển sang trang thật */
    const ci = a.querySelector('cite') || (a.closest('[data-hveid]') || a).querySelector('cite');
    let host = ''; try { host = new URL((((ci && ci.innerText) || '').split(' ')[0] || '').trim()).hostname; } catch (e) { host = ''; }
    if (!host) { try { const x2 = new URL(u); if (!/google[.]/.test(x2.hostname)) host = x2.hostname; } catch (e) {} }
    out.push({ url: u, host: host.replace(/^www[.]/, ''), title: (h3.innerText || '').trim().slice(0, 200) });
    if (out.length >= 15) break;
  }
  return JSON.stringify({ items: out }); })()` + '`' + String.raw`;
const W115_READ_JS = ` + '`' + String.raw`(() => { const NL = String.fromCharCode(10), m = n => { const e = document.querySelector('meta[property="' + n + '"],meta[name="' + n + '"]'); return e ? (e.getAttribute('content') || '').trim() : ''; };
  const cands = [...document.querySelectorAll('article, [itemprop="articleBody"], main, [role="main"], .article, .article-content, .detail-content, .content-detail, .fck_detail, .entry-content, .post-content, #content')];
  let best = null, bl = 0; for (const el of cands) { const l = (el.innerText || '').length; if (l > bl) { bl = l; best = el; } }
  const el = best && bl > 600 ? best : document.body, parts = [], seen = new Set();
  el.querySelectorAll('h1,h2,h3,p,li,td,blockquote').forEach(x => {
    if (x.closest('nav,footer,aside,header,form,[role="navigation"],[class*="comment"],[class*="related"],[class*="share"],[class*="menu"]')) return;
    const t = (x.innerText || '').split(NL).join(' ').replace(/[ ]+/g, ' ').trim();
    if (!t || seen.has(t)) return; if (t.length >= 30 || (/[0-9]/.test(t) && t.length >= 10)) { seen.add(t); parts.push(t); } });
  const h1 = document.querySelector('h1'), tm = document.querySelector('time[datetime]');
  return JSON.stringify({ href: location.href, host: location.hostname.replace(/^www[.]/, ''), captcha: location.href.includes('/sorry/'), title: (m('og:title') || (h1 && h1.innerText) || document.title || '').trim().slice(0, 200), site: (m('og:site_name') || location.hostname.replace(/^www[.]/, '')).slice(0, 60),
    date: (m('article:published_time') || (tm && tm.getAttribute('datetime')) || m('pubdate') || '').slice(0, 25), text: parts.join(NL).slice(0, 7000) }); })()` + '`' + String.raw`;
const GEM_STATE_JS = ` + '`' + String.raw`(() => { const h = location.href; if (h.includes('accounts.google.com')) return JSON.stringify({ login: true });
  const vis = x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const si = [...document.querySelectorAll('a,button')].filter(vis).find(x => /^(Đăng nhập|Sign in)$/i.test((x.innerText || '').trim()));
  if (si) return JSON.stringify({ login: true });
  const ed = [...document.querySelectorAll('rich-textarea [contenteditable="true"], .ql-editor[contenteditable="true"], [contenteditable="true"][role="textbox"]')].filter(vis)[0];
  if (!ed) return JSON.stringify({});
  const r = ed.getBoundingClientRect(); return JSON.stringify({ ed: [Math.round(r.left + Math.min(r.width / 2, 120)), Math.round(r.top + r.height / 2)] }); })()` + '`' + String.raw`;
const GEM_SEND_JS = ` + '`' + String.raw`(() => { const b = [...document.querySelectorAll('button[aria-label]')].find(x => /^(Gửi tin nhắn|Gửi|Send message|Send)$/i.test((x.getAttribute('aria-label') || '').trim()) && !x.disabled && x.getAttribute('aria-disabled') !== 'true');
  if (!b) return ''; const r = b.getBoundingClientRect(); if (!r.width) return ''; return JSON.stringify([Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]); })()` + '`' + String.raw`;
const GEM_BIG = ` + '`' + String.raw`const big = [...document.querySelectorAll('img')].filter(im => { const r = im.getBoundingClientRect(); return im.complete && im.naturalWidth >= 300 && r.width >= 120 && !im.closest('header,nav,side-navigation,bard-sidenav,[class*="avatar"]'); });` + '`' + String.raw`;
const GEM_IMG_JS = ` + '`(() => { ${GEM_BIG}' + String.raw`
  const resp = [...document.querySelectorAll('model-response, message-content, [data-test-id="model-response"]')], last = resp[resp.length - 1];
  const busy = !![...document.querySelectorAll('button[aria-label]')].find(b => /^(Dừng câu trả lời|Dừng phản hồi|Dừng|Stop response|Stop)$/i.test((b.getAttribute('aria-label') || '').trim()));
  return JSON.stringify({ n: big.length, busy, txt: last ? (last.innerText || '').trim().slice(0, 300) : '' }); })()` + '`' + String.raw`;
const GEM_GET_JS = ` + '`(async () => { ${GEM_BIG}' + String.raw`
  const im = big[big.length - 1]; if (!im) return JSON.stringify({});
  const src = im.currentSrc || im.src || '';
  const toData = b => new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(''); fr.readAsDataURL(b); });
  try { const r = await fetch(src, { credentials: 'include' }); if (r.ok) { const b = await r.blob(); if (b.size > 20000 && /^image/.test(b.type || 'image')) return JSON.stringify({ data: await toData(b), w: im.naturalWidth }); } } catch (e) {}
  try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return JSON.stringify({ data: c.toDataURL('image/png'), w: im.naturalWidth }); } catch (e) {}
  return JSON.stringify({ url: src, w: im.naturalWidth }); })()` + '`' + String.raw`;
// đối tượng bài trên trang cá nhân -> Công khai (Facebook nhớ lựa chọn lần trước nên thường chỉ phải đổi 1 lần)
const W115_AUD_JS = ` + '`' + String.raw`(() => { const root = document.querySelector('[data-tlk-composer]') || document, NL = String.fromCharCode(10);
  const RE = /^(Công khai|Bạn bè|Chỉ mình tôi|Bạn bè ngoại trừ|Bạn bè cụ thể|Tùy chỉnh|Public|Friends|Only me|Friends except|Specific friends|Custom)$/i;
  const b = [...root.querySelectorAll('[role="button"],[aria-label]')].find(x => { const r = x.getBoundingClientRect(); if (!r.width) return false; const l = (x.getAttribute('aria-label') || '').trim(), t = (x.innerText || '').trim().split(NL)[0].trim(); return /quyền riêng tư|privacy|đối tượng|audience/i.test(l) || RE.test(t); });
  if (!b) return JSON.stringify({ st: 'none' });
  const lab = ((b.innerText || '') + ' ' + (b.getAttribute('aria-label') || '')).replace(/[ ]+/g, ' ').trim(), r = b.getBoundingClientRect();
  return JSON.stringify({ st: /Công khai|Public/i.test(lab) ? 'public' : 'other', lab: lab.slice(0, 80), x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }); })()` + '`' + String.raw`;
const W115_AUD_PICK_JS = ` + '`' + String.raw`(() => { const NL = String.fromCharCode(10), dl = [...document.querySelectorAll('[role="dialog"]')];
  for (let i = dl.length - 1; i >= 0; i--) { const o = [...dl[i].querySelectorAll('[role="radio"],[role="option"],[role="menuitemradio"],[role="button"],label')].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && /^(Công khai|Public)$/i.test((x.innerText || '').trim().split(NL)[0].trim()); });
    if (o) { const r = o.getBoundingClientRect(); return JSON.stringify([Math.round(r.left + Math.min(r.width / 2, 120)), Math.round(r.top + r.height / 2)]); } }
  return ''; })()` + '`' + String.raw`;
const W115_AUD_DONE_JS = ` + '`' + String.raw`(() => { const dl = [...document.querySelectorAll('[role="dialog"]')];
  for (let i = dl.length - 1; i >= 0; i--) { const b = [...dl[i].querySelectorAll('[role="button"],button')].find(x => { const r = x.getBoundingClientRect(); return r.width > 0 && /^(Xong|Done|Lưu|Save)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim()) && x.getAttribute('aria-disabled') !== 'true'; });
    if (b) { const r = b.getBoundingClientRect(); return JSON.stringify([Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]); } }
  return ''; })()` + '`' + String.raw`;
async function w115Public(ev, P) {
  try {
    let a = JSON.parse(await ev(W115_AUD_JS) || '{}');
    if (a.st === 'public') { addLog('dangbai', 'Đối tượng bài: Công khai.', true); return; }
    if (a.st !== 'other') { addLog('dangbai', '⚠ Không thấy nút chọn đối tượng trong khung soạn — bài đăng theo đối tượng Facebook đang nhớ.', true); return; }
    await P('/api/cdp/mouse', a.x + ',' + a.y + ',click'); await sleep(1800);
    let pt = ''; for (let s = 0; s < 6 && !pt; s++) { pt = await ev(W115_AUD_PICK_JS).catch(() => ''); if (!pt) await sleep(700); }
    if (pt) { const [x, y] = JSON.parse(pt); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1200); }
    const dn = await ev(W115_AUD_DONE_JS).catch(() => ''); if (dn) { const [x, y] = JSON.parse(dn); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1500); }
    a = JSON.parse(await ev(W115_AUD_JS).catch(() => '{}') || '{}');
    addLog('dangbai', a.st === 'public' ? 'Đã đổi đối tượng bài sang Công khai.' : '⚠ Chưa đổi được đối tượng bài sang Công khai (đang: ' + (a.lab || 'không rõ') + ') — bài vẫn đăng, anh kiểm tra giúp.', true);
  } catch (e) { if (isStopped(e)) throw e; addLog('dangbai', '⚠ Lỗi khi chọn đối tượng Công khai: ' + e.message + ' — bài vẫn đăng.', true); }
}
async function w115Load(tab, ms) { const end = Date.now() + (ms || 20000); while (Date.now() < end) { await sleep(1000); const r = await tabEval71(W115_PROF, tab, 'document.readyState').catch(() => ''); if (r === 'complete') return true; } return false; }
async function w115AI(messages, max) {
  try { return String(await callAI(messages, { temperature: 0.7, max_tokens: max || 4000 }) || ''); }
  catch (e) { if (isStopped(e)) throw e; addLog('ai', 'Viết bài từ Google: AI chính lỗi (' + e.message + '), dùng AI việc dễ.'); return String(await callEasy(messages, { temperature: 0.7, max_tokens: max || 4000 }) || ''); }
}
const w115J = raw => { try { return parseJ41(raw); } catch (e) { const r = fixJson103(raw); if (r) return r; throw e; } };
// 1) Google: 5 bài báo / trang web đầu tiên (bỏ quảng cáo, YouTube, Facebook, mạng xã hội, sàn TMĐT)
async function w115Research(kw, stop, say) {
  const url = 'https://www.google.com/search?q=' + encodeURIComponent(kw) + '&hl=vi&gl=vn&num=10';
  const tab = await tabOpen71(W115_PROF, url, 'park');
  try {
    await w115Load(tab, 20000); await sleep(1500);
    const r = JSON.parse(await tabEval71(W115_PROF, tab, W115_SERP_JS) || '{}');
    if (r.captcha) { await openBrowser('windowbig', url, W115_PROF).catch(() => {}); throw new Error(W115_CAPTCHA); }
    const list = (r.items || []).filter(x => { try { const u = new URL(x.url); return !(x.host && W115_SKIP.test(x.host)) && !/[.]pdf($|[?#])/i.test(u.pathname); } catch (e) { return false; } });
    if (!list.length) { const fd = await tabDiag72(W115_PROF, tab); throw new Error('Google không có kết quả bài báo / trang web nào cho từ khóa này' + (fd ? ' (mẫu trang: ' + fd + ')' : '')); }
    const arts = [];
    for (const it of list) {
      if (arts.length >= 5 || stop()) break;
      let host = it.host || '';
      say('đọc bài ' + (arts.length + 1) + '/5: ' + (host || it.title.slice(0, 40)));
      try {
        await tabNav72(W115_PROF, tab, it.url); await w115Load(tab, 25000); await sleep(2000);
        const a = JSON.parse(await tabEval71(W115_PROF, tab, W115_READ_JS) || '{}');
        if (a.captcha) { await openBrowser('windowbig', url, W115_PROF).catch(() => {}); throw new Error(W115_CAPTCHA); }
        host = a.host || host;
        if (W115_SKIP.test(host)) { addLog('tienich', 'Viết bài từ Google: bỏ ' + host + ' (mạng xã hội / video / sàn).', true); continue; }
        if (arts.some(x => x.url === a.href)) continue;
        if ((a.text || '').length < 500) { addLog('tienich', 'Viết bài từ Google: bỏ ' + host + ' (đọc được quá ít chữ).', true); continue; }
        arts.push({ url: a.href || it.url, site: a.site || host, title: a.title || it.title, date: a.date || '', text: a.text });
      } catch (e) { if (isStopped(e) || e.message === W115_CAPTCHA) throw e; addLog('tienich', 'Viết bài từ Google: không đọc được ' + host + ' (' + e.message + ').', true); }
      await sleep(1000 + Math.random() * 2000);
    }
    if (arts.length < 2) throw new Error('chỉ đọc được ' + arts.length + ' bài từ kết quả Google — chưa đủ tư liệu để viết');
    return arts;
  } finally { await tabClose71(W115_PROF, tab); }
}
// 2) AI đọc + rút dữ kiện (chỉ thông tin có trong bài)
async function w115Analyze(kw, arts) {
  const sys = 'Bạn là biên tập viên tin tức. Đọc các bài dưới đây (cùng chủ đề người dùng tìm), rút ra dữ kiện để viết bài. CHỈ dùng thông tin có trong bài, KHÔNG bịa, không suy diễn con số. ' +
    'Trả về DUY NHẤT một JSON: {"chu_de": "chủ đề chính, 1 câu", "tom_tat": "4–6 câu tóm tắt", "so_lieu": [{"so_lieu": "con số + đơn vị + nghĩa của con số, ghi đúng như bài", "nguon": "tên trang"}], "y_chinh": ["ý chính 1", "..."], "giai_phap": ["lời khuyên / giải pháp mà các bài nêu"]}. so_lieu càng nhiều càng tốt (tối đa 15).';
  const user = JSON.stringify({ tu_khoa: kw, bai: arts.map(a => ({ nguon: a.site, tieu_de: a.title, ngay: a.date, noi_dung: a.text.slice(0, 5000) })) });
  const j = w115J(await w115AI([{ role: 'system', content: sys }, { role: 'user', content: user }], 4000));
  if (!Array.isArray(j.so_lieu)) j.so_lieu = [];
  return j;
}
const w115Nums = t => (String(t || '').match(/[0-9][0-9.,]*[0-9]|[0-9]/g) || []).map(x => x.replace(/[.,]/g, '')).filter(x => x.length >= 2);
// 3) AI viết 1 bài theo 1 góc nhìn, khác các bài đã viết; kiểm con số phải có trong 5 bài
async function w115Write(kw, facts, arts, i, done, angle0) {
  const sites = [...new Set(arts.map(a => a.site))], P0 = (typeof pf === 'function' && pf()) || {};
  const biz = [P0.name, P0.product].filter(Boolean).join(' — ').slice(0, 200), contact = [P0.contact, P0.phone].filter(Boolean).join(' · ').slice(0, 160);
  const angle = W115_ANGLES[(angle0 + i) % W115_ANGLES.length];
  const sys = 'Bạn viết bài đăng Facebook trên TRANG CÁ NHÂN, tiếng Việt, giọng tự nhiên, gần gũi mà chuyên nghiệp. Yêu cầu bắt buộc:\n' +
    '- tieu_de: 1 dòng, tối đa 15 chữ, hấp dẫn, có thể thêm 1 emoji ở đầu.\n' +
    '- Thân bài đúng 3 phần, KHÔNG ghi chữ "Phần 1/2/3", mỗi phần 1–2 đoạn ngắn, có thể mở đầu bằng 1 emoji:\n' +
    '  phan_1 (Vấn đề): mở bài nêu vấn đề, có ít nhất 1 con số.\n' +
    '  phan_2 (Phân tích): bằng chứng cụ thể bằng số liệu — ít nhất 3 con số, nói rõ số đó theo trang nào.\n' +
    '  phan_3 (Giải pháp / lời khuyên): việc người đọc nên làm, cụ thể.' + (biz ? ' Nếu chủ đề liên quan tới lĩnh vực "' + biz + '" thì kết bằng 1 câu mời liên hệ ngắn' + (contact ? ' (' + contact + ')' : '') + '; không liên quan thì không mời.' : '') + '\n' +
    '- Tổng 300–500 chữ. CHỈ dùng số liệu có trong DỮ KIỆN và BÀI GỐC, không bịa, không làm tròn khác đi. Viết lại bằng lời của bạn, không chép nguyên câu của bài gốc.\n' +
    '- hashtag: 3–5 hashtag tiếng Việt viết liền không dấu theo chủ đề (VD #giavang).\n' +
    '- anh: mô tả 1 bức ảnh minh họa để AI vẽ (tiếng Việt, 1–3 câu): cảnh, chủ thể, màu sắc, phong cách ảnh chụp chân thực; ảnh KHÔNG có chữ, không logo.\n' +
    '- GÓC NHÌN của bài này: ' + angle + '.\n' +
    (done.length ? '- Bài này phải KHÁC HẲN các bài đã viết cùng chủ đề (tiêu đề, cách mở bài, cách sắp ý, con số mở đầu): ' + done.map(x => '"' + x + '"').join('; ') + '.\n' : '') +
    'Trả về DUY NHẤT một JSON: {"tieu_de": "...", "phan_1": "...", "phan_2": "...", "phan_3": "...", "hashtag": ["#..."], "anh": "..."}';
  const user = JSON.stringify({ tu_khoa: kw, du_kien: facts, nguon: sites, bai_goc: arts.map(a => ({ nguon: a.site, tieu_de: a.title, trich: a.text.slice(0, 2200) })) });
  const src = new Set(w115Nums(arts.map(a => a.text + ' ' + a.title).join(' ') + ' ' + JSON.stringify(facts)));
  let msgs = [{ role: 'system', content: sys }, { role: 'user', content: user }], j = null, bad = [];
  for (let t = 0; t < 2; t++) {
    const raw = await w115AI(msgs, 3000); j = w115J(raw);
    if (!j.tieu_de || !j.phan_1 || !j.phan_2 || !j.phan_3) throw new Error('AI viết thiếu phần (tiêu đề / 3 phần)');
    bad = [...new Set(w115Nums([j.tieu_de, j.phan_1, j.phan_2, j.phan_3].join(' ')).filter(x => !src.has(x)))];
    if (!bad.length) break;
    msgs = [...msgs, { role: 'assistant', content: raw.slice(0, 6000) }, { role: 'user', content: 'Các con số sau KHÔNG có trong bài gốc: ' + bad.join(', ') + '. Viết lại, chỉ dùng số có trong DỮ KIỆN / BÀI GỐC (giữ đúng khuôn JSON).' }];
  }
  if (bad.length) addLog('tienich', '⚠ Viết bài từ Google: bài có ' + bad.length + ' con số tool chưa đối chiếu được với 5 bài gốc (' + bad.slice(0, 6).join(', ') + ') — anh xem lại bài sau khi đăng.');
  let tags = (Array.isArray(j.hashtag) ? j.hashtag : String(j.hashtag || '').split(/[ ,]+/)).map(x => '#' + String(x).replace(/^#+/, '').replace(/[^0-9A-Za-zÀ-ỹ_]/g, '')).filter(x => x.length > 2);
  tags = [...new Set(tags)].slice(0, 5);
  const title = String(j.tieu_de).replace(/\s+/g, ' ').trim().toLocaleUpperCase('vi-VN');
  const text = [title, String(j.phan_1).trim(), String(j.phan_2).trim(), String(j.phan_3).trim(), '📚 Nguồn: ' + sites.join(', '), tags.join(' ')].filter(Boolean).join('\n\n');
  return { title, text, anh: String(j.anh || facts.chu_de || kw).slice(0, 600) };
}
// 4) Gemini (trang web) tạo ảnh -> lưu file
async function w115Image(desc, stop, say) {
  const tab = await tabOpen71(W115_PROF, 'https://gemini.google.com/app', 'park');
  try {
    let ed = null;
    for (let s = 0; s < 25 && !ed; s++) { await sleep(1000); const j = JSON.parse(await tabEval71(W115_PROF, tab, GEM_STATE_JS).catch(() => '{}') || '{}'); if (j.login && s >= 3) throw new Error(W115_LOGIN); if (j.ed) ed = j.ed; }
    if (!ed) { const fd = await tabDiag72(W115_PROF, tab); throw new Error('không thấy ô nhập của Gemini' + (fd ? ' (mẫu trang: ' + fd + ')' : '')); }
    const n0 = (JSON.parse(await tabEval71(W115_PROF, tab, GEM_IMG_JS).catch(() => '{}') || '{}').n) || 0;
    const prompt = 'Hãy tạo 1 bức ảnh (tỉ lệ vuông 1:1): ' + String(desc).replace(/\s+/g, ' ').trim() + ' Phong cách ảnh chụp chân thực, ánh sáng đẹp, bố cục rõ ràng. Không có chữ, không logo trong ảnh.';
    await tabMouse72(W115_PROF, tab, ed[0], ed[1]); await sleep(700);
    await tabType71(W115_PROF, tab, prompt); await sleep(1500);
    const sp = await tabEval71(W115_PROF, tab, GEM_SEND_JS).catch(() => ''); let pt = null; try { pt = JSON.parse(sp || 'null'); } catch (e) {}
    if (Array.isArray(pt)) await tabMouse72(W115_PROF, tab, pt[0], pt[1]); else await tabKey72(W115_PROF, tab, false);
    let got = false, lastTxt = '', idle = 0;
    for (let s = 0; s < 150; s++) {
      if (stop()) throw new Error('đã dừng');
      await sleep(1000);
      const j = JSON.parse(await tabEval71(W115_PROF, tab, GEM_IMG_JS).catch(() => '{}') || '{}');
      if ((j.n || 0) > n0) { got = true; break; }
      if (j.txt) lastTxt = j.txt;
      if (s % 10 === 9) say('Gemini đang vẽ ảnh (' + (s + 1) + ' giây)...');
      if (s > 25 && !j.busy && j.txt) { if (++idle > 15) break; } else idle = 0;
    }
    if (!got) { const fd = await tabDiag72(W115_PROF, tab); throw new Error('Gemini không trả ảnh' + (lastTxt ? ' — Gemini trả lời: "' + lastTxt.replace(/\s+/g, ' ').slice(0, 180) + '"' : '') + (fd ? ' (mẫu trang: ' + fd + ')' : '')); }
    await sleep(3500);
    const g = JSON.parse(await tabEval71(W115_PROF, tab, GEM_GET_JS) || '{}');
    if (!g.data && !g.url) throw new Error('thấy ảnh Gemini nhưng không lấy được dữ liệu ảnh');
    const r = await api('/api/img115', JSON.stringify(g.data ? { data: g.data } : { url: g.url }));
    if (!r.ok) throw new Error(r.error || 'không lưu được ảnh');
    return r.path;
  } finally { await tabClose71(W115_PROF, tab); }
}
// 5) đăng bằng quy trình đăng trang cá nhân sẵn có (cửa sổ đăng bài riêng của tài khoản), chờ nếu tài khoản đang đăng bài chiến dịch
async function w115Post(a, text, img, key, stop) {
  for (let s = 0; s < 200 && [...activeAccts590.values()].includes(a); s++) { if (stop()) return { cancelled: true }; await sleep(3000); }
  const st = await openBrowser('windowq', null, a); if (!st || !st.ok) throw new Error('không mở được Chrome của tài khoản: ' + ((st && st.error) || ''));
  await sleep(2500);
  const run = { id: uid(), postId: 'w115', w115: true, w115key: key, acct: a, target: { type: 'me', id: a, name: 'Trang cá nhân ' + accName(a), url: 'https://www.facebook.com/me' }, text };
  activeAccts590.set(run.id, a);
  try { return await postToMain590(run, { upload: 8, uploadTo: 15 }, [img]); }
  finally { activeAccts590.delete(run.id); }
}
function w115Start(kw, ids) {
  kw = String(kw === null || kw === undefined ? w115Kw : kw).replace(/\s+/g, ' ').trim();
  if (!DESKTOP) return 'Chỉ dùng được trong bản TroLyTimKhach.exe.';
  if (w115Live) return 'Đang viết bài cho lượt trước, chờ xong rồi chạy tiếp.';
  if (kw.length < 2) { if (ti74Open !== 'w115') { ti74Open = 'w115'; try { renderTi32(); } catch (e) {} } return 'Nhập từ khóa hôm nay vào ô Từ khóa trước.'; }
  const L = (ids || ti49Accts('w115')).filter(Boolean);
  if (!L.length) return 'Chưa chọn tài khoản đăng cho tiện ích này (bấm ô tài khoản ở hàng "Chạy bằng").';
  w115Kw = kw;
  ti32Run('Viết bài từ Google', L[0], () => w115Run(kw, L), 'w115');
  return 'Bắt đầu: tìm Google, đọc 5 bài, viết ' + L.length + ' bài khác nhau, Gemini tạo ảnh rồi đăng công khai lên trang cá nhân của ' + L.map(accName).join(', ') + '.';
}
async function w115Run(kw, L) {
  const c = ti32().w115, key = ti51K('w115', L[0]), stop = () => ti49S(key);
  const total = 2 + L.length * 3; let n = 0, posted = 0;
  const say = (msg, inc) => { if (inc) n++; p95('w115', L[0], { n, total, msg }); ti32Say('<b>Viết bài từ Google</b>: ' + esc(msg)); };
  w115Live = { key, at: Date.now() }; try { renderTi32(); } catch (e) {}
  try {
    say('mở Chrome Gemini (tài khoản Google dùng chung)...');
    const st = await openBrowser('windowq', 'https://www.google.com/', W115_PROF); if (!st || !st.ok) throw new Error('không mở được Chrome Gemini: ' + ((st && st.error) || ''));
    await sleep(2500);
    say('tìm Google từ khóa hôm nay...', true);
    const arts = await w115Research(kw, stop, m => say(m));
    if (stop()) return 'đã dừng';
    addLog('tienich', 'Viết bài từ Google: đã đọc ' + arts.length + ' bài (' + arts.map(a => a.site).join(', ') + ').');
    say('AI đọc + phân tích ' + arts.length + ' bài...', true);
    const facts = await w115Analyze(kw, arts);
    const done = [], angle0 = Math.floor(Math.random() * W115_ANGLES.length);
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; if (stop()) break;
      if (i) { const w = Math.round((Math.max(0, +c.gapFrom || 0) + Math.random() * Math.max(0, (+c.gapTo || 0) - (+c.gapFrom || 0))) * 60000); const end = Date.now() + w; while (Date.now() < end && !stop()) { say(accName(a) + ': chờ ' + Math.ceil((end - Date.now()) / 60000) + ' phút rồi đăng (các tài khoản đăng lệch giờ)...'); await sleep(5000); } if (stop()) break; }
      const H = c.hist = (c.hist || []);
      try {
        say(accName(a) + ': AI viết bài...', true);
        const post = await w115Write(kw, facts, arts, i, done, angle0);
        say(accName(a) + ': Gemini tạo ảnh...', true);
        let img = '';
        try { img = await w115Image(post.anh, stop, m => say(accName(a) + ': ' + m)); }
        catch (e) { if (stop() || e.message === W115_LOGIN) throw e; addLog('tienich', 'Viết bài từ Google: tạo ảnh lỗi (' + e.message + '), thử lại 1 lần.'); await sleep(5000); img = await w115Image(post.anh, stop, m => say(accName(a) + ': ' + m)); }
        say(accName(a) + ': đăng lên trang cá nhân...', true);
        const r = await w115Post(a, post.text, img, key, stop);
        if (r.cancelled) break;
        if (r.stop) { H.unshift({ at: Date.now(), acct: a, title: post.title, err: 'Facebook hỏi xác minh / mất đăng nhập' }); addLog('loi', '⛔ Viết bài từ Google: ' + accName(a) + ' — Facebook hỏi xác minh / mất đăng nhập (' + r.stop + '), bỏ tài khoản này.'); continue; }
        done.push(post.title); posted++;
        H.unshift({ at: Date.now(), acct: a, title: post.title, url: r.url || '', note: r.note || '' });
        addLog('dangbai', '✓ Viết bài từ Google: đã đăng "' + post.title + '" lên trang cá nhân ' + accName(a) + (r.note ? ' (' + r.note + ')' : '') + ': ' + (r.url || ''));
        tgNotify('post', '📝 Đã đăng bài "' + post.title + '" lên trang cá nhân ' + accName(a) + '\n' + (r.url || ''));
      } catch (e) {
        if (isStopped(e) || stop()) break;
        if (e.message === W115_LOGIN || e.message === W115_CAPTCHA) throw e;
        H.unshift({ at: Date.now(), acct: a, title: '', err: e.message.slice(0, 200) });
        addLog('loi', '✗ Viết bài từ Google (' + accName(a) + '): ' + e.message);
        tgNotify('err', '❌ Viết bài từ Google (' + accName(a) + '): ' + e.message);
      } finally { c.hist = (c.hist || []).slice(0, 40); save(); }
    }
    return 'đã đăng ' + posted + '/' + L.length + ' bài';
  } finally {
    w115Live = null; if (posted) w115Kw = '';   // anh chốt: chạy xong thì xóa từ khóa (chưa đăng được bài nào thì giữ để anh chạy lại)
    p95('w115', L[0], null); save(); try { renderTi32(); } catch (e) {}
  }
}
function w115Gem() {
  if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  openBrowser('windowbig', 'https://gemini.google.com/app', W115_PROF).then(r => { if (!r || !r.ok) toast((r && r.error) || 'Không mở được Chrome Gemini.'); else toast('Đã mở Chrome Gemini: anh đăng nhập tài khoản Google (1 lần) ngay trong cửa sổ đó, xong thì để nguyên hoặc đóng cũng được.', 9000); }).catch(e => toast(e.message));
}
function w115Card() {
  if (ti74Open !== 'w115') return '';
  const c = ti32().w115, run = !!w115Live, H = (c.hist || []).slice(0, 12);
  const hint = 'Anh điền <b>từ khóa hôm nay</b> (VD: giá vàng hôm nay, lãi suất vay mua nhà tháng 11). Tool tìm Google, bỏ quảng cáo / YouTube / bài Facebook, đọc <b>5 bài báo hoặc trang web đầu tiên</b>, AI rút số liệu rồi viết <b>mỗi tài khoản đã chọn 1 bài khác nhau</b> (khác góc nhìn, khác tiêu đề, khác ảnh): tiêu đề IN HOA, 3 phần Vấn đề → Phân tích số liệu → Giải pháp, 300–500 chữ, ghi nguồn, 3–5 hashtag. Con số trong bài phải có trong 5 bài gốc (tool kiểm, sai thì bắt AI viết lại). ' +
    'Ảnh do <b>Gemini</b> (gemini.google.com) tạo trong 1 Chrome riêng, dùng chung 1 tài khoản Google: lần đầu bấm <b>🔑 Mở Gemini</b> và đăng nhập. Ảnh tạo trên app Gemini có thể có dấu ✦ nhỏ ở góc. ' +
    'Bài đăng <b>Công khai</b> lên trang cá nhân của chính tài khoản đó, các tài khoản cách nhau theo ô phút bên dưới. Từ khóa <b>không lưu lại</b>: đăng xong tự xóa khỏi ô (chưa đăng được bài nào thì giữ để anh chạy lại). Google hiện kiểm tra robot / Gemini chưa đăng nhập / Facebook hỏi xác minh thì tool dừng, anh tự xử lý.';
  return '<div class="card ti68card ti74panel" id="ti74Panel" style="margin-top:12px"><div style="display:flex;align-items:center;gap:10px"><h2 class="ti68h" style="margin:0 0 6px;flex:1">8. Viết bài từ Google → trang cá nhân</h2><button class="btn sm" data-ti74open="w115">✕ Thu gọn</button></div>' +
    '<details class="ti112how"><summary>ⓘ Cách hoạt động</summary><p class="hint">' + hint + '</p></details>' +
    '<div class="row" style="flex-wrap:wrap;gap:10px;align-items:center"><label class="ti32f" style="flex:1 1 420px"><span>Từ khóa hôm nay</span><input type="text" id="w115kw" value="' + esc(w115Kw) + '" placeholder="VD: giá chung cư Hà Nội tháng 11/2026" autocomplete="off" style="flex:1;min-width:240px"' + (run ? ' disabled' : '') + '></label>' +
    '<span class="ti32g">' + ti32Field('w115.gapFrom', 'Các tài khoản đăng cách nhau', 'text', 45) + ti32Field('w115.gapTo', '–', 'text', 45, 'phút') + '</span>' +
    '<div class="hint" style="flex-basis:100%;margin:-4px 0 0">Từ khóa chỉ dùng cho lần chạy này, không lưu lại. Chạy bằng ' + (ti49Accts('w115').length ? '<b>' + esc(ti49Accts('w115').map(accName).join(', ')) + '</b>' : '<b style="color:var(--bad)">chưa chọn tài khoản</b> (bấm ô tài khoản ở hàng "Chạy bằng")') + '.</div></div>' +
    '<div class="btns" style="margin-top:8px"><button class="btn pri" data-ti32run="w115"' + (run ? ' disabled' : '') + '>▶ Viết + đăng</button><button class="btn" data-ti32run="w115gem">🔑 Mở Gemini (đăng nhập Google)</button></div>' +
    (H.length ? '<div style="margin-top:10px;max-height:240px;overflow:auto;font-size:13px">' + H.map(x => '<div style="padding:4px 0;border-bottom:1px solid var(--line2)">' + (x.url ? '✓ ' : '✗ ') + '<span class="hint">' + new Date(x.at).toLocaleString('vi-VN') + ' · ' + esc(accName(x.acct)) + '</span> ' + (x.title ? '<b>' + esc(x.title) + '</b> ' : '') + (x.url ? '<a href="#" data-w115open="' + esc(x.url) + '">mở bài</a>' : '<span style="color:var(--bad)">' + esc(x.err || '') + '</span>') + '</div>').join('') + '</div>' : '') +
    '</div>';
}
document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'w115kw') w115Kw = t.value; });
document.addEventListener('keydown', e => { const t = e.target; if (t && t.id === 'w115kw' && e.key === 'Enter') { e.preventDefault(); w115Kw = t.value; toast(w115Start(null), 8000); } });
document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('[data-w115open]'); if (a) { e.preventDefault(); openLink(a.dataset.w115open); } });
try { document.head.insertAdjacentHTML('beforeend', '<style id="fix115css">#gProgStack .prog83.w115{border:1px solid #a855f7;background:#1a0f2e}#gProgStack .prog83.w115 .gp-txt{color:#f3e8ff}#gProgStack .prog83.w115 .gp-pct{color:#c084fc}#gProgStack .prog83.w115 .gp-track{background:#2a1647}#gProgStack .prog83.w115 .gp-track::after{background:linear-gradient(90deg,transparent,rgba(192,132,252,.95),transparent)}#gProgStack .prog83.w115 .gp-fill{background:linear-gradient(90deg,#7e22ce,#a855f7,#d8b4fe)}</style>'); } catch (e) {}
`;
// chèn trước thẻ đóng script cuối có hàm sdt106Card (cùng thẻ script với Tiện ích)
const anchor = 'function sdt106Card() {';
rep(anchor, MAIN + '\n' + anchor);
fs.writeFileSync(f, s);
console.log('ok fix115');
