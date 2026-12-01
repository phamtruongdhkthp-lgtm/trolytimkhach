// fix172 (anh 01/12 "Làm mục 30"): khung cài đặt Nuôi tài khoản gọn lại.
// - 4 việc thành 4 thẻ (chuẩn ti74c), mỗi thẻ 1 công tắc + 1 ô chính: Lướt bảng tin (lần), Xem Reels (reel), Xem video (video), Nhận kết bạn (lời mời).
//   Tắt = đặt 0 như cũ (tool vốn bỏ phần có số 0), nhớ số cũ để bật lại.
// - Mức nhanh Nhẹ / Vừa / Mạnh (bảng tin, reels, video); sửa tay thì hiện "Tùy chỉnh".
// - Tự chạy: công tắc + "mỗi … phút" (chỉ hiện ô phút khi bật).
// - Tỉ lệ like và thời gian xem mỗi reel/video dồn vào "⚙ Nâng cao" thu gọn.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

const OLD_BODY = "card('1. Nuôi tài khoản', '<div class=\"ti103rows\">' +   // bản 5.90 fix103: xếp theo hàng, nhãn thẳng cột\n" +
  "      '<span class=\"ti103lab\">📰 Bảng tin</span><div class=\"ti103ctl\">' + ti32Field('nuoi.scroll', 'Lướt', 'text', 56, 'lần') + ti32Field('nuoi.likePct', 'Tỉ lệ like', 'text', 56, '%') + '</div>' +\n" +
  "      '<span class=\"ti103lab\">🎞 Reels</span><div class=\"ti103ctl\">' + ti32Field('nuoi.reels', 'Xem', 'text', 56, 'reel') + '<span class=\"ti103rng\">' + ti32Field('nuoi.reelFrom', 'mỗi reel', 'text', 50, '') + ti32Field('nuoi.reelTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "      '<span class=\"ti103lab\">▶ Video</span><div class=\"ti103ctl\">' + ti32Field('nuoi.videos', 'Xem', 'text', 56, 'video') + '<span class=\"ti103rng\">' + ti32Field('nuoi.vidFrom', 'mỗi video', 'text', 50, '') + ti32Field('nuoi.vidTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "      '<span class=\"ti103lab\">🤝 Kết bạn</span><div class=\"ti103ctl\">' + ti32Field('nuoi.accept', 'Chấp nhận tối đa', 'text', 56, 'lời mời') + '</div>' +\n" +
  "      '<span class=\"ti103lab\">⏱ Tự chạy</span><div class=\"ti103ctl\"><span class=\"ti103rng\">' + ti32Field('nuoi.auto', 'Tự chạy mỗi', 'check') + ti32Field('nuoi.every', '', 'text', 60, 'phút') + '</span></div>' +\n" +
  "      '</div>',";
rep(OLD_BODY, "card('1. Nuôi tài khoản', nuoi172Html(c),   // bản 5.90 fix172: 4 thẻ việc + công tắc, mức nhanh, Nâng cao thu gọn");
rep("thả like ngẫu nhiên theo tỉ lệ %, chấp nhận lời mời kết bạn. Đặt 0 để bỏ phần đó.", "thả like ngẫu nhiên theo tỉ lệ % (ở Nâng cao), chấp nhận lời mời kết bạn. Tắt công tắc của việc nào thì tool bỏ việc đó.");

rep('function renderTi32() {\n',
  '// ---------- bản 5.90 fix172: khung Nuôi tài khoản gọn (mục 30) ----------\n' +
  "const NUOI172_LV = { nhe: { scroll: 20, reels: 3, videos: 1 }, vua: { scroll: 45, reels: 5, videos: 3 }, manh: { scroll: 80, reels: 10, videos: 6 } };\n" +
  "const NUOI172_DEF = { scroll: 45, reels: 5, videos: 3, accept: 20 };\n" +
  'let nu172Adv = false;\n' +
  'function nuoi172Lv(n) { for (const [k, v] of Object.entries(NUOI172_LV)) if (Object.keys(v).every(x => (+n[x] || 0) === v[x])) return k; return \'\'; }\n' +
  'function nuoi172Html(c) {\n' +
  '  const n = c.nuoi, lv = nuoi172Lv(n);\n' +
  "  const tile = (ico, name, field, pre, unit, w) => { const on = (+n[field] || 0) > 0;\n" +
  "    return '<div class=\"ti74c nu172t' + (on ? '' : ' off') + '\"><div class=\"nu172h\"><b>' + ico + ' ' + name + '</b><label class=\"camp-switch\" title=\"Bật / tắt việc này\"><input type=\"checkbox\" data-nuoi172=\"' + field + '\"' + (on ? ' checked' : '') + '><span></span></label></div>' +\n" +
  "      (on ? '<div class=\"nu172v\">' + ti32Field('nuoi.' + field, pre, 'text', w || 60, unit) + '</div>' : '<div class=\"nu172v nu172off\">Đang tắt</div>') + '</div>'; };\n" +
  "  return '<div class=\"nu172\">' +\n" +
  "    '<div class=\"nu172lv\"><span>Mức nhanh</span>' + [['nhe', 'Nhẹ'], ['vua', 'Vừa'], ['manh', 'Mạnh']].map(([k, t]) => '<button type=\"button\" class=\"btn sm' + (lv === k ? ' on' : '') + '\" data-nuoi172lv=\"' + k + '\" title=\"Lướt ' + NUOI172_LV[k].scroll + ' lần · ' + NUOI172_LV[k].reels + ' reel · ' + NUOI172_LV[k].videos + ' video\">' + t + '</button>').join('') + (lv ? '' : '<span class=\"nu172cus\">Tùy chỉnh</span>') + '</div>' +\n" +
  "    '<div class=\"nu172g\">' + tile('📰', 'Lướt bảng tin', 'scroll', 'Lướt', 'lần') + tile('🎞', 'Xem Reels', 'reels', 'Xem', 'reel') + tile('▶', 'Xem video', 'videos', 'Xem', 'video') + tile('🤝', 'Nhận kết bạn', 'accept', 'Tối đa', 'lời mời', 70) + '</div>' +\n" +
  "    '<div class=\"nu172auto\"><label class=\"camp-switch\" title=\"Tự chạy lặp lại\"><input type=\"checkbox\" data-ti32f=\"nuoi.auto\"' + (n.auto ? ' checked' : '') + '><span></span></label><b>Tự chạy</b>' + (n.auto ? ti32Field('nuoi.every', 'mỗi', 'text', 60, 'phút') : '<span class=\"nu172off\">đang tắt — bấm ▶ Nuôi ngay để chạy 1 lượt</span>') + '</div>' +\n" +
  "    '<details class=\"nu172adv\"' + (nu172Adv ? ' open' : '') + '><summary>⚙ Nâng cao: tỉ lệ like, thời gian xem</summary><div class=\"ti103rows\">' +\n" +
  "      '<span class=\"ti103lab\">👍 Thả like</span><div class=\"ti103ctl\">' + ti32Field('nuoi.likePct', 'Tỉ lệ', 'text', 56, '% bài lướt qua') + '</div>' +\n" +
  "      '<span class=\"ti103lab\">🎞 Mỗi reel</span><div class=\"ti103ctl\"><span class=\"ti103rng\">' + ti32Field('nuoi.reelFrom', 'xem', 'text', 50, '') + ti32Field('nuoi.reelTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "      '<span class=\"ti103lab\">▶ Mỗi video</span><div class=\"ti103ctl\"><span class=\"ti103rng\">' + ti32Field('nuoi.vidFrom', 'xem', 'text', 50, '') + ti32Field('nuoi.vidTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "    '</div></details></div>';\n" +
  '}\n' +
  "document.addEventListener('toggle', e => { const d = e.target; if (d && d.classList && d.classList.contains('nu172adv')) nu172Adv = d.open; }, true);\n" +
  "document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-nuoi172lv]'); if (!b) return;\n" +
  "  const n = ti32().nuoi, L = NUOI172_LV[b.dataset.nuoi172lv]; if (!L) return; Object.assign(n, L); save(); renderTi32(); });\n" +
  "document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset) return;\n" +
  "  if (t.dataset.nuoi172) { const n = ti32().nuoi, k = t.dataset.nuoi172; n.prev172 = n.prev172 || {};\n" +
  "    if (t.checked) n[k] = (+n.prev172[k] > 0) ? +n.prev172[k] : NUOI172_DEF[k]; else { if ((+n[k] || 0) > 0) n.prev172[k] = +n[k]; n[k] = 0; }\n" +
  "    save(); renderTi32(); return; }\n" +
  "  if (t.dataset.ti32f === 'nuoi.auto' || /^nuoi\\.(scroll|reels|videos|accept)$/.test(t.dataset.ti32f || '')) setTimeout(() => { try { renderTi32(); } catch (er) {} }, 0);   // hiện / ẩn ô phút, cập nhật Mức nhanh\n" +
  '});\n' +
  'function renderTi32() {\n');

rep('.ti103rows{flex-basis:100%;', '.nu172{flex-basis:100%;display:flex;flex-direction:column;gap:12px;margin:4px 0 2px}\n' +
  '.nu172lv{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;color:var(--muted)}\n' +
  '.nu172lv>span:first-child{margin-right:4px}\n' +
  '.nu172lv .btn.on{border-color:#14b8a6;background:rgba(20,184,166,.18);color:#14b8a6;font-weight:700}\n' +
  'html.theme-light .nu172lv .btn.on{color:#0f766e}\n' +
  '.nu172cus{margin-left:6px;font-size:12px;padding:2px 10px;border-radius:999px;border:1px dashed var(--line2)}\n' +
  '.nu172g{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}\n' +
  '.nu172t{gap:10px}\n' +
  '.nu172t.off{border-left-color:#475569;background-image:none;opacity:.7}\n' +
  '.nu172h{display:flex;align-items:center;justify-content:space-between;gap:8px}\n' +
  '.nu172h b{font-size:14px;white-space:nowrap}\n' +
  '.nu172v{min-height:34px;display:flex;align-items:center}\n' +
  '.nu172v .ti32f{display:inline-flex;align-items:center;gap:6px;margin:0;white-space:nowrap}\n' +
  '.nu172v .ti32f input{margin:0}\n' +
  '.nu172off{color:var(--muted);font-size:12.5px}\n' +
  '.nu172auto{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n' +
  '.nu172auto .ti32f{display:inline-flex;align-items:center;gap:6px;margin:0}\n' +
  '.nu172auto .ti32f input{margin:0}\n' +
  '.nu172adv summary{cursor:pointer;color:var(--muted);font-size:13px;padding:4px 0}\n' +
  '.nu172adv[open] summary{color:#14b8a6}\n' +
  '.ti103rows{flex-basis:100%;');

rep("  '- (bản fix162) ", "  '- (bản fix172) Tiện ích Nuôi tài khoản: khung cài đặt gọn — 4 thẻ việc (Lướt bảng tin, Xem Reels, Xem video, Nhận kết bạn) có công tắc bật/tắt + 1 ô số; Mức nhanh Nhẹ/Vừa/Mạnh; Tự chạy mỗi … phút; tỉ lệ like và thời gian xem ở Nâng cao. Lệnh tien_ich (viec nuoi) vẫn đặt được các số này." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");
rep("ver: 'bản 5.90 fix171'", "ver: 'bản 5.90 fix172'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix171)' + bs + 'n', b = '(bản 5.90 fix172)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.171.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.171.0').join('5.90.172.0')); }
console.log('patch172 OK');

