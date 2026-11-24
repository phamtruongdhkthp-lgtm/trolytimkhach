// fix75 (anh chốt 06/11): kéo ⋮⋮ đổi thứ tự cụm — chuyển động mượt, thấy cụm đi theo chuột ngay khi đang giữ chuột kéo,
// các cụm khác trượt nhường chỗ; thả chuột mới lưu thứ tự. (Thay kiểu kéo-thả HTML5 cũ chỉ hiện vạch xanh.)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("'<span class=\"cl73-grip\" draggable=\"true\" data-cldr73=\"' + c.id + '\" title=\"Giữ chuột kéo lên / xuống để đổi thứ tự cụm\">⋮⋮</span>'",
  "'<span class=\"cl73-grip\" data-cldr73=\"' + c.id + '\" title=\"Giữ chuột kéo lên / xuống để đổi thứ tự cụm\">⋮⋮</span>'");

const JS = `
// ---------- bản 5.90 fix75 (anh chốt): kéo cụm mượt, thấy được ngay khi đang kéo ----------
let drag75 = null, noClick75 = 0;
document.addEventListener('pointerdown', e => {
  const g = e.target && e.target.closest && e.target.closest('[data-cldr73]'); if (!g || e.button !== 0) return;
  const row = g.closest('.cl73'), list = row && row.parentElement; if (!row || !list) return;
  e.preventDefault(); menu73 = null;
  const rows = [...list.children].filter(x => x.classList.contains('cl73') && x.querySelector('[data-cldr73]'));
  const rects = rows.map(x => x.getBoundingClientRect());
  drag75 = { id: g.dataset.cldr73, row, rows, rects, from: rows.indexOf(row), to: rows.indexOf(row), y0: e.clientY, moved: false, h: rects[rows.indexOf(row)].height, pid: e.pointerId, grip: g };
  try { g.setPointerCapture(e.pointerId); } catch (er) {}
  rows.forEach(x => { if (x !== row) x.classList.add('cl75-shift'); });
  row.classList.add('cl75-drag'); document.body.classList.add('cl75-dragging');
});
document.addEventListener('pointermove', e => {
  const d = drag75; if (!d || e.pointerId !== d.pid) return; e.preventDefault();
  const r0 = d.rects[d.from], top = d.rects[0].top, bottom = d.rects[d.rects.length - 1].bottom;
  let dy = e.clientY - d.y0; dy = Math.max(top - r0.top - 6, Math.min(bottom - r0.bottom + 6, dy));   // không kéo ra ngoài danh sách
  if (Math.abs(dy) > 3) d.moved = true;
  d.row.style.transform = 'translateY(' + dy + 'px)';
  const mid = r0.top + r0.height / 2 + dy; let to = 0;
  d.rects.forEach((r, i) => { if (i !== d.from && r.top + r.height / 2 < mid) to++; });
  d.to = to;
  d.rows.forEach((x, i) => { if (x === d.row) return; let sh = 0; if (d.from < to && i > d.from && i <= to) sh = -d.h; else if (d.from > to && i >= to && i < d.from) sh = d.h; x.style.transform = sh ? 'translateY(' + sh + 'px)' : ''; });
});
function end75(e, cancel) {
  const d = drag75; if (!d || (e && e.pointerId !== d.pid)) return; drag75 = null;
  try { d.grip.releasePointerCapture(d.pid); } catch (er) {}
  document.body.classList.remove('cl75-dragging');
  if (d.moved) noClick75 = Date.now() + 350;   // thả chuột không tính là bấm mở / thu cụm
  const commit = !cancel && d.moved && d.to !== d.from;
  if (!commit) { d.row.classList.add('cl75-back'); d.row.style.transform = ''; d.rows.forEach(x => { x.style.transform = ''; }); setTimeout(() => { d.rows.forEach(x => x.classList.remove('cl75-shift', 'cl75-drag', 'cl75-back')); }, 200); return; }
  // trượt cụm đang kéo vào đúng chỗ mới rồi mới lưu + vẽ lại
  const target = d.from < d.to ? d.rects[d.to].bottom - d.rects[d.from].bottom : d.rects[d.to].top - d.rects[d.from].top;
  d.row.classList.add('cl75-back'); d.row.style.transform = 'translateY(' + target + 'px)';
  setTimeout(() => {
    const C = clusters44(), src = C.find(x => x.id === d.id), ids = d.rows.map(x => x.dataset.cl).filter(id => id !== d.id); ids.splice(d.to, 0, d.id);
    if (src) {
      const movable = ids.map(id => C.find(x => x.id === id)).filter(Boolean), rest = C.filter(x => !ids.includes(x.id));
      db.clusters = movable.concat(rest); save();
      const nb = movable[d.to + 1], pv = movable[d.to - 1];
      addLog('nhom', 'Đổi thứ tự cụm: "' + src.name + '" ' + (nb ? 'lên trước "' + nb.name + '"' : 'xuống sau "' + (pv ? pv.name : '') + '"') + '.');
    }
    renderClusters44();
  }, 190);
}
document.addEventListener('pointerup', e => end75(e, false));
document.addEventListener('pointercancel', e => end75(e, true));
document.addEventListener('keydown', e => { if (drag75 && e.key === 'Escape') end75(null, true); });
document.addEventListener('click', e => { if (Date.now() < noClick75) { e.stopPropagation(); e.preventDefault(); } }, true);
`;
rep("function openRename73(cid) {", JS + "function openRename73(cid) {");

rep(".cl73.dr44-before{box-shadow:inset 0 2px 0 #60a5fa}.cl73.dr44-after{box-shadow:inset 0 -2px 0 #60a5fa}",
  ".cl73.dr44-before{box-shadow:inset 0 2px 0 #60a5fa}.cl73.dr44-after{box-shadow:inset 0 -2px 0 #60a5fa}\n" +
  "/* bản 5.90 fix75: kéo cụm mượt */\n" +
  ".cl73-grip{touch-action:none;font-size:15px;padding:6px 6px;border-radius:7px;opacity:.85}\n" +
  ".cl73-grip:hover{background:rgba(77,163,255,.16);color:#93c5fd;opacity:1}\n" +
  ".cl73.cl75-shift{transition:transform .18s cubic-bezier(.2,.8,.2,1)}\n" +
  ".cl73.cl75-drag{position:relative;z-index:20;background:var(--panel)!important;box-shadow:0 14px 34px rgba(0,0,0,.5),0 0 0 1.5px #60a5fa;border-radius:12px!important;transition:none}\n" +
  ".cl73.cl75-drag.cl75-back{transition:transform .18s cubic-bezier(.2,.8,.2,1)}\n" +
  ".cl73.cl75-drag .cl73-grip{cursor:grabbing;background:rgba(77,163,255,.22);color:#bfdbfe}\n" +
  "body.cl75-dragging,body.cl75-dragging *{cursor:grabbing!important;user-select:none!important}");
fs.writeFileSync(f, s);
console.log('ok');
