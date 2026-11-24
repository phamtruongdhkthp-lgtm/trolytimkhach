// fix76 (anh chốt 06/11, build cả 5 điểm): khu Quét nhóm & khách gọn — thanh ngành cân 2 bên (nút quét về cùng hàng),
// tài khoản quét dạng chip 1 hàng (+ Chọn hết), 2 thẻ cài đặt cạnh nhau (Tự động / Phạm vi + lịch), thẻ Bình luận tự động riêng.
// Giữ nguyên mọi id / ô nhập / cách chạy — chỉ dời chỗ + đổi kiểu.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) khung tĩnh của trang
{
  const a = '  <div id="wsBar529" style="display:none"></div>\n';
  const i = s.indexOf(a); if (i < 0) throw new Error('không thấy wsBar529');
  const endA = 'Tool phải mở liên tục.</p>\n';
  const j = s.indexOf(endA, i); if (j < 0) throw new Error('không thấy cuối hint hẹn giờ');
  const old = s.slice(i, j + endA.length);
  const pick = re => { const m = old.match(re); if (!m) throw new Error('thiếu ' + re); return m[0]; };
  const svgWin = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/></svg>';
  const svgEye = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const svgPlay = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
  const autoLabels = pick(/<label class="chk"><input type="checkbox" id="autoComment">[\s\S]*?khách\/ngày<\/label>/);
  const schedInner = pick(/<label style="margin:0">lúc <input[\s\S]*?<span class="hint" id="scanSchedInfo"><\/span>/);
  const NEW = '  <!-- bản 5.90 fix76 (anh chốt): thanh ngành cân 2 bên, nút quét cùng hàng -->\n' +
    '  <div id="ws76Head" class="ws76head"><div id="wsBar529" class="ws76side"></div><div class="ws76side">' +
    '<button class="btn" id="ws76Log" data-wslog="" title="Nhật ký hoạt động của ngành này">📋 Nhật ký</button>' +
    '<button class="btn" id="btnCdpStart" title="Mở cửa sổ Chrome quét (có giao diện) của các tài khoản đã chọn — lần đầu tự đăng nhập Facebook trong cửa sổ đó, phần mềm không lưu mật khẩu">' + svgWin + 'Cửa sổ quét</button>' +
    '<button class="btn" id="btnShot" title="Chụp nhanh trang Facebook tool đang mở (kể cả khi chạy ẩn)">' + svgEye + 'Xem màn hình</button>' +
    '<button class="btn pri" id="btnScanAll" title="Agent tự vào lần lượt từng nhóm, cuộn đọc bài và bình luận, rồi chấm hạng khách. Khi quét tool chạy ẩn, anh thu nhỏ tool thoải mái.">' + svgPlay + 'Bắt đầu quét</button>' +
    '<button class="btn" id="btnScanStop" style="color:var(--bad);border-color:rgba(239,68,68,.55)" disabled>■ Dừng</button></div></div>\n' +
    '  <div id="ws76Accs"></div>\n' +
    '  <div class="card dl ws76main">\n' +
    '    <div id="scanProfRow" style="margin-top:10px"></div>\n' +
    '    <div class="ws76grid">\n' +
    '      <div class="ws76card"><div class="ws76h">🤖 Tự động khi thấy khách</div>\n' +
    '        <div id="autoBar">\n      ' + autoLabels + '\n        </div>\n' +
    '        <div class="ws76bar" title="Số khách đã tự xử lý hôm nay / tối đa"><i id="ws76AutoFill"></i></div>\n' +
    '        <span class="hint" id="autoInfo"></span>\n      </div>\n' +
    '      <div class="ws76card"><div class="ws76h">🗓 Phạm vi và lịch quét</div>\n' +
    '        <div id="daysBar" class="ws76row">Chỉ quét bài đăng trong <input type="text" id="scanDays" value="7" inputmode="numeric" style="width:56px"> ngày gần đây' +
    '<span class="hint ws76full" title="Mỗi nhóm luôn quét 5 bài mới nhất; từ bài thứ 6, bài cũ hơn số ngày này được bỏ qua. Bài vừa đăng luôn được quét. Tối thiểu 1 ngày.">Mỗi nhóm luôn quét 5 bài mới nhất · tối thiểu 1 ngày</span></div>\n' +
    '        <div id="schedBar560" class="ws76row" title="Mỗi ngành hẹn giờ riêng: tới giờ tool quét bằng các tài khoản đã chọn ở Quét bằng (chia đều nhóm như nút Bắt đầu quét), tự bình luận / nhắn tin theo luật Tự động, quét xong thì thôi. Tài khoản đang quét / gửi tin thì chờ xong rồi chạy. Tool phải mở liên tục.">Hẹn giờ quét ' + schedInner + '</div>\n' +
    '      </div>\n    </div>\n' +
    '    <!-- Bản 5.90 fix39: ô bình luận + ảnh/video + AI biến tấu (fix76: thẻ riêng dưới 2 thẻ cài đặt) -->\n' +
    '    <div id="cmt39"></div>\n';
  if (!old.includes('<div id="cmt39"></div>')) throw new Error('khối cũ không có cmt39');
  // phần thân cũ của card .dl bắt đầu bằng '<div class="card dl">' + khối .top — đã thay ở trên, nên cắt bỏ cả khối cũ
  s = s.slice(0, i) + NEW + s.slice(j + endA.length);
  // trong NEW đã mở <div class="card dl ws76main">; khối cũ cũng mở <div class="card dl"> (nằm trong old) — old đã bị bỏ trọn, chỉ còn thẻ đóng </div> cũ ở cuối card (giữ nguyên)
}
// 2) thanh ngành + chip tài khoản
rep("    bar.innerHTML = '<div class=\"card\"><div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap\"><button class=\"btn ok\" data-wsexit=\"1\">← Tất cả ngành</button>' +\n" +
  "      '<span style=\"font-size:16px\">Đang làm việc ở ngành: <b>' + esc(p.name) + '</b></span></div><div style=\"display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px\">' + scanAccHtml535() + '<span style=\"flex:1\"></span>' +\n" +
  "      '<button class=\"btn sm\" data-wslog=\"' + wsProf529 + '\">📋 Nhật ký ngành này</button></div></div>';",
  "    bar.innerHTML = '<button class=\"btn ws76pill\" data-wsexit=\"1\" title=\"Về cổng chọn ngành\">← Tất cả ngành</button><span class=\"ws76pill ws76title\" title=\"Đang làm việc ở ngành này\">🏷 ' + esc(p.name) + '</span>';   // bản 5.90 fix76\n" +
  "    const lg76 = $('ws76Log'); if (lg76) lg76.dataset.wslog = wsProf529;\n" +
  "    const ac76 = $('ws76Accs'); if (ac76) ac76.innerHTML = scanAccHtml535();");
