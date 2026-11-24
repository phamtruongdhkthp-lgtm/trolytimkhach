// fix98 (anh chốt 07/11): nền DẢI NGÂN HÀ cho toàn tool (giao diện Tối) + trang Tổng quan dạng lưới như ảnh mẫu,
// có thanh tìm kiếm ở hàng tiêu đề (khách / nhóm / bài viết / tài khoản) và nút Hôm nay · Bộ lọc · Làm mới. Số liệu thật từ máy anh.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

const CSS = `<style id="mw98css">
/* ===== bản 5.90 fix98: nền dải ngân hà + Tổng quan dạng lưới ===== */
#mw98{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#mw98 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#mw98 i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;box-shadow:0 0 6px 1px rgba(200,220,255,.9);opacity:.2;animation:mw98tw 4s ease-in-out infinite}
@keyframes mw98tw{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}
html.theme-light #mw98{display:none}
html:not(.theme-light) body{background:#03050d}
html:not(.theme-light){--card:rgba(16,26,48,.80);--card2:rgba(12,20,38,.82)}
html:not(.theme-light) header{background:rgba(6,10,24,.70);backdrop-filter:blur(10px)}
html:not(.theme-light) .topbar{background:rgba(6,10,24,.58);backdrop-filter:blur(10px)}
html:not(.theme-light) .footbar{background:rgba(6,10,24,.66);backdrop-filter:blur(10px)}
html:not(.theme-light) #statusStrip{background:linear-gradient(90deg,rgba(7,26,46,.72),rgba(13,20,64,.72) 55%,rgba(26,15,61,.72));backdrop-filter:blur(8px)}
html:not(.theme-light) main .card{backdrop-filter:blur(5px)}
@media (prefers-reduced-motion:reduce){#mw98 i{animation:none}}
#ov98{margin-bottom:18px}
.o98-head{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px}
.o98-ttl{flex:1 1 260px;min-width:0}
.o98-ttl h2{margin:0;font-size:21px;font-weight:800;letter-spacing:.01em;background:linear-gradient(90deg,#fff,#c4b5fd 60%,#93c5fd);-webkit-background-clip:text;background-clip:text;color:transparent}
.o98-ttl p{margin:4px 0 0;color:var(--muted);font-size:12.5px}
.o98-search{position:relative;flex:0 1 380px;min-width:220px;display:flex;align-items:center;gap:8px;height:38px;padding:0 10px 0 12px;border-radius:12px;border:1px solid rgba(59,130,246,.38);background:rgba(10,16,34,.62);backdrop-filter:blur(10px);box-shadow:0 0 0 1px rgba(168,85,247,.10),0 0 18px rgba(59,130,246,.12)}
.o98-search:focus-within{border-color:#3b82f6;box-shadow:0 0 0 2px rgba(59,130,246,.30),0 0 22px rgba(168,85,247,.25)}
.o98-search svg{flex:none;color:#93c5fd}
.o98-search input{flex:1 1 auto;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--ink);font-size:13.5px;padding:0}
.o98-search kbd{flex:none;font:600 10.5px var(--mono);color:var(--muted);border:1px solid var(--line2);border-radius:5px;padding:1px 5px}
#ov98res{position:absolute;left:0;right:0;top:44px;z-index:30;max-height:420px;overflow:auto;border-radius:12px;border:1px solid rgba(59,130,246,.45);background:rgba(9,14,30,.97);box-shadow:0 14px 40px rgba(0,0,0,.55);padding:6px}
#ov98res[hidden]{display:none}
.o98-rh{font:700 10.5px var(--mono);letter-spacing:.06em;color:#93c5fd;padding:6px 8px 3px;text-transform:uppercase}
.o98-ri{display:flex;align-items:center;gap:8px;width:100%;text-align:left;border:0;background:transparent;color:var(--ink);padding:7px 8px;border-radius:8px;cursor:pointer;font-size:13px}
.o98-ri:hover,.o98-ri.on{background:rgba(59,130,246,.18)}
.o98-ri b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}
.o98-ri span{color:var(--muted);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;min-width:0}
.o98-ri .o98-tg{flex:none;font:700 10px var(--mono);padding:1px 6px;border-radius:5px;color:#fff}
.o98-empty{padding:12px;color:var(--muted);font-size:12.5px}
.o98-acts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.o98-btn{height:38px;display:inline-flex;align-items:center;gap:7px;padding:0 14px;border-radius:12px;border:1px solid rgba(59,130,246,.35);background:rgba(10,16,34,.62);backdrop-filter:blur(10px);color:var(--ink);font:600 13px "Segoe UI",system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.o98-btn:hover{border-color:#3b82f6;background:rgba(59,130,246,.16)}
.o98-btn.pri{border-color:transparent;background:linear-gradient(135deg,#3b82f6,#a855f7);color:#fff;box-shadow:0 6px 20px rgba(168,85,247,.35)}
.o98-btn.pri:hover{filter:brightness(1.1)}
.o98-btn.act{border-color:#a855f7;color:#e9d5ff}
.o98-pop{position:relative}
.o98-menu{position:absolute;right:0;top:44px;z-index:30;min-width:200px;border-radius:12px;border:1px solid rgba(168,85,247,.45);background:rgba(9,14,30,.97);box-shadow:0 14px 40px rgba(0,0,0,.55);padding:6px;display:flex;flex-direction:column;gap:2px}
.o98-menu[hidden]{display:none}
.o98-menu button{border:0;background:transparent;color:var(--ink);text-align:left;padding:8px 10px;border-radius:8px;cursor:pointer;font-size:13px}
.o98-menu button:hover{background:rgba(59,130,246,.18)}
.o98-menu button.on{background:rgba(168,85,247,.22);color:#fff;font-weight:700}
.o98-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.o98c{position:relative;min-width:0;border-radius:16px;padding:16px 16px 14px;background:linear-gradient(160deg,rgba(18,28,58,.62),rgba(10,14,32,.55));border:1px solid rgba(59,130,246,.30);backdrop-filter:blur(12px);box-shadow:0 0 0 1px rgba(168,85,247,.08) inset,0 10px 30px rgba(0,0,0,.30),0 0 24px rgba(59,130,246,.08);overflow:hidden}
.o98c:before{content:"";position:absolute;left:14px;right:14px;top:0;height:1px;background:linear-gradient(90deg,transparent,var(--o98a,#3b82f6),transparent);opacity:.9}
.o98c:after{content:"";position:absolute;right:-60px;top:-60px;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,var(--o98g,rgba(59,130,246,.18)),transparent 70%);pointer-events:none}
.o98c.w2{grid-column:span 2}.o98c.w3{grid-column:span 3}
.o98-ch{display:flex;align-items:center;gap:9px;margin-bottom:10px}
.o98-ic{flex:none;width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:var(--o98g,rgba(59,130,246,.18));color:var(--o98a,#3b82f6)}
.o98-ch h3{margin:0;font-size:14px;font-weight:700;flex:1 1 auto;min-width:0}
.o98-link{border:0;background:transparent;color:#93c5fd;font-size:12px;cursor:pointer;padding:2px 4px;white-space:nowrap}
.o98-link:hover{color:#fff;text-decoration:underline}
.o98-big{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.o98-big b{font-size:32px;line-height:1.1;font-weight:800;color:#fff;font-family:var(--mono)}
.o98-big small{color:var(--muted);font-size:12.5px}
.o98-d{font:700 11.5px var(--mono);padding:2px 7px;border-radius:999px}
.o98-d.up{color:#14b8a6;background:rgba(20,184,166,.14)}.o98-d.dn{color:#ef4444;background:rgba(239,68,68,.14)}.o98-d.eq{color:var(--muted);background:rgba(148,163,184,.12)}
.o98-stack{display:flex;height:9px;border-radius:999px;overflow:hidden;background:rgba(148,163,184,.14);margin:12px 0 6px}
.o98-stack i{display:block;height:100%}
.o98-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--muted)}
.o98-leg span:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;background:var(--c)}
.o98-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.o98-mini div{border-radius:10px;padding:8px 10px;background:rgba(148,163,184,.07);border:1px solid rgba(148,163,184,.12);min-width:0}
.o98-mini b{display:block;font:700 16px var(--mono);color:#fff}
.o98-mini span{display:block;font-size:11px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o98-tr{display:grid;grid-template-columns:26px minmax(0,1fr) 92px;align-items:center;gap:9px;margin-top:9px;font-size:12.5px}
.o98-tr .t{width:26px;height:22px;border-radius:6px;display:flex;align-items:center;justify-content:center;font:800 12px var(--mono);color:#fff}
.o98-tr .bar{height:8px;border-radius:999px;background:rgba(148,163,184,.14);overflow:hidden}
.o98-tr .bar i{display:block;height:100%;border-radius:999px}
.o98-tr .v{text-align:right;color:var(--muted);white-space:nowrap}.o98-tr .v b{color:#fff;font-family:var(--mono)}
.o98-chips{display:flex;gap:6px;margin:10px 0 0;flex-wrap:wrap}
.o98-chips span{font:700 11.5px var(--mono);padding:3px 8px;border-radius:999px;border:1px solid var(--c);color:var(--c);background:rgba(148,163,184,.06)}
.o98-last{margin-top:12px;padding:9px 10px;border-radius:10px;background:rgba(148,163,184,.07);border:1px solid rgba(148,163,184,.12);font-size:12.5px;min-width:0}
.o98-last b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o98-last span{color:var(--muted);font-size:11.5px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o98-go{margin-top:12px;width:100%;height:34px;border-radius:10px;border:0;cursor:pointer;color:#fff;font:700 13px "Segoe UI",system-ui,sans-serif;background:linear-gradient(135deg,#f59e0b,#f97316);box-shadow:0 6px 18px rgba(249,115,22,.30)}
.o98-go:hover{filter:brightness(1.08)}.o98-go:disabled{opacity:.45;cursor:default;filter:none}
.o98-chart{display:flex;align-items:flex-end;gap:3px;height:96px;margin-top:12px;padding-bottom:16px;position:relative}
.o98-chart .col{flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;position:relative}
.o98-chart .col i{display:block;border-radius:4px 4px 1px 1px;min-height:2px}
.o98-chart .col i+i{margin-top:1px}
.o98-chart .col em{position:absolute;bottom:-16px;left:50%;transform:translateX(-50%);font:600 9.5px var(--mono);color:var(--muted);font-style:normal;white-space:nowrap}
.o98-chart .col:hover i{filter:brightness(1.3)}
.o98-list{margin-top:10px;display:flex;flex-direction:column;gap:6px}
.o98-list div{display:flex;align-items:center;gap:8px;font-size:12.5px;padding:6px 8px;border-radius:9px;background:rgba(148,163,184,.06);min-width:0}
.o98-list div b{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.o98-list div span{flex:none;color:var(--muted);font-size:11.5px}
.o98-list .dot98{flex:none;width:8px;height:8px;border-radius:50%}
.o98-accs{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.o98-acc{display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:999px;background:rgba(148,163,184,.07);border:1px solid rgba(148,163,184,.14);font-size:12px;max-width:190px;min-width:0}
.o98-acc .av{position:relative;flex:none;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 11px "Segoe UI",sans-serif;color:#fff}
.o98-acc .av img{position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover}
.o98-acc .av i{position:absolute;right:-1px;bottom:-1px;width:9px;height:9px;border-radius:50%;background:#14b8a6;box-shadow:0 0 0 2px #0a1020,0 0 6px #14b8a6}
.o98-acc span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.o98-acc small{color:var(--muted);font-family:var(--mono)}
.o98-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:18px;align-items:start}
@media (max-width:1100px){.o98-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.o98c.w3{grid-column:span 2}}
@media (max-width:760px){.o98-grid{grid-template-columns:minmax(0,1fr)}.o98c.w2,.o98c.w3{grid-column:auto}.o98-two{grid-template-columns:minmax(0,1fr)}.o98-search{flex:1 1 100%}}
html.theme-light .o98c{background:#fff;border-color:#dbe3f3;box-shadow:0 6px 18px rgba(30,50,90,.08)}
html.theme-light .o98-ttl h2{color:#0f172a;background:none;-webkit-background-clip:initial;background-clip:initial}
html.theme-light .o98-big b,html.theme-light .o98-mini b,html.theme-light .o98-tr .v b{color:#0f172a}
html.theme-light .o98-search,html.theme-light .o98-btn:not(.pri){background:#fff;border-color:#cbd5e1;color:#0f172a}
html.theme-light #ov98res,html.theme-light .o98-menu{background:#fff;border-color:#cbd5e1}
</style>
</head>`;
rep('</head>', CSS);

