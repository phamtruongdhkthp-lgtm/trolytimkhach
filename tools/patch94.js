// fix94 (anh dặn 07/11):
// A) Tiện ích 3 "Quét người tương tác": chỉ lấy UID người BÀY TỎ CẢM XÚC + người BÌNH LUẬN (cả phản hồi); link dạng tên đổi sang UID;
//    nút "⬇ Xuất" -> hộp Lưu thành (bung lên trên cùng) để anh chọn nơi lưu .txt, mỗi dòng 1 UID.
// B) Tiện ích 2 "Quét UID thành viên": mỗi nhóm có nút "⬇ Xuất" chọn nơi lưu (vẫn tự lưu sẵn 1 bản ở Downloads\UID nhom).
// (C# fix94: hộp chọn ảnh/video + hộp lưu file luôn bung lên lớp trên cùng màn hình.)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, repl) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không cắt được: ' + a.slice(0, 60)); s = s.slice(0, i) + repl + s.slice(j); };

rep("harvest: { urls: '', list: [] }", "harvest: { urls: '', list: [], uids94: {} }");

// ---------- A) hàm quét ----------
const H = String.raw`// ---- 3. Quét người tương tác — bản 5.90 fix94: lấy UID người bày tỏ cảm xúc + người bình luận ----
// nút xem danh sách cảm xúc của bài
const H94_REACT_JS = ${'`'}(() => { ${'$'}{TI32_PT}
  const lb = x => ((x.getAttribute('aria-label') || '') + ' ' + (x.innerText || '')).toLowerCase();
  const dl = [...document.querySelectorAll('[role="dialog"]')].filter(vis).pop();
  const scope = dl && dl.querySelector('[role="article"]') ? dl : (document.querySelector('[role="main"]') || document.body);
  const c = [...scope.querySelectorAll('[aria-label],[role="button"]')].filter(vis).find(x => { const l = lb(x); return l.includes('bày tỏ cảm xúc') || l.includes('see who reacted') || l.includes('tất cả cảm xúc') || l.includes('all reactions'); });
  return c ? pt(c) : ''; })()${'`'};
// danh sách trong hộp cảm xúc: link + tên, rồi cuộn xuống
const H94_DLG_JS = ${'`'}(() => { const ds = [...document.querySelectorAll('[role="dialog"]')].filter(d => d.getBoundingClientRect().height > 120); const d = ds[ds.length - 1]; if (!d) return JSON.stringify({ none: 1 });
  const out = []; for (const a of d.querySelectorAll('a[href]')) { const n = (a.innerText || a.getAttribute('aria-label') || '').trim().split(String.fromCharCode(10))[0]; if (n && n.length < 80) out.push([a.href, n]); }
  let sc = null; for (const e of d.querySelectorAll('div')) { if (e.scrollHeight > e.clientHeight + 30) { const o = getComputedStyle(e).overflowY; if (o === 'auto' || o === 'scroll') sc = e; } }
  if (sc) sc.scrollTop = sc.scrollHeight;
  return JSON.stringify({ links: out, sc: !!sc }); })()${'`'};
const H94_CLOSE_JS = ${'`'}(() => { ${'$'}{TI32_PT} const ds = [...document.querySelectorAll('[role="dialog"]')].filter(d => d.getBoundingClientRect().height > 120); const d = ds[ds.length - 1]; if (!d) return '';
  const b = [...d.querySelectorAll('[aria-label]')].filter(vis).find(x => /^(Đóng|Close)$/i.test((x.getAttribute('aria-label') || '').trim())); return b ? pt(b) : ''; })()${'`'};
// sắp xếp bình luận -> "Tất cả bình luận"
const H94_SORT_JS = ${'`'}(() => { ${'$'}{TI32_PT} const b = [...document.querySelectorAll('[role="button"],span')].filter(vis).find(x => /^(Phù hợp nhất|Mới nhất|Most relevant|Newest)$/i.test((x.innerText || '').trim()) && !x.dataset.h94); if (!b) return ''; b.dataset.h94 = '1'; return pt(b); })()${'`'};
const H94_ALLC_JS = ${'`'}(() => { ${'$'}{TI32_PT} const b = [...document.querySelectorAll('[role="menuitem"],[role="menuitemradio"]')].filter(vis).find(x => /^(Tất cả bình luận|All comments)/i.test((x.innerText || '').trim())); return b ? pt(b) : ''; })()${'`'};
// mở thêm bình luận + phản hồi
const H94_MORE_JS = ${'`'}(() => { ${'$'}{TI32_PT} const b = [...document.querySelectorAll('[role="button"],span')].filter(vis).find(x => !x.dataset.h94m && /^(Xem thêm bình luận|Xem thêm [0-9]+ bình luận|Xem [0-9]+ bình luận trước|Xem tất cả [0-9]+ phản hồi|Xem [0-9]+ phản hồi|Xem 1 phản hồi|View more comments|View [0-9]+ more comments|View all [0-9]+ repl|View [0-9]+ repl|View 1 repl)/i.test((x.innerText || '').trim()));
  if (!b) return ''; b.dataset.h94m = '1'; return pt(b); })()${'`'};
