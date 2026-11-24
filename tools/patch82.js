// fix82 (anh chốt mẫu 06/11): thanh đầu thẻ Quét nhóm — hàng 1: "← Tất cả ngành | Ngành" ghép liền, nút phụ + vạch ngăn + Bắt đầu quét;
// hàng 2: "Tài khoản quét (n/m)" + ô tài khoản nhỏ đều nhau (ảnh đại diện FB thu nhỏ, tên, UID mờ dưới tên), chọn = sáng xanh + ✓ ở góc ảnh,
// chấm xanh lá = đang chạy; "Chọn hết · Bỏ hết" bên phải. Mọi id / data-* / cách chọn giữ nguyên.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep(`<button class="btn pri" id="btnScanAll"`, `<span class="ws82sep"></span><button class="btn pri" id="btnScanAll"`);
rep(`    bar.innerHTML = '<button class="btn ws76pill" data-wsexit="1" title="Về cổng chọn ngành">← Tất cả ngành</button><span class="ws76pill ws76title" title="Đang làm việc ở ngành này">🏷 ' + esc(p.name) + '</span>';   // bản 5.90 fix76`,
  `    bar.innerHTML = '<span class="ws82crumb"><button class="btn ws76pill" data-wsexit="1" title="Về cổng chọn ngành">← Tất cả ngành</button><span class="ws76pill ws76title" title="Đang làm việc ở ngành này">🏷 ' + esc(p.name) + '</span></span>';   // bản 5.90 fix82: ghép liền`);

const START = "function scanAccHtml535() {", END = "document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-ws76all]');";
const i = s.indexOf(START), j = s.indexOf(END);
if (i < 0 || j < i || s.indexOf(START, i + 1) >= 0) throw new Error('không thấy scanAccHtml535');
s = s.slice(0, i) + String.raw`function scanAccHtml535() {   // bản 5.90 fix82 (anh chốt mẫu): ô tài khoản nhỏ đều nhau, ảnh đại diện FB thu nhỏ, UID mờ dưới tên
  const pid = wsProf529, cur = scanAccs55(pid), all = accounts41();
  if (!all.length) return '<span class="hint" style="color:#ffb84d">⚠ Chưa có tài khoản nào — thêm tài khoản ở mục Tài khoản.</span>';
  const AV = ['#2b4c9b', '#0e7a5f', '#8a5a00', '#7c3aed', '#b91c1c', '#0369a1'];
  const tip = cur.length > 1 ? 'Chọn ' + cur.length + ' tài khoản: các nhóm được chia đều, mỗi tài khoản quét phần của mình cùng lúc.' : 'Bấm thêm tài khoản để nhiều tài khoản cùng quét (chia đều nhóm).';
  const card = (a, ai) => { const on = cur.includes(a.id), run = accBusy44(a.id), nm = String(a.name || a.id), uidTxt = a.uid || '(chưa kiểm tra UID)';
    const img = a.avatar ? '<img src="/api/avatar?id=' + encodeURIComponent(a.id) + '&v=' + (a.avAt590 || 0) + '&token=' + encodeURIComponent(window.__TLK_TOKEN || '') + '" alt="" onerror="this.remove()">' : '';
    return '<label class="ws82acc' + (on ? ' on' : '') + '" title="' + esc(nm + ' · UID: ' + uidTxt + (run ? ' · đang chạy' : '') + (on ? ' · đang chọn quét' : ' · bấm để chọn quét')) + '">' +
      '<input type="checkbox" data-wsscanacc55="' + a.id + '"' + (on ? ' checked' : '') + '>' +
      '<span class="ws82av" style="background:' + AV[ai % AV.length] + '">' + esc(nm.trim().charAt(0).toUpperCase() || '?') + img + (run ? '<i class="ws82run"></i>' : '') + '<i class="ws82ok">✓</i></span>' +
      '<span class="ws82t"><span class="ws82n">' + esc(nm) + '</span><span class="ws82u">' + esc(uidTxt) + '</span></span></label>'; };
  return '<div class="ws82row" title="' + esc(tip) + '"><div class="ws82left"><span class="ws82lab">Tài khoản quét <span class="hint">(' + cur.length + '/' + all.length + ')</span></span>' +
    '<div class="ws82grid">' + all.map(card).join('') + '</div></div>' +
    '<div class="ws82right">' + (all.length > 1 ? '<a href="#" class="ws82lnk" data-ws76all="1">Chọn hết</a><span class="hint">·</span><a href="#" class="ws82lnk" data-ws82none="1">Bỏ hết</a>' : '') + '</div></div>' +
    (cur.length ? '' : '<div class="ws76warn" style="margin:-4px 0 10px">⚠ Chọn ít nhất 1 tài khoản để quét ngành này</div>');
}
// "Bỏ hết": giữ lại 1 tài khoản (tài khoản đang chọn đầu tiên) — cần ít nhất 1 tài khoản để quét
document.addEventListener('click', e => { const b = e.target && e.target.closest && e.target.closest('[data-ws82none]'); if (!b || !wsProf529) return; e.preventDefault();
  const cur = scanAccs55(wsProf529), keep = cur[0] || (accounts41()[0] || {}).id; if (!keep) return; setScanAccs55(wsProf529, [keep]); toast('Chỉ giữ ' + accName(keep) + ' để quét (cần ít nhất 1 tài khoản).'); });
` + s.slice(j);

