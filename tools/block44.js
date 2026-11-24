// Bản 5.90 fix44 (anh chốt 2026-11-03): TRẢ LỜI CÂU HỎI CỦA ADMIN KHI THAM GIA NHÓM
// Đọc cả bảng câu hỏi (tự trả lời / chọn 1 / chọn nhiều / ô đồng ý nội quy) -> AI trả lời từng câu như người đang quan tâm đúng chủ đề nhóm,
// không bịa thông tin cá nhân; câu xin SĐT / email / Zalo để trống; câu không trả lời được (gửi ảnh, mã giới thiệu...) để trống, vẫn gửi.
// Ô nội quy luôn tick. Ô "Gợi ý cho AI" (grp.answer) là bối cảnh cho AI; AI lỗi thì câu tự trả lời dùng nguyên văn ô đó. Nhật ký ghi từng câu hỏi + câu trả lời.
const TI44_CONTACT_RE = /điện thoại|đt liên hệ|\bsđt\b|\bsdt\b|zalo|e-?mail|gmail|phone|số liên hệ|liên lạc/i;
const TI44_RULES_RE = /nội quy|quy tắc|quy định|điều khoản|rules|đồng ý|agree/i;
// đọc bảng câu hỏi: [{i, kind: 'text'|'radio'|'check'|'rules', q, opts: [...]}] — đánh dấu ô gõ data-ti44q="i", lựa chọn data-ti44o="i_j"
const TI44_QREAD_JS = `(() => { ${TI32_PT}
  const d = [...document.querySelectorAll('[role="dialog"]')].filter(vis).pop(); if (!d) return '';
  document.querySelectorAll('[data-ti44q],[data-ti44o]').forEach(x => { x.removeAttribute('data-ti44q'); x.removeAttribute('data-ti44o'); });
  const tgt = x => x.tagName === 'INPUT' && !vis(x) ? (x.closest('label') || x.parentElement) : x;
  const kindOf = x => x.matches('textarea,[contenteditable="true"],input[type="text"],input:not([type])') ? 'text' : x.matches('[role="radio"],input[type="radio"]') ? 'radio' : 'check';
  const ctrls = [...d.querySelectorAll('textarea,[contenteditable="true"],input[type="text"],input:not([type]),[role="radio"],input[type="radio"],[role="checkbox"],input[type="checkbox"]')]
    .filter(x => !x.closest('[aria-hidden="true"]') && vis(tgt(x)) && !(x.tagName === 'INPUT' && x.closest('[role="radio"],[role="checkbox"]')));
  const optLab = x => { const t = tgt(x); const l = (x.getAttribute('aria-label') || (x.closest('label') || {}).innerText || ''); if (l.trim()) return l.trim();
    let e = t; for (let i = 0; i < 4 && e.parentElement; i++) { e = e.parentElement; const s = (e.innerText || '').trim(); if (s) return s.split('\\n')[0]; } return ''; };
  // nhóm các lựa chọn cùng 1 câu: radiogroup / group / fieldset / cùng name / tổ tiên gần nhất có >= 2 lựa chọn cùng loại
  const keyOf = (x, k) => { if (k === 'text') return x; const g = x.closest('[role="radiogroup"],[role="group"],fieldset'); if (g && d.contains(g) && g !== d) return g;
    if (x.name) return 'n:' + x.name; let e = tgt(x); for (let i = 0; i < 6 && e.parentElement && e !== d; i++) { e = e.parentElement; if ([...e.querySelectorAll(k === 'radio' ? '[role="radio"],input[type="radio"]' : '[role="checkbox"],input[type="checkbox"]')].length >= 2) return e; } return x; };
  const groups = []; const byKey = new Map();
  for (const x of ctrls) { const k = kindOf(x), key = keyOf(x, k); let g = byKey.get(key); if (!g || g.kind !== k) { g = { kind: k, els: [] }; byKey.set(key, g); groups.push(g); } g.els.push(x); }
  // câu hỏi = dòng chữ gần nhất ĐỨNG TRƯỚC lựa chọn đầu tiên (không phải chữ của lựa chọn / chữ gợi ý trong ô)
  const texts = []; const tw = document.createTreeWalker(d, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { const s = (n.nodeValue || '').trim(); if (s.length >= 3 && n.parentElement && vis(n.parentElement) && !n.parentElement.closest('[contenteditable="true"],textarea,[role="button"]')) texts.push({ n, s }); }
  const out = [];
  groups.forEach((g, i) => {
    const opts = g.kind === 'text' ? [] : g.els.map(optLab);
    const first = tgt(g.els[0]); let q = '';
    for (const t of texts) { if (!(t.n.compareDocumentPosition(first) & 4)) break; if (first.contains(t.n) || opts.includes(t.s) || g.els.some(e => tgt(e).contains(t.n))) continue; q = t.s; }
    let kind = g.kind; if (kind === 'check' && g.els.length === 1 && /nội quy|quy tắc|quy định|điều khoản|rules|đồng ý|agree/i.test(opts[0] + ' ' + q)) kind = 'rules';
    g.els.forEach((e, j) => kind === 'text' ? e.setAttribute('data-ti44q', String(i)) : tgt(e).setAttribute('data-ti44o', i + '_' + j));
    const on = g.els.map(e => e.getAttribute('aria-checked') === 'true' || !!e.checked);
    out.push({ i, kind, q: q.slice(0, 300), opts: opts.map(o => o.slice(0, 120)), on });
  });
  return JSON.stringify(out); })()`;
