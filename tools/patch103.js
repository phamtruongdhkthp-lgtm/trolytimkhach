// fix103 (anh chốt 10/11 "build toàn bộ"): 13 mục trong danh sách chờ build (memory/pending-changes-list.md)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ================= mục 11: icon mới (chữ F xanh #14b8a6 trên nền vũ trụ) =================
const SVG = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs>" +
  "<radialGradient id='n' cx='.3' cy='.25' r='.95'><stop offset='0' stop-color='#1e1b4b'/><stop offset='.55' stop-color='#0a1020'/><stop offset='1' stop-color='#02040b'/></radialGradient>" +
  "<radialGradient id='p' cx='.78' cy='.82' r='.55'><stop offset='0' stop-color='#a855f7' stop-opacity='.45'/><stop offset='1' stop-color='#a855f7' stop-opacity='0'/></radialGradient>" +
  "<filter id='g' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='1.8' result='b'/><feMerge><feMergeNode in='b'/><feMergeNode in='SourceGraphic'/></feMerge></filter></defs>" +
  "<rect width='64' height='64' rx='14' fill='url(#n)'/><rect width='64' height='64' rx='14' fill='url(#p)'/>" +
  "<g fill='#fff'><circle cx='10' cy='12' r='.9' opacity='.85'/><circle cx='52' cy='9' r='.7' opacity='.6'/><circle cx='56' cy='30' r='.8' opacity='.7'/><circle cx='8' cy='44' r='.6' opacity='.6'/><circle cx='48' cy='53' r='.9' opacity='.8'/><circle cx='19' cy='56' r='.6' opacity='.5'/><circle cx='40' cy='6' r='.5' opacity='.5'/></g>" +
  "<path d='M21 13H46V21.5H30.5V28.5H43.5V36.5H30.5V51H21Z' fill='#14b8a6' filter='url(#g)'/>" +
  "<rect x='.75' y='.75' width='62.5' height='62.5' rx='13.4' fill='none' stroke='#14b8a6' stroke-opacity='.5' stroke-width='1.5'/></svg>";
const ICON = 'data:image/svg+xml,' + encodeURIComponent(SVG);
{ const i = s.indexOf('<link rel="icon" id="favicon"'); if (i < 0) throw new Error('favicon'); const j = s.indexOf('>', i); s = s.slice(0, i) + '<link rel="icon" id="favicon" type="image/svg+xml" href="' + ICON + '">' + s.slice(j + 1); }

// ================= mục 5: không bật bảng "Translate page" =================
rep('<html lang="vi">', '<html lang="vi" translate="no" class="notranslate">');
rep('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="google" content="notranslate">\n<meta http-equiv="Content-Language" content="vi">');

// ================= CSS =================
const CSS = `<style id="fix103css">
/* ---- bản 5.90 fix103 ---- */
/* mục 4: tên thẻ Tiện ích màu xanh */
.ti74t b{color:#14b8a6}
html.theme-light .ti74t b{color:#0f766e}
/* mục 7: thẻ bấm được, rê chuột sáng lên */
.ti74c[data-ti74open]{cursor:pointer;transition:box-shadow .15s,border-color .15s,transform .15s}
.ti74c[data-ti74open]:hover{border-color:rgba(20,184,166,.75);box-shadow:0 0 0 1px rgba(20,184,166,.55),0 0 22px rgba(20,184,166,.28);transform:translateY(-1px)}
.ti74c.open{box-shadow:0 0 0 2px #14b8a6,0 0 26px rgba(20,184,166,.35)!important;border-color:#14b8a6}
.ti85accs .ws82lab b{color:#14b8a6}
.ti103none .ws82acc{opacity:.55}
/* mục 1: khung Nuôi tài khoản xếp theo hàng */
.ti103rows{flex-basis:100%;display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px 16px;align-items:center;margin:4px 0 6px}
.ti103lab{color:#14b8a6;font-weight:700;font-size:13.5px;white-space:nowrap}
html.theme-light .ti103lab{color:#0f766e}
.ti103ctl{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center;min-width:0}
.ti103ctl .ti32f,.ti103rng{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;margin:0}
.ti103ctl .ti32f input{margin:0}
@media (max-width:700px){.ti103rows{grid-template-columns:minmax(0,1fr)}}
/* mục 3: Hồ sơ sản phẩm */
.cd103nav{position:sticky;top:calc(var(--top) + var(--strip) + 6px);z-index:4;display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px;padding:8px 10px;border-radius:12px;border:1px solid var(--line2);background:rgba(10,16,34,.82);backdrop-filter:blur(10px)}
html.theme-light .cd103nav{background:rgba(255,255,255,.92)}
#cd103nav.cd103nav{flex-direction:row!important}
#cd103nav.cd103nav a{width:auto!important;flex:0 0 auto!important;display:inline-flex!important;margin:0!important}
.cd103nav a{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:12.5px;border:1px solid transparent}
.cd103nav a:hover{border-color:rgba(20,184,166,.6);background:rgba(20,184,166,.12)}
.cd103nav a i{font-style:normal;width:18px;height:18px;border-radius:5px;background:rgba(20,184,166,.18);color:#14b8a6;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:800}
.card.cd103{border:1px solid var(--line2);border-left:4px solid #14b8a6;border-radius:12px;background-color:var(--card2);background-image:linear-gradient(90deg,rgba(20,184,166,.08),rgba(20,184,166,0) 50%);scroll-margin-top:calc(var(--top) + var(--strip) + 70px)}
.cd103h{display:flex;align-items:center;gap:10px;color:#14b8a6;margin:0 0 10px;font-size:17px}
html.theme-light .cd103h{color:#0f766e}
.cd103h .hint{font-weight:400}
.cd103n{flex:none;width:26px;height:26px;border-radius:8px;background:rgba(20,184,166,.18);color:#14b8a6;display:inline-flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.cd103i{margin-left:auto;flex:none;width:26px;height:26px;border-radius:50%;border:1px solid rgba(20,184,166,.5);background:transparent;color:#14b8a6;cursor:pointer;font-weight:700;font-size:13px}
.cd103i:hover,.cd103.cd103show .cd103i{background:rgba(20,184,166,.18)}
.cd103:not(.cd103show)>p.hint{display:none}
.cd103g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px}
.cd103g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 16px}
@media (max-width:800px){.cd103g2,.cd103g3{grid-template-columns:minmax(0,1fr)}}
#tab-caidat textarea{overflow:hidden;resize:vertical;min-height:44px}
#pVpsOnly{appearance:none;-webkit-appearance:none;width:40px;height:22px;border-radius:999px;background:rgba(148,163,184,.35);position:relative;cursor:pointer;transition:background .18s;vertical-align:middle;margin:0 8px 0 0;flex:none}
#pVpsOnly::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:left .18s;box-shadow:0 1px 3px rgba(0,0,0,.35)}
#pVpsOnly:checked{background:#14b8a6}
#pVpsOnly:checked::after{left:21px}
#tab-caidat details.comp50,#compBody{display:none!important}
/* mục 8: đồng hồ Tổng quan */
.clk103{display:flex;align-items:center;gap:14px;padding:10px 16px;border-radius:14px;border:1px solid rgba(20,184,166,.45);background:linear-gradient(135deg,rgba(13,22,46,.72),rgba(28,16,60,.62));backdrop-filter:blur(12px);box-shadow:0 0 0 1px rgba(168,85,247,.12) inset,0 0 22px rgba(20,184,166,.18),0 8px 26px rgba(0,0,0,.35);flex:0 1 auto;min-width:0;position:relative;overflow:hidden}
.clk103:before{content:"";position:absolute;left:12px;right:12px;top:0;height:1px;background:linear-gradient(90deg,transparent,#14b8a6,#a855f7,transparent)}
.clk103ic{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:radial-gradient(circle at 30% 30%,rgba(20,184,166,.35),rgba(20,184,166,.06));border:1px solid rgba(20,184,166,.5);color:#14b8a6;box-shadow:0 0 14px rgba(20,184,166,.35)}
.clk103ic svg{animation:clk103spin 12s linear infinite}
@keyframes clk103spin{to{transform:rotate(360deg)}}
.clk103t{font:700 30px/1 "Consolas","Cascadia Mono",ui-monospace,monospace;letter-spacing:.04em;color:#fff;text-shadow:0 0 12px rgba(20,184,166,.6);white-space:nowrap}
.clk103t small{font-size:17px;color:#5eead4;margin-left:2px}
.clk103d{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:12.5px;color:#cbd5e1;border-left:1px solid rgba(148,163,184,.25);padding-left:14px}
.clk103d b{color:#fff;font-weight:700}
.clk103d .lu{color:#c4b5fd}
.clk103d .lu b{color:#e9d5ff}
@media (prefers-reduced-motion:reduce){.clk103ic svg{animation:none}}
html.theme-light .clk103{background:#fff;border-color:#99f6e4;box-shadow:0 6px 18px rgba(30,50,90,.08)}
html.theme-light .clk103t{color:#0f172a;text-shadow:none}
html.theme-light .clk103t small{color:#0f766e}
html.theme-light .clk103d{color:#475569}
html.theme-light .clk103d b{color:#0f172a}
html.theme-light .clk103d .lu,html.theme-light .clk103d .lu b{color:#7c3aed}
/* mục 9: đường kẻ góc trên / dưới thanh bên thẳng hàng thanh tiêu đề / chân trang */
.side-scroll{padding-top:0}
.brand{height:var(--top);min-height:var(--top);flex:0 0 auto;padding:0 14px;align-items:center;box-sizing:border-box}
.theme-foot{display:none!important}
.side-ver103{flex:0 0 auto;height:var(--foot);box-sizing:border-box;border-top:1px solid var(--line);display:flex;flex-direction:column;justify-content:center;gap:2px;padding:0 16px;font-size:11.5px;color:var(--muted)}
.side-ver103 b{color:#14b8a6;font:600 11px var(--mono)}
/* mục 10: công tắc Sáng / Tối kiểu iPhone trên thanh trạng thái */
.thm103{position:relative;display:inline-flex;flex:0 0 auto;width:52px;height:26px;margin:0 2px;cursor:pointer}
.thm103 input{position:absolute;opacity:0;width:0;height:0}
.thm103 span{position:absolute;inset:0;border-radius:999px;background:#cbd5e1;transition:background .2s;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}
.thm103 span:before{content:"☀️";position:absolute;top:2px;left:2px;width:22px;height:22px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:12px;line-height:1;transition:left .2s;box-shadow:0 1px 3px rgba(0,0,0,.35)}
.thm103 input:checked+span{background:#14b8a6;box-shadow:0 0 10px rgba(20,184,166,.45)}
.thm103 input:checked+span:before{content:"🌙";left:28px;background:#0b1530}
/* mục 11: logo mới */
.logo.logo-tech{background:none;box-shadow:0 0 14px rgba(20,184,166,.45),0 0 24px rgba(168,85,247,.25)}
</style>
</head>`;
rep('</head>', CSS);

