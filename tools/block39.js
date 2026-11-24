
// ===================== Bản 5.90 fix39 (anh chốt 2026-11-03): Ô BÌNH LUẬN TỰ ĐỘNG + ẢNH/VIDEO + AI BIẾN TẤU =====================
// Ô nằm ngay dưới hộp "Tự bình luận" ở thẻ Quét nhóm, đi theo NGÀNH ĐANG MỞ, nhớ nội dung lần gần nhất (lưu trong hồ sơ ngành).
// Thay hẳn 10 câu ưu đãi fix27. Chỉ dùng cho bình luận TỰ ĐỘNG lúc quét (S/A/B). Tick Tự bình luận mà ô trống + không ảnh -> không cho quét.
// Có chữ + tick AI: mỗi bình luận AI viết một kiểu khác, giữ nguyên số (SĐT, giá…), link, chữ VIẾT HOA (VD "MIỄN PHÍ"); AI lỗi / đổi mất thông tin -> gửi nguyên văn.
// Có ảnh/video: đính kèm trước rồi mới gõ chữ; đính lỗi thì không gửi (không gửi chữ thiếu ảnh). Ô chữ trống + có ảnh -> bình luận chỉ ảnh/video.
function cmtProf39() { return pfById(wsProf529 || (db.settings.scanProfiles || [])[0] || pfView().id); }
function cmtMedia39(l) { const P = l ? profOf(l) : null; return (P && P.cmtMedia39 && P.cmtMedia39.path) || ''; }
function cmtEmpty39(P) { return !String((P && P.cmt39) || '').trim() && !(P && P.cmtMedia39 && P.cmtMedia39.path); }
// trả về câu nhắc (chặn quét) hoặc '' (cho quét)
function cmtGate39(pids) {
  if (!autoFlag('autoComment')) return '';
  const ids = (pids && pids.length ? pids : (db.settings.scanProfiles || []).length ? db.settings.scanProfiles : [cmtProf39().id]);
  const bad = [...new Set(ids)].map(id => profiles().find(p => p.id === id)).filter(P => P && cmtEmpty39(P));
  if (!bad.length) return '';
  return 'Đang tick "Tự bình luận" nhưng ô "Bình luận tự động" của ngành ' + bad.map(pfShort).join(', ') + ' đang trống (chưa có chữ, chưa có ảnh/video), nên tool chưa quét. Anh điền nội dung hoặc thêm ảnh ở thẻ Quét nhóm, hoặc bỏ tick Tự bình luận nếu chỉ muốn nhắn tin cho khách.';
}
// ---- AI biến tấu: giữ nguyên số, link, chữ VIẾT HOA của bản gốc ----
const CMT39_SYS = 'Bạn viết lại MỘT bình luận bán hàng trên Facebook thành một phiên bản mới, đổi cách diễn đạt để mỗi bình luận không giống hệt nhau. LUẬT BẮT BUỘC: ' +
  '(1) giữ NGUYÊN mọi con số và cách viết số: số điện thoại, giá bán, thời hạn, %, dung lượng, số lượng; ' +
  '(2) giữ nguyên tên sản phẩm / dịch vụ, tên công ty, link, và các cụm VIẾT HOA (VD "MIỄN PHÍ", "GIẢM 50%") — đó là thông tin chính của chương trình đang chạy, chương trình đổi thì bản gốc đổi theo, bạn chỉ bám bản gốc; ' +
  '(3) KHÔNG thêm thông tin, ưu đãi, giá, cam kết nào không có trong bản gốc; không bỏ thông tin chính; ' +
  '(4) độ dài tương đương bản gốc, tiếng Việt tự nhiên như người thật, xưng hô giống bản gốc, có thể đổi biểu tượng cảm xúc; giữ xuống dòng nếu bản gốc có; ' +
  '(5) chỉ trả về đúng nội dung bình luận, không giải thích, không đặt trong ngoặc kép.';