// người bình luận: link tên ở đầu mỗi bình luận / phản hồi
const H94_CMT_JS = ${'`'}(() => { const out = [];
  for (const a of document.querySelectorAll('[role="article"][aria-label]')) { const l = a.getAttribute('aria-label') || ''; if (!/^(Bình luận|Phản hồi|Comment|Reply)/i.test(l)) continue;
    const k = [...a.querySelectorAll('a[href]')].find(x => (x.innerText || '').trim().length > 1); if (k) out.push([k.href, (k.innerText || '').trim().split(String.fromCharCode(10))[0]]); }
  return JSON.stringify(out); })()${'`'};
// link dạng tên -> UID (đọc trang của người đó bằng phiên đăng nhập của tài khoản quét)
const H94_RESOLVE_JS = list => ${'`'}(async () => { const L = ${'$'}{JSON.stringify(list)}, out = {};
  for (const s of L) { try { const h = await (await fetch('/' + s, { credentials: 'include' })).text(); const m = h.match(/"userID":"([0-9]{5,})"/) || h.match(/"profile_owner":"([0-9]{5,})"/) || h.match(/"entity_id":"([0-9]{5,})"/); if (m) out[s] = m[1]; } catch (e) {}
    await new Promise(r => setTimeout(r, 350 + Math.random() * 300)); }
  return JSON.stringify(out); })()${'`'};