// ================= mục 9 + 10: khối chân thanh bên + giữ nút cũ (ẩn) =================
rep('  <div class="theme-foot"><button class="btn sm" id="themeBtn82" title="Chuyển giao diện Sáng/Tối">☀️ Chuyển sang Sáng</button></div>\n</header>',
  '  <div class="theme-foot"><button class="btn sm" id="themeBtn82" title="Chuyển giao diện Sáng/Tối">☀️ Chuyển sang Sáng</button></div>\n  <div class="side-ver103"><span>Trợ lý Tìm Khách</span><b>Bản 5.90 · Tìm Khách FB</b></div>\n</header>');
rep("function applyTheme82() { const light = db && db.settings && db.settings.theme === 'light'; document.documentElement.classList.toggle('theme-light', !!light);",
  "function applyTheme82() { const light = db && db.settings && db.settings.theme === 'light'; document.documentElement.classList.toggle('theme-light', !!light); { const s103 = document.getElementById('thm103'); if (s103) s103.checked = !light; }   /* bản 5.90 fix103 */");

// ================= mục 6: khởi động vào Tổng quan =================
rep("showTab(_tab566); }   // bản 5.66: mở lại đúng trang đăng lần cuối, không hợp lệ thì về Tổng quan",
  "showTab('tongquan'); }   // bản 5.90 fix103: khởi động luôn vào Tổng quan (trang con Đăng bài lần cuối vẫn được nhớ)");

// ================= mục 8: đồng hồ thay chữ tiêu đề Tổng quan =================
rep('<div class="o98-ttl"><h2>Tổng quan tìm khách hàng</h2><p id="ov98sub">Nhóm, khách tiềm năng và việc cần làm — số liệu thật trên máy anh.</p></div>',
  '<div class="clk103" id="clk103" title="Giờ hiện tại · lịch dương · lịch âm Việt Nam">' +
  '<span class="clk103ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg></span>' +
  '<span class="clk103t" id="clk103t">--:--<small>:--</small></span>' +
  '<span class="clk103d"><span id="clk103s">…</span><span class="lu" id="clk103l">…</span></span></div><p id="ov98sub" hidden></p>');

// ================= mục 3: Hồ sơ sản phẩm =================
rep('<p class="hint">Bản 5.86 (đợt 1)', '<p class="hint" hidden>Bản 5.86 (đợt 1)');
rep(`  <div class="card">
    <h2>Sản phẩm của anh <span class="hint">· hồ sơ "<span id="profEditName"></span>"</span></h2>
    <div class="row">
      <div><label>Tên hồ sơ / sản phẩm, dịch vụ</label><input type="text" id="pName"></div>
      <div><label>Khu vực phục vụ</label><input type="text" id="pArea" placeholder="VD: Hà Nội và các tỉnh lân cận (để trống = toàn quốc)"></div>
    </div>
    <div class="row">
      <div><label>Gọi khách là</label><input type="text" id="pXung" placeholder="bạn"></div>
      <div><label>Tự xưng là</label><input type="text" id="pSelf" placeholder="bên mình"></div>
    </div>
    <label>Sản phẩm / dịch vụ</label>
    <textarea id="pProduct" rows="2" placeholder="VD: Thiết kế và thi công nội thất trọn gói cho căn hộ 50–120m²"></textarea>
    <label>Điểm mạnh <span class="hint">(để agent hiểu, không chèn nguyên văn vào câu trả lời)</span></label>
    <textarea id="pUsp" rows="2"></textarea>
    <label>Lời mời <span class="hint">(câu kết, dùng trong mẫu câu bằng {loi_moi})</span></label>
    <input type="text" id="pCta">
    <!-- Bản 3.4: thông tin giới thiệu trong TIN NHẮN riêng (không dùng trong bình luận) -->
    <div class="row">
      <div><label>Tên người liên hệ <span class="hint">(giới thiệu trong tin nhắn)</span></label><input type="text" id="pContact" placeholder="VD: Lê Hạnh"></div>
      <div><label>Công ty</label><input type="text" id="pCompany" placeholder="VD: Gdata"></div>
      <div><label>Số điện thoại</label><input type="text" id="pPhone" placeholder="VD: 0935 480 817"></div>
    </div>
    <label>Khách hàng lý tưởng</label>
    <textarea id="pIcp" rows="4"></textarea>
  </div>`,
`  <nav class="cd103nav" id="cd103nav">
    <a href="#" data-cd103go="cd103a"><i>1</i>Sản phẩm &amp; xưng hô</a><a href="#" data-cd103go="cd103b"><i>2</i>Nội dung giới thiệu</a><a href="#" data-cd103go="cd103c"><i>3</i>Người liên hệ</a><a href="#" data-cd103go="cd103d"><i>4</i>Khách lý tưởng</a><a href="#" data-cd103go="cd103e"><i>5</i>Từ khóa chấm điểm</a><a href="#" data-cd103go="cd103f"><i>6</i>Lọc người bán</a><a href="#" data-cd103go="cd103g"><i>7</i>Mẫu câu trả lời</a><a href="#" data-cd103go="cd103h"><i>8</i>Dữ liệu</a>
  </nav>
  <div class="card cd103" id="cd103a">
    <h2 class="cd103h"><span class="cd103n">1</span>Sản phẩm &amp; xưng hô <span class="hint">· hồ sơ "<span id="profEditName"></span>"</span></h2>
    <div class="cd103g2">
      <div><label>Tên hồ sơ / sản phẩm, dịch vụ</label><input type="text" id="pName"></div>
      <div><label>Khu vực phục vụ</label><input type="text" id="pArea" placeholder="VD: Hà Nội và các tỉnh lân cận (để trống = toàn quốc)"></div>
      <div><label>Gọi khách là</label><input type="text" id="pXung" placeholder="bạn"></div>
      <div><label>Tự xưng là</label><input type="text" id="pSelf" placeholder="bên mình"></div>
    </div>
  </div>
  <div class="card cd103" id="cd103b">
    <h2 class="cd103h"><span class="cd103n">2</span>Nội dung giới thiệu</h2>
    <label>Sản phẩm / dịch vụ</label>
    <textarea id="pProduct" rows="2" placeholder="VD: Thiết kế và thi công nội thất trọn gói cho căn hộ 50–120m²"></textarea>
    <label>Điểm mạnh <span class="hint">(để agent hiểu, không chèn nguyên văn vào câu trả lời)</span></label>
    <textarea id="pUsp" rows="2"></textarea>
    <label>Lời mời <span class="hint">(câu kết, dùng trong mẫu câu bằng {loi_moi})</span></label>
    <input type="text" id="pCta">
  </div>
  <!-- Bản 3.4: thông tin giới thiệu trong TIN NHẮN riêng (không dùng trong bình luận) -->
  <div class="card cd103" id="cd103c">
    <h2 class="cd103h"><span class="cd103n">3</span>Người liên hệ <span class="hint">· giới thiệu trong tin nhắn riêng</span></h2>
    <div class="cd103g3">
      <div><label>Tên người liên hệ</label><input type="text" id="pContact" placeholder="VD: Lê Hạnh"></div>
      <div><label>Công ty</label><input type="text" id="pCompany" placeholder="VD: Gdata"></div>
      <div><label>Số điện thoại</label><input type="text" id="pPhone" placeholder="VD: 0935 480 817"></div>
    </div>
  </div>
  <div class="card cd103" id="cd103d">
    <h2 class="cd103h"><span class="cd103n">4</span>Khách hàng lý tưởng</h2>
    <textarea id="pIcp" rows="4"></textarea>
  </div>`);