// chip tài khoản
rep("  return '<div style=\"display:flex;flex-direction:column;gap:2px\"><b style=\"font-size:13px\">Tài khoản quét</b><div class=\"ti50acc\" style=\"margin:4px 0 0\">' +\n" +
  "    all.map(a => '<label class=\"ti50a\"><input type=\"checkbox\" data-wsscanacc55=\"' + a.id + '\"' + (cur.includes(a.id) ? ' checked' : '') + '><span><span class=\"nm\">' + esc(a.name || a.id) + (accBusy44(a.id) ? ' <span class=\"hint\">(đang quét / gửi)</span>' : '') + '</span><span class=\"id\">ID: ' + esc(a.uid || a.id) + '</span></span></label>').join('') + '</div>' +\n" +
  "    '<span class=\"hint\" style=\"font-size:11.5px\">' + (cur.length > 1 ? 'Tick ' + cur.length + ' tài khoản: các nhóm được chia đều, mỗi tài khoản quét phần của mình cùng lúc.' : cur.length ? 'Tick thêm tài khoản để nhiều tài khoản cùng quét (chia đều nhóm).' : '⚠ Tick ít nhất 1 tài khoản để quét ngành này.') + '</span></div>';",
  "  const tail76 = a => { const u = String(a.uid || a.id || ''); return u.length > 4 ? '…' + u.slice(-4) : u; };   // bản 5.90 fix76: chip 1 hàng\n" +
  "  const tip76 = cur.length > 1 ? 'Chọn ' + cur.length + ' tài khoản: các nhóm được chia đều, mỗi tài khoản quét phần của mình cùng lúc.' : 'Chọn thêm tài khoản để nhiều tài khoản cùng quét (chia đều nhóm).';\n" +
  "  return '<div class=\"ws76accs\" title=\"' + esc(tip76) + '\"><span class=\"hint\" style=\"margin-right:2px\">Quét bằng</span>' +\n" +
  "    all.map(a => '<label class=\"ti74ch ws76ch' + (cur.includes(a.id) ? ' on' : '') + '\" title=\"' + esc((a.name || a.id) + ' · ID: ' + (a.uid || a.id)) + '\"><input type=\"checkbox\" data-wsscanacc55=\"' + a.id + '\"' + (cur.includes(a.id) ? ' checked' : '') + '>' + (cur.includes(a.id) ? '✓ ' : '') + esc(a.name || a.id) + ' <span class=\"ti74id\">' + esc(tail76(a)) + '</span>' + (accBusy44(a.id) ? ' <span class=\"ws76busy\">● đang chạy</span>' : '') + '</label>').join('') +\n" +
  "    (all.length > 1 && cur.length < all.length ? '<a href=\"#\" class=\"ti74all\" data-ws76all=\"1\">Chọn hết</a>' : '') +\n" +
  "    (cur.length ? '' : '<span class=\"ws76warn\">⚠ Chọn ít nhất 1 tài khoản để quét ngành này</span>') + '</div>';");
