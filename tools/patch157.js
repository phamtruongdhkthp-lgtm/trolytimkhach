// fix157 (anh 19/11): Up bình luận NHẦM bài người khác — link bài mở thành cửa sổ nổi đè lên Bảng feed, script Up lấy nút/ô bình luận
// đầu tiên của CẢ TRANG (bài trên bảng tin phía sau). Giờ mọi bước Up / Đẩy bài chỉ làm trong KHUNG BÀI: cửa sổ nổi chứa bài,
// không có thì [role=main] (nhưng [role=main] là bảng tin có [role=feed] thì KHÔNG làm). Không thấy ô trong khung -> bỏ lượt, lưu mẫu trang.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

const ROOT = "const R157 = (() => { const big = e => { const r = e.getBoundingClientRect(); return r.width > 300 && r.height > 200; };\n" +
  "    const ds = [...document.querySelectorAll('[role=\"dialog\"]')].filter(d => big(d) && !d.closest('[data-tlk-hid63]') && (d.querySelector('[role=\"article\"],[contenteditable=\"true\"]') || /^(Bài viết của|Bài viết|.{1,80}'s post)/i.test(((d.getAttribute('aria-label') || '') + ' ' + (d.innerText || '').slice(0, 100)).trim())));\n" +
  "    if (ds.length) return ds[ds.length - 1];\n" +
  "    const m = document.querySelector('[role=\"main\"]'); if (!m || m.querySelector('[role=\"feed\"]')) return null;   // bảng tin: không phải trang 1 bài\n" +
  "    return m; })();";

const NEW = "// ===== bản 5.90 fix157: các script Up / Đẩy bài CHỈ làm trong khung bài (R157) — không bao giờ bình luận ra bài trên bảng tin phía sau =====\n" +
  "const UP_ROOT157 = `" + ROOT + "`;\n" +
  "const BUMP_FOCUS157 = `(() => { ${UP_ROOT157} if (!R157) return 'nobox'; const RE = /Viết bình luận|Bình luận dưới tên|Bình luận công khai|Write a comment|Comment as|Write a public comment/i;\n" +
  "  const vis = b => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; };\n" +
  "  const boxes = [...R157.querySelectorAll('[contenteditable=\"true\"]')].filter(b => vis(b));\n" +
  "  let box = boxes.find(b => RE.test((b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('aria-placeholder') || ''))) || boxes[0] || null;\n" +
  "  if (box) { box.scrollIntoView({ block: 'center' }); box.click(); box.focus(); const a = document.activeElement; return (a === box || box.contains(a)) && R157.contains(a) ? 'ok' : 'nofocus'; }\n" +
  "  const btn = [...R157.querySelectorAll('[role=\"button\"]')].filter(vis).find(x => /^(Viết bình luận|Bình luận|Comment)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim()) || /^(Bình luận về bài viết|Viết bình luận|Comment on|Leave a comment)/i.test((x.getAttribute('aria-label') || '').trim()));\n" +
  "  if (btn) { btn.scrollIntoView({ block: 'center' }); btn.click(); return 'clicked'; }\n" +
  "  return 'nobox'; })()`;\n" +
  "const BUMP_VERIFY157 = text => `(() => { ${UP_ROOT157} if (!R157) return 'missing'; const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim();\n" +
  "  const T = nz(${JSON.stringify((text || '').slice(0, 50))});\n" +
  "  const box = [...R157.querySelectorAll('[contenteditable=\"true\"]')].some(b => nz(b.innerText).includes(T));\n" +
  "  const shown = [...R157.querySelectorAll('div[role=\"article\"]')].some(a => nz(a.innerText).includes(T));\n" +
  "  return shown && !box ? 'ok' : box ? 'still-in-box' : 'missing'; })()`;\n" +
  "const BUMP_SUBMIT157 = text => `(() => { ${UP_ROOT157} if (!R157) return 'nobox'; const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim();\n" +
  "  const T = nz(${JSON.stringify(((text || '').split('\\n').filter(Boolean)[0] || '').slice(0, 40))});\n" +
  "  const ae = document.activeElement && document.activeElement.isContentEditable && R157.contains(document.activeElement) ? document.activeElement : null;\n" +
  "  const box = [...R157.querySelectorAll('[contenteditable=\"true\"]')].find(b => T && nz(b.innerText).includes(T)) || ae;\n" +
  "  if (!box) return 'nobox';\n" +
  "  const RE = /^(Bình luận|Gửi|Gửi bình luận|Đăng|Trả lời|Comment|Post|Send|Reply|Submit)$/i;\n" +
  "  let el = box, btn = null;\n" +
  "  for (let k = 0; k < 9 && el && !btn && el !== R157; k++) { el = el.parentElement; if (!el) break;\n" +
  "    btn = [...el.querySelectorAll('[role=\"button\"],button')].find(b => !b.contains(box) && RE.test((b.getAttribute('aria-label') || '').trim()) && b.getAttribute('aria-disabled') !== 'true'); }\n" +
  "  if (!btn) { const x = document.getElementById('focused-state-composer-submit'); if (x && R157.contains(x)) btn = x.querySelector('[role=\"button\"]') || x; }\n" +
  "  if (!btn) return 'nobtn';\n" +
  "  btn.click(); return 'clicked'; })()`;\n" +
  "const BUMP_DUP157 = text => `(() => { ${UP_ROOT157} if (!R157) return 'unknown'; const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim();\n" +
  "  const T = nz(${JSON.stringify((text || '').slice(0, 40))}); if (!T) return 'unknown';\n" +
  "  const arts = [...R157.querySelectorAll('div[role=\"article\"]')]; if (!arts.length) return 'unknown';\n" +
  "  for (const a of arts) { let s = ''; a.querySelectorAll('div[dir=\"auto\"]').forEach(d => { if (d.closest('div[role=\"article\"]') === a) s += ' ' + d.innerText; }); if (nz(s).includes(T)) return 'found'; }\n" +
  "  return 'notfound'; })()`;\n" +
  "function cleanLink71(u) {";