rep('  <div class="card">\n    <h2>Từ khóa ngành <span class="hint">(cách nhau bằng dấu phẩy)</span></h2>',
  '  <div class="card cd103" id="cd103e">\n    <h2 class="cd103h"><span class="cd103n">5</span>Từ khóa chấm điểm <span class="hint">· cách nhau bằng dấu phẩy</span></h2>');
rep('  <div class="card">\n    <div class="row" style="justify-content:space-between">\n      <h2 style="margin:0;flex:1 1 auto">Danh sách đối thủ / người bán <span class="hint" id="compInfo"></span></h2>\n    </div>\n    <p class="hint">Agent tự thêm người nó xác định là người bán, đối thủ, seeder. Anh cũng thêm được bằng nút "Đây là đối thủ" trên từng khách. Người trong danh sách tự bị loại ở mọi lần quét sau. Xóa khỏi danh sách nếu agent nhận nhầm.</p>',
  '  <div class="card cd103" id="cd103f">\n    <h2 class="cd103h"><span class="cd103n">6</span>Lọc người bán / đối thủ <span class="hint" id="compInfo"></span></h2>\n    <div id="comp103">Tool tự nhớ người bán / đối thủ để loại ngay ở các lần quét sau (không tốn lượt AI chấm lại).</div>\n    <p class="hint">Bản 5.90 fix103: không hiện danh sách nữa cho nhẹ máy. Mỗi người chỉ giữ tên + link để nhận ra; người agent tự thêm được giữ 30 ngày, người anh tự bấm "Đây là đối thủ" giữ mãi. Agent nhận nhầm ai thì bấm "Không phải đối thủ" trên khách đó.</p>');
rep('  <div class="card">\n    <h2>Mẫu câu trả lời</h2>', '  <div class="card cd103" id="cd103g">\n    <h2 class="cd103h"><span class="cd103n">7</span>Mẫu câu trả lời</h2>');
rep('  <div class="card" style="margin-top:14px">\n    <h2>Dữ liệu</h2>', '  <div class="card cd103" id="cd103h" style="margin-top:14px">\n    <h2 class="cd103h"><span class="cd103n">8</span>Dữ liệu</h2>');

// ================= mục 2: đối thủ gọn =================
rep("db.competitors.push({ id: uid(), name: name || '(không rõ tên)', profileUrl: profileUrl || '', reason: (reason || '').slice(0, 160), source, at: Date.now(), prof: pid });",
  "db.competitors.push({ id: uid(), name: name || '(không rõ tên)', profileUrl: profileUrl || '', ...(source === 'anh' ? { source: 'anh' } : {}), at: Date.now(), prof: pid });   // bản 5.90 fix103: chỉ giữ tên + link");

// ================= mục 12: nhân bản bài =================
rep(`<button type="button" class="btn kho-btn" data-khoedit542="' + p.id + '">Sửa</button><button type="button" class="btn kho-btn del" data-khodel542="' + p.id + '">Xóa</button>`,
  `<button type="button" class="btn kho-btn" data-khoedit542="' + p.id + '">Sửa</button><button type="button" class="btn kho-btn" data-khodup103="' + p.id + '" title="Tạo bản sao để đăng theo khung giờ / tài khoản khác">⧉ Nhân bản</button><button type="button" class="btn kho-btn del" data-khodel542="' + p.id + '">Xóa</button>`);
rep("  const pcOwn = postCfg72(postId), last590 = (db.settings || {}).lastPostCfg590 || lastFromSaved590();",
  "  const pcOwn = postCfg72(postId), last590 = dupLast103(post) || (db.settings || {}).lastPostCfg590 || lastFromSaved590();   // bản 5.90 fix103: bản sao -> điền sẵn NHÓM của bài gốc, tài khoản để trống");
rep("    const post = posts41().find(p => p.id === run.postId); if (!post) throw new Error('bài viết đã bị xóa khỏi kho');",
  "    const post = posts41().find(p => p.id === run.postId); if (!post) throw new Error('bài viết đã bị xóa khỏi kho');\n" +
  "    if (dupClash103(post, run)) { run.status = 'failed'; run.doneAt = Date.now(); run.err = 'TRUNG_BAN_SAO: bản khác của cùng bài đã lên ' + ((t && t.name) || 'nhóm này') + ' hôm nay — bỏ lượt này để Facebook không coi là spam'; addLog('dangbai', '⏭ ' + ((t && t.name) || '') + ' (' + accName(acct) + '): ' + run.err + '.'); return; }   // bản 5.90 fix103");

// ================= mục 7: tài khoản theo từng tiện ích =================
rep("function ti49Accts() {\n  const c = ti32(), ids = accounts41().map(x => x.id);",
  "function ti49Accts(k) {\n  { let key = k; try { key = k || ti103Run || ti74Open; } catch (e) { key = k; } if (key && TI103_KEYS.includes(key)) { const ids0 = accounts41().map(x => x.id); return (ti103By()[key] || []).filter(x => ids0.includes(x)); } }   // bản 5.90 fix103: mỗi tiện ích nhớ tài khoản riêng\n  const c = ti32(), ids = accounts41().map(x => x.id);");
rep("  const c = ti32().uid, groups = gc68Groups(c.links), accts = ids || ti49Accts();", "  const c = ti32().uid, groups = gc68Groups(c.links), accts = ids || ti49Accts('uid');");
rep("  const c = ti32().gcmt, accts = ti49Accts(), groups = gc68Groups(c.links);", "  const c = ti32().gcmt, accts = ti49Accts('gcmt'), groups = gc68Groups(c.links);\n  if (!accts.length) return 'Chưa chọn tài khoản cho Bình luận bài nhóm: bấm vào thẻ 6 rồi chọn tài khoản ở hàng Chạy bằng.';");
rep("    if (it.k === 'friend') { const ac = ti49Accts(), n =", "    if (it.k === 'friend') { const ac = ti49Accts('friend'), n =");
rep("    if (it.k === 'nuoi') { const t = c.nuoi.last && c.nuoi.last[c.acct]; return t ? 'Lần gần nhất ' + ago73(t) : 'Chưa chạy lần nào'; }",
  "    if (it.k === 'nuoi') { const t = Math.max(0, ...Object.values(c.nuoi.last || {}).map(Number).filter(x => x > 0)); return t ? 'Lần gần nhất ' + ago73(t) : 'Chưa chạy lần nào'; }");
