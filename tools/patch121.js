// fix121: Viết bài từ Google — lần chạy 12/11 06:20 (fix120): bấm chuột vẫn không ăn trong cửa sổ đăng bài của tài khoản
// (mở bảng đối tượng phải dùng JS; chọn Công khai không được; rồi ô soạn không nhận chữ vì cú bấm chuột vào ô soạn không đặt được con trỏ).
// Tiện ích 8 bỏ hẳn phụ thuộc vào bấm chuột: đặt con trỏ vào ô soạn bằng JS, chọn đối tượng bằng bấm thẳng vào phần tử, không được thì quay về
// khung soạn để vẫn đăng; ghi lại phần tử đang đè lên nút Đăng (để biết vì sao chuột không ăn) + mẫu trang khi đổi Công khai không được.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) gõ chữ: sau cú bấm chuột vào ô soạn, đặt con trỏ bằng JS (chỉ lượt tiện ích 8)
rep("      const [x, y] = JSON.parse(pt); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(600);\n      if (attempt === 0 || await ev(EDITOR_HAS_JS(first)) === 'empty') {",
  "      const [x, y] = JSON.parse(pt); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(600);\n" +
  "      if (run.w115) { const fc121 = await ev(W115_FOCUS_JS).catch(e => 'lỗi ' + e.message); if (fc121 !== 'ok') addLog('dangbai', 'Viết bài từ Google: đặt con trỏ vào ô soạn bằng JS: ' + fc121, true); await sleep(400); }   // bản 5.90 fix121\n" +
  "      if (attempt === 0 || await ev(EDITOR_HAS_JS(first)) === 'empty') {");

// 2) đối tượng: hàm mới, bấm thẳng phần tử; hàm cũ đổi tên (không dùng)
rep('async function w115Public(ev, P) {', 'async function w115PublicOld120(ev, P) {');
rep('    if (run.w115) await w115Public(ev, P);', '    if (run.w115) await w115Public(ev, P, acct);');

// 3) nút Đăng: 6 giây sau còn mở thì ghi phần tử đang đè lên nút
rep("      if (run.w115 && !gone && s === 5) { const f120 = await diagMain590(acct); if (f120) addLog('dangbai', 'Viết bài từ Google: 6 giây sau khi bấm Đăng khung soạn vẫn mở — mẫu trang: ' + f120, true); }",
  "      if (run.w115 && !gone && s === 5) { const bb = JSON.parse(await ev(POST_BTN_JS).catch(() => '{}') || '{}'); const cv = bb.x ? await ev(W115_COVER_JS(bb.x, bb.y)).catch(e => 'lỗi ' + e.message) : 'không thấy nút'; const f120 = await diagMain590(acct); addLog('dangbai', 'Viết bài từ Google: 6 giây sau khi bấm Đăng khung soạn vẫn mở · tại nút Đăng: ' + cv + (f120 ? ' · mẫu trang: ' + f120 : ''), true); }   // bản 5.90 fix121");

