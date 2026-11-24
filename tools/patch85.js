// fix85 (anh chốt 06/11): ô tài khoản ở trang Tiện ích giống hệt thanh Tài khoản quét (fix82): ảnh đại diện thu nhỏ, tên, UID mờ dưới tên,
// chọn = sáng xanh + ✓ góc ảnh, chấm xanh lá = đang chạy việc Tiện ích; "Chạy bằng (n/m)" bên trái, "Chọn hết · Bỏ hết" bên phải.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep(`    '<div class="ti74accs"><span class="hint" style="margin-right:2px">Chạy bằng</span>' + A.map(x => '<label class="ti74ch' + (ac.has(x.id) ? ' on' : '') + '" title="' + esc((x.name || x.id) + ' · ID: ' + (x.uid || x.id)) + '"><input type="checkbox" data-ti49a="' + x.id + '"' + (ac.has(x.id) ? ' checked' : '') + '>' + (ac.has(x.id) ? '✓ ' : '') + esc(x.name || x.id) + ' <span class="ti74id">' + esc(tail(x)) + '</span></label>').join('') +
    (A.length > 1 && ac.size < A.length ? '<a href="#" class="ti74all" data-ti74all="1">Chọn hết</a>' : '') + '</div>' +`,
  `    (() => {   // bản 5.90 fix85: giống thanh Tài khoản quét (fix82)
      const AV = ['#2b4c9b', '#0e7a5f', '#8a5a00', '#7c3aed', '#b91c1c', '#0369a1'], runA = new Set([...ti32Busy].map(ti51Acc));
      const card = (x, xi) => { const on = ac.has(x.id), run = runA.has(x.id), nm = String(x.name || x.id), u = x.uid || '(chưa kiểm tra UID)';
        const img = x.avatar ? '<img src="/api/avatar?id=' + encodeURIComponent(x.id) + '&v=' + (x.avAt590 || 0) + '&token=' + encodeURIComponent(window.__TLK_TOKEN || '') + '" alt="" onerror="this.remove()">' : '';
        return '<label class="ws82acc' + (on ? ' on' : '') + '" title="' + esc(nm + ' · UID: ' + u + (run ? ' · đang chạy Tiện ích' : '') + (on ? ' · đang chọn' : ' · bấm để chọn')) + '"><input type="checkbox" data-ti49a="' + x.id + '"' + (on ? ' checked' : '') + '>' +
          '<span class="ws82av" style="background:' + AV[xi % AV.length] + '">' + esc(nm.trim().charAt(0).toUpperCase() || '?') + img + (run ? '<i class="ws82run"></i>' : '') + '<i class="ws82ok">✓</i></span>' +
          '<span class="ws82t"><span class="ws82n">' + esc(nm) + '</span><span class="ws82u">' + esc(u) + '</span></span></label>'; };
      return '<div class="ws82row ti85accs"><div class="ws82left"><span class="ws82lab">Chạy bằng <span class="hint">(' + ac.size + '/' + A.length + ')</span></span><div class="ws82grid">' + A.map(card).join('') + '</div></div>' +
        '<div class="ws82right">' + (A.length > 1 ? '<a href="#" class="ws82lnk" data-ti74all="1">Chọn hết</a><span class="hint">·</span><a href="#" class="ws82lnk" data-ti85none="1">Bỏ hết</a>' : '') + '</div></div>';
    })() +`);
// "Bỏ hết": giữ lại 1 tài khoản (tài khoản tick đầu tiên)
rep("  if (t.closest('[data-ti74all]')) {",
  "  if (t.closest('[data-ti85none]')) { e.preventDefault(); const c = ti32(), keep = ti49Accts()[0]; c.accts = [keep]; c.acct = keep; save(); renderTi32(); toast('Chỉ giữ ' + accName(keep) + ' (cần ít nhất 1 tài khoản).'); return; }   // bản 5.90 fix85\n  if (t.closest('[data-ti74all]')) {");
// cập nhật chấm "đang chạy" khi việc Tiện ích bắt đầu / xong (thanh trên đã vẽ lại 1,5 giây / lần)
rep("  const top = $('ti74Top'); if (top) top.innerHTML = ti74Top();",
  "  const top = $('ti74Top'); if (top) top.innerHTML = ti74Top();\n  try { const ra = [...new Set([...ti32Busy].map(ti51Acc))].sort().join(','); if (ra !== ti74Live.ra85) { const old = ti74Live.ra85; ti74Live.ra85 = ra; if (old !== undefined) renderTi32(); } } catch (e) {}   // bản 5.90 fix85: chấm đang chạy trên ô tài khoản");
rep(".ws82row{display:flex;", ".ti85accs{margin:0 0 10px;padding:8px 0 10px;border-top:1px solid var(--line2,#1f2a40)}\n.ws82right{margin-left:auto}\n.ws82row{display:flex;");
fs.writeFileSync(f, s);
console.log('ok');