// thẻ: bỏ nút Cài đặt / Mở, bấm cả thẻ để mở; Tham gia nhóm có nút Chạy
rep("      : (it.run ? '<button class=\"btn sm pri\" data-ti32run=\"' + it.run + '\">▶ Chạy</button>' : '');",
  "      : '<button class=\"btn sm pri\" data-ti32run=\"' + (it.run || 'joinrun') + '\">▶ Chạy</button>';");
rep("    return '<div class=\"ti74c' + (r ? ' run' : '') + (open ? ' open' : '') + '\" style=\"' + (r ? '--c74:' + col : '') + '\">' +",
  "    return '<div class=\"ti74c' + (r ? ' run' : '') + (open ? ' open' : '') + '\" data-ti74open=\"' + it.k + '\" title=\"Bấm để ' + (open ? 'thu gọn' : 'mở cài đặt và chọn tài khoản') + '\" style=\"' + (r ? '--c74:' + col : '') + '\">' +");
rep("      '<div class=\"ti74b\">' + btns + '<button class=\"btn sm\" data-ti74open=\"' + it.k + '\">' + (open ? '✕ Thu gọn' : (it.run || r ? '⚙ Cài đặt' : '⚙ Mở')) + '</button></div></div>';",
  "      '<div class=\"ti74b\">' + btns + '</div></div>';");
rep("  const op = t.closest('[data-ti74open]');\n  if (op) {", "  const op = t.closest('[data-ti74open]');\n  if (op && (op.tagName === 'BUTTON' || !t.closest('button,a,input,label,select,textarea'))) {");
// hàng "Chạy bằng" theo tiện ích đang chọn
rep("  const ac = new Set(ti49Accts()), A = accounts41();", "  const key103 = ti74Open, ac = new Set(key103 ? ti49Accts(key103) : []), A = accounts41(), it103 = TI74.find(x => x.k === key103);");
rep("      return '<div class=\"ws82row ti85accs\"><div class=\"ws82left\"><span class=\"ws82lab\">Chạy bằng <span class=\"hint\">(' + ac.size + '/' + A.length + ')</span></span>",
  "      return '<div class=\"ws82row ti85accs' + (key103 ? '' : ' ti103none') + '\"><div class=\"ws82left\"><span class=\"ws82lab\">Chạy bằng' + (it103 ? ' · <b>' + esc(it103.name) + '</b> <span class=\"hint\">(' + ac.size + '/' + A.length + ')</span>' : ' <span class=\"hint\">— bấm 1 tiện ích để xem / chọn tài khoản</span>') + '</span>");
rep("        '<div class=\"ws82right\">' + (A.length > 1 ?", "        '<div class=\"ws82right\">' + (A.length > 1 && key103 ?");
rep("  if (t.closest('[data-ti85none]')) { e.preventDefault(); const c = ti32(), keep = ti49Accts()[0]; c.accts = [keep]; c.acct = keep; save(); renderTi32(); toast('Chỉ giữ ' + accName(keep) + ' (cần ít nhất 1 tài khoản).'); return; }   // bản 5.90 fix85",
  "  if (t.closest('[data-ti85none]')) { e.preventDefault(); if (!ti74Open) return; ti103By()[ti74Open] = []; save(); renderTi32(); toast('Đã bỏ hết tài khoản của tiện ích này.'); return; }   // bản 5.90 fix103");
rep("  if (t.closest('[data-ti74all]')) { e.preventDefault(); const c = ti32(); c.accts = accounts41().map(x => x.id); c.acct = c.accts[0]; save(); renderTi32(); toast('Đã chọn hết ' + c.accts.length + ' tài khoản.'); return; }",
  "  if (t.closest('[data-ti74all]')) { e.preventDefault(); if (!ti74Open) return; ti103By()[ti74Open] = accounts41().map(x => x.id); save(); renderTi32(); toast('Đã chọn hết ' + accounts41().length + ' tài khoản cho tiện ích này.'); return; }");
rep("  if (t.dataset.ti49a !== undefined) { const set = new Set(ti49Accts()); if (t.checked) set.add(t.dataset.ti49a); else set.delete(t.dataset.ti49a); if (!set.size) { t.checked = true; toast('Cần tick ít nhất 1 tài khoản.'); return; } c.accts = accounts41().map(x => x.id).filter(x => set.has(x)); c.acct = c.accts[0]; save(); renderTi32(); return; }   // fix49",
  "  if (t.dataset.ti49a !== undefined) { if (!ti74Open) { t.checked = false; toast('Bấm chọn 1 tiện ích trước, rồi chọn tài khoản cho tiện ích đó.'); renderTi32(); return; } const set = new Set(ti49Accts(ti74Open)); if (t.checked) set.add(t.dataset.ti49a); else set.delete(t.dataset.ti49a); ti103By()[ti74Open] = accounts41().map(x => x.id).filter(x => set.has(x)); if (ti103By()[ti74Open].length) { c.acct = ti103By()[ti74Open][0]; } save(); renderTi32(); return; }   // bản 5.90 fix103");
// nút Chạy: dùng tài khoản đã nhớ của đúng tiện ích
rep("  const c = ti32(), a = ti49Accts()[0] || c.acct || 'main', k = b.dataset.ti32run;\n  if (k === 'stop') { ti32Stop = true; ti32Say('Đang dừng sau bước hiện tại...'); return; }\n  if (k === 'nuoi') return ti32Run('Nuôi tài khoản', a, () => ti32Nuoi(a), 'nuoi');",
  "  const k = b.dataset.ti32run;\n  if (k === 'stop') { ti32Stop = true; ti32Say('Đang dừng sau bước hiện tại...'); return; }\n" +
  "  ti103Run = TI103_RUNKEY[k] || null;   // bản 5.90 fix103\n" +
  "  try {\n" +
  "  const c = ti32(), a = ti49Accts()[0] || c.acct || 'main';\n" +
  "  if (ti103Run && !ti49Accts().length && !['uidopen', 'hexp94', 'hclr94', 'gcreset', 'gcdel', 'gcpick', 'savefriend', 'clearg', 'addg'].includes(k)) { const key = ti103Run; if (ti74Open !== key) { ti74Open = key; renderTi32(); } toast('Chưa chọn tài khoản cho tiện ích này: bấm vào ô tài khoản ở hàng \"Chạy bằng\" rồi bấm Chạy lại.', 7000); return; }\n" +
  "  if (k === 'joinrun') { if (ti32GroupSlugs(c.grp.links).length) return ti49Multi('Tham gia nhóm theo link', x => ti32JoinLinks(x), null, 'join'); if (String(c.grp.kw || '').trim()) return ti49Multi('Tìm + tham gia nhóm', x => ti32FindJoin(x), null, 'join'); if (ti74Open !== 'grp') { ti74Open = 'grp'; renderTi32(); } toast('Nhập từ khóa hoặc link nhóm trong khung Tham gia nhóm trước.'); return; }\n" +
  "  if (k === 'nuoi') return ti49Multi('Nuôi tài khoản', x => ti32Nuoi(x), null, 'nuoi');");
rep("  if (k === 'macro') { const o = $('ti32MacroOut'); if (o) o.innerHTML = [0, 1, 2].map(() => '• ' + esc(macro32(c.macroTest, { you: 'Nam', me: accName(a) }))).join('<br>'); return; }\n});",
  "  if (k === 'macro') { const o = $('ti32MacroOut'); if (o) o.innerHTML = [0, 1, 2].map(() => '• ' + esc(macro32(c.macroTest, { you: 'Nam', me: accName(a) }))).join('<br>'); return; }\n  } finally { ti103Run = null; }\n});");
// tự nuôi: chạy cho các tài khoản đã chọn ở tiện ích Nuôi
rep("setInterval(() => { try { if (!DESKTOP || !window.__tlkReady || typeof db === 'undefined' || !db.ti32 || !db.ti32.nuoi.auto) return; const a = db.ti32.acct || 'main', c = db.ti32.nuoi;",
  "setInterval(() => { try { if (!DESKTOP || !window.__tlkReady || typeof db === 'undefined' || !db.ti32 || !db.ti32.nuoi.auto) return; const c = db.ti32.nuoi; for (const a of ti49Accts('nuoi')) {   // bản 5.90 fix103: mọi tài khoản đã chọn ở tiện ích Nuôi");