const MAIN = String.raw`
// ===== bản 5.90 fix121: tiện ích 8 không dựa vào bấm chuột trong khung soạn =====
const W115_FOCUS_JS = ` + '`' + String.raw`(() => { const root = document.querySelector('[data-tlk-composer]'); const e = root && (root.querySelector('[contenteditable="true"][role="textbox"]') || root.querySelector('[contenteditable="true"]')); if (!e) return 'noeditor';
  e.focus(); try { const sel = getSelection(), r = document.createRange(); r.selectNodeContents(e); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); } catch (x) { /* bỏ qua */ }
  return (document.activeElement === e || e.contains(document.activeElement)) ? 'ok' : 'nofocus'; })()` + '`' + String.raw`;
const W115_COVER_JS = (x, y) => ` + '`' + String.raw`(() => { const el = document.elementFromPoint(` + '${Math.round(x)}, ${Math.round(y)}' + String.raw`); if (!el) return 'không có phần tử (ngoài khung nhìn ' + innerWidth + 'x' + innerHeight + ')';
  const root = document.querySelector('[data-tlk-composer]'); const lab = (el.closest('[aria-label]') || {}).getAttribute ? el.closest('[aria-label]').getAttribute('aria-label') : '';
  return (root && root.contains(el) ? 'trong khung soạn' : 'BỊ ĐÈ bởi phần tử ngoài khung soạn') + ' <' + el.tagName.toLowerCase() + '> ' + String(lab || (el.innerText || '')).replace(/[ ]+/g, ' ').slice(0, 60) + ' · khung nhìn ' + innerWidth + 'x' + innerHeight; })()` + '`' + String.raw`;
// mở bảng đối tượng / chọn "Công khai" / bấm Xong — bấm thẳng vào phần tử (không qua toạ độ)
const W115_AUD_OPEN_JS = ` + '`' + String.raw`(() => { const root = document.querySelector('[data-tlk-composer]') || document; const NL = String.fromCharCode(10);
  const RE = /^(Công khai|Bạn bè|Chỉ mình tôi|Bạn bè ngoại trừ|Bạn bè cụ thể|Tùy chỉnh|Public|Friends|Only me|Friends except|Specific friends|Custom)$/i;
  const b = [...root.querySelectorAll('[role="button"],[aria-label]')].find(x => { const l = (x.getAttribute('aria-label') || '').trim(), t = (x.innerText || '').trim().split(NL)[0].trim(); return /quyền riêng tư|privacy|đối tượng|audience/i.test(l) || RE.test(t); });
  if (!b) return 'none'; b.click(); return 'clicked'; })()` + '`' + String.raw`;
const W115_AUD_PICK2_JS = ` + '`' + String.raw`(() => { const NL = String.fromCharCode(10), dl = [...document.querySelectorAll('[role="dialog"]')];
  for (let i = dl.length - 1; i >= 0; i--) { const cand = [...dl[i].querySelectorAll('[role="radio"],[role="option"],[role="menuitemradio"],[role="listitem"],[role="button"],label')].filter(x => /^(Công khai|Public)$/i.test((x.innerText || '').trim().split(NL)[0].trim()));
    const o = cand.find(x => /radio|option/.test(x.getAttribute('role') || '')) || cand[0];
    if (o) { const inp = o.querySelector('input[type="radio"]'); (inp || o).click(); if (inp && o !== inp) o.click(); return 'clicked:' + (o.getAttribute('role') || o.tagName.toLowerCase()) + ':' + (o.getAttribute('aria-checked') || ''); } }
  return 'none'; })()` + '`' + String.raw`;
const W115_AUD_DONE2_JS = ` + '`' + String.raw`(() => { const dl = [...document.querySelectorAll('[role="dialog"]')];
  for (let i = dl.length - 1; i >= 0; i--) { const b = [...dl[i].querySelectorAll('[role="button"],button')].find(x => /^(Xong|Done|Lưu|Save)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim()) && x.getAttribute('aria-disabled') !== 'true'); if (b) { b.click(); return 'clicked'; } }
  return 'none'; })()` + '`' + String.raw`;
const W115_AUD_BACK_JS = ` + '`' + String.raw`(() => { const dl = [...document.querySelectorAll('[role="dialog"]')];
  for (let i = dl.length - 1; i >= 0; i--) { const b = [...dl[i].querySelectorAll('[role="button"][aria-label],button[aria-label]')].find(x => /^(Quay lại|Back|Trở lại)$/i.test((x.getAttribute('aria-label') || '').trim())); if (b) { b.click(); return 'clicked'; } }
  return 'none'; })()` + '`' + String.raw`;
async function w115Public(ev, P, acct) {
  try {
    let a = JSON.parse(await ev(W115_AUD_JS) || '{}');
    if (a.st === 'public') { addLog('dangbai', 'Đối tượng bài: Công khai.', true); return; }
    if (a.st !== 'other') { addLog('dangbai', '⚠ Không thấy nút chọn đối tượng trong khung soạn — bài đăng theo đối tượng Facebook đang nhớ.', true); return; }
    const op = await ev(W115_AUD_OPEN_JS).catch(e => 'lỗi ' + e.message); await sleep(2000);
    let pk = 'none'; for (let s = 0; s < 6 && !/^clicked/.test(pk); s++) { pk = await ev(W115_AUD_PICK2_JS).catch(e => 'lỗi ' + e.message); if (!/^clicked/.test(pk)) await sleep(800); }
    await sleep(1200);
    const dn = await ev(W115_AUD_DONE2_JS).catch(e => 'lỗi ' + e.message); await sleep(1500);
    // còn kẹt ở bảng đối tượng (không thấy ô soạn) thì quay lại khung soạn để vẫn đăng được
    let ed = await ev(EDITOR_POINT_JS).catch(() => '');
    if (!ed) { await ev(W115_AUD_BACK_JS).catch(() => ''); await sleep(1500); ed = await ev(EDITOR_POINT_JS).catch(() => ''); }
    if (!ed) { await ev(COMPOSER_ROOT_JS).catch(() => ''); ed = await ev(EDITOR_POINT_JS).catch(() => ''); }
    a = JSON.parse(await ev(W115_AUD_JS).catch(() => '{}') || '{}');
    if (a.st === 'public') { addLog('dangbai', 'Đã đổi đối tượng bài sang Công khai.', true); return; }
    const fd = await diagMain590(acct);
    addLog('dangbai', '⚠ Chưa đổi được đối tượng bài sang Công khai (mở bảng: ' + op + ' · chọn: ' + pk + ' · Xong: ' + dn + ' · đang: ' + (a.lab || 'không rõ') + (ed ? '' : ' · KHÔNG còn thấy ô soạn') + ')' + (fd ? ' — mẫu trang: ' + fd : '') + ' — bài vẫn đăng, anh kiểm tra giúp.');
  } catch (e) { if (isStopped(e)) throw e; addLog('dangbai', '⚠ Lỗi khi chọn đối tượng Công khai: ' + e.message + ' — bài vẫn đăng.', true); }
}
`;
rep('async function w115Load(tab, ms) {', MAIN + '\nasync function w115Load(tab, ms) {');
rep('(bản 5.90 fix120)\\n', '(bản 5.90 fix121)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix121');
