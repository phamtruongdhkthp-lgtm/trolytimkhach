// fix73 (anh chốt 06/11): trang Nhóm gọn gàng — thanh tiêu đề cân 2 bên, ô tìm nhóm, mỗi cụm 1 dòng (⋮⋮ kéo đổi thứ tự cụm,
// dòng phụ "Quét gần nhất · N khách"), nút "…" gom Đổi tên / Thêm nhóm / Xóa cụm, khay "Chưa xếp cụm" luôn cuối và chỉ hiện khi có nhóm.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// chữ cũ "theo ngành"
rep('<small>Cụm nhóm theo ngành</small>', '<small>Cụm nhóm Facebook</small>');
rep("cumnhom: ['Nhóm', 'CỤM NHÓM', 'Gom nhóm Facebook thành cụm đặt tên theo ngành; khi quét / đăng bài chọn cụm, kéo sắp xếp, tick nhóm cho phiên này.'],",
  "cumnhom: ['Nhóm', 'CỤM NHÓM', 'Gom nhóm Facebook thành cụm; khi quét / đăng bài chọn cụm, kéo sắp xếp, tick nhóm cho phiên này.'],");
// khung trang: bỏ tiêu đề + đoạn hướng dẫn dài (thanh mới nằm trong cl44Body)
{
  const a = "'<section class=\"tab\" id=\"tab-cumnhom\"><div class=\"card\">";
  const i = s.indexOf(a); if (i < 0) throw new Error('không thấy tab-cumnhom');
  const j = s.indexOf("<div id=\"cl44Body\"></div></div></section>');", i); if (j < 0) throw new Error('không thấy cl44Body');
  s = s.slice(0, i) + "'<section class=\"tab\" id=\"tab-cumnhom\"><div class=\"card\">" + s.slice(j);
}

