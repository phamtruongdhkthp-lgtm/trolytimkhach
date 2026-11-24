// fix102 (anh chốt 08/11): Nuôi tài khoản
// 1) Like gần như không chạy (9 lượt chỉ 1 like): nút Thích trên bảng tin mới không còn aria-label đúng/không trong khung nhìn -> tìm theo aria-label HOẶC chữ,
//    bỏ nút Thích của bình luận, tự cuộn tới nút; trúng tỉ lệ mà chưa thấy nút thì thử tiếp ở lần lướt sau; vẫn 0 like thì ghi lý do + lưu mẫu trang.
// 2) Thêm XEM REELS + XEM VIDEO: số lượng + thời gian xem mỗi cái "từ–đến giây" (tool tự chọn ngẫu nhiên trong khoảng), hành vi như người thật
//    (thỉnh thoảng lướt qua sớm, cuộn nhẹ, nghỉ ngắn, like theo cùng tỉ lệ %), thứ tự bảng tin / reels / video đảo ngẫu nhiên mỗi lượt.
// 3) Google Sheet: ngành chưa dán link /exec mà có khách S/A thì ghi Nhật ký (trước đây bỏ qua im lặng).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("  nuoi: { scroll: 12, likePct: 30, accept: 3, auto: false, every: 120, last: {} },",
  "  nuoi: { scroll: 12, likePct: 30, accept: 3, auto: false, every: 120, last: {}, reels: 5, reelFrom: 8, reelTo: 25, videos: 3, vidFrom: 20, vidTo: 90 },   // bản 5.90 fix102: + reels / video");

// ---- like: tìm nút chắc hơn
rep("const TI32_LIKE_JS = `(() => { ${TI32_PT}\n  const b = [...document.querySelectorAll('[role=\"button\"][aria-label]')].filter(vis).find(x => /^(Thích|Like)$/i.test(x.getAttribute('aria-label')) && x.getAttribute('aria-pressed') !== 'true' && !x.dataset.ti32 && (() => { const r = x.getBoundingClientRect(); return r.top > 80 && r.bottom < innerHeight - 40; })());\n  if (!b) return ''; b.dataset.ti32 = '1'; return pt(b); })()`;",
  "const TI32_LIKE_JS = `(() => { ${TI32_PT}   /* bản 5.90 fix102: nút Thích theo aria-label HOẶC chữ, bỏ nút của bình luận, lấy nút gần nhất từ trên xuống */\n" +
  "  const isLike = x => { const l = (x.getAttribute('aria-label') || '').trim(), t = (x.innerText || '').trim(); return /^(Thích|Like)$/i.test(l) || (!l && /^(Thích|Like)$/i.test(t)); };\n" +
  "  const inCmt = x => { const a = x.closest('[role=\"article\"][aria-label]'); return !!a && /^(Bình luận|Phản hồi|Comment|Reply)/i.test(a.getAttribute('aria-label') || ''); };\n" +
  "  const c = [...document.querySelectorAll('[role=\"button\"]')].filter(vis).filter(x => isLike(x) && x.getAttribute('aria-pressed') !== 'true' && !x.dataset.ti32 && !inCmt(x))\n" +
  "    .map(x => [x, x.getBoundingClientRect().top]).filter(z => z[1] > 60).sort((p, q) => p[1] - q[1]);\n" +
  "  const b = c.length ? c[0][0] : null; if (!b) return ''; b.dataset.ti32 = '1'; return pt(b); })()`;");