// lớp nền ngân hà ngay đầu body
rep('<div id="gProgStack" hidden></div>', '<div id="mw98" aria-hidden="true"><canvas id="mw98c"></canvas></div>\n<div id="gProgStack" hidden></div>');

// Tổng quan mới ở đầu trang; khối cũ giữ nguyên id (ẩn) để các hàm cũ vẫn chạy
const SV = (p) => '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>';
rep('<section class="tab on" id="tab-tongquan">\n  <div class="card">\n    <div class="ov-head">',
  '<section class="tab on" id="tab-tongquan">\n' +
  '  <div id="ov98">   <!-- bản 5.90 fix98: Tổng quan dạng lưới -->\n' +
  '    <div class="o98-head">\n' +
  '      <div class="o98-ttl"><h2>Tổng quan tìm khách hàng</h2><p id="ov98sub">Nhóm, khách tiềm năng và việc cần làm — số liệu thật trên máy anh.</p></div>\n' +
  '      <label class="o98-search" title="Tìm khách, nhóm, bài viết, tài khoản (Ctrl+K)">' + SV('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>') +
  '<input type="text" id="ov98q" placeholder="Tìm khách, nhóm, bài viết, tài khoản…" autocomplete="off"><kbd>Ctrl K</kbd><div id="ov98res" hidden></div></label>\n' +
  '      <div class="o98-acts">\n' +
  '        <div class="o98-pop"><button class="o98-btn" id="ov98pb">' + SV('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>') + '<span id="ov98pl">Hôm nay</span> ▾</button><div class="o98-menu" id="ov98pm" hidden></div></div>\n' +
  '        <div class="o98-pop"><button class="o98-btn" id="ov98fb">' + SV('<path d="M3 5h18l-7 8v6l-4 2v-8z"/>') + '<span id="ov98fl">Bộ lọc</span></button><div class="o98-menu" id="ov98fm" hidden></div></div>\n' +
  '        <button class="o98-btn" id="ov98rf" title="Tải lại số liệu">' + SV('<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>') + 'Làm mới</button>\n' +
  '        <button class="o98-btn pri" data-goto="nhom">▶ Quét nhóm</button>\n' +
  '      </div>\n' +
  '    </div>\n' +
  '    <div class="o98-grid" id="ov98g"></div>\n' +
  '  </div>\n' +
  '  <div class="card" hidden>\n    <div class="ov-head">');
