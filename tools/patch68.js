// fix68 (anh chốt 05/11): Tiện ích — mục 1..7 tô xanh ngọc; mục 7 "Tự bình luận vào bài trong nhóm"
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 100)); s = s.split(a).join(b); };

// ---- dữ liệu mặc định + tên việc ----
rep("  macroTest: '{Chào|Hi} {you}, {r}'\n};", "  macroTest: '{Chào|Hi} {you}, {r}',\n  gcmt: { links: '', text: '', ai: true, media: null, from: '08:00', to: '20:00', nFrom: 5, nTo: 10, gap: 5, gapTo: 10, waitFrom: 1, waitTo: 60, auto: false, ranDay: '', hist: {}, done: {}, lastVary: '' }   // bản 5.90 fix68\n};");
rep("const TI51_NAME = { friend: 'Kết bạn', join: 'Tham gia nhóm', nuoi: 'Nuôi', reply: 'Trả lời bình luận', harvest: 'Quét tương tác' };", "const TI51_NAME = { friend: 'Kết bạn', join: 'Tham gia nhóm', nuoi: 'Nuôi', reply: 'Trả lời bình luận', harvest: 'Quét tương tác', gcmt: 'Bình luận vào bài nhóm' };");

// ---- logic mục 7 ----
const CODE = `
// ===================== Bản 5.90 fix68 (anh chốt 05/11): 7. TỰ BÌNH LUẬN VÀO BÀI TRONG NHÓM =====================
// Anh dán link bài (mỗi dòng 1 link) + nội dung (macro {A|B} được) + 1 ảnh/video; AI biến tấu giữ nguyên số, link, chữ VIẾT HOA (luật như ô Bình luận tự động).
// Nhiều tài khoản: chia link cho các tài khoản, chạy song song lệch 20–40 giây. 1 TÀI KHOẢN KHÔNG BAO GIỜ BÌNH LUẬN 2 LẦN VÀO CÙNG 1 BÀI (nhớ cả các lượt trước).
// Mỗi lượt rút N trong khoảng từ–đến; N nhiều hơn số link thì quay vòng link sang TÀI KHOẢN KHÁC (cùng 1 bài cách nhau ≥ 60 phút); hết cặp tài khoản–bài chưa bình luận thì dừng ở đó.
// Chỉ bình luận trong khung giờ; giãn cách từ–đến phút giữa 2 bình luận của 1 tài khoản. Ảnh/video: chờ từ–đến giây (mặc định 1–60), thấy ảnh xem trước trong ô thì gửi;
// hết giờ chưa thấy thì KHÔNG gửi bình luận đó. "Tự chạy mỗi ngày": mỗi ngày 1 lượt khi tới khung giờ. Facebook hỏi xác minh / tạm chặn -> tài khoản đó dừng.
const gc68Links = t => [...new Set(String(t || '').split(/\\r?\\n/).map(x => x.trim()).filter(x => /^https?:\\/\\/([a-z]+\\.)?(facebook\\.com|fb\\.com|fb\\.watch)\\//i.test(x)))];
const gc68Hm = t => { const m = String(t || '').trim().match(/^(\\d{1,2})(?:[:h.]?(\\d{2}))?$/i); if (!m) return null; const h = +m[1], mi = +(m[2] || 0); return h < 24 && mi < 60 ? h * 60 + mi : null; };
const gc68Rand = (a, b) => { a = Math.max(0, parseInt(a, 10) || 0); b = Math.max(a, parseInt(b, 10) || a); return a + Math.floor(Math.random() * (b - a + 1)); };
const gc68Today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const gc68Now = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const gc68K = (a, link) => a + '|' + link;
function gc68Win() { const c = ti32().gcmt, a = gc68Hm(c.from), b = gc68Hm(c.to); return a == null || b == null || a >= b ? null : [a, b]; }
// chia việc: vòng r, link i -> tài khoản (i + r) % k; bỏ cặp tài khoản–bài đã bình luận (lượt trước hoặc trong lượt này)
function gc68Plan(accts, n, links, done) {
  const by = {}; accts.forEach(a => by[a] = []); const used = new Set(Object.keys(done || {})); let made = 0;
  for (let r = 0; r < accts.length && made < n; r++) for (let i = 0; i < links.length && made < n; i++) {
    const a = accts[(i + r) % accts.length], k = gc68K(a, links[i]); if (used.has(k)) continue;
    used.add(k); by[a].push(links[i]); made++;
  }
  return { by, made };
}
async function gc68Wait(K, ms) { const end = Date.now() + ms; while (Date.now() < end && !ti49S(K)) await sleep(Math.min(2000, Math.max(50, end - Date.now()))); }
async function gc68Vary(base) {
  const c = ti32().gcmt;
  try {
    const fn = typeof easyRoute === 'function' && easyRoute() ? callEasy : callBrain;
    let out = await fn([{ role: 'system', content: CMT39_SYS }, { role: 'user', content: 'Bản gốc:\\n' + base + (c.lastVary ? '\\n\\nBản đã gửi lần trước (viết khác bản này):\\n' + c.lastVary : '') }], { temperature: 0.9, max_tokens: 600 });
    out = String(out || '').trim().replace(/^["“”']+|["“”']+$/g, '').trim();
    if (!cmtKeep39(base, out)) { addLog('tienich', 'Bình luận vào bài nhóm: AI biến tấu chưa giữ đủ số / thông tin chính — gửi nguyên văn câu anh soạn.'); return ''; }
    c.lastVary = out; return out;
  } catch (e) { addLog('tienich', 'Bình luận vào bài nhóm: AI biến tấu lỗi (' + e.message + ') — gửi nguyên văn câu anh soạn.'); return ''; }
}
// đính ảnh/video vào ô bình luận đang mở trong tab, chờ ảnh xem trước (từ–đến giây) rồi mới cho gửi
async function gc68Attach(acct, tab, m) {
  const c = ti32().gcmt, ev = js => tabEval71(acct, tab, js).then(v => String(v == null ? '' : v)).catch(() => '');
  if (await ev(CMT_FILE39_EXPR + ' ? "ok" : "none"') !== 'ok') return 'không thấy chỗ đính ảnh/video ở ô bình luận';
  const before = parseInt((await ev(CMT_PREV39_JS)).split(':')[1], 10) || 0;
  try { await tabSetFiles72(acct, tab, CMT_FILE39_EXPR, [m.path]); }
  catch (e) { return /MEDIA_INPUT_NOT_FOUND/.test(e.message || '') ? 'không thấy chỗ đính ảnh/video ở ô bình luận' : 'đính ảnh/video lỗi (' + e.message + ') — kiểm tra tệp ' + (m.name || m.path) + ' còn trên máy'; }
  const wMin = Math.max(0, parseInt(c.waitFrom, 10) || 0), wMax = Math.max(wMin, Math.min(600, parseInt(c.waitTo, 10) || 60)), t0 = Date.now();
  let seen = false;
  while (!seen && Date.now() - t0 < wMax * 1000) { await sleep(1000); const [b, all] = (await ev(CMT_PREV39_JS)).split(':').map(x => parseInt(x, 10) || 0); seen = b > 0 || all > before; }
  if (!seen) return 'đã chọn ảnh/video nhưng sau ' + wMax + ' giây Facebook chưa hiện ảnh xem trước — không gửi để tránh bình luận thiếu ảnh';
  const el = Date.now() - t0; if (el < wMin * 1000) await sleep(wMin * 1000 - el);
  const video = /\\.(mp4|mov|avi|mkv|webm)$/i.test(m.name || m.path || '');
  await sleep(video ? 2000 + Math.min(60, Math.round((m.size || 0) / 1048576)) * 1000 : 1500);   // video: chờ thêm ~1 giây / MB cho tải lên
  await ev(CMT_REFOCUS39_JS); await sleep(400);
  return 'ok';
}
// 1 bình luận: trả 'ok' hoặc 'skip:lý do'; Facebook hỏi xác minh / mất đăng nhập -> ném lỗi (dừng tài khoản)
async function gc68One(acct, link) {
  const c = ti32().gcmt, m = c.media && c.media.path ? c.media : null;
  const base = macro32(c.text, { me: accName(acct) }).trim();
  const text = base && c.ai ? ((await gc68Vary(base)) || base) : base;
  if (!text && !m) throw new Error('chưa có nội dung bình luận và ảnh/video');
  return await ti32Tab(acct, link, async tab => {
    const g = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => 'ok');
    if (g === 'deleted') return 'skip:bài không còn hoặc không xem được';
    if (g === 'commentsoff') return 'skip:bài đã tắt bình luận';
    let f = 'nobox';
    for (let k = 0; k < 4; k++) { f = await tabEval71(acct, tab, BUMP_FOCUS_JS).catch(() => 'error'); if (f === 'ok' || f === 'focused') break; await sleep(2000); }
    if (f !== 'ok' && f !== 'focused') return 'skip:không thấy ô bình luận (tài khoản chưa vào nhóm, bài khóa bình luận hoặc link không phải 1 bài)';
    if (m) { const am = await gc68Attach(acct, tab, m); if (am !== 'ok') return 'skip:' + am; }
    if (text) {
      const lines = text.replace(/\\r/g, '').split('\\n');
      for (let i = 0; i < lines.length; i++) { if (lines[i]) await tabTypeHuman71(acct, tab, lines[i]); if (i < lines.length - 1) { await tabKey72(acct, tab, true, false); await sleep(200); } }
      await sleep(800);
    }
    await tabKey72(acct, tab, false, false);   // Enter = gửi
    let ok = false;
    if (text) {
      let v = 'missing';
      for (let k = 0; k < 8 && v !== 'ok'; k++) {
        await sleep(2000); v = await tabEval71(acct, tab, BUMP_VERIFY_JS(text)).catch(() => 'missing');
        if (v === 'still-in-box' && k === 2) await tabEval71(acct, tab, BUMP_SUBMIT_JS(text)).catch(() => '');
      }
      ok = v === 'ok';
    } else {
      for (let k = 0; k < 10 && !ok; k++) { await sleep(1500); const p = String(await tabEval71(acct, tab, CMT_PREV39_JS).catch(() => '')); ok = p === 'nowrap' || parseInt(p, 10) === 0; }
    }
    const g2 = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => 'ok');
    if (g2 === 'checkpoint') throw new Error('Facebook yêu cầu xác minh / tạm chặn sau khi bình luận — tài khoản này dừng, anh tự xử lý');
    if (!ok) { const file = await tabDiag72(acct, tab).catch(() => ''); return 'skip:đã bấm gửi nhưng chưa thấy bình luận hiện lên' + (file ? ' (mẫu trang: ' + file + ')' : ''); }
    return 'ok';
  }, { park: true });
}
async function gc68Acct(acct, items) {
  const c = ti32().gcmt, K = ti51K('gcmt', acct), left = items.slice();
  let done = 0, skip = 0, endMsg = '';
  while (left.length && !ti49S(K)) {
    await ti50Hold(K); if (ti49S(K)) break;
    const w = gc68Win(); if (!w) { endMsg = 'khung giờ chưa đúng'; break; }
    const now = gc68Now();
    if (now >= w[1]) { endMsg = 'hết khung giờ ' + c.from + '–' + c.to + ' hôm nay, còn ' + left.length + ' bình luận chưa làm'; break; }
    if (now < w[0]) { ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': chờ tới ' + esc(c.from) + ' mới bình luận...'); await gc68Wait(K, (w[0] - now) * 60000); continue; }
    // cùng 1 bài (bất kỳ tài khoản nào) cách nhau ít nhất 60 phút
    const H = c.hist, i = left.findIndex(l => Date.now() - (H[l] || 0) >= 3600000);
    if (i < 0) { const t = Math.min(...left.map(l => (H[l] || 0) + 3600000)) - Date.now(); ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': bài kế tiếp vừa được bình luận, chờ ' + Math.ceil(t / 60000) + ' phút (cùng 1 bài cách nhau ≥ 60 phút)...'); await gc68Wait(K, Math.max(30000, t)); continue; }
    const link = left.splice(i, 1)[0];
    if (c.done[gc68K(acct, link)]) { skip++; continue; }   // phòng xa: tài khoản này đã bình luận bài này rồi
    ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': đang bình luận ' + esc(link.slice(0, 80)) + '...');
    const r = await gc68One(acct, link);
    if (r === 'ok') { done++; H[link] = Date.now(); c.done[gc68K(acct, link)] = Date.now(); addLog('tienich', '✓ Bình luận vào bài nhóm (' + accName(acct) + '): ' + link); }
    else { skip++; addLog('tienich', 'Bình luận vào bài nhóm (' + accName(acct) + '): bỏ qua ' + link + ' — ' + String(r).replace(/^skip:/, '') + '.'); }
    save(); try { renderTi32(); } catch (e) {}
    if (left.length && !ti49S(K)) { const g = gc68Rand(c.gap, c.gapTo); ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': xong ' + done + ' bình luận, chờ ' + g + ' phút tới bình luận sau...'); await gc68Wait(K, Math.max(0.2, g) * 60000 * (0.9 + Math.random() * 0.2)); }
  }
  return 'đã bình luận ' + done + '/' + items.length + (skip ? ', bỏ qua ' + skip : '') + (endMsg ? ' — ' + endMsg : '');
}
async function gc68Start() {
  const c = ti32().gcmt, accts = ti49Accts(), links = gc68Links(c.links);
  if (!links.length) return 'Chưa có link bài hợp lệ (mỗi dòng 1 link facebook.com/...).';
  if (!String(c.text || '').trim() && !(c.media && c.media.path)) return 'Chưa có nội dung bình luận hoặc ảnh/video.';
  const w = gc68Win(); if (!w) return 'Khung giờ chưa đúng: giờ bắt đầu phải trước giờ kết thúc (vd 08:00 – 20:00).';
  if (gc68Now() >= w[1]) return 'Đã quá khung giờ hôm nay (' + c.from + ' – ' + c.to + '), mai chạy lại.';
  const busy = accts.filter(a => ti32Busy.has(ti51K('gcmt', a)));
  if (busy.length) return accts.map(accName).join(', ') + ': đang có lượt bình luận vào bài nhóm chạy rồi, chờ xong hoặc bấm Dừng.';
  const n = gc68Rand(c.nFrom, c.nTo) || links.length, plan = gc68Plan(accts, n, links, c.done);
  c.ranDay = gc68Today(); save();
  if (!plan.made) return 'Các tài khoản đã tick đều đã bình luận hết các bài này rồi (mỗi tài khoản 1 lần / bài) — thêm link mới hoặc tick thêm tài khoản.';
  const ids = accts.filter(a => plan.by[a].length);
  const started = await ti49Multi('Bình luận vào bài nhóm', a => gc68Acct(a, plan.by[a]), ids, 'gcmt');
  if (!started) return 'Chưa bắt đầu được (tài khoản đang bận).';
  return 'Bắt đầu ' + plan.made + ' bình luận' + (plan.made < n ? ' (đặt ' + n + ' nhưng chỉ còn ' + plan.made + ' cặp tài khoản–bài chưa bình luận)' : '') + ' trên ' + links.length + ' link: ' + ids.map(a => accName(a) + ' ' + plan.by[a].length).join(', ') +
    (gc68Now() < w[0] ? '. Chờ tới ' + c.from + ' mới bắt đầu bình luận.' : '.');
}
// tự chạy mỗi ngày: mỗi ngày 1 lượt, khi tới khung giờ (chỉ cửa sổ chính)
setInterval(() => { try {
  if (!DESKTOP || LANE || !window.__tlkReady || typeof db === 'undefined' || !db.ti32 || !db.ti32.gcmt || !db.ti32.gcmt.auto) return;
  const c = db.ti32.gcmt; if (c.ranDay === gc68Today()) return;
  const w = gc68Win(), now = gc68Now(); if (!w || now < w[0] || now >= w[1]) return;
  gc68Start().then(m => { addLog('tienich', 'Bình luận vào bài nhóm (tự chạy mỗi ngày): ' + m); ti32Say('<b>Bình luận vào bài nhóm</b> (tự chạy): ' + esc(m)); });
} catch (e) {} }, 60000);

// ---- giao diện danh mục ----`;
rep("\n// ---- giao diện danh mục ----", CODE);