rep("html.theme-light .ws76pill.ws76title{background:rgba(77,163,255,.10)}",
  "html.theme-light .ws76pill.ws76title{background:rgba(77,163,255,.10)}\n" +
  "/* bản 5.90 fix82: thanh Quét nhóm theo mẫu anh chốt */\n" +
  ".ws82crumb{display:inline-flex}.ws82crumb>.ws76pill:first-child{border-radius:10px 0 0 10px;border-right:none}.ws82crumb>.ws76pill:last-child{border-radius:0 10px 10px 0}\n" +
  ".ws82sep{width:1px;height:24px;background:var(--line2,#2a3550);margin:0 2px}\n" +
  "#ws76Accs{border-top:1px solid var(--line2,#1f2a40);padding-top:10px;margin-bottom:12px}\n" +
  ".ws82row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.ws82left{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}\n" +
  ".ws82lab{font-size:13px;white-space:nowrap;color:var(--ink)}.ws82right{display:flex;align-items:center;gap:6px}.ws82lnk{font-size:12.5px;color:#60a5fa}\n" +
  ".ws82grid{display:flex;flex-wrap:wrap;gap:6px}\n" +
  ".ws82acc{width:158px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:4px 8px 4px 5px;margin:0;border-radius:8px;border:1px solid var(--line2,#2a3550);background:var(--card2,#151e33);cursor:pointer;transition:background .15s,border-color .15s,box-shadow .15s}\n" +
  ".ws82acc:hover{border-color:rgba(91,140,255,.7)}.ws82acc input{display:none}\n" +
  ".ws82av{position:relative;flex:none;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;filter:grayscale(.6) brightness(.8);transition:filter .15s,box-shadow .15s}\n" +
  ".ws82av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}\n" +
  ".ws82ok{position:absolute;right:-3px;bottom:-3px;width:11px;height:11px;border-radius:50%;background:#2f6bff;border:1.5px solid #fff;font-size:7px;font-style:normal;display:none;align-items:center;justify-content:center;line-height:1;color:#fff}\n" +
  ".ws82run{position:absolute;right:-2px;top:-2px;width:8px;height:8px;border-radius:50%;background:#34d399;border:1.5px solid var(--card2,#151e33)}\n" +
  ".ws82t{min-width:0;display:flex;flex-direction:column;line-height:1.25}.ws82n{font-size:12.5px;color:var(--muted,#aab4c7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  ".ws82u{font-family:ui-monospace,Consolas,monospace;font-size:10px;color:var(--muted,#56627a);opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n" +
  ".ws82acc.on{background:#1d3a7a;border-color:#5b8cff;box-shadow:0 0 0 2px rgba(47,107,255,.35),0 0 12px rgba(47,107,255,.35)}\n" +
  ".ws82acc.on .ws82av{filter:none;box-shadow:0 0 0 2px var(--bg,#0f1626),0 0 0 4px #5b8cff}.ws82acc.on .ws82ok{display:flex}.ws82acc.on .ws82run{border-color:#1d3a7a}\n" +
  ".ws82acc.on .ws82n{color:#fff;font-weight:700}.ws82acc.on .ws82u{color:#a9c1ff;opacity:1}\n" +
  "html.theme-light .ws82acc.on{background:#2f6bff}html.theme-light .ws82acc.on .ws82av{box-shadow:0 0 0 2px #fff,0 0 0 4px #2f6bff}");
fs.writeFileSync(f, s);
console.log('ok');
