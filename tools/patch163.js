// fix163 (anh 29/11, mục 71): thẻ bài NHỎ, CÙNG CỠ ở Kho bài viết và Đăng bài (~136px, ~6 bài/hàng):
// ảnh thấp + số ảnh ở góc, tên 1 dòng, nút chữ -> biểu tượng (title giữ chữ), Đăng bài: trạng thái + công tắc 1 hàng, 1 dòng thông tin, thanh mỏng.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===== Đăng bài =====
rep(`    return '<article class="camp-card post-card76 ' + st.cls + '">' + khoImgHtml72(p, pi) +
      '<div class="camp-body" style="display:flex;flex-direction:column;flex:1"><div class="camp-top">`,
  `    const nf163 = (p.files || []).length, meta163 = where + (frame ? ' · ' + frame : '') + ' · ' + dn + '/' + runs.length + ' đã đăng' + (nextLine ? ' · ' + nextLine : '') + (fl ? ' · ' + fl + ' lỗi' : '') + ' · ' + pct + '%';   // bản 5.90 fix163
    return '<article class="camp-card post-card76 c163 ' + st.cls + '"><div class="c163im">' + khoImgHtml72(p, pi) + (nf163 ? '<span class="c163n">' + nf163 + ' ảnh</span>' : '') + '</div>' +
      '<div class="camp-body" style="display:flex;flex-direction:column;flex:1"><b class="c163t" title="' + esc(postName78(p)) + '">' + esc(postName78(p)) + '</b><div class="camp-top">`);
rep(`'<div class="camp-meta-row"><p class="camp-meta">' + esc(where) + (frame ? ' · ' + esc(frame) : '') + ' · ' + dn + '/' + runs.length + ' đã đăng' + (nextLine ? ' · ' + nextLine : '') + (fl ? ' · ' + fl + ' lỗi' : '') + ' · ' + pct + '%</p></div>' +`,
  `'<div class="camp-meta-row"><p class="camp-meta" title="' + esc(meta163) + '">' + esc(meta163.replace('Khung: ', '')) + '</p></div>' +`);
rep(`<button type="button" class="btn camp-btn" data-postedit72="' + p.id + '">Sửa</button><button type="button" class="btn camp-btn" data-postnow72="' + p.id + '">▶ Đăng thử</button>' + (replanable ? '<button type="button" class="btn camp-btn" data-postreplan72="' + p.id + '">↻ Xếp lại</button>' : '')`,
  `<button type="button" class="btn camp-btn" data-postedit72="' + p.id + '" title="Sửa cài đặt đăng" aria-label="Sửa">✎</button><button type="button" class="btn camp-btn" data-postnow72="' + p.id + '" title="Đăng thử ngay" aria-label="Đăng thử">▶</button>' + (replanable ? '<button type="button" class="btn camp-btn" data-postreplan72="' + p.id + '" title="Xếp lại lượt đăng" aria-label="Xếp lại">↻</button>' : '')`);
rep(`'<button type="button" class="btn sm pri" data-up73resume="' + p.id + '">Mở lại up</button>'`, `'<button type="button" class="btn sm pri" data-up73resume="' + p.id + '" title="Mở lại up">↺</button>'`);
rep(`(visible.length ? '<div class="camp-grid post-grid76">' + cards + '</div>'`, `(visible.length ? '<div class="camp-grid post-grid76 c163g">' + cards + '</div>'`);

// ===== Kho bài viết =====
rep(`    return '<article class="kho-card">' + _imgDiv567 + '<div class="kho-body"><b class="kho-title">' + esc(title) + '</b><p class="kho-desc">' + esc(desc) + '</p><p class="kho-meta">' + (p.files || []).length + ' ảnh/video</p><div class="kho-btns"><button type="button" class="btn kho-btn" data-khoedit542="' + p.id + '">Sửa</button><button type="button" class="btn kho-btn" data-khodup103="' + p.id + '" title="Tạo bản sao để đăng theo khung giờ / tài khoản khác">⧉ Nhân bản</button><button type="button" class="btn kho-btn del" data-khodel542="' + p.id + '">Xóa</button></div></div></article>'; }`,
  `    const nf163 = (p.files || []).length;   // bản 5.90 fix163: thẻ nhỏ cùng cỡ thẻ Đăng bài
    return '<article class="kho-card c163"><div class="c163im">' + _imgDiv567 + (nf163 ? '<span class="c163n">' + nf163 + ' ảnh</span>' : '') + '</div><div class="kho-body"><b class="kho-title" title="' + esc(title) + '">' + esc(title) + '</b><p class="kho-desc" title="' + esc(desc) + '">' + esc(desc) + '</p><div class="kho-btns"><span class="c163cnt">' + nf163 + ' ảnh/video</span><button type="button" class="btn kho-btn" data-khoedit542="' + p.id + '" title="Sửa bài" aria-label="Sửa">✎</button><button type="button" class="btn kho-btn" data-khodup103="' + p.id + '" title="Nhân bản: tạo bản sao để đăng theo khung giờ / tài khoản khác" aria-label="Nhân bản">⧉</button><button type="button" class="btn kho-btn del" data-khodel542="' + p.id + '" title="Xóa bài" aria-label="Xóa">🗑</button></div></div></article>'; }`);