// ---- giao diện: tô xanh ngọc mục 1..7 + thẻ mục 7 ----
rep("const card = (t, body, btns, hint) => '<div class=\"card\" style=\"margin-top:12px\"><h2 style=\"margin:0 0 6px\">' + t + '</h2>'",
  "const card = (t, body, btns, hint) => '<div class=\"card ti68card\" style=\"margin-top:12px\"><h2 class=\"ti68h\" style=\"margin:0 0 6px\">' + t + '</h2>'");   // bản 5.90 fix68: mục 1..7 xanh ngọc
rep("  el.innerHTML =\n    '<div class=\"card\"><b>Chạy bằng tài khoản</b>",
  "  const gm = c.gcmt, gmm = gm.media && gm.media.path ? gm.media : null, gwin = gc68Win(), glinks = gc68Links(gm.links).length, gdone = Object.keys(gm.done || {}).length;\n" +
  "  el.innerHTML = '<style>.ti68card{border-left:5px solid #14b8a6 !important;background-image:linear-gradient(90deg,rgba(20,184,166,.16),rgba(20,184,166,.03) 45%) !important}.ti68h{color:#2dd4bf !important}.theme-light .ti68h{color:#0f766e !important}.theme-light .ti68card{background-image:linear-gradient(90deg,rgba(20,184,166,.14),rgba(20,184,166,.02) 45%) !important}</style>' +\n    '<div class=\"card\"><b>Chạy bằng tài khoản</b>");