// đóng vòng for (thêm "}" trước "} catch")
{ const i = s.indexOf("for (const a of ti49Accts('nuoi')) {"); const j = s.indexOf("} catch (e) {} }, 60000);", i); if (i < 0 || j < 0) throw new Error('nuoi auto'); s = s.slice(0, j) + "} " + s.slice(j); }
// trong vòng for: "return" -> "continue"
{ const i = s.indexOf("for (const a of ti49Accts('nuoi')) {"); const j = s.indexOf("}, 60000);", i); let seg = s.slice(i, j); seg = seg.replace("< Math.max(15, +c.every || 120) * 60000) return;", "< Math.max(15, +c.every || 120) * 60000) continue;"); s = s.slice(0, i) + seg + s.slice(j); }
// lệnh bot tien_ich: nhớ tài khoản cho đúng tiện ích
rep("    if (multi49) c.accts = ids49.slice();\n    c.acct = ac.id; save();",
  "    if (multi49) c.accts = ids49.slice();\n    { const k103 = { ket_ban_nhom: 'friend', tim_tham_gia_nhom: 'grp', tham_gia_nhom_link: 'grp', nuoi: 'nuoi', quet_tuong_tac: 'harvest' }[a.viec]; if (k103) ti103By()[k103] = multi49 ? ids49.slice() : [ac.id]; }   // bản 5.90 fix103\n    c.acct = ac.id; save();");

// ================= mục 1: khung Nuôi tài khoản =================
rep("    card('1. Nuôi tài khoản', ti32Field('nuoi.scroll', 'Lướt bảng tin', 'text', 50, 'lần') + ti32Field('nuoi.likePct', 'Tỉ lệ like', 'text', 50, '%') + ti32Field('nuoi.accept', 'Chấp nhận tối đa', 'text', 50, 'lời mời') +\n" +
  "      ti32Field('nuoi.reels', 'Xem Reels', 'text', 50, 'reel') + ti32Field('nuoi.reelFrom', 'mỗi reel', 'text', 46, '') + ti32Field('nuoi.reelTo', '–', 'text', 46, 'giây') +\n" +
  "      ti32Field('nuoi.videos', 'Xem video', 'text', 50, 'video') + ti32Field('nuoi.vidFrom', 'mỗi video', 'text', 46, '') + ti32Field('nuoi.vidTo', '–', 'text', 46, 'giây') + '<span class=\"ti32g\">' + ti32Field('nuoi.auto', 'Tự chạy mỗi', 'check') + ti32Field('nuoi.every', '', 'text', 60, 'phút') + '</span>',",
  "    card('1. Nuôi tài khoản', '<div class=\"ti103rows\">' +   // bản 5.90 fix103: xếp theo hàng, nhãn thẳng cột\n" +
  "      '<span class=\"ti103lab\">📰 Bảng tin</span><div class=\"ti103ctl\">' + ti32Field('nuoi.scroll', 'Lướt', 'text', 56, 'lần') + ti32Field('nuoi.likePct', 'Tỉ lệ like', 'text', 56, '%') + '</div>' +\n" +
  "      '<span class=\"ti103lab\">🎞 Reels</span><div class=\"ti103ctl\">' + ti32Field('nuoi.reels', 'Xem', 'text', 56, 'reel') + '<span class=\"ti103rng\">' + ti32Field('nuoi.reelFrom', 'mỗi reel', 'text', 50, '') + ti32Field('nuoi.reelTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "      '<span class=\"ti103lab\">▶ Video</span><div class=\"ti103ctl\">' + ti32Field('nuoi.videos', 'Xem', 'text', 56, 'video') + '<span class=\"ti103rng\">' + ti32Field('nuoi.vidFrom', 'mỗi video', 'text', 50, '') + ti32Field('nuoi.vidTo', '–', 'text', 50, 'giây') + '</span></div>' +\n" +
  "      '<span class=\"ti103lab\">🤝 Kết bạn</span><div class=\"ti103ctl\">' + ti32Field('nuoi.accept', 'Chấp nhận tối đa', 'text', 56, 'lời mời') + '</div>' +\n" +
  "      '<span class=\"ti103lab\">⏱ Tự chạy</span><div class=\"ti103ctl\"><span class=\"ti103rng\">' + ti32Field('nuoi.auto', 'Tự chạy mỗi', 'check') + ti32Field('nuoi.every', '', 'text', 60, 'phút') + '</span></div>' +\n" +
  "      '</div>',");
rep("Lần gần nhất: ' + (c.nuoi.last[c.acct] ? new Date(c.nuoi.last[c.acct]).toLocaleString('vi-VN') : 'chưa chạy') + '.')",
  "Chạy bằng các tài khoản đã chọn cho tiện ích này (mỗi tài khoản 1 thanh tiến trình). Lần gần nhất: ' + (() => { const t = Math.max(0, ...Object.values(c.nuoi.last || {}).map(Number).filter(x => x > 0)); return t ? new Date(t).toLocaleString('vi-VN') : 'chưa chạy'; })() + '.')");

// ================= mục 13: agent Telegram =================
// (a) lịch sử: chỉ lấy hội thoại thật (câu anh + câu em đáp ngay sau), bỏ thông báo tự động
rep("  const hist = chat41().slice(-16, -1).filter(m => ['me', 'luna', 'opus', 'sol', 'tool'].includes(m.who)).map(m => ({ role: m.who === 'me' ? 'user' : 'assistant', content: String(m.text || '').slice(0, 600) }));\n  const ctx = { ...ag35Ctx(), so_tay: note36(), viec_dang_hoi_anh: pend36 ? { cau_hoi: pend36.cau_hoi, cac_viec: pend36.steps } : null };",
  "  const hist = hist103();   // bản 5.90 fix103: 10 lượt hỏi–đáp gần nhất, không lẫn thông báo tự động\n" +
  "  const kh103 = khachLienQuan103(text);\n" +
  "  const ctx = { ...ag35Ctx(), so_tay: note36(), viec_dang_hoi_anh: pend36 ? { cau_hoi: pend36.cau_hoi, cac_viec: pend36.steps } : null, khach_dang_ban: kh103, nao: brainInfo103() };");
rep("    '- Anh HỎI (số liệu, tình trạng, cách dùng): trả lời trong tra_loi dựa trên SỐ LIỆU, không bịa; ke_hoach rỗng. hom_nay là số hôm nay, tong_cong là cộng dồn — hỏi hôm nay thì chỉ dùng hom_nay.\\n' +",
  "    '- Anh HỎI (số liệu, tình trạng, cách dùng): trả lời trong tra_loi dựa trên SỐ LIỆU, không bịa; ke_hoach rỗng. hom_nay là số hôm nay, tong_cong là cộng dồn — hỏi hôm nay thì chỉ dùng hom_nay.\\n' +\n" +
  "    '- KHÔNG ĐOÁN (bản fix103): hỏi về 1 khách cụ thể (vì sao chưa gửi, đã gửi chưa, vì sao chờ duyệt) thì CHỈ dùng khach_dang_ban trong SỐ LIỆU (trạng thái thật: da_binh_luan / da_nhan_tin kèm giờ, loi, vi_sao). Không có khách đó trong khach_dang_ban thì gọi lệnh tra_cuu_khach {ten} (an toàn) thay vì đoán. TUYỆT ĐỐI không nói khách \"đang chờ duyệt\" khi da_binh_luan / da_nhan_tin đã có giờ.\\n' +\n" +
  "    '- Câu nối tiếp ngắn (\"phê duyệt\", \"duyệt đi\", \"gửi đi\", \"em tự gửi đi\", \"ok gửi luôn\") là nói về khách / việc đang bàn trong lịch sử trò chuyện và khach_dang_ban.khach_vua_ban — tự hiểu, không hỏi lại. Muốn gửi cho khách đó: dùng gui_binh_luan / gui_tin_nhan với khach = [tên]; khách đã được gửi rồi thì trả lời đã gửi lúc nào, không gửi lại.\\n' +\n" +
  "    '- Anh gõ sai / thiếu dấu (\"gưit\" = gửi, \"ko\" = không, \"dc\" = được, \"ib\" = nhắn tin) vẫn hiểu bình thường.\\n' +");