rep("document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.wsscanacc55 || !wsProf529) return;",
  "document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-ws76all]'); if (!b || !wsProf529) return; e.preventDefault(); setScanAccs55(wsProf529, accounts41().map(a => a.id)); toast('Đã chọn hết ' + accounts41().length + ' tài khoản quét.'); });   // bản 5.90 fix76\n" +
  "document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.wsscanacc55 || !wsProf529) return;");
// 3) thanh "Hôm nay đã tự làm x/y"
rep("  const day = autoDayRec(), lim = dayLim59(null), ng59 = 'Ngành ' + pfShort(P59) + ' ';",
  "  const day = autoDayRec(), lim = dayLim59(null), ng59 = 'Ngành ' + pfShort(P59) + ' ';\n" +
  "  try { const f76 = $('ws76AutoFill'); if (f76) f76.style.width = Math.min(100, Math.round((day.n || 0) * 100 / Math.max(1, +lim || 1))) + '%'; } catch (e76) { /* bản 5.90 fix76 */ }");
// 4) CSS
rep("#autoBar{margin-top:16px;padding:12px 14px;border-radius:10px;border:1px solid #6b4bd8;background:rgba(107,75,216,.08);display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;font-size:13px}",
  "#autoBar{margin-top:16px;padding:12px 14px;border-radius:10px;border:1px solid #6b4bd8;background:rgba(107,75,216,.08);display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;font-size:13px}\n" +
  "/* bản 5.90 fix76: khu Quét nhóm gọn */\n" +
  ".ws76head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px}\n" +
  ".ws76side{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n" +
  ".ws76head .btn,.ws76pill{height:38px;box-sizing:border-box;padding:0 14px;border-radius:10px;font-size:14px;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}\n" +
  ".ws76pill{border:1px solid var(--line2);background:var(--card2);color:var(--ink)}\n" +
  ".ws76pill.ws76title{font-weight:700;font-size:15px;border-color:rgba(77,163,255,.5);background:rgba(77,163,255,.12);max-width:520px;overflow:hidden;text-overflow:ellipsis}\n" +
  ".ws76head #btnScanAll{font-weight:700}.ws76head #btnScanStop:disabled{display:none}\n" +
  ".ws76accs{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 12px}\n" +
  ".ws76busy{color:#fbbf24;font-size:11.5px;font-weight:400}.ws76warn{color:#ffb84d;font-size:13px;margin-left:6px}\n" +
  ".ws76main{padding-top:14px}\n" +
  ".ws76grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:12px}\n" +
  ".ws76card{border:1px solid var(--line2);border-radius:12px;background:var(--card2);padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}\n" +
  ".ws76h{font-weight:700;font-size:14.5px}\n" +
  ".ws76card #autoBar{margin:0;padding:0;border:0;background:none;display:flex;flex-direction:column;align-items:flex-start;gap:8px}\n" +
  ".ws76card #autoInfo{font-size:12px;line-height:1.5}\n" +
  ".ws76bar{height:5px;border-radius:3px;background:rgba(107,75,216,.18);overflow:hidden}.ws76bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#a78bfa);border-radius:3px;transition:width .4s}\n" +
  ".ws76row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px}.ws76row label{margin:0}.ws76full{flex-basis:100%;font-size:12px}\n" +
  "html.theme-light .ws76pill.ws76title{background:rgba(77,163,255,.10)}");
fs.writeFileSync(f, s);
console.log('ok');