rep("this.closest is not used", "this.closest is not used", 0);
// thẻ 7 sau thẻ 6 (thẻ 6 kết thúc bằng "...}).join(' · ') + '.');")
rep("return esc(accName(x)) + ' ' + d.n + (d.warn ? ' <b style=\"color:var(--bad)\">(Facebook cảnh báo, dừng đến mai)</b>' : ''); }).join(' · ') + '.');",
  "return esc(accName(x)) + ' ' + d.n + (d.warn ? ' <b style=\"color:var(--bad)\">(Facebook cảnh báo, dừng đến mai)</b>' : ''); }).join(' · ') + '.') +\n" +
  "    card('7. Tự bình luận vào bài trong nhóm', '<div style=\"flex-basis:100%\">' + ti32Field('gcmt.links', 'Link bài viết trong nhóm (mỗi dòng 1 link)', 'area') + '</div>' +\n" +
  "      '<div style=\"flex-basis:100%\">' + ti32Field('gcmt.text', 'Nội dung bình luận (dùng macro được, VD {Chào|Hi} bạn)', 'area') + '</div>' +\n" +
  "      '<div style=\"flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center\"><button class=\"btn sm\" data-ti32run=\"gcpick\">🖼 ' + (gmm ? 'Đổi ảnh/video' : 'Thêm ảnh/video') + '</button>' +\n" +
  "      (gmm ? '<span class=\"hint\" title=\"' + esc(gmm.path) + '\">📎 ' + esc(gmm.name || gmm.path) + (gmm.size ? ' (' + (gmm.size / 1048576).toFixed(1) + ' MB)' : '') + ' <button class=\"btn sm\" data-ti32run=\"gcdel\" title=\"Bỏ ảnh/video\">✕</button></span>' : '') +\n" +
  "      ti32Field('gcmt.ai', 'AI tự biến tấu nội dung, giữ nguyên thông tin chính', 'check') + '</div>' +\n" +
  "      ti32Field('gcmt.from', 'Khung giờ từ', 'text', 60) + ti32Field('gcmt.to', 'đến', 'text', 60) +\n" +
  "      ti32Field('gcmt.nFrom', 'Số bình luận mỗi lượt từ', 'text', 45) + ti32Field('gcmt.nTo', 'đến', 'text', 45) +\n" +
  "      ti32Field('gcmt.gap', 'Giãn cách từ', 'text', 45) + ti32Field('gcmt.gapTo', 'đến', 'text', 45, 'phút') +\n" +
  "      ti32Field('gcmt.waitFrom', 'Chờ ảnh/video từ', 'text', 45) + ti32Field('gcmt.waitTo', 'đến', 'text', 45, 'giây') +\n" +
  "      '<span class=\"ti32g\">' + ti32Field('gcmt.auto', 'Tự chạy mỗi ngày trong khung giờ', 'check') + '</span>',\n" +
  "      btn('gcmt', '▶ Bình luận ngay', true) + btn('gcreset', 'Quên lịch sử đã bình luận'),\n" +
  "      'Mỗi lượt tool rút ngẫu nhiên N bình luận trong khoảng từ–đến, chia link cho các tài khoản đã tick (chạy song song). <b>1 tài khoản không bao giờ bình luận 2 lần vào cùng 1 bài</b>; N nhiều hơn số link thì quay vòng link sang tài khoản khác (cùng 1 bài cách nhau ít nhất 60 phút). Chỉ bình luận trong khung giờ, mỗi tài khoản cách nhau theo giãn cách. Có ảnh/video: tool đính vào ô, chờ tối đa theo ô Chờ (giây), thấy ảnh xem trước thì gửi; quá thời gian chưa thấy thì bỏ bình luận đó. AI biến tấu giữ nguyên số, link, chữ VIẾT HOA; AI lỗi thì gửi nguyên văn. Facebook hỏi xác minh / tạm chặn thì tài khoản đó dừng.' +\n" +
  "      '<br>Hiện có <b>' + glinks + '</b> link hợp lệ · khung giờ ' + (gwin ? esc(gm.from) + '–' + esc(gm.to) : '<b style=\"color:var(--bad)\">chưa đúng (giờ bắt đầu phải trước giờ kết thúc)</b>') + ' · đã bình luận ' + gdone + ' lượt (tài khoản–bài)' + (gm.auto ? ' · tự chạy mỗi ngày: ' + (gm.ranDay === gc68Today() ? 'hôm nay đã chạy' : 'chờ tới khung giờ') : '') + '.');");
