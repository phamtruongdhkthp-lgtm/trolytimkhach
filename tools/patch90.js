// fix90 (anh nhắc 06/11): ô tài khoản ChatGPT luôn hiện EMAIL (2 ô "Tài khoản 4", "Tài khoản 36": OpenAI trả hạn mức không kèm email ->
// lấy email trong thông tin đăng nhập trên máy qua /api/codex/emails), xếp theo thứ tự chữ cái, Gmail đăng nhập ở 2 ô thì đánh dấu ⚠ trùng.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("    return { a, idx, c, i, st, left, kind, tip, mail: i.email || '', label: i.email || a.name || a.id }; });",
  "    const mail = i.email || i.authEmail90 || '';   // bản 5.90 fix90: OpenAI không trả email thì lấy email trong thông tin đăng nhập trên máy\n" +
  "    return { a, idx, c, i, st, left, kind, tip, mail, label: mail || a.name || a.id }; });");
// lưới: xếp theo chữ cái + đánh dấu trùng
rep("  const show = ai89All ? R : R.slice(0, 12);",
  "  const cnt90 = {}; R.forEach(r => { const k = r.mail.toLowerCase(); if (k) cnt90[k] = (cnt90[k] || 0) + 1; });\n" +
  "  const S90 = R.slice().sort((x, y) => x.label.toLowerCase().localeCompare(y.label.toLowerCase(), 'vi'));   // bản 5.90 fix90: thứ tự chữ cái\n" +
  "  const show = ai89All ? S90 : S90.slice(0, 12);\n" +
  "  try { ai90Mail(R); } catch (e) {}");
rep("'<div class=\"ai89acc' + (act && r.a.id === act.a.id ? ' on' : '') + (ai89Sel === r.a.id ? ' sel' : '') + '\" data-ai89acc=\"' + esc(r.a.id) + '\" title=\"' + esc((r.mail || r.a.name) + (r.mail && r.a.name ? ' (' + r.a.name + ')' : '') + ' · ' + r.tip) + '\">' +\n" +
  "    '<div class=\"ai89t\"><i class=\"ai89dot\" style=\"background:' + ai89Col(r.kind) + '\"></i><span>' + esc(r.label) + '</span></div>' +",
  "'<div class=\"ai89acc' + (act && r.a.id === act.a.id ? ' on' : '') + (ai89Sel === r.a.id ? ' sel' : '') + (r.mail && cnt90[r.mail.toLowerCase()] > 1 ? ' dup' : '') + '\" data-ai89acc=\"' + esc(r.a.id) + '\" title=\"' + esc((r.mail || r.a.name) + (r.mail && r.a.name && r.a.name !== r.mail ? ' (' + r.a.name + ')' : '') + ' · ' + r.tip + (r.mail && cnt90[r.mail.toLowerCase()] > 1 ? ' · ⚠ Gmail này đang đăng nhập ở ' + cnt90[r.mail.toLowerCase()] + ' ô: dùng chung 1 hạn mức, nên xóa bớt 1 ô' : '')) + '\">' +\n" +
  "    '<div class=\"ai89t\"><i class=\"ai89dot\" style=\"background:' + ai89Col(r.kind) + '\"></i><span>' + (r.mail && cnt90[r.mail.toLowerCase()] > 1 ? '⚠ ' : '') + esc(r.label) + '</span></div>' +");
// đọc email từ máy: lần đầu mở trang + sau mỗi lần làm mới hạn mức (tối đa 1 lần / 60 giây)
rep("const ai89Col = k =>",
  "let ai90At = 0, ai90Busy = false;\n" +
  "function ai90Mail(R, force) {\n" +
  "  if (ai90Busy || (!force && Date.now() - ai90At < 60000) || typeof DESKTOP === 'undefined' || !DESKTOP) return;\n" +
  "  ai90Busy = true; ai90At = Date.now();\n" +
  "  api('/api/codex/emails', R.map(r => r.a.id).join(',')).then(r => { if (!r || !r.ok || !r.emails) return; const I = gptInfo48(); let ch = false;\n" +
  "    for (const [id, em] of Object.entries(r.emails)) { const i = (I[id] = I[id] || {}); if (em && i.authEmail90 !== em) { i.authEmail90 = em; ch = true; } }\n" +
  "    if (ch) { save(); renderAi89(); } }).catch(() => {}).finally(() => { ai90Busy = false; });\n" +
  "}\n" +
  "const ai89Col = k =>");
rep("{ const rc89 = renderCodexAccts;", "{ const ra90 = readAllLimits48; readAllLimits48 = async function () { const r = await ra90.apply(this, arguments); try { ai90Mail(ai89Rows(), true); } catch (e) {} return r; }; }\n{ const rc89 = renderCodexAccts;");
// tên trong bảng chi tiết + thông báo cũng dùng email
rep(".ai89acc.sel{outline:2px solid #14b8a6;outline-offset:1px}",
  ".ai89acc.sel{outline:2px solid #14b8a6;outline-offset:1px}.ai89acc.dup{border-color:#f59e0b;border-style:dashed}.ai89acc.dup .ai89t span{color:#fbbf24}");
fs.writeFileSync(f, s);
console.log('ok');