// ---- vòng nuôi mới
rep("async function ti32Nuoi(acct) {\n  const c = ti32().nuoi, K = ti51K('nuoi', acct), S = Math.min(60, +c.scroll || 0), A = Math.min(20, +c.accept || 0); let likes = 0, acc = 0;\n  p95('nuoi', acct, { n: 0, total: Math.max(1, S + A), msg: 'Mở bảng tin...' });\n  try {\n    await ti32Tab(acct, 'https://www.facebook.com/', async tab => {\n      for (let i = 0; i < S && !ti49S(K); i++) {\n        await tabEval71(acct, tab, 'window.scrollBy(0, ' + Math.round(450 + Math.random() * 500) + '); \"ok\"').catch(() => {});\n        ti32Say('<b>Nuôi tài khoản</b> (' + esc(accName(acct)) + '): lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes);\n        p95('nuoi', acct, { n: i + 1, msg: 'lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes });\n        await ti32Sleep(2500, 6500);\n        if (Math.random() * 100 < (+c.likePct || 0) && await ti32Click(acct, tab, TI32_LIKE_JS)) { likes++; p95('nuoi', acct, { msg: 'lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes }); await ti32Sleep(1500, 3500); }\n      }\n    });\n",
  "// bản 5.90 fix102: reels / video — chuyển reel kế, đưa video kế vào giữa màn hình, đồng hồ xem có cuộn nhẹ\n" +
  "const TI102_NEXT_REEL_JS = `(() => { ${TI32_PT} const b = [...document.querySelectorAll('[role=\"button\"][aria-label],[aria-label][tabindex]')].filter(vis).find(x => /^(Thẻ tiếp theo|Next card|Reel tiếp theo|Next reel|Tiếp theo|Next)$/i.test((x.getAttribute('aria-label') || '').trim())); return b ? pt(b) : ''; })()`;\n" +
  "const TI102_NEXT_VIDEO_JS = `(() => { const vs = [...document.querySelectorAll('video')].filter(v => !v.dataset.ti102 && v.getBoundingClientRect().height > 120);\n" +
  "  const v = vs.find(x => x.getBoundingClientRect().top > -40) || vs[0]; if (!v) { window.scrollBy(0, Math.round(innerHeight * 0.9)); return 'more'; }\n" +
  "  v.dataset.ti102 = '1'; v.scrollIntoView({ block: 'center', behavior: 'smooth' }); try { if (v.paused) v.play().catch(() => {}); } catch (e) {} return 'ok'; })()`;\n" +
  "const ti102Rand = (a, b) => { a = Math.max(1, +a || 1); b = Math.max(a, +b || a); return Math.round(a + Math.random() * (b - a)); };\n" +
  "const ti102Mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');\n" +
  "async function ti102Watch(acct, tab, sec, K, say, wiggle) {   // xem sec giây, kiểm tra Dừng mỗi giây, thỉnh thoảng cuộn nhẹ như người xem\n" +
  "  for (let t = 0; t < sec && !ti49S(K); t++) {\n" +
  "    if (wiggle && t > 3 && Math.random() < 0.06) await tabEval71(acct, tab, 'window.scrollBy(0, ' + Math.round((Math.random() - 0.5) * 160) + '); \"ok\"').catch(() => {});\n" +
  "    if (t % 3 === 0) say(sec - t); await sleep(1000);\n" +
  "  }\n" +
  "}\n" +
  "async function ti32Nuoi(acct) {\n" +
  "  const c = ti32().nuoi, K = ti51K('nuoi', acct), S = Math.min(60, +c.scroll || 0), A = Math.min(20, +c.accept || 0), R = Math.min(50, +c.reels || 0), V = Math.min(30, +c.videos || 0);\n" +
  "  let likes = 0, acc = 0, reels = 0, vids = 0, rSec = 0, vSec = 0, miss = 0, done = 0, diag = '';\n" +
  "  const pct = () => Math.random() * 100 < (+c.likePct || 0);\n" +
  "  const tot = Math.max(1, S + R + V + A), stat = () => 'like ' + likes + (R ? ' · reel ' + reels + '/' + R : '') + (V ? ' · video ' + vids + '/' + V : '');\n" +
  "  const tick = msg => { p95('nuoi', acct, { n: done, msg: msg + ' · ' + stat() }); ti32Say('<b>Nuôi tài khoản</b> (' + esc(accName(acct)) + '): ' + esc(msg) + ' · ' + esc(stat())); };\n" +
  "  const tryLike = async tab => { if (await ti32Click(acct, tab, TI32_LIKE_JS)) { likes++; await ti32Sleep(1500, 3500); return true; } miss++; return false; };\n" +
  "  p95('nuoi', acct, { n: 0, total: tot, msg: 'Bắt đầu...' });\n" +
  "  const feed = async () => { if (!S || ti49S(K)) return; await ti32Tab(acct, 'https://www.facebook.com/', async tab => {\n" +
  "      let want = false;\n" +
  "      for (let i = 0; i < S && !ti49S(K); i++) {\n" +
  "        await tabEval71(acct, tab, 'window.scrollBy(0, ' + Math.round(350 + Math.random() * 650) + '); \"ok\"').catch(() => {});\n" +
  "        if (Math.random() < 0.12) { await ti32Sleep(800, 1600); await tabEval71(acct, tab, 'window.scrollBy(0, -' + Math.round(120 + Math.random() * 260) + '); \"ok\"').catch(() => {}); }   // lướt ngược 1 chút như người đọc lại\n" +
  "        done++; tick('lướt bảng tin ' + (i + 1) + '/' + S);\n" +
  "        await ti32Sleep(2500, Math.random() < 0.15 ? 12000 : 6500);   // thỉnh thoảng dừng đọc lâu hơn\n" +
  "        if (want || pct()) want = !(await tryLike(tab));   // trúng tỉ lệ mà chưa thấy nút: thử tiếp ở lần lướt sau\n" +
  "      }\n" +
  "      if (!likes && miss >= 3 && !diag) diag = await tabDiag72(acct, tab);\n" +
  "    }); };\n" +
  "  const reel = async () => { if (!R || ti49S(K)) return; await ti32Tab(acct, 'https://www.facebook.com/reel/', async tab => {\n" +
  "      for (let i = 0; i < R && !ti49S(K); i++) {\n" +
  "        const sec = Math.random() < 0.15 ? ti102Rand(2, 5) : ti102Rand(c.reelFrom, c.reelTo);   // 15%: lướt qua sớm như người thật\n" +
  "        await ti102Watch(acct, tab, sec, K, left => tick('xem reel ' + (i + 1) + '/' + R + ' (' + left + ' giây)'), false);\n" +
  "        if (ti49S(K)) break; reels++; rSec += sec; done++;\n" +
  "        if (pct()) await tryLike(tab);\n" +
  "        await ti32Sleep(600, 1800);\n" +
  "        if (i < R - 1 && !await ti32Click(acct, tab, TI102_NEXT_REEL_JS)) { await tabNav72(acct, tab, 'https://www.facebook.com/reel/').catch(() => {}); await ti32Sleep(3500, 5500); }\n" +
  "        else await ti32Sleep(1200, 2500);\n" +
  "      }\n" +
  "    }); };\n" +
  "  const video = async () => { if (!V || ti49S(K)) return; await ti32Tab(acct, 'https://www.facebook.com/watch/', async tab => {\n" +
  "      for (let i = 0; i < V && !ti49S(K); i++) {\n" +
  "        let r = ''; for (let k = 0; k < 6 && r !== 'ok'; k++) { r = await tabEval71(acct, tab, TI102_NEXT_VIDEO_JS).catch(() => ''); if (r !== 'ok') await ti32Sleep(1500, 2500); }\n" +
  "        if (r !== 'ok') { tick('không thấy video nào để xem'); break; }\n" +
  "        await ti32Sleep(1200, 2200);\n" +
  "        const sec = Math.random() < 0.12 ? ti102Rand(3, 8) : ti102Rand(c.vidFrom, c.vidTo);\n" +
  "        await ti102Watch(acct, tab, sec, K, left => tick('xem video ' + (i + 1) + '/' + V + ' (' + left + ' giây)'), true);\n" +
  "        if (ti49S(K)) break; vids++; vSec += sec; done++;\n" +
  "        if (pct()) await tryLike(tab);\n" +
  "        await ti32Sleep(1500, 4000);\n" +
  "      }\n" +
  "    }); };\n" +
  "  try {\n" +
  "    const parts = [feed, reel, video].sort(() => Math.random() - 0.5);   // thứ tự đảo ngẫu nhiên mỗi lượt\n" +
  "    for (const fn of parts) { if (ti49S(K)) break; await fn(); if (!ti49S(K)) await ti32Sleep(3000, 9000); }\n");