// ô số
rep("(/^(scroll|likePct|accept|every|days|max|minMem|gap)$/.test(b)", "(/^(scroll|likePct|accept|every|days|max|minMem|gap|gapTo|nFrom|nTo|waitFrom|waitTo)$/.test(b)");
// nút
rep("  if (k === 'savefriend') {", "  if (k === 'gcmt') { gc68Start().then(m => { toast(m, 8000); ti32Say('<b>Bình luận vào bài nhóm</b>: ' + esc(m)); addLog('tienich', 'Bình luận vào bài nhóm: ' + m); renderTi32(); }); return; }   // bản 5.90 fix68\n" +
  "  if (k === 'gcreset') { if (!confirm('Quên lịch sử đã bình luận? Sau đó các tài khoản có thể bình luận lại vào các bài cũ.')) return; c.gcmt.done = {}; c.gcmt.hist = {}; save(); renderTi32(); toast('Đã quên lịch sử bình luận vào bài nhóm.'); return; }\n" +
  "  if (k === 'gcdel') { c.gcmt.media = null; save(); renderTi32(); return; }\n" +
  "  if (k === 'gcpick') { if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; } api('/api/pickfiles').then(r => { if (!r.ok) { toast(r.error); return; } const fl = (r.files || [])[0]; if (!fl) return; if ((r.files || []).length > 1) toast('Facebook chỉ cho 1 ảnh hoặc 1 video trong mỗi bình luận: tool lấy tệp đầu tiên (' + fl.name + ').', 7000); c.gcmt.media = { path: fl.path, name: fl.name, size: fl.size || 0 }; save(); renderTi32(); addLog('caidat', 'Bình luận vào bài nhóm: chọn ảnh/video ' + fl.name + '.'); }).catch(er => toast(er.message)); return; }\n" +
  "  if (k === 'savefriend') {");
