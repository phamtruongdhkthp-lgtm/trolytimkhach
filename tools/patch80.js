// fix80 (anh chốt 06/11 "Build theo mẫu"): hộp "Tin nhắn tự động" ngay dưới hộp Bình luận tự động — CẤU TRÚC tin nhắn theo khối
// (anh xếp thứ tự ▲▼, tick bật/tắt): link bài · lời chào + giới thiệu · nhắc lại vấn đề của khách (AI) · giải pháp (AI) · ưu đãi · liên hệ · câu chốt ·
// đoạn chữ riêng; + 1 ảnh/video gửi sau chữ; AI biến tấu cả tin (giữ số, link, chữ VIẾT HOA). Theo ngành, nhớ lần gần nhất. Hộp trống + tick Tự gửi tin -> không cho quét.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep('    <div id="cmt39"></div>', '    <div id="cmt39"></div>\n    <div id="dm80"></div>');

// tin nhắn mặc định theo cấu trúc (chưa sửa tay)
rep("function dmText(l) {\n  if (l.dm !== undefined) return l.dm;\n",
  "function dmText(l) {\n  if (l.dm !== undefined) return l.dm;\n  try { const P80 = profOf(l); if (P80 && typeof dmBuild80 === 'function') { const t80 = dmBuild80(l, P80); if (t80) return t80; } } catch (e80) { /* dùng mẫu cũ */ }   // bản 5.90 fix80: theo cấu trúc hộp Tin nhắn tự động\n");

// gửi tự động: AI biến tấu + ảnh/video sau chữ
rep("async function dmAfter45(l, why) {\n  const text = dmText(l).trim();",
  "async function dmAfter45(l, why) {\n  const fresh80 = l.dm === undefined;   // bản 5.90 fix80: chưa sửa tay -> soạn theo cấu trúc mới nhất (+ AI biến tấu)\n  let text = dmText(l).trim();\n  if (fresh80 && typeof dmVary80 === 'function') text = (await dmVary80(l, text)) || text;");
rep("  if (r.ok) { l.dmAt = Date.now(); l.dm = r.text || text; delete l.dmError; addLog('duyet', 'Đã nhắn tin cho ' + (l.author || '?') + ' (' + why + ').'); return { ok: true }; }",
  "  if (r.ok) { l.dmAt = Date.now(); l.dm = r.text || text; delete l.dmError; addLog('duyet', 'Đã nhắn tin cho ' + (l.author || '?') + ' (' + why + ').');\n" +
  "    const m80 = typeof dmMedia80 === 'function' ? dmMediaOf80(l) : ''; if (m80) { const e80 = await dmMedia80(l, m80).catch(er => er.message); if (e80 === 'ok') addLog('duyet', 'Đã gửi ảnh/video kèm tin nhắn cho ' + (l.author || '?') + '.'); else { l.dmMediaErr80 = e80; addLog('loi', 'Tin nhắn cho ' + (l.author || '?') + ' đã gửi nhưng chưa gửi được ảnh/video: ' + e80 + '.'); } }   // bản 5.90 fix80\n" +
  "    return { ok: true }; }");

// chặn quét khi hộp trống
rep("  if (typeof cmtGate39 === 'function') { const g39 = cmtGate39(opt && opt.pids);",
  "  if (typeof dmGate80 === 'function') { const g80 = dmGate80(opt && opt.pids); if (g80) { toast(g80, 9000); addLog('loi', g80); try { tgNotify('alert', g80); } catch (e) {} return; } }   // bản 5.90 fix80\n  if (typeof cmtGate39 === 'function') { const g39 = cmtGate39(opt && opt.pids);");
rep("  if (acc !== 'main' && typeof cmtGate39 === 'function') { const g39 = cmtGate39(pids);",
  "  if (acc !== 'main' && typeof dmGate80 === 'function') { const g80 = dmGate80(pids); if (g80) { toast(g80, 9000); addLog('loi', g80); try { tgNotify('alert', g80); } catch (e) {} return; } }   // bản 5.90 fix80\n  if (acc !== 'main' && typeof cmtGate39 === 'function') { const g39 = cmtGate39(pids);");

// Agent: lệnh + hướng dẫn + số liệu
rep("    nganh: profiles().map(p => ({ ten: pfShort(p), binh_luan_tu_dong: String(p.cmt39 || '').trim().slice(0, 160),",
  "    nganh: profiles().map(p => ({ ten: pfShort(p), tin_nhan_tu_dong: (() => { try { return dmSummary80(p); } catch (e) { return ''; } })(), binh_luan_tu_dong: String(p.cmt39 || '').trim().slice(0, 160),");
