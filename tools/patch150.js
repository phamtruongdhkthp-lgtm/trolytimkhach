// fix150 (anh 17/11, mục 49–53): thẻ cùng dãy hiện nối tiếp rõ; Nhật ký mỗi ngày 1 thẻ kính; mục lục Hồ sơ mỗi mục 1 thẻ; Kho bài mỗi bài 1 thẻ (bỏ khung gộp);
// Tổng quan: mọi số chạy từ 0, cột biểu đồ mọc từ đáy, thanh ngang chạy từ trái.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ---- danh sách thẻ chạy hiệu ứng: + hàng ngày Nhật ký, mục lục Hồ sơ
rep("const ANIM143_CARDS = '.ai89acc,", "const ANIM143_CARDS = '#logBody tr.log-day,.cd103nav a,.ai89acc,");
// ---- mục 49: thẻ cùng khung cha hiện NỐI TIẾP (cách nhau ≥ 170 ms theo thứ tự trên-trái -> dưới-phải)
rep("    if (start < now) { start = Math.max(now, st.late + 60); st.late = start; }\n",
  "    if (start < now) { start = Math.max(now, st.late + 60); st.late = start; }\n" +
  "    { const pk = c.parentElement, pv = st.chain.get(pk); if (pv !== undefined) start = Math.max(start, pv + 170); st.chain.set(pk, start); if (start > st.late) st.late = start; }   // bản 5.90 fix150\n");
rep("const st = { sec, done: new WeakSet(), sigs: new Map(), n: 0, t0: performance.now(), late: 0,", "const st = { sec, done: new WeakSet(), sigs: new Map(), chain: new Map(), n: 0, t0: performance.now(), late: 0,");
// ---- mục 53: số chạy từ 0 (cả số có ký hiệu trước như "▲ 100%"), cột đứng mọc từ đáy, thanh ngang chạy từ trái; không giới hạn 4 số / thẻ
rep("  const raw = (el.textContent || '').trim(); const m = raw.match(/^(\\d{1,3}(?:[.,]\\d{3})+|\\d+)(?:([.,])(\\d{1,2}))?(%?)$/);\n  if (!m) return;",
  "  const raw = (el.textContent || '').trim(); const m0 = raw.match(/^([^\\d]{0,4}?)(\\d{1,3}(?:[.,]\\d{3})+|\\d+)(?:([.,])(\\d{1,2}))?(%?)$/);   // bản 5.90 fix150: cho phép ký hiệu trước số (▲ ▼ ·)\n  if (!m0) return; const pre150 = m0[1]; const m = [m0[0], m0[2], m0[3], m0[4], m0[5]];");
rep("return i + (d ? (m[2] || ',') + d : '') + m[4]; };", "return pre150 + i + (d ? (m[2] || ',') + d : '') + m[4]; };");
rep("    let k = 0;\n    for (const el of c.querySelectorAll('b,strong,.num,[class*=\"val\"],[class*=\"big\"],h2,h3')) {\n      if (k >= 4) break; if (el.children.length || !/^[\\d.,%\\s]+$/.test(el.textContent || '')) continue;\n      if (parseFloat(getComputedStyle(el).fontSize) < 15) continue;\n      anim143Count(el, delay); k++;\n    }\n    let b = 0;\n    for (const el of c.querySelectorAll('[style*=\"width\"]')) {\n      if (b >= 4) break; if (!/width:\\s*[\\d.]+%/.test(el.getAttribute('style') || '')) continue;\n      const r = el.getBoundingClientRect(); if (!r.width || r.height > 14) continue;",
  "    let k = 0;   // bản 5.90 fix150: mọi số trong thẻ (Tổng quan: số to, ô nhỏ, %, ▲%), chỉ số thuộc chính thẻ này\n" +
  "    for (const el of c.querySelectorAll('b,strong,.num,[class*=\"val\"],[class*=\"big\"],h2,h3,.o98-d,.o98-tg')) {\n" +
  "      if (k >= 16) break; const tx = (el.textContent || '').trim(); if (el.children.length || !/\\d/.test(tx) || tx.length > 14) continue;\n" +
  "      if (el.closest(ANIM143_CARDS) !== c) continue;\n" +
  "      if (parseFloat(getComputedStyle(el).fontSize) < 10) continue;\n" +
  "      anim143Count(el, delay); k++;\n    }\n" +
  "    let h = 0;   // cột biểu đồ (chiều cao %) mọc dần từ đáy\n" +
  "    for (const el of c.querySelectorAll('[style*=\"height\"]')) {\n" +
  "      if (h >= 80) break; if (!/height:\\s*[\\d.]+%/.test(el.getAttribute('style') || '') || el.closest(ANIM143_CARDS) !== c) continue;\n" +
  "      el.animate([{ transform: 'scaleY(0)', transformOrigin: 'center bottom' }, { transform: 'scaleY(1)', transformOrigin: 'center bottom' }], { duration: 1300, delay: delay + 250 + h * 18, easing: ease, fill: 'backwards' }); h++;\n    }\n" +
  "    let b = 0;\n    for (const el of c.querySelectorAll('[style*=\"width\"]')) {\n      if (b >= 20) break; if (!/width:\\s*[\\d.]+%/.test(el.getAttribute('style') || '') || el.closest(ANIM143_CARDS) !== c) continue;\n      const r = el.getBoundingClientRect(); if (!r.width || r.height > 14) continue;");

