// Tạo trang thử UP_CLICK_DELETE_JS (fix53) trên DOM thật của trình duyệt
'use strict';
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
const html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
const pre = html.match(/const UP_RECT590 = `[^`]*`;/)[0];
const js = html.match(/const UP_CLICK_DELETE_JS = `[\s\S]*?`;\n/)[0];
const S = [
  ['"Xóa" chuẩn', '<div role="menu"><div role="button">Chỉnh sửa</div><div role="button"><span>Xóa</span></div></div>', true],
  ['"Xoá" dấu đặt khác', '<div role="menu"><div role="menuitem">Chỉnh sửa</div><div role="menuitem">Xoá</div></div>', true],
  ['"Xóa" có dòng chữ phụ', '<div role="menu"><div role="menuitem"><span>Xóa</span><br><span>Gỡ bình luận này</span></div></div>', true],
  ['chỉ có aria-label', '<div role="menu"><div role="menuitem" aria-label="Xóa bình luận"><i></i></div></div>', true],
  ['tiếng Anh "Delete"', '<div role="menu"><div role="menuitem">Edit</div><div role="menuitem">Delete</div></div>', true],
  ['menu của bình luận khác (không có Xóa)', '<div role="menu"><div role="menuitem">Ẩn bình luận</div><div role="menuitem">Báo cáo bình luận</div></div>', false],
  ['không nhầm "Xóa bản xem trước"', '<div role="menu"><div role="menuitem">Xóa bản xem trước</div></div>', false],
];
const page = `<!doctype html><html><head><meta charset="utf-8"><title>t53</title><style>[role=menuitem],[role=button]{padding:4px}</style></head><body><div id="host"></div><pre id="out"></pre><script>
${pre}
${js}
const S = ${JSON.stringify(S)}; const res = [];
for (const [n, h, want] of S) { document.getElementById('host').innerHTML = h; const r = eval(UP_CLICK_DELETE_JS); const got = /^\\{/.test(r); res.push((got === want ? 'PASS ' : 'FAIL ') + n + ' -> ' + r); }
document.getElementById('host').innerHTML = ''; document.getElementById('out').textContent = res.join('\\n'); window.res53 = res;
</script></body></html>`;
fs.writeFileSync(out, page);
console.log('ok', out);
