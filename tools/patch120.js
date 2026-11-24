// fix120: Viết bài từ Google — lần chạy 12/11 05:17 + 05:19 (Phạm Trang):
//  1) AI trả JSON kèm chữ thừa -> "Unexpected non-whitespace character after JSON" -> w115J lấy đúng khối {...} đầu tiên (đếm ngoặc, bỏ qua chuỗi)
//  2) bấm chuột vào nút đối tượng + nút Đăng đều không ăn (gõ chữ + ảnh vẫn được) -> thêm bấm dự phòng bằng JS cho cả 2 (chỉ lượt của tiện ích 8),
//     cuộn nút Đăng vào giữa khung trước khi bấm, lưu mẫu trang sau 6 giây nếu khung soạn chưa đóng
//  3) bài có dấu ** (in đậm kiểu AI) + nguồn "https://kenh14.vn" -> bỏ ** / #, tên nguồn bỏ https://
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) JSON
rep("const w115J = raw => { try { return parseJ41(raw); } catch (e) { const r = fixJson103(raw); if (r) return r; throw e; } };",
  "// bản 5.90 fix120: AI hay viết thêm chữ / khối thứ 2 sau JSON -> lấy đúng khối {...} đầu tiên (đếm ngoặc, bỏ qua ngoặc nằm trong chuỗi)\n" +
  "function w115First(raw) { const t = String(raw || ''); const a = t.indexOf('{'); if (a < 0) return null; let d = 0, q = false, esc2 = false;\n" +
  "  for (let i = a; i < t.length; i++) { const ch = t[i]; if (q) { if (esc2) esc2 = false; else if (ch === '\\\\') esc2 = true; else if (ch === '\"') q = false; continue; }\n" +
  "    if (ch === '\"') q = true; else if (ch === '{') d++; else if (ch === '}') { d--; if (d === 0) return t.slice(a, i + 1); } }\n" +
  "  return null; }\n" +
  "const w115J = raw => { const one = w115First(raw); if (one) { try { return JSON.parse(one); } catch (e) { const r0 = fixJson103(one); if (r0) return r0; } } try { return parseJ41(raw); } catch (e) { const r = fixJson103(raw); if (r) return r; throw e; } };");

// 3) dọn chữ bài + tên nguồn
rep("  const sites = [...new Set(arts.map(a => a.site))], P0 = (typeof pf === 'function' && pf()) || {};",
  "  const sites = [...new Set(arts.map(a => w115Site(a.site)))], P0 = (typeof pf === 'function' && pf()) || {};");
rep("  const text = [title, String(j.phan_1).trim(), String(j.phan_2).trim(), String(j.phan_3).trim(), '📚 Nguồn: ' + sites.join(', '), tags.join(' ')].filter(Boolean).join('\\n\\n');",
  "  const cl = x => w115Clean(x);   // bản 5.90 fix120: bỏ ** / __ / # kiểu markdown (Facebook hiện nguyên dấu)\n" +
  "  const text = [title.replace(/[*_#`]+/g, '').trim(), cl(j.phan_1), cl(j.phan_2), cl(j.phan_3), '📚 Nguồn: ' + sites.join(', '), tags.join(' ')].filter(Boolean).join('\\n\\n');");
rep("const w115Nums = t =>",
  "const w115Clean = x => String(x || '').replace(/\\*\\*|__|`/g, '').replace(/^#{1,6}\\s*/gm, '').replace(/[ \\t]+\\n/g, '\\n').trim();\n" +
  "const w115Site = x => { let t = String(x || '').trim(); try { if (/^https?:[/][/]/i.test(t)) t = new URL(t).hostname; } catch (e) { /* giữ nguyên */ } return t.replace(/^www[.]/i, ''); };\n" +
  "const w115Nums = t =>");

// 2a) đối tượng Công khai: bấm chuột không mở được bảng -> bấm bằng JS; chọn "Công khai" / Xong cũng có đường JS
rep("const W115_AUD_PICK_JS = ",
  "const W115_AUD_CLICK_JS = `(() => { const root = document.querySelector('[data-tlk-composer]') || document; const b = [...root.querySelectorAll('[role=\"button\"][aria-label]')].find(x => /quyền riêng tư|privacy|đối tượng|audience/i.test(x.getAttribute('aria-label') || '')); if (!b) return 'none'; b.click(); return 'clicked'; })()`;   // bản 5.90 fix120\n" +
  "const W115_JSCLICK = js => '(() => { const v = ' + js + '; if (!v) return \"\"; const p = JSON.parse(v); const el = document.elementFromPoint(p[0], p[1]); const t = el && (el.closest(\\'[role=\"radio\"],[role=\"option\"],[role=\"menuitemradio\"],[role=\"button\"],label\\') || el); if (!t) return \"\"; t.click(); return \"clicked\"; })()';\n" +
  "const W115_AUD_PICK_JS = ");