// (b) lệnh tra cứu khách (an toàn)
rep("const SAFE36 = ['trang_thai',", "const SAFE36 = ['tra_cuu_khach', 'trang_thai',");
rep("  cai_dat_nganh: { mo_ta:",
  "  tra_cuu_khach: { mo_ta: 'Tra cứu ĐÚNG trạng thái 1 hoặc vài khách theo tên (điểm, hạng, đã bình luận / nhắn tin lúc nào, lỗi, vì sao chờ duyệt / chưa tự gửi). tham_so: {ten: \"tên khách\"}', outward: false, run: async a => {   // bản 5.90 fix103\n" +
  "    const L = khachTim103(a && (a.ten || a.khach || a.name)); if (!L.length) return 'Không thấy khách nào tên \"' + ((a && (a.ten || a.khach)) || '') + '\" trong danh sách.';\n" +
  "    try { note36().khach_vua_ban = L.slice(0, 3).map(l => l.id); save(); } catch (e) {}\n" +
  "    return L.slice(0, 5).map(l => { const x = khachTrangThai103(l); return x.ten + ' (' + x.hang + ', ' + x.diem + ' điểm, ' + x.loai + (x.nhom ? ', nhóm ' + x.nhom : '') + '): ' + x.tom_tat; }).join('\\n');\n" +
  "  } },\n" +
  "  cai_dat_nganh: { mo_ta:");
rep("  gui_binh_luan: { mo_ta: 'Gửi bình luận đã soạn cho khách. tham_so: {khach: [\"tên\"]}", "  gui_binh_luan: { mo_ta: 'Gửi bình luận đã soạn cho khách (cũng là \"duyệt + gửi\" khách đang chờ duyệt; khách đã được bình luận rồi thì không gửi lại). tham_so: {khach: [\"tên\"]}");
rep("  gui_tin_nhan: { mo_ta: 'Gửi tin nhắn riêng cho khách. tham_so: {khach: [\"tên\"]}", "  gui_tin_nhan: { mo_ta: 'Gửi tin nhắn riêng cho khách (khách đã được nhắn rồi thì không gửi lại). tham_so: {khach: [\"tên\"]}");
// (c) não: câu trả lời chữ thường cho Trợ lý -> dùng luôn, không hỏi lại (đỡ chậm); báo 1 lần khi Sol chưa đăng nhập
rep("async function brainJ54(messages, extra, label) {\n  const raw = String(await callBrain(messages, extra) || '');\n  try { return parseJ41(raw); } catch (e) {",
  "async function brainJ54(messages, extra, label) {\n  const raw = String(await callBrain(messages, extra) || '');\n  try { return parseJ41(raw); } catch (e) {\n" +
  "    { const r103 = fixJson103(raw); if (r103) return r103; }   // bản 5.90 fix103: sửa JSON hỏng nhẹ (thiếu ngoặc, dấu phẩy thừa, bọc ```)\n" +
  "    if (label === 'Trợ lý Telegram' && !/[{}]/.test(raw) && raw.trim() && raw.length <= 1500) { addLog('agent', 'Não trả lời bằng chữ thường: dùng luôn làm câu trả lời (không hỏi lại).', true); return { tra_loi: raw.trim(), ke_hoach: [] }; }");
// (d) tin đến dồn khi đang bận: gộp lại 1 lần, báo 1 lần
rep("  if (agentBusy41) { agentQueue563.push({ text, src }); chatPush('tool', 'Em đã nhận câu này, đang xử lý câu trước xong em trả lời câu này ngay.', src); return; }",
  "  if (agentBusy41) { const first103 = !agentQueue563.length; agentQueue563.push({ text, src }); if (first103) chatPush('tool', 'Dạ em đang trả lời câu trước, các câu anh nhắn thêm em gộp lại trả lời luôn ạ.', src); return; }   // bản 5.90 fix103");
rep("  } finally { agentBusy41 = false; if (agentQueue563.length) { const nx563 = agentQueue563.shift(); agentAsk(nx563.text, nx563.src); } }",
  "  } finally { agentBusy41 = false; if (agentQueue563.length) { const all103 = agentQueue563.splice(0), src103 = all103[all103.length - 1].src; agentAskMerged103(all103.map(x => x.text).join('\\n'), src103); } }   // bản 5.90 fix103: gộp các câu dồn");