rep("  '- (bản fix59) MỖI NGÀNH CÀI ĐẶT RIÊNG ở thẻ Quét nhóm:",
  "  '- (bản fix80) TIN NHẮN TỰ ĐỘNG (thẻ Quét nhóm, hộp ngay dưới Bình luận tự động, theo ngành đang mở): là CẤU TRÚC tin nhắn gồm các khối anh xếp thứ tự và tick bật/tắt: Link bài của khách, Lời chào + giới thiệu, Nhắc lại vấn đề của khách (AI đọc từ bài), Giải pháp cho vấn đề đó (AI), Ưu đãi, Liên hệ (SĐT/Zalo của ngành), Câu chốt, các Đoạn chữ riêng; + 1 ảnh/video gửi sau chữ; AI biến tấu cả tin (giữ số, link, chữ VIẾT HOA). Tick Tự gửi tin nhắn mà hộp trống thì tool không cho quét. Xem / sửa: lệnh tin_nhan_tu_dong.\\n' +\n" +
  "  '- (bản fix59) MỖI NGÀNH CÀI ĐẶT RIÊNG ở thẻ Quét nhóm:");
rep("  cau_chao_hang: { mo_ta:",
  "  tin_nhan_tu_dong: { mo_ta: 'Xem / sửa CẤU TRÚC TIN NHẮN TỰ ĐỘNG của 1 ngành (hộp \"Tin nhắn tự động\" ở thẻ Quét nhóm). tham_so: {nganh: \"tên ngành\", uu_dai: \"chữ khối Ưu đãi\", cau_chot: \"chữ khối Câu chốt\", bat: [\"tên khối\"], tat: [\"tên khối\"], ai_bien_tau: true/false}; chỉ {nganh} để xem. Tên khối: link, loi_chao, van_de, giai_phap, uu_dai, lien_he, cau_chot. Thứ tự khối và ảnh/video anh tự chỉnh trong tool.', outward: true, run: async a => {   // bản 5.90 fix80\n" +
  "    const P = a.nganh ? profiles().find(p => ag35Like(p.name, a.nganh)) : cmtProf39(); if (!P) return 'Không thấy ngành \"' + a.nganh + '\".';\n" +
  "    const D = dmCfg80(P), K = { link: 'link', loi_chao: 'chao', van_de: 'vande', giai_phap: 'giaiphap', lien_he: 'lienhe', uu_dai: 'uudai', cau_chot: 'chot' }, find = n => D.blocks.find(b => (b.id || b.k) === (K[n] || n));\n" +
  "    let ch = 0;\n" +
  "    if (a.uu_dai !== undefined) { const b = find('uu_dai'); if (b) { b.t = String(a.uu_dai || ''); b.on = !!b.t.trim(); ch++; } }\n" +
  "    if (a.cau_chot !== undefined) { const b = find('cau_chot'); if (b) { b.t = String(a.cau_chot || ''); b.on = !!b.t.trim(); ch++; } }\n" +
  "    for (const n of ag35List(a.bat)) { const b = find(String(n)); if (b) { b.on = true; ch++; } }\n" +
  "    for (const n of ag35List(a.tat)) { const b = find(String(n)); if (b && b.k !== 'link') { b.on = false; ch++; } }\n" +
  "    if (typeof a.ai_bien_tau === 'boolean') { D.ai = a.ai_bien_tau; ch++; }\n" +
  "    if (ch) { save(); renderDm80(); addLog('caidat', 'Agent sửa tin nhắn tự động ngành ' + pfShort(P) + '.'); }\n" +
  "    return (ch ? 'Đã sửa. ' : '') + 'Tin nhắn tự động ngành ' + pfShort(P) + ': ' + dmSummary80(P) + '.';\n" +
  "  } },\n" +
  "  cau_chao_hang: { mo_ta:");

