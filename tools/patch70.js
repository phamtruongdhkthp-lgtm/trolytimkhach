// fix70 (anh chốt 06/11): mục 7 — ô giờ thông minh như Đăng bài (gõ 8 = 08:00, 830 = 08:30, ↑/↓ ±15 phút, nút chọn nhanh) + thanh tiến trình MÀU ĐỎ
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 100)); s = s.split(a).join(b); };

// 1) ô giờ: dùng t590Html (cùng bộ chuẩn hóa / phím ↑↓ của Đăng bài) + nút chọn nhanh
rep("'<span class=\"ti32g\">' + ti32Field('gcmt.from', 'Khung giờ từ', 'text', 60) + ti32Field('gcmt.to', 'đến', 'text', 60) + '</span>' +",
  "'<span class=\"ti32g\"><span>Khung giờ từ</span>' + t590Html('data-ti32f=\"gcmt.from\" style=\"width:70px\"', gm.from) + '<span>đến</span>' + t590Html('data-ti32f=\"gcmt.to\" style=\"width:70px\"', gm.to) + '</span>' +\n" +
  "      '<span class=\"ti32g\">' + [['07:00', '22:00', 'Cả ngày'], ['08:00', '11:30', 'Sáng'], ['13:30', '17:30', 'Chiều'], ['19:00', '22:00', 'Tối']].map(([a, b, n]) => '<button type=\"button\" class=\"btn sm\" style=\"width:auto;margin:0\" data-gc70preset=\"' + a + '-' + b + '\" title=\"' + a + '–' + b + '\">' + n + ' <span style=\"opacity:.6;font-size:11px\">' + a + '–' + b + '</span></button>').join('') + '</span>' +\n" +
  "      '<div class=\"hint\" style=\"flex-basis:100%;margin:-4px 0 0\">⌨ Giờ 24h: gõ 8 = 08:00 · 830 = 08:30 · 2158 = 21:58 · phím ↑/↓ cộng trừ 15 phút · hoặc bấm nút chọn nhanh.</div>' +");
// nút chọn nhanh: đặt 2 ô + lưu ngay
rep("  if (k === 'gcmt') { gc68Start()", "  if (k === 'gcmt') { gc68Start()");   // neo kiểm tra tồn tại
rep("document.addEventListener('click', e => {\n  const b = e.target && e.target.closest && e.target.closest('[data-ti32run]'); if (!b) return; e.preventDefault();",
  "document.addEventListener('click', e => {\n  const gp70 = e.target && e.target.closest && e.target.closest('[data-gc70preset]');   // bản 5.90 fix70: nút chọn nhanh khung giờ mục 7\n" +
  "  if (gp70) { e.preventDefault(); const [a, b2] = gp70.dataset.gc70preset.split('-'), g = ti32().gcmt; g.from = a; g.to = b2; save(); renderTi32(); toast('Khung giờ bình luận: ' + a + ' – ' + b2 + '.'); return; }\n" +
  "  const b = e.target && e.target.closest && e.target.closest('[data-ti32run]'); if (!b) return; e.preventDefault();");
// ô giờ sai dạng: không lưu, giữ giờ cũ
rep("  const p = t.dataset.ti32f; if (!p) return; const [a, b] = p.split('.');",
  "  const p = t.dataset.ti32f; if (!p) return; const [a, b] = p.split('.');\n" +
  "  if (t.classList && t.classList.contains('t590')) { const v70 = normT590(t.value); if (v70 === null) { toast('Giờ chưa đúng dạng (vd 8, 830, 21:30) — giữ giờ cũ.'); return; } c[a][b] = v70; save(); try { renderTi32(); } catch (er) {} return; }   // bản 5.90 fix70");