// ================= JS chung =================
const JS = String.raw`/* ---------- bản 5.90 fix103 ---------- */
// mục 7: tài khoản theo từng tiện ích
const TI103_KEYS = ['nuoi', 'uid', 'harvest', 'grp', 'friend', 'gcmt'];
const TI103_RUNKEY = { nuoi: 'nuoi', uid: 'uid', harvest: 'harvest', findg: 'grp', joing: 'grp', joinlinks: 'grp', findjoin: 'grp', joinrun: 'grp', friend: 'friend', gcmt: 'gcmt' };
let ti103Run = null;
function ti103By() {
  const c = ti32();
  if (!c.accBy103 || typeof c.accBy103 !== 'object') {
    c.accBy103 = {}; const ids = accounts41().map(x => x.id); for (const k of TI103_KEYS) c.accBy103[k] = [];
    if (c.nuoi && c.nuoi.auto && ids.includes(c.acct)) c.accBy103.nuoi = [c.acct];
    if (c.gcmt && c.gcmt.auto) c.accBy103.gcmt = (Array.isArray(c.accts) ? c.accts : []).filter(x => ids.includes(x));
    try { save(); } catch (e) {}
  }
  for (const k of TI103_KEYS) if (!Array.isArray(c.accBy103[k])) c.accBy103[k] = [];
  return c.accBy103;
}
// mục 8: đồng hồ + âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7)
const LUNAR103 = (() => {
  const INT = Math.floor, PI = Math.PI, TZ = 7;
  const jd = (dd, mm, yy) => { const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3; let j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045; if (j < 2299161) j = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083; return j; };
  const newMoon = k => { const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3; Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3, Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3, F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M) - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) - 0.0004 * Math.sin(dr * 3 * Mpr) + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr)) + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt; };
  const nmDay = k => INT(newMoon(k) + 0.5 + TZ / 24);
  const sunLong = jdn => { const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180, M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2, L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M); let L = (L0 + DL) * dr; L = L - PI * 2 * INT(L / (PI * 2)); return INT(L / PI * 6); };
  const sunDay = d => sunLong(d - 0.5 - TZ / 24);
  const m11 = yy => { const off = jd(31, 12, yy) - 2415021, k = INT(off / 29.530588853); let nm = nmDay(k); if (sunDay(nm) >= 9) nm = nmDay(k - 1); return nm; };
  const leapOff = a11 => { const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5); let last = 0, i = 1, arc = sunDay(nmDay(k + i)); do { last = arc; i++; arc = sunDay(nmDay(k + i)); } while (arc !== last && i < 14); return i - 1; };
  return (dd, mm, yy) => { const day = jd(dd, mm, yy), k = INT((day - 2415021.076998695) / 29.530588853); let ms = nmDay(k + 1); if (ms > day) ms = nmDay(k);
    let a11 = m11(yy), b11 = a11, ly; if (a11 >= ms) { ly = yy; a11 = m11(yy - 1); } else { ly = yy + 1; b11 = m11(yy + 1); }
    const ld = day - ms + 1, diff = INT((ms - a11) / 29); let leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) { const lmd = leapOff(a11); if (diff >= lmd) { lm = diff + 10; if (diff === lmd) leap = 1; } }
    if (lm > 12) lm -= 12; if (lm >= 11 && diff < 4) ly -= 1; return { d: ld, m: lm, y: ly, leap: leap }; };
})();
const CAN103 = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'], CHI103 = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi'];
const THU103 = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
let clk103Day = '';
function clk103Tick() {
  const t = document.getElementById('clk103t'); if (!t) return;
  const d = new Date(), z = n => String(n).padStart(2, '0');
  t.innerHTML = z(d.getHours()) + ':' + z(d.getMinutes()) + '<small>:' + z(d.getSeconds()) + '</small>';
  const key = d.toDateString(); if (key === clk103Day) return; clk103Day = key;
  const L = LUNAR103(d.getDate(), d.getMonth() + 1, d.getFullYear());
  document.getElementById('clk103s').innerHTML = THU103[d.getDay()] + ', <b>' + z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear() + '</b>';
  document.getElementById('clk103l').innerHTML = 'Âm lịch <b>' + z(L.d) + '/' + z(L.m) + (L.leap ? ' (nhuận)' : '') + '/' + L.y + '</b> · năm ' + CAN103[L.y % 10] + ' ' + CHI103[L.y % 12];
}
setInterval(clk103Tick, 1000); setTimeout(clk103Tick, 0);
// mục 10: công tắc Sáng / Tối trên thanh trạng thái
(function thm103Mount(n) {
  if (document.getElementById('thm103')) return;
  const anchor = document.getElementById('ssStats48') || document.querySelector('#statusStrip .ss-work');
  if (!anchor || (!document.getElementById('ssStats48') && n < 25)) { setTimeout(() => thm103Mount(n + 1), 200); return; }
  anchor.insertAdjacentHTML('beforebegin', '<label class="thm103" title="Giao diện Sáng / Tối"><input type="checkbox" id="thm103"><span></span></label>');
  const sw = document.getElementById('thm103'); sw.checked = !(db && db.settings && db.settings.theme === 'light');
  sw.addEventListener('change', () => { db.settings = db.settings || {}; db.settings.theme = sw.checked ? 'dark' : 'light'; save(); applyTheme82(); });
})(0);
// mục 3: Hồ sơ sản phẩm — mục lục, ⓘ, ô chữ tự cao
function cd103Fit() { document.querySelectorAll('#tab-caidat textarea').forEach(t => { if (!t.offsetParent) return; t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }); }
function cd103Init() {
  document.querySelectorAll('#tab-caidat .card.cd103').forEach(c => { const h = c.querySelector('h2.cd103h'); if (!h || h.querySelector('.cd103i')) return; if (![...c.children].some(x => x.matches('p.hint'))) return;
    h.insertAdjacentHTML('beforeend', '<button type="button" class="cd103i" title="Xem / ẩn hướng dẫn">i</button>'); });
}
document.addEventListener('click', e => {
  const g = e.target.closest && e.target.closest('[data-cd103go]'); if (g) { e.preventDefault(); const el = document.getElementById(g.dataset.cd103go); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  const i = e.target.closest && e.target.closest('.cd103i'); if (i) { e.preventDefault(); const c = i.closest('.cd103'); if (c) c.classList.toggle('cd103show'); }
});
document.addEventListener('input', e => { if (e.target && e.target.tagName === 'TEXTAREA' && e.target.closest('#tab-caidat')) { e.target.style.height = 'auto'; e.target.style.height = (e.target.scrollHeight + 2) + 'px'; } });
document.addEventListener('change', e => { if (e.target && e.target.id === 'profSel') setTimeout(cd103Fit, 60); });
setTimeout(cd103Init, 0);
{ const st103 = window.showTab; window.showTab = tab => { st103(tab); if (tab === 'caidat') { cd103Init(); setTimeout(cd103Fit, 30); } }; }
// mục 2: danh sách đối thủ gọn (tên + link; người agent thêm giữ 30 ngày)
function comp103Compact() {
  const L = db.competitors || []; if (!L.length) return;
  const cut = Date.now() - 30 * 864e5, n0 = L.length, b0 = JSON.stringify(L).length;
  db.competitors = L.filter(c => c && (c.source === 'anh' || (c.at || 0) >= cut)).map(c => { const o = { id: c.id, name: c.name, profileUrl: c.profileUrl || '', at: c.at || Date.now(), prof: c.prof }; if (c.source === 'anh') o.source = 'anh'; return o; });
  const b1 = JSON.stringify(db.competitors).length;
  if (b1 < b0) { save(); addLog('dulieu', 'Gọn danh sách đối thủ: ' + n0 + ' → ' + db.competitors.length + ' người (bỏ người agent thêm quá 30 ngày, bỏ phần lý do), ' + Math.round(b0 / 1024) + ' KB → ' + Math.round(b1 / 1024) + ' KB.'); }
}
renderCompetitors = function () { const n = (db.competitors || []).filter(inView).length; const i = document.getElementById('compInfo'); if (i) i.textContent = '· đang nhớ ' + n.toLocaleString('vi-VN') + ' người'; const b = document.getElementById('compBody'); if (b) b.innerHTML = ''; };
setTimeout(() => { try { comp103Compact(); renderCompetitors(); } catch (e) {} }, 8000);
setInterval(() => { try { comp103Compact(); } catch (e) {} }, 6 * 3600e3);
// mục 12: nhân bản bài trong Kho
function postFam103(post) { const root = (post && (post.dupOf103 || post.id)) || ''; return new Set(posts41().filter(p => (p.dupOf103 || p.id) === root).map(p => p.id)); }
function dupClash103(post, run) {
  const t = run && run.target; if (!t || t.type !== 'group') return false;
  const fam = postFam103(post); if (fam.size < 2) return false;
  const day = new Date().toDateString();
  return postRuns72().some(x => x !== run && x.postId !== run.postId && fam.has(x.postId) && x.target && x.target.id === t.id && (x.status === 'done' || x.status === 'running') && new Date(x.doneAt || x.at || Date.now()).toDateString() === day);
}
function dupLast103(post) {
  if (!post || !post.dupOf103 || (postCfg72(post.id) && postCfg72(post.id).cfg)) return null;
  const c = postCfg72(post.dupOf103); if (!c || !c.cfg) return null;
  return { fromPost: c.postId || post.dupOf103, at: Date.now(), kind: c.kind, pageId: c.pageId || '', targetIds: (c.targets || []).filter(t => t.type === 'group').map(t => t.id), accts: [], cfg: c.cfg, upWindows: [], upTexts: [] };
}
function dupPost103(id) {
  const p = posts41().find(x => x.id === id); if (!p) return null;
  const root = p.dupOf103 || p.id, base = String(postName78(posts41().find(x => x.id === root) || p)).replace(/\s*·\s*bản\s*\d+\s*$/i, '');
  const n = posts41().filter(x => (x.dupOf103 || x.id) === root).length + 1;
  const q = { id: uid(), text: p.text, files: (p.files || []).map(f => ({ ...f })), createdAt: Date.now(), _pick: true, name: base + ' · bản ' + n, dupOf103: root };
  posts41().push(q); save();
  addLog('dangbai', 'Nhân bản bài "' + base + '" → "' + q.name + '": cài tài khoản / khung giờ riêng ở trang Đăng bài (nhóm điền sẵn theo bài gốc; 2 bản không lên cùng 1 nhóm trong cùng ngày).');
  return q;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-khodup103]'); if (!b) return; e.preventDefault();
  const q = dupPost103(b.dataset.khodup103); if (!q) return; try { renderKho542(); } catch (er) {}
  toast('Đã tạo "' + q.name + '". Sang trang Đăng bài để chọn tài khoản + khung giờ cho bản này.', 7000);
});
// mục 13: agent hiểu đúng khách, nhớ hội thoại
function hist103() {
  const C = chat41().slice(-80, -1), out = []; let take = 0;
  for (let i = C.length - 1; i >= 0 && out.length < 20; i--) {
    const m = C[i]; if (!m) continue;
    if (m.who === 'me') { out.unshift({ role: 'user', content: String(m.text || '').slice(0, 600) }); take = 0; continue; }
    if (['sol', 'luna', 'opus', 'tool'].includes(m.who)) {
      const prev = C[i - 1]; const answers = prev && (prev.who === 'me' || (['sol', 'luna', 'opus', 'tool'].includes(prev.who) && C[i - 2] && C[i - 2].who === 'me'));
      if (answers && take < 2) { out.unshift({ role: 'assistant', content: String(m.text || '').slice(0, 600) }); take++; }
    }
  }
  return out.slice(-20);
}
function khachTim103(q) {
  q = String(q || '').trim(); if (!q) return [];
  const k = ag35K(q); if (!k) return [];
  const L = (db.leads || []).filter(l => { const n = ag35K(l.author); return n && (n === k || n.includes(k) || (k.length >= 4 && k.includes(n))); });
  return L.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}
function khachTrangThai103(l) {
  const t = x => x ? new Date(x).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }) : '';
  const sc = +l.score || 0, cmt = l.repliedAt ? t(l.repliedAt) : '', dm = l.dmAt ? t(l.dmAt) : '';
  let why = '';
  if (l.tier === 'X') why = 'đã loại (không phải khách: ' + String((l.agent && l.agent.reason) || (l.reasons || [])[0] || 'người bán / không liên quan').slice(0, 120) + ')';
  else if (cmt || dm) why = 'đã liên hệ' + (l.knownContact ? ' (đã liên hệ từ trước, không gửi lại)' : '');
  else if (sc < 80) why = 'dưới 80 điểm nên chờ anh duyệt (luật tự gửi: từ 80 điểm)';
  else if (isAnon(l.author)) why = 'người ẩn danh: chỉ bình luận được, không nhắn tin được';
  else if (l.sendError || l.dmError) why = 'gửi lỗi: ' + String(l.sendError || l.dmError).slice(0, 140);
  else if (!l.postUrl) why = 'chưa có link bài nên chưa gửi được';
  else why = 'đủ điểm, đang chờ tới lượt tự gửi (theo giãn cách / tối đa khách mỗi ngày)';
  const x = { ten: l.author, hang: l.tier, diem: sc, loai: l.type === 'post' ? 'chủ bài' : 'bình luận', nhom: l.group || '', trang_thai: l.status, da_binh_luan: cmt || 'chưa', da_nhan_tin: dm || 'chưa', loi: String(l.dmError || l.sendError || '').slice(0, 140), vi_sao: why, tao_luc: t(l.createdAt) };
  x.tom_tat = (cmt ? 'đã bình luận lúc ' + cmt : 'chưa bình luận') + ', ' + (dm ? 'đã nhắn tin lúc ' + dm : 'chưa nhắn tin') + ' — ' + why;
  return x;
}
function khachLienQuan103(text) {
  const n = note36(), out = [], seen = new Set();
  const push = l => { if (l && !seen.has(l.id) && out.length < 6) { seen.add(l.id); out.push(khachTrangThai103(l)); } };
  // tên khách nhắc trong câu này + 4 câu gần nhất của anh
  const said = [text, ...chat41().slice(-30).filter(m => m.who === 'me').slice(-4).map(m => m.text)].map(x => ag35K(x)).join(' ');
  const recent = (db.leads || []).filter(l => Date.now() - (l.createdAt || 0) < 7 * 864e5 && l.author && !isAnon(l.author));
  const hit = [];
  for (const l of recent) { const nm = ag35K(l.author); if (!nm || nm.length < 4) continue; const parts = nm.split(' '); const tail2 = parts.slice(-2).join(' '); if (said.includes(nm) || (tail2.length >= 5 && said.includes(tail2))) hit.push(l); }
  hit.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).forEach(push);
  if (hit.length) n.khach_vua_ban = hit.slice(0, 3).map(l => l.id);
  else for (const id of (n.khach_vua_ban || [])) push((db.leads || []).find(l => l.id === id));
  return { khach_vua_ban: out, ghi_chu: out.length ? 'trạng thái THẬT lấy từ dữ liệu, dùng đúng như vậy' : 'chưa nhắc khách cụ thể nào' };
}
function brainInfo103() { try { const s = (db.settings || {}); return { dang_dung: s.brainNow103 || '', luu_y: s.brainNow103 === 'luna' ? 'Sol chưa đăng nhập / hết hạn mức nên đang dùng Luna' : '' }; } catch (e) { return {}; } }
function fixJson103(raw) {
  let t = String(raw || '').replace(/^[\s\S]*?` + '```' + String.raw`(?:json)?/i, '').replace(/` + '```' + String.raw`[\s\S]*$/, '').trim();
  const a = t.indexOf('{'); if (a < 0) return null; t = t.slice(a);
  let b = t.lastIndexOf('}'); if (b > 0) t = t.slice(0, b + 1);
  t = t.replace(/,\s*([}\]])/g, '$1');
  let open = 0, sq = 0, inS = false, esc = false;
  for (const ch of t) { if (inS) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inS = false; continue; } if (ch === '"') inS = true; else if (ch === '{') open++; else if (ch === '}') open--; else if (ch === '[') sq++; else if (ch === ']') sq--; }
  if (inS) t += '"'; t += ']'.repeat(Math.max(0, sq)) + '}'.repeat(Math.max(0, open));
  try { const j = JSON.parse(t); return j && typeof j === 'object' ? j : null; } catch (e) { return null; }
}
async function agentAskMerged103(text, src) {   // các câu nhắn dồn khi em đang bận: gộp 1 lần (đã lưu từng câu vào lịch sử rồi)
  if (agentBusy41) { agentQueue563.push({ text, src }); return; }
  agentBusy41 = true;
  try { await agentBrain35(text, src); } catch (e) { chatPush('sol', 'Dạ em gặp trục trặc khi trả lời (' + e.message + '), anh nhắn lại giúp em nhé.', src); }
  finally { agentBusy41 = false; if (agentQueue563.length) { const all = agentQueue563.splice(0); agentAskMerged103(all.map(x => x.text).join(String.fromCharCode(10)), all[all.length - 1].src); } }
}

/* ---------- bước 03: check profile ---------- */`;
rep('/* ---------- bước 03: check profile ---------- */', JS);