// vẽ lại danh sách cụm
const ICO = {
  folder: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"/></svg>',
  folderPlus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v3.5M16 19h6M19 16v6"/></svg>',
  plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M21 21l-6-6"/></svg>',
  users: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85"/></svg>',
  stack: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4L4 8l8 4 8-4-8-4M4 12l8 4 8-4M4 16l8 4 8-4"/></svg>',
  inbox: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13h3l3 3h4l3-3h3M4 13l2-8h12l2 8v6H4z"/></svg>'
};
const NEW_RENDER = `function renderClusters44() {   // bản 5.90 fix73 (anh chốt): trang Nhóm gọn gàng, thanh tiêu đề cân 2 bên
  if (LANE || !$('cl44Body')) return;
  syncClusters44();
  const C = clusters44(), G = db.groups || [];
  const real = C.filter(c => !c.sys), trays = C.filter(c => c.sys === 'tray539' && ((c.gids || []).length || clOpen58.has(c.id)));
  const ICO = ${JSON.stringify(ICO)};
  const leadsByGroup = {}; for (const l of db.leads || []) if (l.group && l.tier !== 'X') leadsByGroup[l.group] = (leadsByGroup[l.group] || 0) + 1;
  const sub73 = c => { const gs = (c.gids || []).map(grp44).filter(Boolean); const last = Math.max(0, ...gs.map(g => g.lastScanned || 0)), nk = gs.reduce((a, g) => a + (leadsByGroup[g.name] || 0), 0);
    return (last ? 'Quét gần nhất ' + ago73(last) : 'Chưa quét lần nào') + (nk ? ' · ' + nk + ' khách' : ''); };
  const head = '<div class="cl73-bar">' +
    '<div class="cl73-side"><span class="cl73-pill cl73-title">' + ICO.folder + 'Cụm nhóm</span><span class="cl73-pill" title="Số cụm nhóm">' + ICO.stack + real.length + ' cụm</span><span class="cl73-pill" title="Tổng số nhóm Facebook">' + ICO.users + G.length + ' nhóm</span></div>' +
    '<div class="cl73-side">' + (db.groups539 ? '' : '<button class="btn" data-migrate539="">↻ Dọn dữ liệu nhóm (1 lần)</button>') + '<button class="btn" data-clnew="1">' + ICO.folderPlus + 'Tạo cụm</button><button class="btn pri" data-addgroup539="">' + ICO.plus + 'Thêm nhóm</button></div></div>' +
    '<div class="cl73-search">' + ICO.search + '<input type="text" id="cl73Q" placeholder="Tìm nhóm theo tên hoặc link…" value="' + esc(q73) + '" autocomplete="off"></div><div id="cl73Res">' + res73Html() + '</div>';
  const block = c => {
    const tray = c.sys === 'tray539', open = clOpen58.has(c.id);
    const isDraft545 = draft545 && draft545.cid === c.id; const rows = isDraft545 ? draft545.gids.map(gid => draftGroup545(draft545, gid)).filter(Boolean) : c.gids.map(grp44).filter(Boolean); const dispName545 = isDraft545 ? draft545.name : c.name;
    return '<div class="cl44 cl73" data-cl="' + c.id + '"><div class="cl44-h cl73-h" data-clhead58="' + c.id + '" title="Bấm vào hàng này để mở / thu danh sách nhóm trong cụm">' +
      (tray ? '<span class="cl73-grip cl73-nogrip">' + ICO.inbox + '</span>' : '<span class="cl73-grip" draggable="true" data-cldr73="' + c.id + '" title="Giữ chuột kéo lên / xuống để đổi thứ tự cụm">⋮⋮</span>') +
      '<button class="cl73-tg" data-cltoggle58="' + c.id + '" title="Mở / thu danh sách nhóm">' + (open ? '▾' : '▸') + '</button>' +
      '<div class="cl73-nm"><b>' + esc(tray ? 'Chưa xếp cụm' : dispName545) + '</b><small>' + (tray ? 'Nhóm chưa nằm trong cụm nào' : esc(sub73(c))) + '</small></div>' +
      '<span class="cl73-cnt">' + rows.length + ' nhóm</span>' +
      (tray ? '<span class="cl73-dots-sp"></span>' : '<span class="cl73-mw"><button class="cl73-dots" data-clmenu73="' + c.id + '" title="Đổi tên, thêm nhóm, xóa cụm">…</button>' +
        (menu73 === c.id ? '<div class="cl73-menu"><button data-clren73="' + c.id + '">✎ Đổi tên</button><button data-addgroup539="' + c.id + '">＋ Thêm nhóm vào cụm</button><button class="cl73-danger" data-cldel="' + c.id + '">🗑 Xóa cụm</button></div>' : '') + '</span>') +
      '</div>' +
      '<div class="cl44-body"' + (open ? '' : ' hidden') + '>' + '<div class="row cl44-add"><button class="btn sm pri" data-addgroup539="' + c.id + '">+ Thêm nhóm vào cụm này</button>' + (tray ? '' : (isDraft545 ? '<button class="btn sm pri" data-clsave545="' + c.id + '">💾 Lưu lại</button><span class="hint">Sửa xong bấm Lưu lại mới áp dụng; đóng cụm mà chưa Lưu sẽ bỏ hết sửa đổi.</span>' : '')) + '<span class="hint">Dán link nhóm mới, nhập từ file, hoặc chuyển nhóm có sẵn vào cụm này.</span></div>' + '<div class="cl44-list">' + (rows.length ? rows.map((g, i) => '<div class="cl44-row" draggable="true" data-dr44="' + c.id + '|' + g.id + '"><span class="gdrag" title="Giữ chuột kéo lên / xuống để đổi thứ tự">⋮⋮</span><span class="hint" style="flex:0 0 auto">' + (i + 1) + '.</span><b>' + esc(g.name) + '</b><span class="hint">' + esc(g.url) + '</span>' +
        (tray ? '<button class="btn sm del" style="margin-left:auto" data-orphan-del="' + g.id + '" title="Xóa hẳn nhóm này khỏi danh sách">Xóa</button>' : '<button class="btn sm danger" style="margin-left:auto" data-cldel545="' + c.id + '|' + g.id + '" title="Xóa hẳn nhóm này khỏi tool (chưa áp dụng cho tới khi bấm Lưu lại)">Xóa</button>') + '</div>').join('') : '<p class="hint">Cụm chưa có nhóm. Bấm "+ Thêm nhóm vào cụm này" để thêm nhóm.</p>') + '</div>' +
      '</div></div>';
  };
  $('cl44Body').innerHTML = head + (real.length || trays.length ? '<div class="cl73-list">' + real.map(block).join('') + trays.map(block).join('') + '</div>' : '<p class="hint">Chưa có cụm nào. Bấm "Tạo cụm".</p>');
}
// bản 5.90 fix73: thời gian tương đối, tìm nhóm, menu "…", đổi tên cụm, kéo đổi thứ tự cụm
function ago73(t) { const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'vừa xong'; if (m < 60) return m + ' phút trước'; const h = Math.round(m / 60); if (h < 24) return h + ' giờ trước'; const d = Math.round(h / 24); return d <= 1 ? 'hôm qua' : d + ' ngày trước'; }
let q73 = '', menu73 = null, dragCl73 = null;
function res73Html() {
  const q = norm(q73 || '').trim(); if (!q) return '';
  const C = clusters44(), out = [];
  for (const g of db.groups || []) { if (!norm(g.name || '').includes(q) && !String(g.url || '').toLowerCase().includes(q)) continue; const c = C.find(x => (x.gids || []).includes(g.id)); out.push({ g, c }); if (out.length >= 20) break; }
  if (!out.length) return '<div class="cl73-res"><p class="hint" style="margin:6px 10px">Không thấy nhóm nào khớp.</p></div>';
  return '<div class="cl73-res">' + out.map(({ g, c }) => '<button data-clgo73="' + (c ? c.id : '') + '"><b>' + esc(g.name) + '</b><span class="hint">' + (c ? 'trong cụm ' + esc(c.sys === 'tray539' ? 'Chưa xếp cụm' : c.name) : 'chưa trong cụm nào') + '</span></button>').join('') + '</div>';
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'cl73Q') { q73 = e.target.value; const r = $('cl73Res'); if (r) r.innerHTML = res73Html(); } });
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const go = t.closest('[data-clgo73]');
  if (go) { e.preventDefault(); const id = go.dataset.clgo73; q73 = ''; if (id && !clOpen58.has(id)) { clOpen58.add(id); const c = clusters44().find(x => x.id === id); if (c && !c.sys) startDraft545(id); } renderClusters44(); const el = document.querySelector('[data-cl="' + id + '"]'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
  const mb = t.closest('[data-clmenu73]');
  if (mb) { e.preventDefault(); menu73 = menu73 === mb.dataset.clmenu73 ? null : mb.dataset.clmenu73; renderClusters44(); return; }
  const rn = t.closest('[data-clren73]');
  if (rn) { e.preventDefault(); menu73 = null; renderClusters44(); openRename73(rn.dataset.clren73); return; }
  if (menu73) { menu73 = null; setTimeout(() => { try { renderClusters44(); } catch (er) {} }, 0); }   // bấm ra ngoài: đóng menu (nút trong menu vẫn chạy như thường)
});
function openRename73(cid) {
  const c = clusters44().find(x => x.id === cid); if (!c) return;
  let m = $('ren73Modal');
  if (!m) { m = document.createElement('div'); m.id = 'ren73Modal'; m.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center'; document.body.appendChild(m); }
  const cur = draft545 && draft545.cid === cid ? draft545.name : c.name;
  m.innerHTML = '<div style="width:min(440px,94vw);background:#141a2e;border:1px solid #2b3555;border-radius:12px;padding:16px">' +
    '<div style="font-weight:700;font-size:16px;margin-bottom:8px">✎ Đổi tên cụm</div><input id="ren73In" type="text" style="width:100%;margin:4px 0 12px" value="' + esc(cur) + '">' +
    '<div style="text-align:right"><button class="btn" id="ren73No">Hủy</button> <button class="btn pri" id="ren73Ok">Lưu tên</button></div></div>';
  m.style.display = 'flex';
  const inp = $('ren73In'); setTimeout(() => { inp.focus(); inp.select(); }, 20);
  const close = () => { m.style.display = 'none'; };
  const ok = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } const old = c.name; c.name = v; if (draft545 && draft545.cid === cid) draft545.name = v; save(); renderClusters44(); close(); if (v !== old) { addLog('nhom', 'Đổi tên cụm "' + old + '" thành "' + v + '".'); toast('Đã đổi tên cụm thành "' + v + '".'); } };
  $('ren73No').onclick = close; $('ren73Ok').onclick = ok;
  inp.onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } else if (ev.key === 'Escape') { ev.preventDefault(); close(); } };
}
document.addEventListener('dragstart', e => { const g = e.target && e.target.closest && e.target.closest('[data-cldr73]'); if (!g) return; dragCl73 = g.dataset.cldr73; try { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragCl73); } catch (er) {} const b = g.closest('.cl73'); if (b) b.classList.add('dr44-on'); });
document.addEventListener('dragover', e => {
  if (!dragCl73) return; const b = e.target && e.target.closest && e.target.closest('.cl73[data-cl]'); if (!b) return; e.preventDefault();
  document.querySelectorAll('.cl73.dr44-before,.cl73.dr44-after').forEach(x => x.classList.remove('dr44-before', 'dr44-after'));
  const r = b.getBoundingClientRect(); b.classList.add(e.clientY < r.top + r.height / 2 ? 'dr44-before' : 'dr44-after');
});
document.addEventListener('drop', e => {
  if (!dragCl73) return; const b = e.target && e.target.closest && e.target.closest('.cl73[data-cl]'); const from = dragCl73; dragCl73 = null; if (!b) { renderClusters44(); return; } e.preventDefault();
  const to = b.dataset.cl, before = b.classList.contains('dr44-before'), C = clusters44(), src = C.find(x => x.id === from), dst = C.find(x => x.id === to);
  if (src && dst && src !== dst && !src.sys) { C.splice(C.indexOf(src), 1); let i = C.indexOf(dst); if (dst.sys) i = C.length; else if (!before) i++; C.splice(i, 0, src); save(); addLog('nhom', 'Đổi thứ tự cụm: "' + src.name + '" ' + (before ? 'lên trước' : 'xuống sau') + ' "' + dst.name + '".'); }
  renderClusters44();
});
document.addEventListener('dragend', () => { if (dragCl73) { dragCl73 = null; renderClusters44(); } });
`;
{
  const a = 'function renderClusters44() {';
  const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('renderClusters44 không duy nhất');
  const endMark = "\ndocument.addEventListener('click', e => { const b = e.target.closest('[data-cltoggle58]');";
  const j = s.indexOf(endMark, i); if (j < 0) throw new Error('không thấy cuối renderClusters44');
  s = s.slice(0, i) + NEW_RENDER + s.slice(j);
}
// CSS mới (cân 2 bên: mọi viên / nút cùng cao 38px, cùng bo góc)
rep(".cl44{border:1px solid var(--line2);border-radius:12px;padding:10px 12px;margin-top:12px;background:var(--card2)}",
  ".cl44{border:1px solid var(--line2);border-radius:12px;padding:10px 12px;margin-top:12px;background:var(--card2)}\n" +
  "/* bản 5.90 fix73: trang Nhóm gọn gàng */\n" +
  ".cl73-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px}\n" +
  ".cl73-side{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n" +
  ".cl73-bar .btn,.cl73-pill{height:38px;box-sizing:border-box;padding:0 14px;border-radius:10px;font-size:14px;display:inline-flex;align-items:center;gap:7px}\n" +
  ".cl73-pill{border:1px solid var(--line2);background:var(--card2);color:var(--muted);white-space:nowrap}\n" +
  ".cl73-pill.cl73-title{color:var(--ink);font-weight:700;font-size:16px;border-color:rgba(77,163,255,.45);background:rgba(77,163,255,.10)}\n" +
  ".cl73-pill.cl73-title svg{color:#60a5fa}\n" +
  ".cl73-search{position:relative;margin-bottom:10px}.cl73-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none}\n" +
  ".cl73-search input{width:100%;height:38px;box-sizing:border-box;padding-left:36px;border-radius:10px}\n" +
  ".cl73-res{border:1px solid var(--line2);border-radius:10px;margin:-4px 0 10px;overflow:hidden;background:var(--card2)}\n" +
  ".cl73-res button{display:flex;gap:10px;align-items:baseline;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line2);padding:8px 12px;color:var(--ink);font:inherit;cursor:pointer}\n" +
  ".cl73-res button:last-child{border-bottom:0}.cl73-res button:hover{background:rgba(77,163,255,.12)}\n" +
  ".cl73-list{border:1px solid var(--line2);border-radius:12px;background:var(--card2)}\n" +
  ".cl73-list .cl44.cl73{border:0;border-bottom:1px solid var(--line2);border-radius:0;margin:0;padding:0;background:transparent}\n" +
  ".cl73-list .cl44.cl73:last-child{border-bottom:0}\n" +
  ".cl73-list .cl44.cl73:first-child .cl73-h{border-radius:12px 12px 0 0}.cl73-list .cl44.cl73:last-child .cl73-h{border-radius:0 0 12px 12px}\n" +
  ".cl44-h.cl73-h{flex-wrap:nowrap;gap:10px;padding:10px 14px}\n" +
  ".cl44-h.cl73-h:hover{border-radius:0}\n" +
  ".cl73 .cl44-body{padding:0 14px 12px 14px}\n" +
  ".cl73-grip{cursor:grab;user-select:none;color:var(--muted);opacity:.7;padding:0 2px;flex:none;display:inline-flex}.cl73-nogrip{cursor:default}\n" +
  ".cl73-tg{flex:none;width:26px;height:26px;border-radius:7px;border:1px solid var(--line2);background:transparent;color:var(--muted);cursor:pointer;font-size:12px;padding:0}\n" +
  ".cl73-nm{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}.cl73-nm b{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  ".cl73-nm small{color:var(--muted);font-size:12px}\n" +
  ".cl73-cnt{flex:none;color:var(--muted);font-size:13px;white-space:nowrap}\n" +
  ".cl73-mw{position:relative;flex:none}.cl73-dots-sp{flex:none;width:32px}\n" +
  ".cl73-dots{width:32px;height:30px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--muted);cursor:pointer;font-size:18px;line-height:1;padding:0 0 6px}\n" +
  ".cl73-dots:hover{border-color:var(--line2);color:var(--ink)}\n" +
  ".cl73-menu{position:absolute;right:0;top:34px;z-index:30;min-width:200px;border:1px solid var(--line2);border-radius:10px;background:var(--panel);box-shadow:0 10px 28px rgba(0,0,0,.35);padding:4px 0}\n" +
  ".cl73-menu button{display:block;width:100%;text-align:left;background:none;border:0;padding:8px 14px;color:var(--ink);font:inherit;font-size:14px;cursor:pointer}\n" +
  ".cl73-menu button:hover{background:rgba(77,163,255,.12)}.cl73-menu .cl73-danger{color:#f87171}\n" +
  ".cl73.dr44-before{box-shadow:inset 0 2px 0 #60a5fa}.cl73.dr44-after{box-shadow:inset 0 -2px 0 #60a5fa}");
fs.writeFileSync(f, s);
console.log('ok');
