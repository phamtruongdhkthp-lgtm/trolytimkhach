// fix69 (anh chốt 05/11): mục 7 dùng LINK NHÓM — vào nhóm, cuộn bảng tin, bình luận lần lượt vào các bài thấy trong nhóm (đủ số đã đặt)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 100)); s = s.split(a).join(b); };
const i0 = s.indexOf('// ===================== Bản 5.90 fix68 (anh chốt 05/11): 7. TỰ BÌNH LUẬN VÀO BÀI TRONG NHÓM');
const i1 = s.indexOf('// tự chạy mỗi ngày: mỗi ngày 1 lượt');
if (i0 < 0 || i1 < 0) throw new Error('không thấy khối fix68');
const CODE = `// ===================== Bản 5.90 fix68/fix69 (anh chốt 05/11): 7. TỰ BÌNH LUẬN VÀO BÀI TRONG NHÓM =====================
// fix69 (anh chốt): anh dán LINK NHÓM (mỗi dòng 1 nhóm) — tool vào nhóm (bài mới nhất trước), cuộn bảng tin, bình luận lần lượt vào các bài thấy trong nhóm
// cho đủ số bình luận đã đặt. Nội dung (macro {A|B} được) + 1 ảnh/video; AI biến tấu giữ nguyên số, link, chữ VIẾT HOA (luật như ô Bình luận tự động).
// Nhiều tài khoản: chia nhóm cho các tài khoản (thiếu nhóm thì dùng chung nhóm), chia đều số bình luận, chạy song song lệch 20–40 giây.
// 1 TÀI KHOẢN KHÔNG BAO GIỜ BÌNH LUẬN 2 LẦN VÀO CÙNG 1 BÀI (nhớ cả các lượt trước); trong 1 lượt các tài khoản cũng không bình luận trùng bài của nhau.
// Bỏ qua bài của chính tài khoản đó và bài khóa bình luận. Mỗi bình luận mở nhóm trong 1 cửa sổ lặng riêng; nhóm hết bài mới (cuộn 15 lần không thấy) thì sang nhóm khác.
// Chỉ bình luận trong khung giờ; giãn cách từ–đến phút giữa 2 bình luận của 1 tài khoản. Ảnh/video: chờ từ–đến giây (mặc định 1–60), thấy ảnh xem trước thì gửi;
// hết giờ chưa thấy thì KHÔNG gửi bình luận đó. "Tự chạy mỗi ngày": mỗi ngày 1 lượt khi tới khung giờ. Facebook hỏi xác minh / tạm chặn -> tài khoản đó dừng.
const gc68Groups = t => { const out = []; for (const raw of String(t || '').split(/\\r?\\n/)) { const m = raw.trim().match(/^https?:\\/\\/(?:[a-z]+\\.)?facebook\\.com\\/groups\\/([^\\/?#\\s]+)/i); if (m && !out.includes(m[1])) out.push(m[1]); } return out; };
const gc68Links = gc68Groups;   // tên cũ (fix68) — giờ là danh sách mã nhóm
const gc68GUrl = g => 'https://www.facebook.com/groups/' + g + '/?sorting_setting=CHRONOLOGICAL';
const gc68Hm = t => { const m = String(t || '').trim().match(/^(\\d{1,2})(?:[:h.]?(\\d{2}))?$/i); if (!m) return null; const h = +m[1], mi = +(m[2] || 0); return h < 24 && mi < 60 ? h * 60 + mi : null; };
const gc68Rand = (a, b) => { a = Math.max(0, parseInt(a, 10) || 0); b = Math.max(a, parseInt(b, 10) || a); return a + Math.floor(Math.random() * (b - a + 1)); };
const gc68Today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const gc68Now = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const gc68K = (a, g, key) => a + '|' + g + '|' + key;
function gc68Win() { const c = ti32().gcmt, a = gc68Hm(c.from), b = gc68Hm(c.to); return a == null || b == null || a >= b ? null : [a, b]; }
// chia việc: nhóm i -> tài khoản i % k (tài khoản không có nhóm thì dùng chung nhóm i % số nhóm); số bình luận chia đều
function gc68Plan(accts, n, groups) {
  const by = {}; const k = accts.length;
  accts.forEach((a, idx) => { let gs = groups.filter((_, i) => i % k === idx); if (!gs.length && groups.length) gs = [groups[idx % groups.length]]; by[a] = { groups: gs, n: Math.floor(n / k) + (idx < n % k ? 1 : 0) }; });
  return { by, made: n };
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
// Chọn bài kế tiếp trên bảng tin nhóm: chưa bình luận (khóa bài: link bài nếu có, không thì tên người đăng + chữ đầu bài), không phải bài của mình,
// có nút / ô bình luận. Bấm "Bình luận" của bài đó. Trả JSON {key, author, mode} hoặc 'none'.
const GC69_PICK_JS = (skip, me) => \`(() => { const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim();
  const D = new Set(\${JSON.stringify(skip || [])}), ME = nz(\${JSON.stringify(me || '')});
  document.querySelectorAll('[data-tlk-gc]').forEach(x => x.removeAttribute('data-tlk-gc')); document.querySelectorAll('[data-tlk39box]').forEach(x => x.removeAttribute('data-tlk39box'));
  let posts = [...document.querySelectorAll('div[aria-posinset]')];
  if (!posts.length) posts = [...document.querySelectorAll('div[role="article"]')].filter(a => !a.parentElement || !a.parentElement.closest('div[role="article"]'));
  for (const p of posts) {
    if (p.hasAttribute('data-tlk-gcskip')) continue;
    const msg = p.querySelector('[data-ad-rendering-role="story_message"],[data-ad-comet-preview="message"],[data-ad-preview="message"]');
    const nameEl = p.querySelector('[data-ad-rendering-role="profile_name"]') || p.querySelector('h2,h3,h4,strong');
    const author = ((nameEl && nameEl.innerText) || '').split('\\\\n')[0].trim();
    let text = (msg && msg.innerText) || ''; if (!text) { let best = ''; p.querySelectorAll('div[dir="auto"]').forEach(d => { const a = d.closest('div[role="article"]'); if (a && a !== p && p.contains(a)) return; const t = (d.innerText || '').trim(); if (t.length > best.length) best = t; }); text = best; }
    const a = [...p.querySelectorAll('a[href]')].find(x => /\\\\/(posts|permalink)\\\\/|story_fbid=/.test(x.href) && !/comment_id=/.test(x.href));
    const link = a ? a.href.split('?')[0].split('#')[0] : '';
    if (!link && !nz(text) && !nz(author)) continue;   // bài chưa tải xong
    const key = link ? 'L:' + link.replace(/^https?:\\\\/\\\\/[^/]+/, '') : 'T:' + nz(author) + '|' + nz(text).slice(0, 80);
    p.setAttribute('data-tlk-gcskip', '1');
    if (D.has(key)) continue;
    if (ME && nz(author) === ME) continue;   // bài của chính tài khoản này
    const box = [...p.querySelectorAll('[contenteditable="true"]')].find(b => b.getBoundingClientRect().width > 0);
    const cb = p.querySelector('[data-ad-rendering-role="comment_button"]');
    const btn = (cb && cb.closest('[role="button"]')) || [...p.querySelectorAll('[role="button"]')].find(b => /^(Bình luận|Viết bình luận|Comment|Leave a comment)$/i.test(((b.getAttribute('aria-label') || b.innerText) || '').trim()));
    if (!box && !btn) continue;   // bài khóa bình luận
    p.setAttribute('data-tlk-gc', '1'); p.scrollIntoView({ block: 'center' });
    if (box) { box.setAttribute('data-tlk39box', '1'); box.click(); box.focus(); return JSON.stringify({ key, author, mode: 'box' }); }
    btn.click(); return JSON.stringify({ key, author, mode: 'clicked' });
  }
  return 'none'; })()\`;
// Sau khi bấm "Bình luận": ô bình luận hiện ngay dưới bài (inline) hoặc bài mở trong hộp thoại -> đặt con trỏ vào đúng ô đó
const GC69_FOCUS_JS = \`(() => { const vis = b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const RE = /Viết bình luận|Bình luận dưới tên|Bình luận công khai|Write a comment|Comment as|Write a public comment/i;
  const pickIn = root => { const bs = [...root.querySelectorAll('[contenteditable="true"]')].filter(vis); return bs.find(b => RE.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('aria-placeholder') || ''))) || bs[bs.length - 1] || null; };
  const dlg = [...document.querySelectorAll('[role="dialog"]')].filter(d => vis(d) && d.querySelector('[contenteditable="true"]')).pop();
  const p = document.querySelector('[data-tlk-gc]');
  let box = null, mode = '';
  if (dlg) { box = pickIn(dlg); mode = 'dialog'; }
  if (!box && p) { box = pickIn(p); mode = 'inline'; }
  if (!box) return 'nobox';
  document.querySelectorAll('[data-tlk39box]').forEach(x => x.removeAttribute('data-tlk39box')); box.setAttribute('data-tlk39box', '1');
  box.scrollIntoView({ block: 'center' }); box.click(); box.focus(); return mode; })()\`;
// 1 bình luận trong nhóm g: trả {r:'ok'|'sent?'|'skip'|'empty', key, msg}; Facebook hỏi xác minh / mất đăng nhập -> ném lỗi (dừng tài khoản)
async function gc68One(acct, g, skipKeys) {
  const c = ti32().gcmt, m = c.media && c.media.path ? c.media : null;
  const base = macro32(c.text, { me: accName(acct) }).trim();
  if (!base && !m) throw new Error('chưa có nội dung bình luận và ảnh/video');
  return await ti32Tab(acct, gc68GUrl(g), async tab => {
    const g0 = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => 'ok');
    if (g0 === 'deleted') return { r: 'empty', msg: 'nhóm không xem được (link sai, nhóm riêng tư mà tài khoản chưa vào)' };
    let pick = null;
    for (let s = 0; s < 16 && !pick; s++) {
      const v = await tabEval71(acct, tab, GC69_PICK_JS(skipKeys, accName(acct))).catch(() => 'none');
      if (v && v !== 'none') { try { pick = JSON.parse(v); } catch (e) { pick = null; } }
      if (!pick) { await tabEval71(acct, tab, 'window.scrollBy(0, Math.round(innerHeight * 1.6)); "ok"').catch(() => {}); await ti32Sleep(1800, 3200); }
    }
    if (!pick) return { r: 'empty', msg: 'cuộn 15 lần không còn bài nào chưa bình luận' };
    await sleep(pick.mode === 'clicked' ? 2500 : 800);
    let mode = 'nobox';
    for (let k = 0; k < 4; k++) { mode = await tabEval71(acct, tab, GC69_FOCUS_JS).catch(() => 'nobox'); if (mode !== 'nobox') break; await sleep(1500); }
    if (mode === 'nobox') return { r: 'skip', key: pick.key, msg: 'bấm Bình luận nhưng không thấy ô bình luận (bài của ' + (pick.author || '?') + ')' };
    const text = base && c.ai ? ((await gc68Vary(base)) || base) : base;
    if (m) { const am = await gc68Attach(acct, tab, m); if (am !== 'ok') { if (mode === 'dialog') await tabKey72(acct, tab, false, true).catch(() => {}); return { r: 'skip', key: pick.key, msg: am }; } }
    if (text) {
      const lines = text.replace(/\\r/g, '').split('\\n');
      for (let i = 0; i < lines.length; i++) { if (lines[i]) await tabTypeHuman71(acct, tab, lines[i]); if (i < lines.length - 1) { await tabKey72(acct, tab, true, false); await sleep(200); } }
      await sleep(800);
    }
    await tabKey72(acct, tab, false, false);   // Enter = gửi
    let ok = false;
    if (text) {
      const first69 = (text.split('\\n').map(x => x.trim()).filter(Boolean)[0] || text).slice(0, 50);   // đối chiếu dòng đầu (xuống dòng có thể hiển thị khác)
      let v = 'missing';
      for (let k = 0; k < 8 && v !== 'ok'; k++) {
        await sleep(2000); v = await tabEval71(acct, tab, BUMP_VERIFY_JS(first69)).catch(() => 'missing');
        if (v === 'still-in-box' && k === 2) await tabEval71(acct, tab, BUMP_SUBMIT_JS(text)).catch(() => '');
      }
      ok = v === 'ok';
    } else {
      for (let k = 0; k < 10 && !ok; k++) { await sleep(1500); const p = String(await tabEval71(acct, tab, CMT_PREV39_JS).catch(() => '')); ok = p === 'nowrap' || parseInt(p, 10) === 0; }
    }
    const g2 = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => 'ok');
    if (g2 === 'checkpoint') throw new Error('Facebook yêu cầu xác minh / tạm chặn sau khi bình luận — tài khoản này dừng, anh tự xử lý');
    if (mode === 'dialog') { await sleep(800); await tabKey72(acct, tab, false, true).catch(() => {}); }
    if (!ok) { const file = await tabDiag72(acct, tab).catch(() => ''); return { r: 'sent?', key: pick.key, author: pick.author, msg: 'đã bấm gửi nhưng chưa thấy bình luận hiện lên — vẫn tính là đã bình luận để không bình luận lặp, anh kiểm tra bài của ' + (pick.author || '?') + (file ? ' (mẫu trang: ' + file + ')' : '') }; }
    return { r: 'ok', key: pick.key, author: pick.author };
  }, { park: true });
}
const gc69Run = new Set();   // bài đã bình luận / đang xử lý trong LƯỢT này (mọi tài khoản) — các tài khoản không bình luận trùng bài của nhau
async function gc68Acct(acct, job) {
  const c = ti32().gcmt, K = ti51K('gcmt', acct), groups = job.groups.slice();
  let done = 0, skip = 0, endMsg = '', gi = 0;
  const say = t => ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': ' + t);
  while (done < job.n && groups.length && !ti49S(K)) {
    await ti50Hold(K); if (ti49S(K)) break;
    const w = gc68Win(); if (!w) { endMsg = 'khung giờ chưa đúng'; break; }
    const now = gc68Now();
    if (now >= w[1]) { endMsg = 'hết khung giờ ' + c.from + '–' + c.to + ' hôm nay, còn ' + (job.n - done) + ' bình luận chưa làm'; break; }
    if (now < w[0]) { say('chờ tới ' + esc(c.from) + ' mới bình luận...'); await gc68Wait(K, (w[0] - now) * 60000); continue; }
    const g = groups[gi % groups.length];
    const mine = Object.keys(c.done || {}).filter(x => x.startsWith(acct + '|' + g + '|')).map(x => x.slice((acct + '|' + g + '|').length));
    const skipKeys = [...new Set(mine.concat([...gc69Run].filter(x => x.startsWith(g + '|')).map(x => x.slice(g.length + 1))))];
    say('vào nhóm ' + esc(g) + ', tìm bài chưa bình luận (' + (done + 1) + '/' + job.n + ')...');
    const r = await gc68One(acct, g, skipKeys);
    if (r.key) gc69Run.add(g + '|' + r.key);
    if (r.r === 'empty') { addLog('tienich', 'Bình luận vào bài nhóm (' + accName(acct) + '): nhóm ' + g + ' — ' + r.msg + ', bỏ nhóm này ở lượt này.'); groups.splice(gi % groups.length, 1); continue; }
    if (r.r === 'ok' || r.r === 'sent?') {
      done++; c.done = c.done || {}; c.done[gc68K(acct, g, r.key)] = Date.now();
      addLog('tienich', (r.r === 'ok' ? '✓' : '⚠') + ' Bình luận vào bài nhóm (' + accName(acct) + '): nhóm ' + g + ', bài của ' + (r.author || '?') + (r.r === 'ok' ? '' : ' — ' + r.msg) + '.');
    } else { skip++; addLog('tienich', 'Bình luận vào bài nhóm (' + accName(acct) + '): nhóm ' + g + ' bỏ qua 1 bài — ' + r.msg + '.'); }
    gi++; save(); try { renderTi32(); } catch (e) {}
    if (done < job.n && groups.length && !ti49S(K) && (r.r === 'ok' || r.r === 'sent?')) { const gp = gc68Rand(c.gap, c.gapTo); say('xong ' + done + '/' + job.n + ', chờ ' + gp + ' phút tới bình luận sau...'); await gc68Wait(K, Math.max(0.2, gp) * 60000 * (0.9 + Math.random() * 0.2)); }
    else if (r.r === 'skip') await ti32Sleep(8000, 15000);
  }
  if (!groups.length && done < job.n && !endMsg) endMsg = 'các nhóm đã hết bài chưa bình luận';
  return 'đã bình luận ' + done + '/' + job.n + (skip ? ', bỏ qua ' + skip + ' bài' : '') + (endMsg ? ' — ' + endMsg : '');
}
async function gc68Start() {
  const c = ti32().gcmt, accts = ti49Accts(), groups = gc68Groups(c.links);
  if (!groups.length) return 'Chưa có link nhóm hợp lệ (mỗi dòng 1 link facebook.com/groups/...).';
  if (!String(c.text || '').trim() && !(c.media && c.media.path)) return 'Chưa có nội dung bình luận hoặc ảnh/video.';
  const w = gc68Win(); if (!w) return 'Khung giờ chưa đúng: giờ bắt đầu phải trước giờ kết thúc (vd 08:00 – 20:00).';
  if (gc68Now() >= w[1]) return 'Đã quá khung giờ hôm nay (' + c.from + ' – ' + c.to + '), mai chạy lại.';
  const busy = accts.filter(a => ti32Busy.has(ti51K('gcmt', a)));
  if (busy.length) return accts.map(accName).join(', ') + ': đang có lượt bình luận vào bài nhóm chạy rồi, chờ xong hoặc bấm Dừng.';
  const n = gc68Rand(c.nFrom, c.nTo) || 1, plan = gc68Plan(accts, n, groups);
  c.ranDay = gc68Today(); gc69Run.clear(); save();
  const ids = accts.filter(a => plan.by[a].n > 0 && plan.by[a].groups.length);
  const started = await ti49Multi('Bình luận vào bài nhóm', a => gc68Acct(a, plan.by[a]), ids, 'gcmt');
  if (!started) return 'Chưa bắt đầu được (tài khoản đang bận).';
  return 'Bắt đầu ' + n + ' bình luận vào bài trong ' + groups.length + ' nhóm: ' + ids.map(a => accName(a) + ' ' + plan.by[a].n + ' bình luận (' + plan.by[a].groups.length + ' nhóm)').join(', ') +
    (gc68Now() < w[0] ? '. Chờ tới ' + c.from + ' mới bắt đầu bình luận.' : '.');
}
`;
s = s.slice(0, i0) + CODE + s.slice(i1);
// giao diện
rep("glinks = gc68Links(gm.links).length", "glinks = gc68Groups(gm.links).length");
rep("ti32Field('gcmt.links', 'Link bài viết trong nhóm (mỗi dòng 1 link)', 'area')", "ti32Field('gcmt.links', 'Link nhóm (mỗi dòng 1 nhóm) — tool vào nhóm, cuộn bảng tin, bình luận vào các bài thấy trong nhóm', 'area')");
rep("'Mỗi lượt tool rút ngẫu nhiên N bình luận trong khoảng từ–đến, chia link cho các tài khoản đã tick (chạy song song). <b>1 tài khoản không bao giờ bình luận 2 lần vào cùng 1 bài</b>; N nhiều hơn số link thì quay vòng link sang tài khoản khác (cùng 1 bài cách nhau ít nhất 60 phút). Chỉ bình luận trong khung giờ, mỗi tài khoản cách nhau theo giãn cách.",
  "'Mỗi lượt tool rút ngẫu nhiên N bình luận trong khoảng từ–đến, chia nhóm và chia đều số bình luận cho các tài khoản đã tick (chạy song song). Mỗi bình luận: vào nhóm (bài mới nhất trước), cuộn bảng tin, chọn bài chưa bình luận rồi bình luận; lần sau sang nhóm kế tiếp. <b>1 tài khoản không bao giờ bình luận 2 lần vào cùng 1 bài</b>; trong 1 lượt các tài khoản cũng không bình luận trùng bài của nhau; bỏ qua bài của chính mình và bài khóa bình luận; nhóm hết bài chưa bình luận thì bỏ nhóm đó. Chỉ bình luận trong khung giờ, mỗi tài khoản cách nhau theo giãn cách.");