// ---- CSS: Nhật ký mỗi ngày 1 thẻ kính; mục lục Hồ sơ mỗi mục 1 thẻ kính; Kho bài bỏ khung gộp
rep("const GROUP145 = '.cl73-list,", "const GROUP145 = '#logBody,.cl73-list,");
rep("    '.cl73-list>.cl73 .cl73-h{border-radius:12px!important}';",
  "    '.cl73-list>.cl73 .cl73-h{border-radius:12px!important}' +\n" +
  "    /* bản 5.90 fix150: Nhật ký — mỗi ngày 1 thẻ kính riêng */\n" +
  "    'table:has(#logBody){border-collapse:separate!important;border-spacing:0 10px!important}' +\n" +
  "    '#logBody tr.log-day td{background:rgba(16,26,48,.82)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border-top:1px solid var(--line2)!important;border-bottom:1px solid var(--line2)!important;padding:13px 14px!important;color:#e2e8f0}' +\n" +
  "    '#logBody tr.log-day td:first-child{border-left:4px solid #14b8a6!important;border-radius:12px 0 0 12px}#logBody tr.log-day td:last-child{border-right:1px solid var(--line2)!important;border-radius:0 12px 12px 0}' +\n" +
  "    'html.theme-light #logBody tr.log-day td{background:rgba(255,255,255,.92)!important;color:#334155}' +\n" +
  "    /* mục lục Hồ sơ sản phẩm — mỗi mục 1 thẻ kính riêng, thanh không còn nền chung */\n" +
  "    '.cd103nav{background:none!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding-left:0!important;padding-right:0!important;gap:8px!important}' +\n" +
  "    '.cd103nav a{background:rgba(16,26,48,.85)!important;border:1px solid var(--line2)!important;border-left:3px solid #14b8a6!important;border-radius:10px!important;padding:7px 12px!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.25)}' +\n" +
  "    'html.theme-light .cd103nav a{background:rgba(255,255,255,.95)!important}' +\n" +
  "    /* Kho bài viết — bỏ khung gộp 'Bài trong kho', mỗi bài 1 thẻ */\n" +
  "    'main .p41-box:has(.kho-card){background:none!important;border:0!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding-left:0!important;padding-right:0!important}' +\n" +
  "    'main .p41-box:has(.kho-card)::before,main .p41-box:has(.kho-card)::after{display:none!important}';");

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix150) Giao diện: các thẻ cùng dãy (thẻ tài khoản, ô tài khoản ChatGPT, mục lục Hồ sơ, thẻ bài trong kho, ngày trong Nhật ký) hiện nối tiếp rõ từng thẻ; Nhật ký mỗi ngày 1 thẻ kính; mục lục Hồ sơ mỗi mục 1 thẻ; Kho bài bỏ khung gộp; Tổng quan mọi số chạy từ 0, cột biểu đồ mọc dần.\\n' +\n  '- Mã PIN Messenger (mục");
{ const a = '(bản 5.90 fix149)' + '\\' + 'n', b = '(bản 5.90 fix150)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.149.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.149.0').join('5.90.150.0')); }
console.log('patch150 OK');