const dg39 = s => String(s || '').replace(/\D/g, '');
// bản AI có giữ đủ thông tin chính không (số, link, chữ viết hoa) và không thêm số lạ
function cmtKeep39(base, out) {
  if (!out || out.length < base.length * 0.5 || out.length > base.length * 2 + 40) return false;
  const nums = s => (String(s).match(/\d+(?:[ .,]\d+)*/g) || []).map(dg39).filter(Boolean);
  const outD = dg39(out), baseD = dg39(base);
  if (!nums(base).every(n => outD.includes(n))) return false;               // mất / đổi số
  if (!nums(out).every(n => baseD.includes(n))) return false;               // thêm số lạ (giá, % bịa)
  if (!(base.match(/https?:\/\/\S+/g) || []).every(u => out.includes(u))) return false;
  // chữ VIẾT HOA (từ 2 chữ cái trở lên: MIỄN, PHÍ, VPS…) là thông tin chính -> phải còn nguyên
  const caps = base.split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}%]/gu, '')).filter(w => (w.match(/\p{L}/gu) || []).length >= 2 && w === w.toUpperCase());
  return caps.every(w => out.includes(w));
}
async function cmtVary39(base, P) {
  const last = (db.cmtLast39 = db.cmtLast39 || {})[P.id] || '';
  try {
    const fn = typeof easyRoute === 'function' && easyRoute() ? callEasy : callBrain;
    let out = await fn([{ role: 'system', content: CMT39_SYS }, { role: 'user', content: 'Bản gốc:\n' + base + (last ? '\n\nBản đã gửi lần trước (viết khác bản này):\n' + last : '') }], { temperature: 0.9, max_tokens: 600 });
    out = String(out || '').trim().replace(/^["“”']+|["“”']+$/g, '').trim();
    if (!cmtKeep39(base, out)) { addLog('nhom', 'AI biến tấu bình luận chưa giữ đủ số / thông tin chính: gửi nguyên văn câu anh soạn.', true); return ''; }
    db.cmtLast39[P.id] = out; return out;
  } catch (e) { if (isStopped(e)) throw e; addLog('nhom', 'AI biến tấu bình luận lỗi (' + e.message + '): gửi nguyên văn câu anh soạn.', true); return ''; }
}
// lấy nội dung MỚI NHẤT trong ô ngay trước khi gửi (anh sửa ô là lần gửi sau dùng ngay)
async function cmtPrep39(l) {
  const P = profOf(l); if (!P) return null;
  const base = String(P.cmt39 || '').trim(), media = cmtMedia39(l);
  if (!base && !media) return null;
  l.reply = base && P.cmtAi39 ? (await cmtVary39(base, P)) || base : base;
  return { media };
}
// ---- đính ảnh/video vào ô bình luận đang mở ----
// ô file gần ô bình luận nhất (đi ngược lên từ ô đang gõ); đánh dấu ô gõ + khung chứa để chờ ảnh xem trước và gõ tiếp đúng chỗ
const CMT_FILE39_EXPR = `(() => { const a = document.activeElement; const box = a && a.isContentEditable ? a : document.querySelector('[data-tlk39box]'); if (!box) return null;
  document.querySelectorAll('[data-tlk39box],[data-tlk39wrap]').forEach(x => { x.removeAttribute('data-tlk39box'); x.removeAttribute('data-tlk39wrap'); }); box.setAttribute('data-tlk39box', '1');
  let el = box; for (let k = 0; k < 10; k++) { el = el.parentElement; if (!el) break;
    const f = [...el.querySelectorAll('input[type="file"]')].find(i => !i.accept || /image|video/.test(i.accept)); if (f) { el.setAttribute('data-tlk39wrap', '1'); return f; } }
  return null; })()`;
const CMT_PREV39_JS = `(() => { const w = document.querySelector('[data-tlk39wrap]'); if (!w) return 'nowrap';
  return String(w.querySelectorAll('img[src^="blob:"],video').length + ':' + w.querySelectorAll('img,video').length); })()`;
const CMT_REFOCUS39_JS = `(() => { const b = document.querySelector('[data-tlk39box]'); if (!b) return 'nobox';
  b.focus(); const r = document.createRange(); r.selectNodeContents(b); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return 'ok'; })()`;
async function cmtAttach39(path) {
  const ev = async js => { const r = await api('/api/cdp/eval', js); return r.ok ? String(r.value || '') : ''; };
  // trước khi đính: đếm ảnh có sẵn trong khung (ảnh đại diện, biểu tượng) để biết ảnh mới đã hiện chưa
  if (await ev(CMT_FILE39_EXPR + ' ? "ok" : "none"') !== 'ok') return 'không thấy chỗ đính ảnh/video ở ô bình luận này';
  const before = parseInt((await ev(CMT_PREV39_JS)).split(':')[1]) || 0;
  const r = await api('/api/cdp/setfiles', JSON.stringify({ js: CMT_FILE39_EXPR, files: [path] }));
  if (!r.ok) return /MEDIA_FILE_NOT_FOUND/.test(r.error || '') ? 'không thấy tệp ảnh/video trên máy (' + path + '): anh chọn lại ở ô Bình luận tự động' : /MEDIA_INPUT_NOT_FOUND/.test(r.error || '') ? 'không thấy chỗ đính ảnh/video ở ô bình luận này' : 'đính ảnh/video lỗi: ' + r.error;
  let seen = false;
  for (let s = 0; s < 40 && !seen && !sendStop; s++) { await sleep(1000); const [b, all] = (await ev(CMT_PREV39_JS)).split(':').map(x => parseInt(x) || 0); seen = b > 0 || all > before; }
  if (!seen) return 'đã chọn ảnh/video nhưng Facebook chưa hiện ảnh xem trước sau 40 giây (không gửi để tránh bình luận thiếu ảnh)';
  const P = profiles().find(p => p.cmtMedia39 && p.cmtMedia39.path === path), mb = ((P && P.cmtMedia39.size) || 0) / 1048576;
  await sleep(2500 + Math.min(60, Math.round(mb)) * 1000);                    // chờ tải lên: ~1 giây / MB, tối đa 1 phút
  await api('/api/cdp/eval', CMT_REFOCUS39_JS); await sleep(400);
  return 'ok';
}
// bình luận chỉ có ảnh/video (+ thẻ tên nếu có): Enter, chưa đi thì bấm nút gửi; xong khi ảnh xem trước biến khỏi ô
async function cmtSendMediaOnly39() {
  const gone = async () => { const r = await api('/api/cdp/eval', CMT_PREV39_JS); const v = r.ok ? String(r.value || '') : ''; return v === 'nowrap' || parseInt(v.split(':')[0]) === 0; };
  await api('/api/cdp/eval', CMT_REFOCUS39_JS); await api('/api/cdp/enter');
  for (let s = 0; s < 15; s++) { await sleep(1500); if (await gone()) return { ok: true }; }
  const b = await api('/api/cdp/eval', SUBMIT_BTN_JS(''));
  let pt = null; try { pt = JSON.parse(b.value || ''); } catch (e) { /* bỏ qua */ }
  if (Array.isArray(pt)) { await api('/api/cdp/mouse', pt[0] + ',' + pt[1] + ',click'); for (let s = 0; s < 15; s++) { await sleep(1500); if (await gone()) return { ok: true }; } }
  const file = await saveDiag();
  return { err: 'đã đính ảnh/video nhưng chưa gửi được bình luận (ảnh vẫn nằm trong ô)' + (file ? '. Đã lưu mẫu trang: ' + file : '') };
}
// ---- giao diện ô Bình luận tự động ----
function renderCmt39() {
  const el = $('cmt39'); if (!el) return;
  if (document.activeElement && document.activeElement.id === 'cmt39Txt' && el.dataset.pid === cmtProf39().id) { cmtNote39(); return; }   // đang gõ: không vẽ lại
  const P = cmtProf39(); el.dataset.pid = P.id;
  const m = P.cmtMedia39;
  el.innerHTML = '<div style="margin-top:10px;padding:10px 12px;border:1px solid var(--line,#2a3550);border-radius:10px">' +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px"><b>💬 Bình luận tự động</b><span class="hint">ngành ' + esc(pfShort(P)) + ' · tool nhớ nội dung lần gần nhất</span></div>' +
    '<textarea id="cmt39Txt" rows="3" style="width:100%;margin-top:6px" placeholder="VD: 🎁 MIỄN PHÍ 1 NĂM Hosting, VPS, Domain… Bạn cần thì liên hệ mình nhé: 0935 480 817">' + esc(P.cmt39 || '') + '</textarea>' +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:6px">' +
    '<button class="btn sm" id="cmt39Pick">🖼 ' + (m && m.path ? 'Đổi ảnh/video' : 'Thêm ảnh/video') + '</button>' +
    (m && m.path ? '<span class="hint" title="' + esc(m.path) + '">📎 ' + esc(m.name || m.path) + (m.size ? ' (' + (m.size / 1048576).toFixed(1) + ' MB)' : '') + ' <button class="btn sm" id="cmt39Del" title="Bỏ ảnh/video">✕</button></span>' : '') +
    '<label class="chk" style="margin:0"><input type="checkbox" id="cmt39Ai"' + (P.cmtAi39 ? ' checked' : '') + '> AI tự biến tấu nội dung, giữ nguyên thông tin chính</label></div>' +
    '<div class="hint" id="cmt39Note" style="margin-top:6px"></div></div>';
  cmtNote39();
}
function cmtNote39() {
  const n = $('cmt39Note'); if (!n) return;
  const P = cmtProf39(), txt = String(P.cmt39 || '').trim(), media = !!(P.cmtMedia39 && P.cmtMedia39.path);
  if (!autoFlag('autoComment')) { n.innerHTML = 'Đang tắt "Tự bình luận": tool không tự bình luận, chỉ nhắn tin cho khách tiềm năng (nếu bật Tự gửi tin nhắn).'; return; }
  if (!txt && !media) { n.innerHTML = '<span style="color:#ffb84d"><b>⚠ Ô đang trống: đang tick Tự bình luận nên tool sẽ không cho quét.</b> Điền nội dung hoặc thêm ảnh/video.</span>'; return; }
  n.innerHTML = (txt && media ? 'Mỗi khách S/A/B: bình luận <b>ảnh/video + chữ</b>' : media ? 'Mỗi khách S/A/B: bình luận <b>chỉ ảnh/video</b> (ô chữ trống)' : 'Mỗi khách S/A/B: bình luận <b>chữ</b>') +
    (txt ? (P.cmtAi39 ? ', AI viết mỗi bình luận một kiểu, giữ nguyên số, link, chữ VIẾT HOA; AI lỗi thì gửi nguyên văn.' : ', gửi nguyên văn.') : (P.cmtAi39 ? ' (AI biến tấu chỉ dùng khi có chữ).' : '.')) +
    ' Bình luận gắn thẻ tên chủ bài như cũ.';
}
let cmtT39 = null;
document.addEventListener('input', e => {
  if (!e.target || e.target.id !== 'cmt39Txt') return;
  const P = profiles().find(p => p.id === $('cmt39').dataset.pid); if (!P) return;
  P.cmt39 = e.target.value; clearTimeout(cmtT39); cmtT39 = setTimeout(() => { save(); }, 600); cmtNote39();
});
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id === 'cmt39Ai') { const P = profiles().find(p => p.id === $('cmt39').dataset.pid); if (!P) return; P.cmtAi39 = e.target.checked; save(); cmtNote39(); addLog('caidat', (P.cmtAi39 ? 'Bật' : 'Tắt') + ' AI biến tấu bình luận tự động ngành ' + pfShort(P) + '.'); }
  if (id === 'autoComment') { renderCmt39(); if (e.target.checked && cmtEmpty39(cmtProf39())) toast('Đã bật Tự bình luận: anh điền nội dung hoặc thêm ảnh/video ở ô "Bình luận tự động" ngay bên dưới, ô trống thì tool không cho quét.', 8000); }
});
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest && e.target.closest('#cmt39Pick,#cmt39Del'); if (!t) return;
  const P = profiles().find(p => p.id === $('cmt39').dataset.pid); if (!P) return;
  if (t.id === 'cmt39Del') { P.cmtMedia39 = null; save(); renderCmt39(); addLog('caidat', 'Bỏ ảnh/video bình luận tự động ngành ' + pfShort(P) + '.'); return; }
  if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  const r = await api('/api/pickfiles').catch(er => ({ ok: false, error: er.message }));
  if (!r.ok) { toast(r.error); return; }
  const f = (r.files || [])[0]; if (!f) return;
  if ((r.files || []).length > 1) toast('Facebook chỉ cho 1 ảnh hoặc 1 video trong mỗi bình luận: tool lấy tệp đầu tiên (' + f.name + ').', 7000);
  if (/\.(mp4|mov|avi|mkv)$/i.test(f.name || '') && (f.size || 0) > 25 * 1048576) toast('Video ' + (f.size / 1048576).toFixed(0) + ' MB khá nặng: mỗi bình luận sẽ phải chờ tải lên lâu, dễ lỗi. Nên dùng video dưới 25 MB.', 9000);
  P.cmtMedia39 = { path: f.path, name: f.name, size: f.size || 0 }; save(); renderCmt39();
  addLog('caidat', 'Chọn ảnh/video bình luận tự động ngành ' + pfShort(P) + ': ' + f.name + '.');
});
const showTab39 = window.showTab;
window.showTab = tab => { showTab39(tab); if (tab === 'nhom') renderCmt39(); };
setTimeout(() => { try { renderCmt39(); } catch (e) { /* chưa có dữ liệu */ } }, 1500);
