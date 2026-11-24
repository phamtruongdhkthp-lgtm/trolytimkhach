// Trang thử MEM55_JS (fix55) + giao diện danh sách tick tài khoản quét trên trình duyệt thật
'use strict';
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
const html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
const js = html.match(/const MEM55_JS = `[\s\S]*?`;\n/)[0];
const css = html.match(/\.ti50acc\{[^\n]*\n\.ti50a\{[^\n]*\n\.ti50a input\{[^\n]*\n\.ti50a \.nm\{[^\n]*\n\.ti50a \.id\{[^\n]*\n/)[0];
const S = [
  ['nhóm đã tham gia ("Đã tham gia ▾")', '<div role="button"><span>Đã tham gia</span></div><div role="button">Mời</div>', 'member'],
  ['nhóm chưa tham gia (nút "Tham gia nhóm")', '<div role="button" aria-label="Tham gia nhóm"><span>Tham gia nhóm</span></div>', 'notmember'],
  ['đã gửi yêu cầu, chờ duyệt ("Hủy yêu cầu")', '<div role="button"><span>Hủy yêu cầu</span></div>', 'notmember'],
  ['tiếng Anh "Joined"', '<div role="button" aria-label="Joined"></div><div role="button">Joined</div>', 'member'],
  ['không rõ (không có nút nào) -> không ghi', '<div role="button">Chia sẻ</div>', 'unknown'],
  ['nút "Tham gia nhóm" ở gợi ý nhóm khác phía dưới (quá 700px) -> không tính', '<div style="height:900px"></div><div role="button">Tham gia nhóm</div>', 'unknown'],
];
const page = `<!doctype html><html><head><meta charset="utf-8"><title>t55</title><style>body{font-family:sans-serif;background:#111;color:#eee}[role=button]{padding:4px;display:inline-block}${css}.hint{opacity:.7}</style></head><body><div id="host"></div><pre id="out"></pre>
<div id="ui" style="width:360px;border:1px solid #444;padding:8px"></div><script>
${js}
const S = ${JSON.stringify(S)}; const res = [];
for (const [n, h, want] of S) { document.getElementById('host').innerHTML = h; const r = eval(MEM55_JS); res.push((r === want ? 'PASS ' : 'FAIL ') + n + ' -> ' + r); }
document.getElementById('host').innerHTML = ''; document.getElementById('out').textContent = res.join('\\n');
document.getElementById('ui').innerHTML = '<b style="font-size:13px">Tài khoản quét</b><div class="ti50acc">' + [['Lê Hạnh','100093840121'],['Tài khoản mới','61566720011'],['Tài khoản mới','61572239912']].map(([n,id],i) => '<label class="ti50a"><input type="checkbox"' + (i<2?' checked':'') + '><span><span class="nm">' + n + '</span><span class="id">ID: ' + id + '</span></span></label>').join('') + '</div>';
</script></body></html>`;
fs.writeFileSync(out, page); console.log('ok');
