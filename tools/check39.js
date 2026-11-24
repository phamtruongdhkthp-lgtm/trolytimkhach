// Kiểm tra bản fix39: ô Bình luận tự động (theo ngành) + ảnh/video + AI biến tấu giữ nguyên thông tin chính + chặn quét khi ô trống
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });

// ---- tĩnh ----
ck('ô Bình luận tự động nằm ngay dưới hộp Tự bình luận', /<span class="hint" id="autoInfo"><\/span>\s*<\/div>\s*<!--[^>]*fix39[^>]*-->\s*<div id="cmt39"><\/div>/.test(html));
ck('câu bình luận lấy từ ô mới (thay hẳn 10 câu offer27)', html.includes("const t = String((P && P.cmt39) || '').trim(); return t ? [t] : [];") && html.includes('offerLines27(l).length > 0 || !!cmtMedia39(l)'));
ck('khách chỉ-ảnh (chữ trống) vẫn được tự bình luận', html.includes("(l.replyBy === 'uu-dai' && typeof cmtMedia39 === 'function' && !!cmtMedia39(l))"));
ck('tự bình luận: lấy nội dung mới nhất trong ô ngay trước khi gửi + truyền ảnh/video', html.includes("await cmtPrep39(l) : null;") && html.includes('media39: pr39 && pr39.media'));
ck('đính ảnh/video TRƯỚC khi gõ chữ, đính lỗi thì không gửi', /const media39 = opts && opts\.media39;\s*if \(media39\) \{ const am39 = await cmtAttach39\(media39\); if \(am39 !== 'ok'\)/.test(html) && html.indexOf('cmtAttach39(media39)') < html.indexOf("api('/api/cdp/type', '@' + l.author.trim())"));
ck('ô chữ trống + có ảnh -> bình luận chỉ ảnh/video', html.includes("if (media39 && !(l.reply || '').trim()) return cmtSendMediaOnly39();"));
ck('chặn quét ở runScan + ở tài khoản phụ (startScan44), báo Telegram', (html.match(/cmtGate39\(/g) || []).length >= 3 && html.includes("tgNotify('alert', g39)"));
ck('trợ lý: lệnh cau_chao_hang đọc/ghi ô mới + bật tắt AI biến tấu', /cau_chao_hang: \{[\s\S]{0,3000}P\.cmt39 = txt;/.test(html) && html.includes('P.cmtAi39 = a.ai_bien_tau'));
ck('trợ lý biết ô Bình luận tự động (hướng dẫn + bối cảnh ngành)', html.includes("'- Bình luận tự động (thẻ Quét nhóm") && html.includes('binh_luan_tu_dong: String(p.cmt39'));
ck('ô câu ưu đãi cũ trong Cài đặt ngành đã ẩn, có chỉ chỗ mới', html.includes('<textarea id="pOffer27" rows="4" hidden'));
ck('nhật ký ghi bản fix39', html.includes('(bản 5.90 fix39)'));

// ---- mô phỏng khối fix39 ----
const start = lines.findIndex(l => l.includes('Bản 5.90 fix39 (anh chốt 2026-11-03): Ô BÌNH LUẬN TỰ ĐỘNG'));
let end = start; while (end < lines.length && !lines[end].includes('</script>')) end++;
const P1 = { id: 'p1', name: 'Cloud Server / VPS', cmt39: '', cmtMedia39: null, cmtAi39: false }, P2 = { id: 'p2', name: 'Bất động sản', cmt39: 'Căn hộ giá tốt, gọi 0912 345 678', cmtMedia39: null };
const settings = { autoComment: '1', scanProfiles: ['p1'] };
const logs = [], calls = [];
let aiOut = '', aiThrow = null;
const env = {
  db: { settings }, profiles: () => [P1, P2], pfById: id => [P1, P2].find(p => p.id === id) || P1, pfView: () => P1, wsProf529: 'p1', profOf: l => [P1, P2].find(p => p.id === l.prof),
  autoFlag: k => settings[k] === '1', pfShort: p => p.name.split('/')[0].trim(), addLog: (k, m) => logs.push(m), save() {}, toast() {}, esc: s => String(s), isStopped: () => false,
  easyRoute: () => ({ p: 'codex' }), callEasy: async () => { calls.push('easy'); if (aiThrow) throw aiThrow; return aiOut; }, callBrain: async () => { calls.push('brain'); return aiOut; },
  $: () => null, document: { addEventListener() {}, activeElement: null, querySelector: () => null }, window: { showTab() {} }, setTimeout() {}, clearTimeout() {},
  api: async () => ({ ok: true }), sleep: async () => {}, sendStop: false, saveDiag: async () => '', SUBMIT_BTN_JS: () => '', DESKTOP: true
};
const mod = new Function(...Object.keys(env), lines.slice(start, end).join('\n') + '\nreturn { cmtGate39, cmtKeep39, cmtPrep39, cmtMedia39, CMT_FILE39_EXPR, CMT_PREV39_JS, CMT_REFOCUS39_JS };')(...Object.values(env));
(async () => {
  for (const k of ['CMT_FILE39_EXPR', 'CMT_PREV39_JS', 'CMT_REFOCUS39_JS']) { try { new Function('return ' + mod[k]); ck(k + ' là JS hợp lệ', true); } catch (e) { ck(k + ' là JS hợp lệ', false, e.message); } }
  // chặn quét
  ck('tick Tự bình luận + ô trống + không ảnh -> KHÔNG cho quét, nhắc đúng ngành', /ô "Bình luận tự động" của ngành Cloud Server đang trống/.test(mod.cmtGate39(['p1'])));
  P1.cmtMedia39 = { path: 'C:\\a.jpg', name: 'a.jpg', size: 1000 };
  ck('ô chữ trống nhưng có ảnh -> vẫn cho quét', mod.cmtGate39(['p1']) === '');
  P1.cmtMedia39 = null; settings.autoComment = '0';
  ck('không tick Tự bình luận -> quét bình thường (chỉ nhắn tin)', mod.cmtGate39(['p1']) === '');
  settings.autoComment = '1';
  ck('quét nhiều ngành: chỉ ngành trống bị nhắc', /Cloud Server/.test(mod.cmtGate39(['p1', 'p2'])) && !/Bất động sản/.test(mod.cmtGate39(['p1', 'p2'])));
  ck('không truyền ngành -> dùng ngành đang tick quét', mod.cmtGate39() !== '');
  // giữ thông tin chính
  const base = '🎁 MIỄN PHÍ 1 NĂM Hosting, VPS, Domain. Giá chỉ 99.000đ/tháng sau đó. Liên hệ mình nhé: 0935 480 817';
  ck('AI giữ đủ số + chữ viết hoa -> nhận', mod.cmtKeep39(base, '🔥 Bên mình tặng MIỄN PHÍ 1 NĂM dùng VPS, Hosting, Domain, sau đó chỉ 99.000đ/tháng. Gọi mình: 0935 480 817 nhé'));
  ck('AI đổi SĐT -> bỏ, gửi nguyên văn', !mod.cmtKeep39(base, '🔥 MIỄN PHÍ 1 NĂM VPS, Hosting, Domain, sau đó 99.000đ/tháng. Gọi 0935 480 818'));
  ck('AI đổi giá -> bỏ', !mod.cmtKeep39(base, '🔥 MIỄN PHÍ 1 NĂM VPS, Hosting, Domain, sau đó 89.000đ/tháng. Gọi 0935 480 817'));
  ck('AI thêm số lạ (bịa % giảm) -> bỏ', !mod.cmtKeep39(base, '🔥 MIỄN PHÍ 1 NĂM VPS, Hosting, Domain giảm thêm 20%, sau đó 99.000đ/tháng. Gọi 0935 480 817'));
  ck('AI viết thường "miễn phí" (mất chữ VIẾT HOA) -> bỏ', !mod.cmtKeep39(base, 'Bên mình miễn phí 1 năm VPS, Hosting, Domain, sau đó 99.000đ/tháng. Gọi 0935 480 817'));
  ck('chương trình đổi (không còn MIỄN PHÍ): bám chữ VIẾT HOA mới', mod.cmtKeep39('GIẢM 30% gói VPS tháng này, gọi 0935 480 817', 'Tháng này gói VPS đang GIẢM 30%, bạn gọi mình 0935 480 817 nhé') && !mod.cmtKeep39('GIẢM 30% gói VPS tháng này, gọi 0935 480 817', 'Tháng này VPS giảm 30%, gọi 0935 480 817'));
  ck('SĐT viết liền / có dấu chấm vẫn tính là giữ nguyên', mod.cmtKeep39('Gọi 0935 480 817 nhé', 'Bạn gọi mình số 0935.480.817 nha'));
  // chuẩn bị bình luận lúc gửi
  P1.cmt39 = base; P1.cmtAi39 = false; const l = { prof: 'p1', reply: 'câu cũ lúc quét' };
  let r = await mod.cmtPrep39(l);
  ck('AI tắt -> gửi nguyên văn nội dung MỚI NHẤT trong ô (không dùng câu cũ lúc quét)', l.reply === base && r && r.media === '' && calls.length === 0);
  P1.cmtAi39 = true; aiOut = '"🔥 Bên mình tặng MIỄN PHÍ 1 NĂM dùng VPS, Hosting, Domain, sau đó chỉ 99.000đ/tháng. Gọi mình: 0935 480 817 nhé"';
  await mod.cmtPrep39(l);
  ck('AI bật -> mỗi bình luận AI viết lại (bỏ ngoặc kép), giữ thông tin', l.reply.startsWith('🔥 Bên mình tặng') && calls.length === 1);
  aiOut = 'Bên mình tặng MIỄN PHÍ 1 NĂM, gọi 0999 999 999'; await mod.cmtPrep39(l);
  ck('AI đổi mất thông tin -> gửi nguyên văn + ghi nhật ký', l.reply === base && logs.some(m => /chưa giữ đủ số/.test(m)));
  aiThrow = new Error('hết lượt'); await mod.cmtPrep39(l);
  ck('AI lỗi / hết lượt -> gửi nguyên văn', l.reply === base && logs.some(m => /lỗi \(hết lượt\)/.test(m)));
  aiThrow = null; P1.cmt39 = ''; P1.cmtMedia39 = { path: 'C:\\video.mp4', name: 'video.mp4', size: 5e6 };
  r = await mod.cmtPrep39(l);
  ck('ô chữ trống + có video -> bình luận chỉ video', l.reply === '' && r.media === 'C:\\video.mp4');
  P1.cmtMedia39 = null; r = await mod.cmtPrep39(l);
  ck('ô trống hết -> không chuẩn bị gì', r === null);
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