// não: ghi lại đang dùng Sol hay Luna + báo anh 1 lần (6 giờ) khi phải dùng Luna
rep("        catch (e2) { if (isStopped(e2)) throw e2; addLog('loi', 'Não Luna (fallback sau khi Sol hết hạn mức) lỗi (' + e2.message + '): kế hoạch Telegram dừng.'); throw e2; }",
  "        catch (e2) { if (isStopped(e2)) throw e2; addLog('loi', 'Não Luna (fallback sau khi Sol hết hạn mức) lỗi (' + e2.message + '): kế hoạch Telegram dừng.'); throw e2; }");
s = s.replace("async function callBrain(", "async function callBrain103inner(");
if (!/async function callBrain103inner\(/.test(s)) throw new Error('callBrain');
rep("async function brainJ54(messages, extra, label) {",
  "async function callBrain(messages, extra) {   // bản 5.90 fix103: biết não đang là Sol hay Luna, báo anh 1 lần mỗi 6 giờ khi Sol không dùng được\n" +
  "  const n0 = (db.logs || []).length, r = await callBrain103inner(messages, extra);\n" +
  "  try { const L = (db.logs || []).slice(n0); const luna = L.some(l => /tự chuyển sang Luna|Não Sol 6\\.1 hết hạn mức/.test(l.msg || '')); db.settings = db.settings || {}; db.settings.brainNow103 = luna ? 'luna' : 'sol';\n" +
  "    if (luna && Date.now() - (db.settings.brainWarn103 || 0) > 6 * 3600e3) { db.settings.brainWarn103 = Date.now(); chatPush('tool', 'Anh ơi, não chính (Sol) đang chưa đăng nhập hoặc hết hạn mức nên em tạm dùng Luna, trả lời có thể kém hơn. Anh vào mục Kết nối AI đăng nhập lại các tài khoản báo hết phiên giúp em nhé.', lastSrc41 || 'tg'); } } catch (e) {}\n" +
  "  return r;\n" +
  "}\n" +
  "async function brainJ54(messages, extra, label) {");
// hướng dẫn agent + lệnh
rep("cai_dat_gui đổi cho ngành đang mở trong tool.\\n' +",
  "cai_dat_gui đổi cho ngành đang mở trong tool.\\n' +\n  '- (bản fix103) Anh hỏi về 1 khách cụ thể (vì sao chưa gửi / đã gửi chưa / sao chờ duyệt) thì xem khach_dang_ban hoặc gọi tra_cuu_khach {ten}. Kho bài có nút Nhân bản: mỗi bản cài tài khoản + khung giờ riêng ở trang Đăng bài, 2 bản không lên cùng 1 nhóm trong 1 ngày. Tiện ích: mỗi tiện ích nhớ tài khoản riêng.\\n' +");

rep('(bản 5.90 fix102)\\n', '(bản 5.90 fix103)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix103');