rep('  <div style="text-align:center;margin:18px 0 0">\n    <button class="btn pri" style="padding:12px 40px;font-size:15px" data-goto="nhom">▶ Quét nhóm</button>',
  '  <div style="text-align:center;margin:18px 0 0" hidden>\n    <button class="btn pri" style="padding:12px 40px;font-size:15px" data-goto="nhom">▶ Quét nhóm</button>');

// vẽ lại cùng lúc với renderOverview cũ
rep("    : '<div class=\"empty\" style=\"padding:16px\">' + (G.length ? 'Hôm nay đã mở hết các nhóm.' : 'Chưa có nhóm nào.') + '</div>';\n}",
  "    : '<div class=\"empty\" style=\"padding:16px\">' + (G.length ? 'Hôm nay đã mở hết các nhóm.' : 'Chưa có nhóm nào.') + '</div>';\n" +
  "  setTimeout(() => { try { renderOv98(); } catch (e98) { console.error('ov98', e98); } }, 0);   // bản 5.90 fix98\n}");

const JS = String.raw`/* ---------- bản 5.90 fix98: Tổng quan dạng lưới + nền dải ngân hà ---------- */
const OV98_PER = { day: 'Hôm nay', week: '7 ngày qua', month: '30 ngày qua' };
const ov98S = () => { db.settings = db.settings || {}; db.settings.ov98 = db.settings.ov98 || { per: 'day', prof: '' }; return db.settings.ov98; };
function ov98Range(per) {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const start = per === 'week' ? d0.getTime() - 6 * 864e5 : per === 'month' ? d0.getTime() - 29 * 864e5 : d0.getTime();
  const len = Date.now() - start; return { start: start, prevStart: start - (per === 'day' ? 864e5 : len), prevEnd: per === 'day' ? Date.now() - 864e5 : start };
}
const ov98In = (t, a, b) => { t = +t || 0; return t >= a && t < (b || Infinity); };
const ov98Ago = t => { const m = Math.max(0, Math.round((Date.now() - (+t || 0)) / 6e4)); return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.floor(m / 60) + ' giờ trước' : Math.floor(m / 1440) + ' ngày trước'; };
const ov98N = n => Number(n || 0).toLocaleString('vi-VN');
function ov98Delta(cur, prev, lbl) {
  if (!cur && !prev) return '<span class="o98-d eq" title="' + lbl + '">—</span>';
  if (!prev) return '<span class="o98-d up" title="' + lbl + ': 0">▲ mới</span>';
  const p = Math.round((cur - prev) / prev * 100);
  return '<span class="o98-d ' + (p > 0 ? 'up' : p < 0 ? 'dn' : 'eq') + '" title="' + lbl + ': ' + ov98N(prev) + '">' + (p > 0 ? '▲ ' : p < 0 ? '▼ ' : '') + Math.abs(p) + '%</span>';
}
function ov98Prof(x) { const id = ov98S().prof; if (!id) return inView(x); if (id === 'all') return true; return (x.prof || '') === id || !!(x.profs && x.profs[id]); }
function ov98Buckets(per, start) {   // giờ trong ngày, hoặc ngày trong 7 / 30 ngày
  if (per === 'day') return Array.from({ length: 24 }, (_, h) => ({ a: start + h * 36e5, b: start + (h + 1) * 36e5, lb: h % 3 === 0 ? h + 'h' : '' }));
  const n = per === 'week' ? 7 : 30;
  return Array.from({ length: n }, (_, i) => { const a = start + i * 864e5, d = new Date(a); return { a: a, b: a + 864e5, lb: (n === 7 || i % 5 === 0 || i === n - 1) ? d.getDate() + '/' + (d.getMonth() + 1) : '' }; });
}
function ov98Chart(bk, series) {   // series: [{c: màu, t: [thời điểm...], n: tên}]
  const vals = bk.map(b => series.map(sr => sr.t.filter(t => t >= b.a && t < b.b).length));
  const mx = Math.max(1, ...vals.map(v => v.reduce((x, y) => x + y, 0)));
  return '<div class="o98-chart">' + bk.map((b, i) => { const v = vals[i], tot = v.reduce((x, y) => x + y, 0), d = new Date(b.a);
    const tip = (bk.length === 24 ? d.getHours() + 'h–' + (d.getHours() + 1) + 'h' : d.toLocaleDateString('vi-VN')) + ': ' + series.map((sr, k) => sr.n + ' ' + v[k]).join(' · ');
    return '<div class="col" title="' + esc(tip) + '">' + series.map((sr, k) => v[k] ? '<i style="height:' + (v[k] / mx * 100).toFixed(1) + '%;background:' + sr.c + '"></i>' : '').reverse().join('') + (tot ? '' : '<i style="height:2px;background:rgba(148,163,184,.18)"></i>') + (b.lb ? '<em>' + b.lb + '</em>' : '') + '</div>'; }).join('') + '</div>';
}
const OV98_AV = ['#3b82f6', '#14b8a6', '#a855f7', '#ec4899', '#f97316', '#f59e0b'];
function ov98AccHtml(a, i) {
  const nm = String(a.name || a.id), run = typeof accBusy44 === 'function' && accBusy44(a.id);
  const img = a.avatar ? '<img src="/api/avatar?id=' + encodeURIComponent(a.id) + '&v=' + (a.avAt590 || 0) + '&token=' + encodeURIComponent(window.__TLK_TOKEN || '') + '" alt="" onerror="this.remove()">' : '';
  return '<div class="o98-acc" title="' + esc(nm + (a.uid ? ' · UID ' + a.uid : '') + (run ? ' · đang chạy' : '')) + '"><span class="av" style="background:' + OV98_AV[i % OV98_AV.length] + '">' + esc(nm.trim().charAt(0).toUpperCase() || '?') + img + (run ? '<i></i>' : '') + '</span><span>' + esc(nm) + '</span></div>';
}
function ov98Card(cls, a, g, icon, title, link, body) {
  return '<div class="o98c ' + cls + '" style="--o98a:' + a + ';--o98g:' + g + '"><div class="o98-ch"><span class="o98-ic">' + icon + '</span><h3>' + title + '</h3>' + (link || '') + '</div>' + body + '</div>';
}
const OV98_IC = {
  grp: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.8.3 5 2.6 5 5.8"/></svg>',
  star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  wait: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  rep: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/></svg>',
  post: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  act: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>'
};
function renderOv98() {
  const box = $('ov98g'); if (!box) return;
  const S = ov98S(), per = OV98_PER[S.per] ? S.per : 'day', R = ov98Range(per), lblPrev = per === 'day' ? 'Hôm qua cùng giờ' : 'Kỳ trước';
  $('ov98pl').textContent = OV98_PER[per];
  const pfName = S.prof === 'all' ? 'Tất cả ngành' : S.prof ? ((profiles().find(p => p.id === S.prof) || {}).name || 'Ngành') : '';
  $('ov98fl').textContent = pfName || 'Bộ lọc'; $('ov98fb').classList.toggle('act', !!S.prof);
  const L = (db.leads || []).filter(ov98Prof), G = db.groups || [];
  // 1. Nhóm theo dõi
  const scanned = G.filter(g => ov98In(g.lastScanned, R.start)), opened = G.filter(g => g.lastOpened && sameDay(g.lastOpened, Date.now()));
  const sumF = scanned.reduce((x, g) => x + (+g.lastFound || 0), 0), sumL = scanned.reduce((x, g) => x + (+g.lastLeads || 0), 0);
  const pS = G.length ? scanned.length / G.length * 100 : 0;
  const c1 = ov98Card('', '#3b82f6', 'rgba(59,130,246,.18)', OV98_IC.grp, 'Nhóm theo dõi', '<button class="o98-link" data-ov98go="tab:cumnhom">Xem nhóm →</button>',
    '<div class="o98-big"><b>' + ov98N(G.length) + '</b><small>nhóm Facebook</small></div>' +
    '<div class="o98-stack"><i style="width:' + pS.toFixed(1) + '%;background:linear-gradient(90deg,#3b82f6,#a855f7)"></i></div>' +
    '<div class="o98-leg"><span style="--c:#3b82f6">Đã quét ' + ov98N(scanned.length) + '</span><span style="--c:rgba(148,163,184,.5)">Chưa quét ' + ov98N(G.length - scanned.length) + '</span></div>' +
    '<div class="o98-mini"><div><b>' + ov98N(sumF) + '</b><span>Bài đã đọc</span></div><div><b>' + ov98N(sumL) + '</b><span>Khách tìm được</span></div><div><b>' + ov98N(opened.length) + '</b><span>Mở hôm nay</span></div></div>');
  // 2. Khách tiềm năng S/A/B
  const curL = L.filter(l => l.tier !== 'X' && ov98In(l.createdAt, R.start)), prevL = L.filter(l => l.tier !== 'X' && ov98In(l.createdAt, R.prevStart, R.prevEnd));
  const TC = { S: 'var(--s)', A: '#14b8a6', B: '#f59e0b' };
  const tiers = ['S', 'A', 'B'].map(t => { const c = curL.filter(l => l.tier === t).length, p = prevL.filter(l => l.tier === t).length; return { t: t, c: c, p: p }; });
  const tot = tiers.reduce((x, y) => x + y.c, 0);
  const c2 = ov98Card('', '#a855f7', 'rgba(168,85,247,.20)', OV98_IC.star, 'Khách tiềm năng S / A / B', '<button class="o98-link" data-ov98go="leads:SAB">Xem khách →</button>',
    '<div class="o98-big"><b>' + ov98N(tot) + '</b><small>khách mới · ' + OV98_PER[per].toLowerCase() + '</small>' + ov98Delta(tot, prevL.filter(l => ['S', 'A', 'B'].includes(l.tier)).length, lblPrev) + '</div>' +
    tiers.map(x => '<div class="o98-tr"><span class="t" style="background:' + TC[x.t] + '">' + x.t + '</span><span class="bar"><i style="width:' + (tot ? x.c / tot * 100 : 0).toFixed(1) + '%;background:' + TC[x.t] + '"></i></span><span class="v"><b>' + ov98N(x.c) + '</b> · ' + (tot ? Math.round(x.c / tot * 100) : 0) + '% ' + ov98Delta(x.c, x.p, lblPrev) + '</span></div>').join('') +
    '<div class="o98-leg" style="margin-top:10px"><span style="--c:var(--s)">S: rất nóng</span><span style="--c:#14b8a6">A: nóng</span><span style="--c:#f59e0b">B: cần chăm</span></div>');
  // 3. Chờ duyệt (như cũ: khách tạo hôm nay, chưa duyệt)
  const pend = L.filter(l => l.tier !== 'X' && l.status === 'new' && sameDay(l.createdAt, Date.now())).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const lp = pend[0];
  const c3 = ov98Card('', '#f97316', 'rgba(249,115,22,.20)', OV98_IC.wait, 'Chờ duyệt', '',
    '<div class="o98-big"><b>' + ov98N(pend.length) + '</b><small>khách hôm nay chưa duyệt</small></div>' +
    '<div class="o98-chips">' + ['S', 'A', 'B'].map(t => '<span style="--c:' + TC[t] + '">' + t + ' · ' + pend.filter(l => l.tier === t).length + '</span>').join('') + '</div>' +
    (lp ? '<div class="o98-last"><b>' + esc(lp.author || '(chưa rõ tên)') + ' · hạng ' + esc(lp.tier) + '</b><span>' + esc((lp.group ? lp.group + ' · ' : '') + ov98Ago(lp.createdAt)) + '</span></div>' : '<div class="o98-last"><b>Không còn khách nào chờ</b><span>Quét nhóm để tìm thêm khách mới.</span></div>') +
    '<button class="o98-go" data-ov98go="pending"' + (pend.length ? '' : ' disabled') + '>⚡ Duyệt nhanh</button>');
  // 4. Đã trả lời
  const rep = L.filter(l => ov98In(l.repliedAt, R.start)), repP = L.filter(l => ov98In(l.repliedAt, R.prevStart, R.prevEnd));
  const dmT = L.filter(l => ov98In(l.dmAt, R.start)).map(l => +l.dmAt);
  const bk = ov98Buckets(per, R.start);
  const c4 = ov98Card('w2', '#14b8a6', 'rgba(20,184,166,.18)', OV98_IC.rep, 'Đã trả lời khách · ' + OV98_PER[per].toLowerCase(), '<button class="o98-link" data-ov98go="tab:theodoi">Theo dõi phản hồi →</button>',
    '<div class="o98-big"><b>' + ov98N(rep.length) + '</b><small>bình luận trả lời</small>' + ov98Delta(rep.length, repP.length, lblPrev) + '<small style="margin-left:8px">· ' + ov98N(dmT.length) + ' tin nhắn</small></div>' +
    ov98Chart(bk, [{ n: 'Bình luận', c: 'linear-gradient(180deg,#14b8a6,#3b82f6)', t: rep.map(l => +l.repliedAt) }, { n: 'Tin nhắn', c: '#a855f7', t: dmT }]) +
    '<div class="o98-leg"><span style="--c:#14b8a6">Bình luận</span><span style="--c:#a855f7">Tin nhắn</span></div>');
  // 5. Bài viết đã đăng
  const runs = (db.postRuns72 || []).filter(r => !r.trial);
  const done = runs.filter(r => r.status === 'done' && ov98In(r.doneAt || r.at, R.start)), doneP = runs.filter(r => r.status === 'done' && ov98In(r.doneAt || r.at, R.prevStart, R.prevEnd));
  const fail = runs.filter(r => r.status === 'failed' && ov98In(r.doneAt || r.at, R.start)).length, wait = runs.filter(r => r.status === 'pending').length;
  const ttl = r => { try { const p = (typeof posts41 === 'function' ? posts41() : []).find(x => x.id === r.postId); return p ? String(p.title || p.text || '').split(String.fromCharCode(10))[0].slice(0, 60) : 'Bài viết'; } catch (e) { return 'Bài viết'; } };
  const recent = done.slice().sort((a, b) => (b.doneAt || b.at || 0) - (a.doneAt || a.at || 0)).slice(0, 3);
  const c5 = ov98Card('', '#ec4899', 'rgba(236,72,153,.18)', OV98_IC.post, 'Bài viết đã đăng', '<button class="o98-link" data-ov98go="tab:dangcanhan">Đăng bài →</button>',
    '<div class="o98-big"><b>' + ov98N(done.length) + '</b><small>lượt đăng thành công</small>' + ov98Delta(done.length, doneP.length, lblPrev) + '</div>' +
    '<div class="o98-chips"><span style="--c:#ef4444">Lỗi · ' + fail + '</span><span style="--c:#3b82f6">Đang chờ · ' + wait + '</span></div>' +
    '<div class="o98-list">' + (recent.length ? recent.map(r => '<div><i class="dot98" style="background:#ec4899"></i><b>' + esc(ttl(r)) + '</b><span>' + esc(((r.target && r.target.name) ? r.target.name.slice(0, 22) + ' · ' : '') + ov98Ago(r.doneAt || r.at)) + '</span></div>').join('') : '<div><b style="color:var(--muted);font-weight:400">Chưa có bài nào đăng trong ' + OV98_PER[per].toLowerCase() + '.</b></div>') + '</div>');
  // 6. Tương tác (bình luận + nhắn tin mọi tài khoản) + tài khoản đang chạy
  const C = Object.values(db.contacted || {});
  const cT = C.filter(x => x && ov98In(x.c, R.start)).map(x => +x.c), dT = C.filter(x => x && ov98In(x.d, R.start)).map(x => +x.d);
  const cP = C.filter(x => x && ov98In(x.c, R.prevStart, R.prevEnd)).length + C.filter(x => x && ov98In(x.d, R.prevStart, R.prevEnd)).length;
  const A = typeof accounts41 === 'function' ? accounts41() : [], busy = A.filter(a => typeof accBusy44 === 'function' && accBusy44(a.id)).length;
  const c6 = ov98Card('w3', '#3b82f6', 'rgba(59,130,246,.16)', OV98_IC.act, 'Tương tác', '<button class="o98-link" data-ov98go="tab:taikhoan">Tài khoản →</button>',
    '<div class="o98-two"><div><div class="o98-big"><b>' + ov98N(cT.length + dT.length) + '</b><small>lượt tương tác</small>' + ov98Delta(cT.length + dT.length, cP, lblPrev) + '</div>' +
    '<div class="o98-mini" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div><b>' + ov98N(cT.length) + '</b><span>Bình luận</span></div><div><b>' + ov98N(dT.length) + '</b><span>Tin nhắn</span></div></div>' +
    '<div class="o98-leg" style="margin-top:12px"><span style="--c:#14b8a6">' + busy + ' / ' + A.length + ' tài khoản đang chạy</span></div>' +
    '<div class="o98-accs">' + (A.length ? A.slice(0, 12).map(ov98AccHtml).join('') : '<span class="hint">Chưa có tài khoản — thêm ở mục Tài khoản.</span>') + '</div></div>' +
    '<div>' + ov98Chart(bk, [{ n: 'Bình luận', c: '#3b82f6', t: cT }, { n: 'Tin nhắn', c: '#ec4899', t: dT }]) + '<div class="o98-leg"><span style="--c:#3b82f6">Bình luận</span><span style="--c:#ec4899">Tin nhắn</span></div></div></div>');
  box.innerHTML = c1 + c2 + c3 + c4 + c5 + c6;
  $('ov98sub').textContent = 'Cập nhật ' + nowTime534() + ' · ' + OV98_PER[per] + (pfName ? ' · ' + pfName : '') + ' — số liệu thật trên máy anh.';
}
// ----- tìm kiếm nhanh -----
function ov98Search(q) {
  const res = $('ov98res'), n = norm(String(q || '').trim());
  if (!n) { res.hidden = true; res.innerHTML = ''; return; }
  const hit = (...xs) => xs.some(x => norm(String(x || '')).includes(n));
  const TC = { S: '#ec4899', A: '#14b8a6', B: '#f59e0b' };
  const leads = (db.leads || []).filter(l => l.tier !== 'X' && hit(l.author, l.text, l.group)).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 5);
  const groups = (db.groups || []).filter(g => hit(g.name, g.url)).slice(0, 4);
  let posts = []; try { posts = posts41().filter(p => hit(p.title, p.text)).slice(0, 3); } catch (e) {}
  let accs = []; try { accs = accounts41().filter(a => hit(a.name, a.uid, a.id)).slice(0, 3); } catch (e) {}
  const sec = (h, items) => items.length ? '<div class="o98-rh">' + h + '</div>' + items.join('') : '';
  const it = (go, tag, col, b, sp) => '<button class="o98-ri" data-ov98go="' + esc(go) + '">' + (tag ? '<span class="o98-tg" style="background:' + col + '">' + tag + '</span>' : '') + '<b>' + esc(b) + '</b><span>' + esc(sp) + '</span></button>';
  const h = sec('Khách hàng', leads.map(l => it('lead:' + l.id, l.tier, TC[l.tier] || '#3b82f6', l.author || '(chưa rõ tên)', (l.group || '') + ' · ' + String(l.text || '').slice(0, 60)))) +
    sec('Nhóm', groups.map(g => it('group:' + g.id, '', '', g.name || g.url, g.lastScanned ? 'quét ' + ov98Ago(g.lastScanned) : 'chưa quét'))) +
    sec('Bài viết', posts.map(p => it('post:' + p.id, '', '', String(p.title || p.text || '').split(String.fromCharCode(10))[0].slice(0, 70), 'Kho bài viết'))) +
    sec('Tài khoản', accs.map(a => it('acc:' + a.id, '', '', a.name || a.id, a.uid ? 'UID ' + a.uid : '')));
  res.innerHTML = h || '<div class="o98-empty">Không thấy kết quả cho "' + esc(q) + '".</div>';
  res.hidden = false;
}
function ov98Go(go) {
  const i = go.indexOf(':'), k = i < 0 ? go : go.slice(0, i), v = i < 0 ? '' : go.slice(i + 1);
  const close = () => { $('ov98res').hidden = true; };
  const toLeads = (tier, status, q) => {   // trang Soạn & duyệt đã gộp vào Quét nhóm (thẻ "Kết quả đọc", lọc Bài có khách)
    try { $('fTier').value = tier; $('fStatus').value = status; $('fSearch').value = q || ''; } catch (e) {}
    showTab('nhom');
    try { const rf = $('readFilter'); if (rf) { rf.value = 'khach'; rf.dispatchEvent(new Event('change')); } } catch (e) {}
    setTimeout(() => { const rc = $('readCard'); if (!rc) return; let el = null;
      if (q) el = [...rc.querySelectorAll('.card, tr, li, details, .lead')].reverse().find(x => norm(x.innerText || '').includes(norm(q)));
      (el || rc).scrollIntoView({ behavior: 'smooth', block: el ? 'center' : 'start' });
      if (el) { el.style.outline = '2px solid #a855f7'; el.style.outlineOffset = '2px'; setTimeout(() => { el.style.outline = ''; }, 2600); } }, 250);
  };
  if (k === 'tab') { applyTabDefaults533(v); showTab(v); }
  else if (k === 'pending') toLeads('SAB', 'new', '');
  else if (k === 'leads') toLeads(v || 'SAB', 'all', '');
  else if (k === 'lead') { const l = (db.leads || []).find(x => x.id === v); toLeads('SAB', 'all', l ? (l.author || '') : ''); }
  else if (k === 'group') { const g = (db.groups || []).find(x => x.id === v); applyTabDefaults533('cumnhom'); try { q73 = g ? (g.name || g.url || '') : ''; } catch (e) {} showTab('cumnhom'); try { renderClusters44(); } catch (e) {} }
  else if (k === 'post') { applyTabDefaults533('khobai'); showTab('khobai'); }
  else if (k === 'acc') { applyTabDefaults533('taikhoan'); showTab('taikhoan'); }
  close();
}
function ov98Menu(which) {
  const pm = $('ov98pm'), fm = $('ov98fm'), S = ov98S();
  const open = which === 'p' ? pm : fm, other = which === 'p' ? fm : pm; other.hidden = true;
  if (!open.hidden) { open.hidden = true; return; }
  if (which === 'p') open.innerHTML = Object.keys(OV98_PER).map(k => '<button data-ov98per="' + k + '" class="' + (S.per === k ? 'on' : '') + '">' + OV98_PER[k] + '</button>').join('');
  else open.innerHTML = '<button data-ov98pf="" class="' + (!S.prof ? 'on' : '') + '">Theo ngành đang xem</button><button data-ov98pf="all" class="' + (S.prof === 'all' ? 'on' : '') + '">Tất cả ngành</button>' +
    profiles().map(p => '<button data-ov98pf="' + esc(p.id) + '" class="' + (S.prof === p.id ? 'on' : '') + '">' + esc(p.name || p.id) + '</button>').join('');
  open.hidden = false;
}
$('ov98q').addEventListener('input', e => ov98Search(e.target.value));
$('ov98q').addEventListener('focus', e => { if (e.target.value.trim()) ov98Search(e.target.value); });
$('ov98q').addEventListener('keydown', e => {
  const items = [...document.querySelectorAll('#ov98res .o98-ri')], cur = items.findIndex(x => x.classList.contains('on'));
  if (e.key === 'Escape') { e.target.value = ''; ov98Search(''); e.target.blur(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!items.length) return; const nx = e.key === 'ArrowDown' ? (cur + 1) % items.length : (cur - 1 + items.length) % items.length; items.forEach((x, j) => x.classList.toggle('on', j === nx)); items[nx].scrollIntoView({ block: 'nearest' }); }
  else if (e.key === 'Enter') { const t = items[cur >= 0 ? cur : 0]; if (t) { e.preventDefault(); ov98Go(t.dataset.ov98go); } }
});
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && currentTab === 'tongquan') { e.preventDefault(); $('ov98q').focus(); $('ov98q').select(); } });
$('ov98pb').addEventListener('click', e => { e.stopPropagation(); ov98Menu('p'); });
$('ov98fb').addEventListener('click', e => { e.stopPropagation(); ov98Menu('f'); });
$('ov98rf').addEventListener('click', () => { renderOverview(); toast('Đã làm mới số liệu Tổng quan.'); });
$('tab-tongquan').addEventListener('click', e => {
  const p = e.target.closest('[data-ov98per]'), pf = e.target.closest('[data-ov98pf]'), g = e.target.closest('[data-ov98go]');
  if (p) { ov98S().per = p.dataset.ov98per; save(); $('ov98pm').hidden = true; renderOv98(); return; }
  if (pf) { ov98S().prof = pf.dataset.ov98pf; save(); $('ov98fm').hidden = true; renderOv98(); return; }
  if (g && !g.disabled) { ov98Go(g.dataset.ov98go); return; }
});
document.addEventListener('click', e => {
  if (!e.target.closest('.o98-pop')) { const a = $('ov98pm'), b = $('ov98fm'); if (a) a.hidden = true; if (b) b.hidden = true; }
  if (!e.target.closest('.o98-search')) { const r = $('ov98res'); if (r) r.hidden = true; }
});
setInterval(() => { try { if (currentTab === 'tongquan' && !document.hidden && document.activeElement !== $('ov98q')) renderOv98(); } catch (e) {} }, 30000);
// ----- nền dải ngân hà (vẽ 1 lần, vẽ lại khi đổi cỡ cửa sổ) -----
function mw98Draw() {
  const cv = $('mw98c'); if (!cv || document.documentElement.classList.contains('theme-light')) return;
  const w = Math.max(320, innerWidth), h = Math.max(240, innerHeight), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  let sd = 98; const rnd = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gau = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#02040b'); bg.addColorStop(.5, '#050818'); bg.addColorStop(1, '#080515');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  // dải sao chéo từ dưới trái lên trên phải
  const ax = -w * .08, ay = h * 1.02, bx = w * 1.08, by = -h * .05, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, bw = Math.min(w, h) * .23;
  const at = (t, off) => [ax + dx * t + nx * off, ay + dy * t + ny * off];
  x.globalCompositeOperation = 'lighter';
  const COLS = ['168,85,247', '59,130,246', '236,72,153', '99,102,241', '20,184,166'];
  for (let i = 0; i < 80; i++) {
    const t = rnd(), [px, py] = at(t, gau() * bw * .45), r = bw * (.35 + rnd() * .9), core = Math.exp(-Math.pow((t - .52) / .2, 2));
    const col = rnd() < core * .55 ? '251,207,160' : COLS[Math.floor(rnd() * COLS.length)], al = (.04 + rnd() * .05) * (.6 + core * .9);
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(' + col + ',' + al.toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  // vệt bụi tối dọc giữa dải
  x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 46; i++) {
    const t = .08 + rnd() * .86, [px, py] = at(t, gau() * bw * .12 + bw * .04), r = bw * (.12 + rnd() * .3);
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(2,3,10,' + (.18 + rnd() * .2).toFixed(2) + ')'); g.addColorStop(1, 'rgba(2,3,10,0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  x.globalCompositeOperation = 'lighter';
  const area = w * h / 1.4e6;
  const star = (px, py, r, a, c) => { x.fillStyle = 'rgba(' + c + ',' + a.toFixed(2) + ')'; x.beginPath(); x.arc(px, py, r, 0, 6.2832); x.fill(); };
  const SC = ['255,255,255', '210,225,255', '255,240,220', '200,190,255'];
  for (let i = 0; i < 900 * area; i++) star(rnd() * w, rnd() * h, .25 + rnd() * .7, .15 + rnd() * .55, SC[Math.floor(rnd() * SC.length)]);
  for (let i = 0; i < 3200 * area; i++) { const [px, py] = at(rnd(), gau() * bw * .33); star(px, py, .2 + rnd() * .6, .12 + rnd() * .5, SC[Math.floor(rnd() * SC.length)]); }
  for (let i = 0; i < 26; i++) {
    const [px, py] = rnd() < .6 ? at(rnd(), gau() * bw * .5) : [rnd() * w, rnd() * h], r = 4 + rnd() * 7;
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.25, 'rgba(190,210,255,.35)'); g.addColorStop(1, 'rgba(190,210,255,0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  x.globalCompositeOperation = 'source-over';
  // vài ngôi sao lấp lánh (CSS)
  const host = $('mw98'); host.querySelectorAll('i').forEach(e => e.remove());
  for (let i = 0; i < 34; i++) {
    const [px, py] = rnd() < .55 ? at(rnd(), gau() * bw * .45) : [rnd() * w, rnd() * h];
    const el = document.createElement('i'); el.style.left = (px / w * 100).toFixed(2) + '%'; el.style.top = (py / h * 100).toFixed(2) + '%';
    el.style.animationDelay = (rnd() * 5).toFixed(2) + 's'; el.style.animationDuration = (3 + rnd() * 4).toFixed(2) + 's'; host.appendChild(el);
  }
}
let mw98T = 0;
addEventListener('resize', () => { clearTimeout(mw98T); mw98T = setTimeout(mw98Draw, 250); });
try { new MutationObserver(() => mw98Draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
mw98Draw();

/* ---------- bước 03: check profile ---------- */`;
rep('/* ---------- bước 03: check profile ---------- */', JS);

// nhãn phiên bản
rep('(bản 5.90 fix97)\\n', '(bản 5.90 fix98)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix98');