function h94Parse(href) {
  try {
    const u = new URL(href, 'https://www.facebook.com'); if (!/^((www|web|m|mbasic)\.)?facebook\.com$/.test(u.hostname)) return null;
    let m = u.pathname.match(/\/user\/(\d{5,})/) || u.pathname.match(/\/people\/[^/]+\/(\d{5,})/); if (m) return { uid: m[1] };
    if (u.pathname === '/profile.php') { const id = u.searchParams.get('id') || ''; return /^\d{5,}$/.test(id) ? { uid: id } : null; }
    const seg = u.pathname.split('/').filter(Boolean); if (seg.length !== 1) return null; const sl = seg[0];
    if (/^(groups|pages|photo|photos|photo\.php|watch|events|hashtag|story\.php|permalink\.php|reel|reels|marketplace|gaming|friends|messages|notifications|bookmarks|stories|share|sharer|login|help|policies|privacy|ads|business|home\.php|profile\.php|me)$/i.test(sl) || !/^[A-Za-z0-9.]{3,}$/.test(sl)) return null;
    return { slug: sl };
  } catch (e) { return null; }
}
async function ti32Harvest(acct) {
  const c = ti32().harvest, U = (c.uids94 = c.uids94 || {});
  const urls = String(c.urls || '').split(/\s+/).map(x => x.trim()).filter(x => /^https:\/\/(www|web|m)\.facebook\.com\//.test(x));
  if (!urls.length) return 'chưa có link bài nào (mỗi dòng một link https://www.facebook.com/...)';
  const mine = new Set(accounts41().map(a => String(a.uid || '')).filter(Boolean));
  let nl = 0, nc = 0, unres = 0;
  const add = (uid, name, src, url) => { if (!uid || mine.has(uid)) return 0; const o = U[uid]; if (o) { if (!String(o.s).includes(src)) o.s += ',' + src; return 0; } U[uid] = { n: String(name || '').slice(0, 60), s: src, p: url, at: Date.now() }; return 1; };
  for (let ui = 0; ui < urls.length && !ti32Stop; ui++) {
    const url = urls[ui], tag = 'Bài ' + (ui + 1) + '/' + urls.length;
    await ti32Tab(acct, url, async tab => {
      const pend = new Map();
      const take = (pairs, src) => { let k = 0; for (const [h, n] of pairs || []) { const p = h94Parse(h); if (!p) continue; if (p.uid) k += add(p.uid, n, src, url); else if (!pend.has(p.slug)) pend.set(p.slug, [n, src]); } return k; };
      // 1) người bày tỏ cảm xúc
      ti32Say('<b>Quét tương tác</b> · ' + tag + ': mở danh sách người bày tỏ cảm xúc...');
      if (await ti32Click(acct, tab, H94_REACT_JS)) {
        await ti32Sleep(2500, 3500); let idle = 0, seen = 0;
        for (let i = 0; i < 400 && idle < 5 && !ti32Stop; i++) {
          let r = null; try { r = JSON.parse(await tabEval71(acct, tab, H94_DLG_JS) || 'null'); } catch (e) { r = null; }
          if (!r || r.none) break;
          const before = U ? Object.keys(U).length + pend.size : 0; nl += take(r.links, 'like'); const after = Object.keys(U).length + pend.size;
          idle = after > before ? 0 : idle + 1; seen = after;
          ti32Say('<b>Quét tương tác</b> · ' + tag + ': người bày tỏ cảm xúc — đã thấy ' + nl + ' UID' + (pend.size ? ' + ' + pend.size + ' link tên' : ''));
          await ti32Sleep(1100, 1900);
        }
        await ti32Click(acct, tab, H94_CLOSE_JS); await ti32Sleep(900, 1500);
      } else addLog('tienich', 'Quét tương tác: ' + url + ' — không thấy nút xem danh sách cảm xúc (bài chưa có ai bày tỏ cảm xúc?).');
      // 2) người bình luận (chuyển sang "Tất cả bình luận", mở thêm bình luận + phản hồi)
      if (await ti32Click(acct, tab, H94_SORT_JS)) { await ti32Sleep(1000, 1600); await ti32Click(acct, tab, H94_ALLC_JS); await ti32Sleep(2500, 3500); }
      let idle2 = 0;
      for (let i = 0; i < 120 && idle2 < 4 && !ti32Stop; i++) {
        const clicked = await ti32Click(acct, tab, H94_MORE_JS);
        let r = []; try { r = JSON.parse(await tabEval71(acct, tab, H94_CMT_JS) || '[]'); } catch (e) { r = []; }
        const before = Object.keys(U).length + pend.size; nc += take(r, 'cmt'); const after = Object.keys(U).length + pend.size;
        idle2 = clicked || after > before ? 0 : idle2 + 1;
        if (!clicked) await tabEval71(acct, tab, 'window.scrollBy(0, 900); "ok"').catch(() => {});
        ti32Say('<b>Quét tương tác</b> · ' + tag + ': người bình luận — đã thấy ' + nc + ' UID' + (pend.size ? ' + ' + pend.size + ' link tên' : ''));
        await ti32Sleep(1300, 2200);
      }
      // 3) link dạng tên -> UID
      const slugs = [...pend.keys()];
      for (let i = 0; i < slugs.length && !ti32Stop; i += 12) {
        const part = slugs.slice(i, i + 12); let mp = {}; try { mp = JSON.parse(await tabEval71(acct, tab, H94_RESOLVE_JS(part)) || '{}'); } catch (e) { mp = {}; }
        for (const sl of part) { const [n, src] = pend.get(sl); if (mp[sl] && !mine.has(mp[sl])) { const k = add(mp[sl], n, src, url); if (src === 'like') nl += k; else nc += k; } else unres++; }
        ti32Say('<b>Quét tương tác</b> · ' + tag + ': đổi link tên sang UID ' + Math.min(i + 12, slugs.length) + '/' + slugs.length);
      }
      save();
    });
  }
  save(); try { renderTi32(); } catch (e) {}
  return 'thêm ' + nl + ' UID người bày tỏ cảm xúc, ' + nc + ' UID người bình luận (tổng ' + Object.keys(U).length + ' UID)' + (unres ? ', ' + unres + ' người không đổi được link tên sang UID' : '');
}
async function h94Export(name, body) {
  if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  const r = await api('/api/savefile94', JSON.stringify(body)).catch(e => ({ ok: false, error: e.message }));
  if (!r.ok) { toast(r.error || 'Không lưu được file.'); return; }
  if (r.cancelled) return;
  toast('Đã lưu: ' + r.path, 7000); addLog('tienich', 'Xuất ' + name + ' ra ' + r.path + '.');
}
`;
cut("async function ti32Harvest(acct) {", "function ti32HarvestToLeads(prof) {", H);

// ---------- thẻ 3 ----------
const C3 = String.raw`    (() => { const U = c.harvest.uids94 || {}, V = Object.values(U), nU = V.length, nL = V.filter(x => String(x.s).includes('like')).length, nC = V.filter(x => String(x.s).includes('cmt')).length;   // bản 5.90 fix94
      return card('3. Quét người tương tác bài / Page đối thủ', '<div style="flex-basis:100%">' + ti32Field('harvest.urls', 'Link bài viết (mỗi dòng 1 link)', 'area') + '</div>',
        btn('harvest', '▶ Quét', true) + btn('hexp94', '⬇ Xuất ' + nU.toLocaleString('vi-VN') + ' UID') + btn('hclr94', 'Xóa danh sách'),
        'Mở từng bài, lấy UID của người <b>bày tỏ cảm xúc</b> (thích, yêu thích…) và người <b>bình luận</b> (cả phản hồi). Người có link dạng tên thì tool mở trang của họ để lấy UID số. Không trùng, không lấy các tài khoản của anh. Bấm <b>⬇ Xuất</b> để chọn nơi lưu file .txt, mỗi dòng 1 UID.' +
        '<br>Hiện có <b>' + nU.toLocaleString('vi-VN') + '</b> UID: ' + nL.toLocaleString('vi-VN') + ' từ cảm xúc, ' + nC.toLocaleString('vi-VN') + ' từ bình luận.'); })() +
`;
cut("    card('3. Quét người tương tác bài / Page đối thủ'", "    card('4. Tham gia nhóm'", C3);
rep("if (it.k === 'harvest') return 'Đã có ' + (c.harvest.list || []).length + ' người';", "if (it.k === 'harvest') return 'Đã có ' + Object.keys(c.harvest.uids94 || {}).length.toLocaleString('vi-VN') + ' UID';");
// nút
rep("  if (k === 'harvest') return ti32Run",
  "  if (k === 'hexp94') { const ids = Object.keys(c.harvest.uids94 || {}); if (!ids.length) { toast('Chưa có UID nào: bấm ▶ Quét trước.'); return; } const d = new Date(), z = n => String(n).padStart(2, '0'); h94Export(ids.length + ' UID người tương tác', { name: 'UID_tuong_tac_' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '_' + z(d.getHours()) + z(d.getMinutes()) + '.txt', text: ids.join('\\r\\n') + '\\r\\n' }); return; }   // bản 5.90 fix94\n" +
  "  if (k === 'hclr94') { if (!confirm('Xóa danh sách UID người tương tác đã quét?')) return; c.harvest.uids94 = {}; save(); renderTi32(); return; }\n" +
  "  if (k === 'harvest') return ti32Run");

// ---------- B) Quét UID thành viên: nút Xuất từng nhóm ----------
rep("<a href=\"#\" data-ti32run=\"uidopen\" data-uidfile=\"' + esc(x.file || '') + '\">Mở file</a>",
  "<a href=\"#\" data-uidexp94=\"' + esc(x.file || '') + '\" title=\"Chọn nơi lưu file .txt\">⬇ Xuất</a>");
rep("document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#btnAv83')) { e.preventDefault(); avAll83(); } });",
  "document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#btnAv83')) { e.preventDefault(); avAll83(); } });\n" +
  "document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-uidexp94]'); if (!b) return; e.preventDefault(); const fl = b.dataset.uidexp94; if (!fl) { toast('Chưa có file của nhóm này.'); return; } h94Export('UID thành viên nhóm', { name: fl, copyUid78: fl }); });   // bản 5.90 fix94");
rep("Mỗi nhóm xuất 1 file .txt, <b>mỗi dòng 1 UID</b>, không trùng, lưu ở thư mục <b>Downloads\\\\UID nhom</b> (tên file có tên nhóm + giờ quét).",
  "Mỗi nhóm 1 file .txt, <b>mỗi dòng 1 UID</b>, không trùng; tool tự lưu sẵn 1 bản ở <b>Downloads\\\\UID nhom</b>, bấm <b>⬇ Xuất</b> ở từng nhóm để chọn nơi lưu.");
// hướng dẫn agent
rep("3) Quét người tương tác từ link bài (lấy tên, link, nội dung bình luận)", "3) Quét người tương tác từ link bài (lấy UID người bày tỏ cảm xúc + người bình luận, anh bấm Xuất để lưu file .txt)");
fs.writeFileSync(f, s);
console.log('ok');