const TI44_PT_JS = sel => `(() => { ${TI32_PT} const e = document.querySelector(${JSON.stringify(sel)}); return e ? pt(e) : ''; })()`;
const TI44_SYS = 'Bạn đang điền các câu hỏi của quản trị viên khi xin tham gia một nhóm Facebook, thay cho chủ tài khoản.\n' +
  '- Trả lời như một người thật đang quan tâm đúng chủ đề của nhóm (đọc tên nhóm để hiểu chủ đề). Ngắn gọn 1–2 câu, tự nhiên, lịch sự, tiếng Việt có dấu.\n' +
  '- Dựa vào "gợi ý của chủ tài khoản" nếu có. KHÔNG bịa thông tin cá nhân cụ thể (tên thật, công ty, địa chỉ, giấy tờ).\n' +
  '- Câu hỏi xin số điện thoại, email, Zalo hay thông tin liên lạc: để trống (không trả lời).\n' +
  '- Câu không thể trả lời bằng chữ (gửi ảnh, mã giới thiệu, link...): để trống.\n' +
  '- Câu chọn đáp án: chọn đáp án hợp lý nhất cho người muốn vào nhóm đúng chủ đề (radio chọn 1, check chọn 1 hoặc vài). Câu đồng ý nội quy: chọn đồng ý.\n' +
  'CHỈ trả về JSON: {"answers":[{"i":0,"text":"..."},{"i":1,"pick":[0]}]} — câu để trống thì bỏ qua, không ghi.';