// ---- phần chính (cuối file JS, sau hộp Bình luận tự động) ----
const CODE = String.raw`
// ===================== Bản 5.90 fix80 (anh chốt 06/11 "Build theo mẫu"): HỘP TIN NHẮN TỰ ĐỘNG = CẤU TRÚC TIN THEO KHỐI =====================
// Theo NGÀNH (P.dm80 = {blocks, ai, media}), nhớ lần gần nhất. Mỗi khách tool ghép tin theo đúng thứ tự khối đang tick:
//  🟦 tool tự điền: link bài, lời chào + giới thiệu (xưng hô + tên khách, người liên hệ + công ty), liên hệ (SĐT/Zalo của ngành)
//  🟪 AI viết theo bài: nhắc lại vấn đề của khách (agent.pain), giải pháp (l.solution) — khách không có thì bỏ khối đó
//  🟩 anh soạn: ưu đãi, câu chốt, đoạn chữ riêng ({ten} = tên khách, {xung} = xưng hô)
// Tin nhắn LUÔN kèm link bài (anh dặn 18/10): khối Link không tắt được. Anh sửa tay tin của khách thì giữ bản anh sửa.
const DM80_DEF = () => ({ ai: false, media: null, blocks: [
  { k: 'link', on: true }, { k: 'chao', on: true }, { k: 'vande', on: true }, { k: 'giaiphap', on: true },
  { k: 'me', id: 'uudai', name: 'Ưu đãi', t: '', on: true }, { k: 'lienhe', on: true }, { k: 'me', id: 'chot', name: 'Câu chốt', t: '', on: false }] });
const DM80_NAME = { link: 'Link bài của khách', chao: 'Lời chào + giới thiệu', vande: 'Nhắc lại vấn đề của khách', giaiphap: 'Giải pháp cho vấn đề đó', lienhe: 'Liên hệ (SĐT / Zalo)' };
const DM80_SRC = { link: 'auto', chao: 'auto', lienhe: 'auto', vande: 'ai', giaiphap: 'ai', me: 'me' };
const DM80_COL = { auto: '#4da3ff', ai: '#a78bfa', me: '#2dd4bf' };
function dmCfg80(P) { if (!P.dm80 || !Array.isArray(P.dm80.blocks)) P.dm80 = DM80_DEF(); const d = P.dm80; if (!d.blocks.some(b => b.k === 'link')) d.blocks.unshift({ k: 'link', on: true }); d.blocks.forEach(b => { if (b.k === 'link') b.on = true; }); return d; }
const dmName80 = b => b.k === 'me' ? (b.name || 'Đoạn chữ riêng') : DM80_NAME[b.k] || b.k;
function dmXung80(l, P) { const x = (P.xung || 'bạn').split('/')[0].trim() || 'bạn'; let ten = ''; try { const a = String((l && l.author) || '').replace(/\s*\(@[^)]*\)\s*$/, '').trim(); if (a && !(typeof isAnon === 'function' && isAnon(a)) && !(typeof isNick40 === 'function' && isNick40(a)) && /^[\p{L} .'-]{2,60}$/u.test(a)) ten = a.split(/\s+/).pop(); } catch (e) {} return { x, X: x[0].toUpperCase() + x.slice(1), ten }; }
const dmSents80 = s => String(s || '').split(/(?<=[.!?…])\s+(?=\S)/).map(z => z.trim()).filter(Boolean);
// ghép tin theo cấu trúc (không AI) — '' nếu không có gì ngoài link
function dmBuild80(l, P) {
  const d = dmCfg80(P), { x, X, ten } = dmXung80(l, P), out = []; let body = 0;
  const me = [P.contact ? 'mình là ' + P.contact : 'mình', P.company ? 'bên ' + P.company : ''].filter(Boolean).join(' ');
  for (const b of d.blocks) {
    if (!b.on) continue; let t = '';
    if (b.k === 'link') t = l.postUrl || '';
    else if (b.k === 'chao') t = 'Chào ' + x + (ten ? ' ' + ten : '') + ', ' + me + '.';
    else if (b.k === 'vande') { const p = String((l.agent && l.agent.pain) || (Array.isArray(l.pain) ? l.pain.slice(0, 2).join(', ') : '') || '').trim().replace(/[.。]+$/, ''); if (p) t = 'Mình đọc bài ' + x + ' đăng, thấy ' + p.charAt(0).toLowerCase() + p.slice(1) + '.'; }
    else if (b.k === 'giaiphap') { let sol = String(l.solution || '').trim(); if (!sol && P.product) sol = 'Bên mình làm ' + P.product.replace(/\s*\n\s*/g, ', ').slice(0, 120) + ' nên hỗ trợ được đúng nhu cầu ' + x + ' nêu.'; if (sol && typeof normSelfD554 === 'function') sol = normSelfD554(sol); t = dmSents80(sol).join('\n\n'); }
    else if (b.k === 'lienhe') t = P.phone ? X + ' cần trao đổi thêm cứ gọi hoặc Zalo cho mình số ' + P.phone + ' nhé.' : X + ' cần trao đổi thêm cứ nhắn mình nhé.';
    else if (b.k === 'me') t = String(b.t || '').replace(/\{ten\}/gi, ten || x).replace(/\{xung\}/gi, x).trim();
    if (t) { out.push(t); if (b.k !== 'link') body++; }
  }
  return body ? out.join('\n\n') : '';
}
function dmEmpty80(P) { const d = dmCfg80(P); return !(d.media && d.media.path) && !d.blocks.some(b => b.on && b.k !== 'link' && (b.k !== 'me' || String(b.t || '').trim())); }
function dmMediaOf80(l) { const P = l ? profOf(l) : null, d = P ? dmCfg80(P) : null; return (d && d.media && d.media.path) || ''; }
function dmSummary80(P) { const d = dmCfg80(P); return d.blocks.filter(b => b.on).map(b => dmName80(b) + (b.k === 'me' && String(b.t || '').trim() ? ' ("' + String(b.t).trim().slice(0, 60) + '")' : '')).join(' → ') + (d.media && d.media.path ? ' + ảnh/video ' + d.media.name : '') + ', AI biến tấu ' + (d.ai ? 'BẬT' : 'tắt'); }
function dmGate80(pids) {
  const ids = (pids && pids.length ? pids : (db.settings.scanProfiles || []).length ? db.settings.scanProfiles : [cmtProf39().id]);
  const bad = [...new Set(ids)].filter(id => autoFlagP59('autoDM', id)).map(id => profiles().find(p => p.id === id)).filter(P => P && dmEmpty80(P));
  return bad.length ? 'Đang tick "Tự gửi tin nhắn" nhưng hộp "Tin nhắn tự động" của ngành ' + bad.map(pfShort).join(', ') + ' đang trống (chưa tick khối nội dung nào, chưa có ảnh/video), nên tool chưa quét. Anh tick ít nhất 1 khối ở thẻ Quét nhóm, hoặc bỏ tick Tự gửi tin nhắn.' : '';
}
// AI biến tấu cả tin: giữ nguyên số, link, chữ VIẾT HOA; lỗi / mất thông tin -> gửi bản ghép
const DM80_SYS = 'Bạn viết lại MỘT tin nhắn Messenger gửi riêng cho một khách trên Facebook, đổi cách diễn đạt để mỗi tin không giống hệt nhau và đọc tự nhiên như người thật nhắn. LUẬT BẮT BUỘC: ' +
  '(1) giữ NGUYÊN mọi con số (số điện thoại, giá, thời hạn, %), mọi link (giữ link ở đúng dòng đầu nếu bản gốc để ở đầu), tên sản phẩm, tên công ty, tên người, các cụm VIẾT HOA; ' +
  '(2) giữ đúng thứ tự các ý của bản gốc, không thêm thông tin / ưu đãi / cam kết nào không có trong bản gốc, không bỏ ý nào; ' +
  '(3) giữ xưng hô của bản gốc; độ dài tương đương; mỗi ý một đoạn, giữa các đoạn 1 dòng trống; ' +
  '(4) chỉ trả về đúng nội dung tin nhắn, không giải thích, không đặt trong ngoặc kép.';
async function dmVary80(l, base) {
  const P = profOf(l); if (!P || !base || !dmCfg80(P).ai) return '';
  const last = (db.dmLast80 = db.dmLast80 || {})[P.id] || '';
  try {
    const fn = typeof easyRoute === 'function' && easyRoute() ? callEasy : callBrain;
    let out = await fn([{ role: 'system', content: DM80_SYS }, { role: 'user', content: 'Bản gốc:\n' + base + (last ? '\n\nTin đã gửi cho khách trước (viết khác tin này):\n' + last : '') }], { temperature: 0.9, max_tokens: 900 });
    out = String(out || '').trim().replace(/^["“”']+|["“”']+$/g, '').trim();
    if (!cmtKeep39(base, out)) { addLog('nhom', 'AI biến tấu tin nhắn chưa giữ đủ số / link / thông tin chính: gửi bản ghép theo cấu trúc.', true); return ''; }
    db.dmLast80[P.id] = out; return out;
  } catch (e) { if (isStopped(e)) throw e; addLog('nhom', 'AI biến tấu tin nhắn lỗi (' + e.message + '): gửi bản ghép theo cấu trúc.', true); return ''; }
}
// gửi ảnh/video trong đoạn chat vừa nhắn (cửa sổ quét đang ở đúng khung chat của khách)
const DM_FILE80_EXPR = ${'`'}(() => { const box = document.querySelector('[data-tlk-dm]'); if (!box) return null;
  const chat = document.querySelector('[data-tlk-dmchat]') || document.body; let el = box, f = null;
  for (let k = 0; k < 14 && el && !f; k++) { el = el.parentElement; if (!el) break; f = [...el.querySelectorAll('input[type="file"]')].find(i => /image|video|\\*/.test(i.accept || '*')) || null; if (el === chat) break; }
  if (!f) f = [...chat.querySelectorAll('input[type="file"]')].find(i => /image|video/.test(i.accept || '')) || null;
  return f; })()${'`'};
