// fix86 (anh nhắc 06/11 "chỗ này có vẻ thừa"): bỏ ô chọn ngành cạnh nút "Thêm nhóm đã tick vào danh sách quét" (Tiện ích > Tham gia nhóm)
// — từ fix72 nhóm / cụm không gắn ngành nữa nên ô này vô tác dụng.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
rep(`btn('joing', 'Tham gia nhóm đã tick') + '<select id="ti32GProf" style="width:auto">' + profiles().map(p => '<option value="' + p.id + '">' + esc(pfShort(p)) + '</option>').join('') + '</select>' + btn('addg',`,
  `btn('joing', 'Tham gia nhóm đã tick') + btn('addg',`);
rep(`addGroupsFromText(urls.join('\\n'), [($('ti32GProf') || {}).value || profiles()[0].id]); return; }`,
  `addGroupsFromText(urls.join('\\n')); return; }   // bản 5.90 fix86: nhóm không gắn ngành (fix72) — bỏ ô chọn ngành`);
fs.writeFileSync(f, s);
console.log('ok');
