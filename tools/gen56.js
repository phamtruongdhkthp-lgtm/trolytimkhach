// Trang thử MENTION_POS56_JS + MENTION_OK56_JS (fix56) trên trình duyệt thật: bấm gợi ý bằng chuột thật (isTrusted) mới tag
'use strict';
const fs = require('fs'), path = require('path');
const [dir, out] = process.argv.slice(2);
const html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
const norm = html.match(/const PAGE_NORM = `[^\n]*`;\n/)[0];
const pos = html.match(/const MENTION_POS56_JS = name => `[\s\S]*?`;\n/)[0];
const okj = html.match(/const MENTION_OK56_JS = name => `[\s\S]*?`;\n/)[0];
const page = `<!doctype html><html><head><meta charset="utf-8"><title>t56</title><style>body{font-family:sans-serif;background:#111;color:#eee}[role=option]{padding:6px 10px;width:260px;background:#333;margin:2px 0}[contenteditable]{border:1px solid #555;padding:6px;width:400px;min-height:24px}.tag{color:#4aa3ff}</style></head><body>
<div id="box" contenteditable="true">@Thái Trương</div>
<div role="listbox" id="lb"><div role="option"><span>Thái Trương Văn</span><br><span>Bạn bè</span></div><div role="option"><span>Thái Trương</span><br><span>Tác giả bài viết</span></div><div role="option"><span>Thái Hà</span></div></div>
<pre id="out"></pre><script>
${norm}${pos}${okj}
window.log = [];
document.querySelectorAll('[role=option]').forEach(o => o.addEventListener('click', e => { log.push('click:' + e.isTrusted); if (!e.isTrusted) return; const n = o.querySelector('span').textContent; document.getElementById('box').innerHTML = '<span class="tag" data-mention="1">' + n + '</span>&nbsp;'; document.getElementById('lb').remove(); document.getElementById('box').focus(); }));
const res = [];
res.push('POS (2 tên gần giống, chọn đúng "Thái Trương"): ' + eval(MENTION_POS56_JS('Thái Trương')));
document.getElementById('box').focus();
res.push('OK trước khi bấm (phải là plain): ' + eval(MENTION_OK56_JS('Thái Trương')));
window.res56 = res; document.getElementById('out').textContent = res.join('\\n');
window.after56 = () => eval(MENTION_OK56_JS('Thái Trương'));
</script></body></html>`;
fs.writeFileSync(out, page); console.log('ok');