rep("'<br>Hiện có <b>' + glinks + '</b> link hợp lệ", "'<br>Hiện có <b>' + glinks + '</b> nhóm hợp lệ");
rep("' · đã bình luận ' + gdone + ' lượt (tài khoản–bài)'", "' · đã bình luận ' + gdone + ' bài (tính theo tài khoản)'");
// trợ lý
rep("7) Tự bình luận vào bài trong nhóm (lệnh binh_luan_bai_nhom): link bài mỗi dòng 1 link,", "7) Tự bình luận vào bài trong nhóm (lệnh binh_luan_bai_nhom): link NHÓM mỗi dòng 1 nhóm, tool vào nhóm cuộn bảng tin và bình luận các bài thấy được,");
rep("chia link cho các tài khoản đã tick, 1 tài khoản không bình luận 2 lần vào cùng 1 bài.", "chia nhóm cho các tài khoản đã tick, 1 tài khoản không bình luận 2 lần vào cùng 1 bài.");
rep("tham_so: {links: [...link bài], noi_dung,", "tham_so: {links: [...link nhóm facebook.com/groups/...], noi_dung,");
rep("const st = 'Đã lưu: ' + gc68Links(c.links).length + ' link,", "const st = 'Đã lưu: ' + gc68Groups(c.links).length + ' nhóm,");
fs.writeFileSync(f, s);
console.log('ok');