rep("    await P('/api/cdp/mouse', a.x + ',' + a.y + ',click'); await sleep(1800);\n    let pt = ''; for (let s = 0; s < 6 && !pt; s++) { pt = await ev(W115_AUD_PICK_JS).catch(() => ''); if (!pt) await sleep(700); }\n    if (pt) { const [x, y] = JSON.parse(pt); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1200); }\n    const dn = await ev(W115_AUD_DONE_JS).catch(() => ''); if (dn) { const [x, y] = JSON.parse(dn); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1500); }\n    a = JSON.parse(await ev(W115_AUD_JS).catch(() => '{}') || '{}');",
  "    await P('/api/cdp/mouse', a.x + ',' + a.y + ',click'); await sleep(1800);\n    let pt = ''; for (let s = 0; s < 6 && !pt; s++) { pt = await ev(W115_AUD_PICK_JS).catch(() => ''); if (!pt) await sleep(700); }\n" +
  "    if (!pt) { await ev(W115_AUD_CLICK_JS).catch(() => ''); await sleep(1800); for (let s = 0; s < 6 && !pt; s++) { pt = await ev(W115_AUD_PICK_JS).catch(() => ''); if (!pt) await sleep(700); } if (pt) addLog('dangbai', 'Bấm chuột chưa mở được bảng đối tượng: đã mở bằng JS.', true); }   // bản 5.90 fix120\n" +
  "    if (pt) { const [x, y] = JSON.parse(pt); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1200); if (await ev(W115_AUD_PICK_JS).catch(() => '')) { await ev(W115_JSCLICK(W115_AUD_PICK_JS)).catch(() => ''); await sleep(1200); } }\n" +
  "    const dn = await ev(W115_AUD_DONE_JS).catch(() => ''); if (dn) { const [x, y] = JSON.parse(dn); await P('/api/cdp/mouse', x + ',' + y + ',click'); await sleep(1500); if (await ev(W115_AUD_DONE_JS).catch(() => '')) { await ev(W115_JSCLICK(W115_AUD_DONE_JS)).catch(() => ''); await sleep(1500); } }\n" +
  "    a = JSON.parse(await ev(W115_AUD_JS).catch(() => '{}') || '{}');");

// 2b) nút Đăng (chỉ lượt tiện ích 8): cuộn nút vào khung trước khi đọc toạ độ; bấm chuột không ăn thì bấm bằng JS (giống đường đăng tab, bản fix4)
rep("      const b = JSON.parse(await ev(POST_BTN_JS) || '{}');\n      if (b.state === 'enabled') { await sleep(safe59 ? 2000 + Math.random() * 3000 : 500 + Math.random() * 800); if (!live()) return { cancelled: true }; await P('/api/cdp/mouse', b.x + ',' + b.y + ',click'); clicked = true; break; }",
  "      if (run.w115) await ev(W115_BTN_INVIEW_JS).catch(() => '');   // bản 5.90 fix120\n" +
  "      const b = JSON.parse(await ev(POST_BTN_JS) || '{}');\n      if (b.state === 'enabled') { await sleep(safe59 ? 2000 + Math.random() * 3000 : 500 + Math.random() * 800); if (!live()) return { cancelled: true }; await P('/api/cdp/mouse', b.x + ',' + b.y + ',click'); clicked = true; break; }");
rep("    let gone = false; for (let s = 0; s < 45 && !gone; s++) { await sleep(1000); gone = await ev(COMPOSER_GONE_JS).catch(() => '') === 'gone'; postMsg41('<b>📣 Đăng bài</b>: chờ Facebook đăng xong (' + (s + 1) + ' giây)...'); }",
  "    let gone = false; for (let s = 0; s < 45 && !gone; s++) { await sleep(1000); gone = await ev(COMPOSER_GONE_JS).catch(() => '') === 'gone'; postMsg41('<b>📣 Đăng bài</b>: chờ Facebook đăng xong (' + (s + 1) + ' giây)...');\n" +
  "      // bản 5.90 fix120 (chỉ tiện ích 8): sau 8 giây khung soạn y nguyên (nút Đăng còn sáng, chữ còn đủ) = Facebook chưa nhận cú bấm chuột -> bấm 1 lần bằng JS; 6 giây đầu lưu mẫu trang để biết vì sao\n" +
  "      if (run.w115 && !gone && s === 5) { const f120 = await diagMain590(acct); if (f120) addLog('dangbai', 'Viết bài từ Google: 6 giây sau khi bấm Đăng khung soạn vẫn mở — mẫu trang: ' + f120, true); }\n" +
  "      if (run.w115 && !gone && s === 8) { const b2 = JSON.parse(await ev(POST_BTN_JS).catch(() => '{}') || '{}'); if (b2.state === 'enabled' && (!first || await ev(EDITOR_HAS_JS(first)).catch(() => '') === 'yes')) { const jc = await ev(POST_BTN_CLICK_JS).catch(() => ''); addLog('dangbai', 'Bấm chuột vào nút Đăng chưa thấy Facebook nhận (nút vẫn sáng, chữ vẫn đủ): đã bấm lại 1 lần bằng JS (kết quả: ' + (jc || 'lỗi') + ').'); } } }");
rep("const W115_AUD_JS = ",
  "const W115_BTN_INVIEW_JS = `(() => { const root = document.querySelector('[data-tlk-composer]'); if (!root) return 'noroot'; const b = [...root.querySelectorAll('[role=\"button\"]')].reverse().find(x => /^(đăng|post|đăng bài)$/i.test(((x.getAttribute('aria-label') || x.innerText) || '').trim())); if (!b) return 'none'; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return (r.top >= 0 && r.bottom <= innerHeight) ? 'in' : 'out'; })()`;   // bản 5.90 fix120\n" +
  "const W115_AUD_JS = ");
rep('(bản 5.90 fix119)\\n', '(bản 5.90 fix120)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix120');