// 2) thanh tiến trình đỏ
rep("const gc69Run = new Set();", "const gc69Run = new Set();\n" +
  "// bản 5.90 fix70 (anh chốt): thanh tiến trình MÀU ĐỎ cho Tự bình luận vào bài nhóm — 1 thanh / tài khoản, ⏸/▶ tạm dừng, ■ dừng hẳn\n" +
  "const gc70Progs = {};\n" +
  "function gc70P(acct, patch) { const p = gc70Progs[acct]; if (!p) return; Object.assign(p, patch || {}); try { renderProgStack83(); } catch (e) {} }\n" +
  "function progGcBars70() { return Object.values(gc70Progs).map(p => ({ paused: ti50Pause.has(ti51K('gcmt', p.acct)), kind: 'gcmt', id: p.acct, title: 'Bình luận nhóm · ' + accName(p.acct), dn: p.n || 0, total: p.total || 1, pct: Math.min(100, Math.round((p.n || 0) * 100 / (p.total || 1))), next: p.msg || '', started: p.started })); }");
rep("  const say = t => ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': ' + t);",
  "  const say = t => { ti32Say('<b>Bình luận vào bài nhóm</b> · ' + esc(accName(acct)) + ': ' + t); gc70P(acct, { n: done, msg: String(t).replace(/<[^>]+>/g, '') }); };\n" +
  "  gc70Progs[acct] = { acct, n: 0, total: job.n, msg: 'Đang mở nhóm...', started: Date.now() }; gc70P(acct);\n  try {");
rep("  if (!groups.length && done < job.n && !endMsg) endMsg = 'các nhóm đã hết bài chưa bình luận';\n  return 'đã bình luận ' + done + '/' + job.n + (skip ? ', bỏ qua ' + skip + ' bài' : '') + (endMsg ? ' — ' + endMsg : '');\n}",
  "  if (!groups.length && done < job.n && !endMsg) endMsg = 'các nhóm đã hết bài chưa bình luận';\n  return 'đã bình luận ' + done + '/' + job.n + (skip ? ', bỏ qua ' + skip + ' bài' : '') + (endMsg ? ' — ' + endMsg : '');\n  } finally { delete gc70Progs[acct]; try { renderProgStack83(); } catch (e) {} }\n}");
rep("bars = progPostBars83().concat(progScanBars83(), typeof progFriendBars41 === 'function' ? progFriendBars41() : [], typeof progJoinBars45 === 'function' ? progJoinBars45() : [])",
  "bars = progPostBars83().concat(progScanBars83(), typeof progFriendBars41 === 'function' ? progFriendBars41() : [], typeof progJoinBars45 === 'function' ? progJoinBars45() : [], typeof progGcBars70 === 'function' ? progGcBars70() : [])");
rep("const sub = b.kind === 'join' ?", "const sub = b.kind === 'gcmt' ? (b.dn + '/' + b.total + ' bình luận' + (b.next ? ' · ' + b.next : '')) : b.kind === 'join' ?");
rep("const pausable = b.kind === 'friend' || b.kind === 'join',", "const pausable = b.kind === 'friend' || b.kind === 'join' || b.kind === 'gcmt',");
rep("if (parts[0] === 'friend' || parts[0] === 'join') { const a49 = parts[1];", "if (parts[0] === 'friend' || parts[0] === 'join' || parts[0] === 'gcmt') { const a49 = parts[1]; if (parts[0] === 'gcmt') gc70P(a49, { msg: 'Đang dừng...' });");
// CSS đỏ (cùng kiểu thanh Kết bạn / Tham gia nhóm)
rep("/* bản 5.90 fix50 (anh chốt mẫu 2B, mỏng nhất)",
  "/* bản 5.90 fix70 (anh chốt): thanh Tự bình luận vào bài nhóm màu ĐỎ, cùng kiểu với các thanh khác */\n" +
  "#gProgStack .prog83.gcmt{border:1px solid #ef4444;background:#2a0b0b}\n" +
  "#gProgStack .prog83.gcmt .gp-txt{color:#ffd4d4}\n" +
  "#gProgStack .prog83.gcmt .gp-pct{color:#ff6b6b}\n" +
  "#gProgStack .prog83.gcmt .gp-track{background:#3a1010}\n" +
  "#gProgStack .prog83.gcmt .gp-track::after{background:linear-gradient(90deg,transparent,rgba(255,90,90,.95),transparent)}\n" +
  "#gProgStack .prog83.gcmt .gp-fill{background:linear-gradient(90deg,#b91c1c,#ef4444,#fca5a5)}\n" +
  "/* bản 5.90 fix50 (anh chốt mẫu 2B, mỏng nhất)");
fs.writeFileSync(f, s);
console.log('ok');
