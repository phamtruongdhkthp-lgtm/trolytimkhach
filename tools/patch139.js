// fix139 (anh 14/11, mục 37): quét UID nhóm "Tuyển Dụng IT - Dev, Tester, BA, PM,..." -> "Tên file không hợp lệ" (C# chặn tên có '..') -> 0 UID.
// Nay: tên nhóm đổi chuỗi dấu chấm thành "…", bỏ dấu chấm / khoảng trắng cuối; ghi file lỗi thì ghi bằng tên dự phòng cố định cho lượt đó (không mất UID đã đọc).
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("file = 'UID_' + String(name).replace(/[\\\\/:*?\"<>|\\r\\n]+/g, ' ').trim().slice(0, 60) + '_' + g + '_' + uid78Stamp() + '.txt';",
  "file = 'UID_' + uid139Name(name) + '_' + g + '_' + uid78Stamp() + '.txt';", 2);
rep("async function uid78Save(file, list) { const r = await api('/api/uid78/save', JSON.stringify({ name: file, text: list.join('\\r\\n') + '\\r\\n' })); if (!r || !r.ok) throw new Error((r && r.error) || 'không ghi được file'); return r.path; }",
  "// bản 5.90 fix139: tên nhóm có \"...\" làm C# từ chối tên file (chặn '..') -> đổi thành \"…\", bỏ dấu chấm cuối\n" +
  "const uid139Name = n => String(n || '').replace(/[\\\\/:*?\"<>|\\r\\n\\t]+/g, ' ').replace(/\\.{2,}/g, '…').replace(/\\s+/g, ' ').trim().slice(0, 60).replace(/[.\\s]+$/, '') || 'nhom';\n" +
  "const uid139Alt = {};   // tên file lỗi -> tên dự phòng cố định trong lượt quét (các lần ghi dần đều vào cùng 1 file)\n" +
  "async function uid78Save(file, list) {\n" +
  "  const body = n => JSON.stringify({ name: n, text: list.join('\\r\\n') + '\\r\\n' });\n" +
  "  let r = await api('/api/uid78/save', body(uid139Alt[file] || file));\n" +
  "  if ((!r || !r.ok) && !uid139Alt[file]) {   // bản 5.90 fix139: ghi lỗi -> ghi bằng tên dự phòng, không bỏ nhóm\n" +
  "    const g = (String(file).match(/_([^_]+)_\\d{4}-\\d{2}-\\d{2}_\\d{4}\\.txt$/) || [])[1] || 'nhom';\n" +
  "    uid139Alt[file] = 'UID_' + String(g).replace(/[^\\w-]+/g, '') + '_' + uid78Stamp() + '.txt';\n" +
  "    addLog('tienich', 'Quét UID: không ghi được file \"' + file + '\" (' + ((r && r.error) || 'lỗi') + ') — ghi vào ' + uid139Alt[file] + '.');\n" +
  "    r = await api('/api/uid78/save', body(uid139Alt[file]));\n" +
  "  }\n" +
  "  if (!r || !r.ok) throw new Error((r && r.error) || 'không ghi được file'); return r.path;\n" +
  "}");
rep('(bản 5.90 fix138)\\n', '(bản 5.90 fix139)\\n', 2);
fs.writeFileSync(f, s);
console.log('patch139 OK');