rep("      p95('nuoi', acct, { n: S, msg: 'mở Lời mời kết bạn...' });\n      for (let i = 0; i < A && !ti49S(K); i++) { if (!await ti32Click(acct, tab, TI32_ACCEPT_JS)) break; acc++; p95('nuoi', acct, { n: S + acc, msg: 'đã nhận ' + acc + ' lời mời kết bạn' }); await ti32Sleep(3000, 7000); }\n    });\n    c.last[acct] = Date.now();\n    return 'like ' + likes + ' bài, chấp nhận ' + acc + ' lời mời kết bạn';",
  "      p95('nuoi', acct, { n: done, msg: 'mở Lời mời kết bạn...' });\n      for (let i = 0; i < A && !ti49S(K); i++) { if (!await ti32Click(acct, tab, TI32_ACCEPT_JS)) break; acc++; done++; p95('nuoi', acct, { n: done, msg: 'đã nhận ' + acc + ' lời mời kết bạn' }); await ti32Sleep(3000, 7000); }\n    });\n    c.last[acct] = Date.now();\n" +
  "    return 'like ' + likes + ' bài' + (miss && !likes ? ' (' + miss + ' lần trúng tỉ lệ like nhưng không thấy nút Thích' + (diag ? ' — đã lưu mẫu trang: ' + diag : '') + ')' : '') +\n" +
  "      (R ? ', xem ' + reels + ' reel (' + ti102Mmss(rSec) + ')' : '') + (V ? ', xem ' + vids + ' video (' + ti102Mmss(vSec) + ')' : '') + ', chấp nhận ' + acc + ' lời mời kết bạn';");