// AI trả lời: trả về Map i -> {text} | {pick}; lỗi -> null
async function ti44Ask(qs, groupName, hint) {
  try {
    const fn = typeof easyRoute === 'function' && easyRoute() ? callEasy : callBrain;
    const user = 'Tên nhóm: ' + (groupName || '?') + '\nGợi ý của chủ tài khoản: ' + (hint || '(không có)') + '\nCác câu hỏi:\n' +
      JSON.stringify(qs.map(q => ({ i: q.i, loai: q.kind === 'text' ? 'tự trả lời' : q.kind === 'radio' ? 'chọn 1' : q.kind === 'rules' ? 'đồng ý nội quy' : 'chọn nhiều', cau_hoi: q.q, lua_chon: q.opts })));
    const out = String(await fn([{ role: 'system', content: TI44_SYS }, { role: 'user', content: user }], { temperature: 0.6, max_tokens: 900 }) || '');
    const m = out.match(/\{[\s\S]*\}/); if (!m) return null;
    const a = JSON.parse(m[0]); if (!a || !Array.isArray(a.answers)) return null;
    const mp = new Map(); for (const x of a.answers) if (x && Number.isInteger(+x.i)) mp.set(+x.i, x); return mp;
  } catch (e) { if (typeof isStopped === 'function' && isStopped(e)) throw e; addLog('tienich', 'AI trả lời câu hỏi tham gia nhóm lỗi (' + e.message + '): dùng ô gợi ý của anh.'); return null; }
}
// điền + gửi bảng câu hỏi đang mở trong tab; trả về '' nếu không có bảng câu hỏi
async function ti44Answer(acct, tab, g) {
  const c = ti32().grp, hint = String(c.answer || '').trim();
  let qs = []; try { qs = JSON.parse(await tabEval71(acct, tab, TI44_QREAD_JS) || '[]'); } catch (e) { qs = []; }
  if (!qs.length) return '';
  const ask = qs.filter(q => q.kind !== 'rules' && !(q.kind === 'text' && TI44_CONTACT_RE.test(q.q)));
  const ai = ask.length ? await ti44Ask(ask, g.name, hint) : new Map();
  const lines = [];
  for (const q of qs) {
    if (ti32Stop) break;
    if (q.kind === 'rules') { if (!q.on[0] && await ti32Click(acct, tab, TI44_PT_JS('[data-ti44o="' + q.i + '_0"]'))) await ti32Sleep(500, 900); lines.push('☑ ' + (q.opts[0] || q.q || 'đồng ý nội quy')); continue; }
    if (q.kind === 'text') {
      if (TI44_CONTACT_RE.test(q.q)) { lines.push('• ' + q.q + ' → (để trống: không đưa thông tin liên lạc)'); continue; }
      const a = ai && ai.get(q.i); const txt = String((a && a.text) || (ai ? '' : hint)).trim();
      if (!txt) { lines.push('• ' + q.q + ' → (để trống)'); continue; }
      if (await ti32Click(acct, tab, TI44_PT_JS('[data-ti44q="' + q.i + '"]'))) { await tabTypeHuman71(acct, tab, macro32(txt, {})); await ti32Sleep(700, 1300); lines.push('• ' + q.q + ' → ' + txt); }
      else lines.push('• ' + q.q + ' → (không bấm được vào ô trả lời)');
      continue;
    }
    const a = ai && ai.get(q.i); let pick = (a && Array.isArray(a.pick) ? a.pick : []).map(Number).filter(j => j >= 0 && j < q.opts.length);
    if (q.kind === 'radio') pick = pick.slice(0, 1);
    if (!pick.length) { lines.push('• ' + q.q + ' → (chưa chọn' + (ai ? '' : ': AI lỗi') + ')'); continue; }
    for (const j of pick) { if (q.on[j]) continue; await ti32Click(acct, tab, TI44_PT_JS('[data-ti44o="' + q.i + '_' + j + '"]')); await ti32Sleep(500, 900); }
    lines.push('• ' + q.q + ' → ' + pick.map(j => q.opts[j]).join(' / '));
  }
  await ti32Sleep(800, 1500);
  const sent = await ti32Click(acct, tab, TI32_SUBMIT_JS);
  if (sent) await ti32Sleep(2000, 3000);
  addLog('tienich', 'Câu hỏi tham gia nhóm ' + (g.name || g.slug) + (sent ? ' — đã gửi' : ' — CHƯA gửi được (nút Gửi đang khóa: còn câu bắt buộc chưa trả lời)') + ':\n' + lines.join('\n'));
  return sent ? 'sent' : 'locked';
}