rep(`<h3>Bài trong kho (' + P.length + ')</h3><div class="kho-grid">'`, `<h3>Bài trong kho (' + P.length + ')</h3><div class="kho-grid c163g">'`);

// ===== CSS dùng chung (gắn cuối <head> để thắng các luật cũ) =====
const CSS = `
// ===== bản 5.90 fix163: thẻ bài nhỏ dùng chung cho Kho bài viết + Đăng bài =====
(() => { const st = document.createElement('style'); st.id = 'c163css'; st.textContent =
  '.c163g{grid-template-columns:repeat(auto-fill,184px)!important;gap:10px!important;align-items:stretch;justify-content:start}' +
  '.c163 .camp-body>*,.c163 .kho-body>*{flex-shrink:0}' +
  '.c163g>.c163{height:150px;min-height:0;display:flex;flex-direction:column;overflow:hidden;border-radius:10px}' +
  '.c163 .c163im{position:relative;flex:none;height:46px;overflow:hidden}' +
  '.c163 .c163im .kho-img{height:46px!important;min-height:0!important;font-size:10px!important;padding:0!important}' +
  '.c163 .c163im .kho-img>div{font-size:10px!important}' +
  '.c163 .post-banner78-ov,.c163 .post-banner78-name{display:none!important}' +
  '.c163n{position:absolute;right:5px;bottom:4px;z-index:3;font-size:10.5px;line-height:15px;padding:0 5px;border-radius:5px;background:rgba(3,8,20,.72);color:#e2e8f0}' +
  '.c163 .camp-body,.c163 .kho-body{padding:6px 8px!important;gap:3px!important;display:flex;flex-direction:column;flex:1;min-height:0}' +
  '.c163t,.c163 .kho-title{display:block;font-size:12px!important;font-weight:700;line-height:1.3;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink)}' +
  '.c163 .kho-desc{font-size:11px!important;line-height:1.35;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--muted);display:block!important;-webkit-line-clamp:unset!important}' +
  '.c163 .camp-top{gap:6px!important;justify-content:space-between}' +
  '.c163 .camp-top .camp-pill{font-size:10.5px!important;padding:0 7px!important;line-height:16px}' +
  '.c163 .camp-switch{margin:0!important;zoom:.8}' +
  '.c163 .camp-top,.c163 .camp-upctl{min-height:0!important;height:auto}' +
  '.c163 .camp-meta{font-size:10.5px!important;margin:0!important}' +
  '.c163 .camp-bar{height:3px!important;margin:1px 0}' +
  '.c163 .camp-btns,.c163 .kho-btns{margin-top:auto!important;display:flex!important;align-items:center;gap:4px!important;flex-wrap:nowrap!important}' +
  '.c163 .camp-btn,.c163 .kho-btn,.c163 .camp-upctl .btn{flex:0 0 auto!important;width:28px;height:24px;padding:0!important;font-size:13px!important;line-height:1;display:inline-flex;align-items:center;justify-content:center;border-radius:7px!important;min-width:0!important}' +
  '.c163 .kho-btn.del{color:#fca5a5}' +
  '.c163 .c163cnt{flex:1;min-width:0;font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
  '.c163 .camp-upctl{margin-left:auto;gap:2px!important}.c163 .camp-upctl b{font-size:10.5px!important}' +
  '.c163 .hint{font-size:10px!important;margin:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  document.head.appendChild(st); })();
`;
rep('\nfunction khoImgHtml72(p, pi) {', CSS + 'function khoImgHtml72(p, pi) {');

// phiên bản
rep("ver: 'bản 5.90 fix162'", "ver: 'bản 5.90 fix163'");
{ const a = '(bản 5.90 fix162)' + '\\' + 'n', b = '(bản 5.90 fix163)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.162.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.162.0').join('5.90.163.0')); }
console.log('patch163 OK');