// trợ lý Telegram: hướng dẫn + lệnh
rep("6) Kết bạn với thành viên nhóm có từ N bạn chung (theo link nhóm, tối đa N lời mời / ngày, cách nhau N giây).\\n' +",
  "6) Kết bạn với thành viên nhóm có từ N bạn chung (theo link nhóm, tối đa N lời mời / ngày, cách nhau N giây); 7) Tự bình luận vào bài trong nhóm (lệnh binh_luan_bai_nhom): link bài mỗi dòng 1 link, nội dung + 1 ảnh/video, AI biến tấu giữ thông tin chính, khung giờ, số bình luận mỗi lượt từ–đến, giãn cách từ–đến phút, chờ ảnh từ–đến giây, tự chạy mỗi ngày; chia link cho các tài khoản đã tick, 1 tài khoản không bình luận 2 lần vào cùng 1 bài.\\n' +");
rep("  dung_tien_ich: { mo_ta:", "  binh_luan_bai_nhom: { mo_ta: 'Tiện ích 7: tự bình luận vào bài trong nhóm (bằng các tài khoản đã tick ở Tiện ích). tham_so: {links: [...link bài], noi_dung, ai_bien_tau: true/false, gio_tu: \"08:00\", gio_den: \"20:00\", so_tu, so_den, gian_cach_tu, gian_cach_den (phút), cho_anh_tu, cho_anh_den (giây), tu_chay_moi_ngay: true/false, chay_ngay: true/false}. Ảnh/video anh chọn trong tool.', outward: true, run: async a => {\n" +
  "    const c = ti32().gcmt; const L = ag35List(a.links).map(String).join('\\n'); if (L.trim()) c.links = L;\n" +
  "    if (String(a.noi_dung || a.cau || '').trim()) c.text = String(a.noi_dung || a.cau).trim(); if (typeof a.ai_bien_tau === 'boolean') c.ai = a.ai_bien_tau; if (typeof a.tu_chay_moi_ngay === 'boolean') c.auto = a.tu_chay_moi_ngay;\n" +
  "    if (a.gio_tu && gc68Hm(a.gio_tu) != null) c.from = String(a.gio_tu); if (a.gio_den && gc68Hm(a.gio_den) != null) c.to = String(a.gio_den);\n" +
  "    ag35Set(c, 'nFrom', a.so_tu, 1, 500); ag35Set(c, 'nTo', a.so_den, 1, 500); ag35Set(c, 'gap', a.gian_cach_tu, 0, 1440); ag35Set(c, 'gapTo', a.gian_cach_den, 0, 1440); ag35Set(c, 'waitFrom', a.cho_anh_tu, 0, 600); ag35Set(c, 'waitTo', a.cho_anh_den, 1, 600);\n" +
  "    save(); try { renderTi32(); } catch (e) {}\n" +
  "    const st = 'Đã lưu: ' + gc68Links(c.links).length + ' link, khung ' + c.from + '–' + c.to + ', ' + c.nFrom + '–' + c.nTo + ' bình luận/lượt, giãn cách ' + c.gap + '–' + c.gapTo + ' phút, AI biến tấu ' + (c.ai ? 'bật' : 'tắt') + ', tự chạy mỗi ngày ' + (c.auto ? 'bật' : 'tắt') + '.';\n" +
  "    return a.chay_ngay ? st + ' ' + await gc68Start() : st;\n" +
  "  } },\n  dung_tien_ich: { mo_ta:");
fs.writeFileSync(f, s);
console.log('ok');