// tabNav72 có sẵn?
if (!/async function tabNav72\(/.test(s)) throw new Error('thiếu tabNav72');

// ---- giao diện: thêm ô reels / video
rep("ti32Field('nuoi.accept', 'Chấp nhận tối đa', 'text', 50, 'lời mời') + '<span class=\"ti32g\">'",
  "ti32Field('nuoi.accept', 'Chấp nhận tối đa', 'text', 50, 'lời mời') +\n" +
  "      ti32Field('nuoi.reels', 'Xem Reels', 'text', 50, 'reel') + ti32Field('nuoi.reelFrom', 'mỗi reel', 'text', 46, '') + ti32Field('nuoi.reelTo', '–', 'text', 46, 'giây') +\n" +
  "      ti32Field('nuoi.videos', 'Xem video', 'text', 50, 'video') + ti32Field('nuoi.vidFrom', 'mỗi video', 'text', 46, '') + ti32Field('nuoi.vidTo', '–', 'text', 46, 'giây') + '<span class=\"ti32g\">'");
rep("'Lướt bảng tin như người thật, thả like ngẫu nhiên theo tỉ lệ %, chấp nhận lời mời kết bạn. Lần gần nhất: '",
  "'Lướt bảng tin, xem Reels và video như người thật (thời gian xem tool tự chọn ngẫu nhiên trong khoảng anh đặt, thỉnh thoảng lướt qua sớm, cuộn nhẹ; thứ tự đảo ngẫu nhiên mỗi lượt), thả like ngẫu nhiên theo tỉ lệ %, chấp nhận lời mời kết bạn. Đặt 0 để bỏ phần đó. Lần gần nhất: '");
rep("/^(scroll|likePct|accept|every|days|max|minMem|gap|gapTo|nFrom|nTo|waitFrom|waitTo)$/.test(b)",
  "/^(scroll|likePct|accept|every|days|max|minMem|gap|gapTo|nFrom|nTo|waitFrom|waitTo|reels|reelFrom|reelTo|videos|vidFrom|vidTo)$/.test(b)");

// ---- lệnh bot
rep("nuoi: {so_lan_luot, ti_le_like, chap_nhan_ket_ban};", "nuoi: {so_lan_luot, ti_le_like, chap_nhan_ket_ban, so_reel, xem_reel_tu, xem_reel_den (giây), so_video, xem_video_tu, xem_video_den (giây)};");
rep("ag35Set(c.nuoi, 'accept', a.chap_nhan_ket_ban, 0, 50); }",
  "ag35Set(c.nuoi, 'accept', a.chap_nhan_ket_ban, 0, 50); ag35Set(c.nuoi, 'reels', a.so_reel, 0, 50); ag35Set(c.nuoi, 'reelFrom', a.xem_reel_tu, 1, 300); ag35Set(c.nuoi, 'reelTo', a.xem_reel_den, 1, 300); ag35Set(c.nuoi, 'videos', a.so_video, 0, 30); ag35Set(c.nuoi, 'vidFrom', a.xem_video_tu, 1, 900); ag35Set(c.nuoi, 'vidTo', a.xem_video_den, 1, 900); }");

// ---- Google Sheet: báo khi ngành chưa có link
rep("    const P = profiles().find(p => p.id === pid); if (!P || !SHEET96_RE.test(sheet96Cfg(P).url || '')) continue;",
  "    const P = profiles().find(p => p.id === pid); if (!P) continue;\n" +
  "    if (!SHEET96_RE.test(sheet96Cfg(P).url || '')) { addLog('nhom', 'Google Sheet ngành ' + pfShort(P) + ': CHƯA dán link ứng dụng web Apps Script (đuôi /exec) nên chưa gửi UID của ' + by[pid].length + ' khách S/A lượt này. Dán link ở thẻ Quét nhóm rồi bấm Gửi thử; nhắn bot \"gửi lại sheet ' + pfShort(P) + '\" để gửi bù khách cũ.'); continue; }   // bản 5.90 fix102");

rep("d: 'Lướt bảng tin, like ngẫu nhiên, nhận lời mời kết bạn'", "d: 'Lướt bảng tin, xem Reels + video, like ngẫu nhiên, nhận lời mời kết bạn'");
rep('(bản 5.90 fix101)\\n', '(bản 5.90 fix102)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix102');