rep('function cleanLink71(u) {', NEW);

// thay chỗ dùng ở Đẩy bài 5.71 + Up (theo bài) + Up (theo tài khoản); Bình luận nhóm (gcmt, bảng tin nhóm) giữ script cũ
{ const cut = s.indexOf('BUMP_VERIFY_JS(first69)'); if (cut < 0) throw new Error('gcmt marker');
  let a = s.slice(0, cut), b = s.slice(cut);
  const swap = (x, y, n) => { const c = a.split(x).length - 1; if (c !== n) throw new Error('swap ' + x + ' ' + c + '/' + n); a = a.split(x).join(y); };
  swap('tabEval71(acct, tab, BUMP_FOCUS_JS)', 'tabEval71(acct, tab, BUMP_FOCUS157)', 3);
  swap('tabEval71(acct, tab, BUMP_VERIFY_JS(', 'tabEval71(acct, tab, BUMP_VERIFY157(', 9);
  swap('tabEval71(acct, tab, BUMP_SUBMIT_JS(', 'tabEval71(acct, tab, BUMP_SUBMIT157(', 3);
  swap('tabEval71(acct, tab, BUMP_DUP_JS(', 'tabEval71(acct, tab, BUMP_DUP157(', 5);
  s = a + b; }
// Đẩy bài 5.71: bấm nút "Bình luận" xong mà chưa có ô thì KHÔNG gõ (trước chỉ chặn nobox/error)
rep("    if (f === 'nobox' || f === 'error') return bumpFail71(it, st, cfg, 'không thấy ô bình luận');",
  "    if (f !== 'ok' && f !== 'focused') return bumpFail71(it, st, cfg, 'không thấy ô bình luận trong khung bài (không bình luận ra ngoài để tránh nhầm bài)');   // bản 5.90 fix157");
// Up: lưu mẫu trang ghi rõ lý do
rep("st, 'không thấy ô bình luận' + (fd137 ?", "st, 'không thấy ô bình luận trong khung bài (không bình luận ra ngoài để tránh nhầm bài)' + (fd137 ?", 2);
// dọn câu up cũ: chỉ trong khung bài
rep("  document.querySelectorAll('div[dir=\"auto\"]').forEach(d => { const t = nz(d.innerText); if (!t || t === nw || !oldsN.includes(t) || !vis(d)) return;",
  "  ${UP_ROOT157} if (!R157) return JSON.stringify({ found: 0, texts: [] });   // bản 5.90 fix157: chỉ dọn trong khung bài\n  R157.querySelectorAll('div[dir=\"auto\"]').forEach(d => { const t = nz(d.innerText); if (!t || t === nw || !oldsN.includes(t) || !vis(d)) return;");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix157) Up bài / Đẩy bài: chỉ bình luận trong KHUNG BÀI của mình (cửa sổ bài hoặc trang 1 bài); trước đây link bài mở thành cửa sổ nổi đè lên bảng tin làm tool bình luận nhầm vào bài người khác phía sau. Không thấy ô bình luận trong khung bài thì bỏ lượt và lưu mẫu trang.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix156)' + '\\' + 'n', b = '(bản 5.90 fix157)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.156.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.156.0').join('5.90.157.0')); }
console.log('patch157 OK');