const DM_PREV80_JS = ${'`'}(() => { const box = document.querySelector('[data-tlk-dm]'); if (!box) return 'nobox'; let el = box; for (let k = 0; k < 6 && el.parentElement; k++) el = el.parentElement;
  return String(el.querySelectorAll('img[src^="blob:"],video[src^="blob:"]').length); })()${'`'};
async function dmMedia80(l, path) {
  const ev = async js => { const r = await api('/api/cdp/eval', js); return r.ok ? String(r.value || '') : ''; };
  if (await ev(DM_BOX_JS(true, l.author)) !== 'ok') return 'không chọn lại được ô nhắn tin của khách';
  await sleep(600);
  if (await ev(DM_FILE80_EXPR + ' ? "ok" : "none"') !== 'ok') { const file = await saveDiag(); return 'không thấy nút đính ảnh/video trong khung chat' + (file ? '. Mẫu trang: ' + file : ''); }
  const r = await api('/api/cdp/setfiles', JSON.stringify({ js: DM_FILE80_EXPR, files: [path] }));
  if (!r.ok) return /MEDIA_FILE_NOT_FOUND/.test(r.error || '') ? 'không thấy tệp ảnh/video trên máy (' + path + '): anh chọn lại ở hộp Tin nhắn tự động' : 'đính ảnh/video lỗi: ' + r.error;
  let seen = false; for (let s2 = 0; s2 < 40 && !seen && !sendStop; s2++) { await sleep(1000); seen = (parseInt(await ev(DM_PREV80_JS)) || 0) > 0; }
  if (!seen) { const file = await saveDiag(); return 'đã chọn ảnh/video nhưng Messenger chưa hiện ảnh xem trước sau 40 giây' + (file ? '. Mẫu trang: ' + file : ''); }
  const P = profOf(l), mb = (((dmCfg80(P).media || {}).size) || 0) / 1048576;
  await sleep(2000 + Math.min(60, Math.round(mb)) * 1000);
  await ev(DM_BOX_JS(true, l.author)); await sleep(300); await api('/api/cdp/enter');
  for (let s3 = 0; s3 < 20; s3++) { await sleep(1500); if ((parseInt(await ev(DM_PREV80_JS)) || 0) === 0) return 'ok'; }
  const file = await saveDiag(); return 'đã đính ảnh/video nhưng chưa gửi được (ảnh vẫn nằm trong ô)' + (file ? '. Mẫu trang: ' + file : '');
}
// ---- giao diện hộp ----
function dmSample80(P) {
  const l = (db.leads || []).filter(x => x.prof === P.id && x.agent && (x.agent.pain || '').trim() && x.postUrl).slice(-1)[0];
  return l || { author: 'Trần Minh', prof: P.id, postUrl: 'https://www.facebook.com/groups/…/posts/…', agent: { pain: 'đang cần giải pháp đúng mảng ' + (pfShort(P) || 'bên mình') + ' nhưng chưa tìm được chỗ ổn' }, solution: '(AI viết giải pháp riêng theo bài của từng khách.)' };
}
function renderDm80() {
  const el = $('dm80'); if (!el) return;
  const P = cmtProf39();
  if (document.activeElement && el.contains(document.activeElement) && /TEXTAREA|INPUT/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox' && el.dataset.pid === P.id) { dmPrev80(); return; }   // đang gõ: không vẽ lại
  el.dataset.pid = P.id; const d = dmCfg80(P), m = d.media;
  el.innerHTML = '<div style="margin-top:10px;padding:10px 12px;border:1px solid var(--line,#2a3550);border-radius:10px">' +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px"><b>✉ Tin nhắn tự động</b><span class="hint">ngành ' + esc(pfShort(P)) + ' · cấu trúc tin nhắn, tool soạn riêng cho từng khách · bấm ▲▼ đổi thứ tự, bỏ tick để không dùng khối</span></div>' +
    '<div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:12px;margin-top:8px" class="dm80grid">' +
    '<div><div style="display:flex;flex-direction:column;gap:5px">' + d.blocks.map((b, i) => { const src = DM80_SRC[b.k] || 'me';
      return '<div class="dm80b' + (b.on ? '' : ' off') + '" style="border-left:3px solid ' + DM80_COL[src] + '">' +
        '<span class="dm80mv"><button type="button" data-dm80up="' + i + '" title="Lên"' + (i ? '' : ' disabled') + '>▲</button><button type="button" data-dm80dn="' + i + '" title="Xuống"' + (i < d.blocks.length - 1 ? '' : ' disabled') + '>▼</button></span>' +
        '<input type="checkbox" data-dm80on="' + i + '"' + (b.on ? ' checked' : '') + (b.k === 'link' ? ' disabled title="Tin nhắn luôn kèm link bài"' : '') + '>' +
        '<div style="flex:1;min-width:0"><div class="dm80n">' + (i + 1) + '. ' + (b.k === 'me' && b.id !== 'uudai' && b.id !== 'chot' ? '<input type="text" data-dm80name="' + i + '" value="' + esc(dmName80(b)) + '" style="width:200px;max-width:100%;height:24px;padding:2px 6px">' : esc(dmName80(b))) +
        (b.k === 'me' && b.id !== 'uudai' && b.id !== 'chot' ? ' <button type="button" class="dm80x" data-dm80del="' + i + '" title="Xoá đoạn này">✕</button>' : '') +
        (b.k === 'me' ? '' : '<span class="hint dm80h">' + (src === 'ai' ? 'AI viết theo bài từng khách' : b.k === 'link' ? 'luôn có' : b.k === 'chao' ? 'xưng hô + tên khách, người liên hệ + công ty' : 'SĐT / Zalo trong hồ sơ ngành') + '</span>') + '</div>' +
        (b.k === 'me' ? '<textarea rows="2" data-dm80t="' + i + '" style="width:100%;margin-top:4px" placeholder="' + (b.id === 'uudai' ? 'VD: 🎁 Đang có chương trình MIỄN PHÍ 1 NĂM Hosting cho khách mới.' : b.id === 'chot' ? 'VD: {xung} rảnh lúc nào mình gọi tư vấn 5 phút nhé?' : 'Chữ anh soạn — {ten} = tên khách, {xung} = xưng hô') + '">' + esc(b.t || '') + '</textarea>' : '') +
        '</div></div>'; }).join('') + '</div>' +
    '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:8px"><button class="btn sm" type="button" id="dm80Add">＋ Thêm đoạn chữ riêng</button>' +
    '<button class="btn sm" type="button" id="dm80Pick">🖼 ' + (m && m.path ? 'Đổi ảnh/video' : 'Thêm ảnh/video') + '</button>' +
    (m && m.path ? '<span class="hint" title="' + esc(m.path) + '">📎 ' + esc(m.name || m.path) + (m.size ? ' (' + (m.size / 1048576).toFixed(1) + ' MB)' : '') + ' <button class="btn sm" type="button" id="dm80Del" title="Bỏ ảnh/video">✕</button></span>' : '') +
    '<label class="chk" style="margin:0"><input type="checkbox" id="dm80Ai"' + (d.ai ? ' checked' : '') + '> AI biến tấu cả tin, giữ nguyên số, link, chữ VIẾT HOA</label></div>' +
    '<div class="hint" style="margin-top:6px;display:flex;gap:12px;flex-wrap:wrap"><span><b style="color:' + DM80_COL.auto + '">■</b> Tool tự điền</span><span><b style="color:' + DM80_COL.ai + '">■</b> AI viết theo bài khách</span><span><b style="color:' + DM80_COL.me + '">■</b> Anh soạn sẵn</span></div></div>' +
    '<div><div style="font-weight:600;margin-bottom:4px">Xem trước <span class="hint" id="dm80Who"></span></div><div id="dm80Prev" class="dm80prev"></div><div class="hint" id="dm80Note" style="margin-top:6px"></div></div>' +
    '</div></div>';
  dmPrev80();
}
function dmPrev80() {
  const P = cmtProf39(), d = dmCfg80(P), l = dmSample80(P), pv = $('dm80Prev'), n = $('dm80Note'), w = $('dm80Who'); if (!pv) return;
  const t = dmBuild80(l, P);
  if (w) w.textContent = '· khách ' + (l.id ? 'gần nhất: ' : 'mẫu: ') + (l.author || '?');
  pv.textContent = t || '(chưa có nội dung)';
  if (!n) return;
  if (!autoFlagP59('autoDM', P.id)) { n.innerHTML = 'Ngành ' + esc(pfShort(P)) + ' đang tắt "Tự gửi tin nhắn": cấu trúc này dùng làm tin mặc định trong thẻ từng khách (anh bấm Gửi tin nhắn).'; return; }
  if (dmEmpty80(P)) { n.innerHTML = '<span style="color:#ffb84d"><b>⚠ Hộp đang trống: đang tick Tự gửi tin nhắn nên tool sẽ không cho quét.</b> Tick ít nhất 1 khối nội dung.</span>'; return; }
  n.innerHTML = 'Mỗi khách S/A: tool ghép tin theo đúng thứ tự trên' + (d.ai ? ', AI viết lại mỗi tin một kiểu (giữ số, link, chữ VIẾT HOA; AI lỗi thì gửi bản ghép)' : '') + (d.media && d.media.path ? ', gửi chữ xong thì gửi kèm ảnh/video' : '') + '. Anh sửa hộp lúc đang quét thì tin gửi sau dùng ngay bản mới.';
}
let dmT80 = null;
const dmP80 = () => profiles().find(p => p.id === ($('dm80') || {}).dataset.pid);
document.addEventListener('input', e => {
  const t = e.target; if (!t || !t.closest || !t.closest('#dm80')) return; const P = dmP80(); if (!P) return; const d = dmCfg80(P);
  if (t.dataset.dm80t !== undefined) { const b = d.blocks[+t.dataset.dm80t]; if (b) b.t = t.value; }
  else if (t.dataset.dm80name !== undefined) { const b = d.blocks[+t.dataset.dm80name]; if (b) b.name = t.value; }
  else return;
  clearTimeout(dmT80); dmT80 = setTimeout(() => save(), 600); dmPrev80();
});
document.addEventListener('change', e => {
  const t = e.target; if (!t) return;
  if (t.id === 'autoDM') { setTimeout(() => { try { renderDm80(); if (t.checked && dmEmpty80(cmtProf39())) toast('Đã bật Tự gửi tin nhắn: anh tick các khối ở hộp "Tin nhắn tự động" bên dưới, hộp trống thì tool không cho quét.', 8000); } catch (er) {} }, 50); return; }
  if (!t.closest || !t.closest('#dm80')) return; const P = dmP80(); if (!P) return; const d = dmCfg80(P);
  if (t.dataset.dm80on !== undefined) { const b = d.blocks[+t.dataset.dm80on]; if (b && b.k !== 'link') { b.on = t.checked; save(); renderDm80(); addLog('caidat', (b.on ? 'Bật' : 'Tắt') + ' khối "' + dmName80(b) + '" trong tin nhắn tự động ngành ' + pfShort(P) + '.'); } return; }
  if (t.id === 'dm80Ai') { d.ai = t.checked; save(); dmPrev80(); addLog('caidat', (d.ai ? 'Bật' : 'Tắt') + ' AI biến tấu tin nhắn tự động ngành ' + pfShort(P) + '.'); }
});
document.addEventListener('click', async e => {
  const t = e.target && e.target.closest && e.target.closest('#dm80 [data-dm80up],#dm80 [data-dm80dn],#dm80 [data-dm80del],#dm80Add,#dm80Pick,#dm80Del'); if (!t) return; e.preventDefault();
  const P = dmP80(); if (!P) return; const d = dmCfg80(P), B = d.blocks;
  if (t.dataset.dm80up !== undefined) { const i = +t.dataset.dm80up; if (i > 0) { [B[i - 1], B[i]] = [B[i], B[i - 1]]; save(); renderDm80(); } return; }
  if (t.dataset.dm80dn !== undefined) { const i = +t.dataset.dm80dn; if (i < B.length - 1) { [B[i + 1], B[i]] = [B[i], B[i + 1]]; save(); renderDm80(); } return; }
  if (t.dataset.dm80del !== undefined) { const i = +t.dataset.dm80del, b = B[i]; if (b && b.k === 'me' && (!String(b.t || '').trim() || confirm('Xoá đoạn "' + dmName80(b) + '"?'))) { B.splice(i, 1); save(); renderDm80(); } return; }
  if (t.id === 'dm80Add') { B.push({ k: 'me', id: 'c' + Date.now().toString(36), name: 'Đoạn chữ riêng', t: '', on: true }); save(); renderDm80(); setTimeout(() => { const a = document.querySelector('#dm80 [data-dm80t="' + (B.length - 1) + '"]'); if (a) a.focus(); }, 30); return; }
  if (t.id === 'dm80Del') { d.media = null; save(); renderDm80(); addLog('caidat', 'Bỏ ảnh/video tin nhắn tự động ngành ' + pfShort(P) + '.'); return; }
  if (t.id === 'dm80Pick') {
    if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
    const r = await api('/api/pickfiles').catch(er => ({ ok: false, error: er.message })); if (!r.ok) { toast(r.error); return; }
    const fl = (r.files || [])[0]; if (!fl) return;
    if ((r.files || []).length > 1) toast('Tool gửi 1 ảnh hoặc 1 video kèm tin nhắn: lấy tệp đầu tiên (' + fl.name + ').', 7000);
    if (/\.(mp4|mov|avi|mkv)$/i.test(fl.name || '') && (fl.size || 0) > 25 * 1048576) toast('Video ' + (fl.size / 1048576).toFixed(0) + ' MB khá nặng: mỗi tin sẽ chờ tải lên lâu, dễ lỗi. Nên dùng video dưới 25 MB.', 9000);
    d.media = { path: fl.path, name: fl.name, size: fl.size || 0 }; save(); renderDm80(); addLog('caidat', 'Chọn ảnh/video tin nhắn tự động ngành ' + pfShort(P) + ': ' + fl.name + '.');
  }
});
// vẽ lại cùng hộp Bình luận tự động (đổi ngành, mở thẻ Quét nhóm, bật tắt Tự bình luận)
const renderCmt39_80 = renderCmt39; renderCmt39 = function () { renderCmt39_80.apply(this, arguments); try { renderDm80(); } catch (e) {} };
setTimeout(() => { try { renderDm80(); } catch (e) { /* chưa có dữ liệu */ } }, 1600);
`;
const END = "setTimeout(() => { try { renderCmt39(); } catch (e) { /* chưa có dữ liệu */ } }, 1500);\n";
rep(END, END + CODE);
// CSS
rep("/* ===== Bản 4.6: câu mẫu, nhắc điền hồ sơ ===== */",
  "/* bản 5.90 fix80: hộp Tin nhắn tự động */\n" +
  ".dm80b{display:flex;align-items:flex-start;gap:8px;border:1px solid var(--line2,#2a3550);border-radius:0 8px 8px 0;padding:6px 8px;background:var(--card2,transparent)}\n" +
  ".dm80b.off{opacity:.5}.dm80b input[type=checkbox]{margin-top:4px}.dm80n{font-weight:600;font-size:13.5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:22px}.dm80h{font-weight:400;margin:0 0 0 auto;font-size:12px}\n" +
  ".dm80mv{display:flex;flex-direction:column;gap:2px}.dm80mv button{height:17px;width:22px;padding:0;font-size:10px;line-height:1;border:1px solid var(--line2,#2a3550);background:transparent;color:inherit;border-radius:4px;cursor:pointer}.dm80mv button:disabled{opacity:.3;cursor:default}\n" +
  ".dm80x{height:22px;padding:0 6px;border:1px solid var(--line2,#2a3550);background:transparent;color:var(--bad,#f87171);border-radius:5px;cursor:pointer;font-size:11px}\n" +
  ".dm80prev{white-space:pre-wrap;word-break:break-word;font-size:13px;line-height:1.55;padding:10px 12px;border-radius:12px;background:rgba(77,163,255,.12);border:1px solid rgba(77,163,255,.35);max-height:420px;overflow:auto}\n" +
  "@media (max-width:900px){.dm80grid{grid-template-columns:1fr !important}}\n" +
  "/* ===== Bản 4.6: câu mẫu, nhắc điền hồ sơ ===== */");
fs.writeFileSync(f, s);
console.log('ok');
