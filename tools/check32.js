// Kiểm tra bản fix32: danh mục Tiện ích (macro, mã dò trang sinh ra hợp lệ, không đụng tính năng cũ)
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const f = new Function(`${blk('TI32_EMO')}\n${blk('macro32')}\nreturn macro32;`)();
const r = f('{Chào|Hi} {you}, {me} {r1}{rn}', { you: 'Nam', me: 'Hạnh' });
ck('macro: {A|B} + {you} + {me} + emoji + số', /^(Chào|Hi) Nam, Hạnh \S+\d$/u.test(r), r);
ck('macro lồng nhau {{you}|{me}}', ['Nam', 'Hạnh'].includes(f('{{you}|{me}}', { you: 'Nam', me: 'Hạnh' })));
ck('macro giữ nguyên chỗ trống lạ {chuyen}', f('{chuyen} ok', {}) === '{chuyen} ok');
ck('macro {rrr} = 3 emoji', [...f('{rrr}', {})].length >= 3);
// các đoạn JS chạy trong trang Facebook phải là JS hợp lệ
const pre = blk('TI32_PT');
for (const n of ['TI32_LIKE_JS', 'TI32_ACCEPT_JS', 'TI32_HARVEST_JS', 'TI32_MORE_JS', 'TI32_GROUPS_JS', 'TI32_JOIN_JS', 'TI32_QBOX_JS', 'TI32_SUBMIT_JS', 'TI32_ADDF_JS']) {
  try { const code = new Function(pre + '\n' + blk(n) + '\nreturn ' + n + ';')(); new Function('return ' + code); ck('mã trong trang ' + n + ' hợp lệ', true); } catch (e) { ck('mã trong trang ' + n + ' hợp lệ', false, e.message); }
}
for (const n of ['TI32_CMTS_JS', 'TI32_REPLYBTN_JS']) {
  try { const code = new Function(pre + '\n' + blk(n) + '\nreturn ' + n + '("Nguyễn \\"A\\"");')(); new Function('return ' + code); ck('mã trong trang ' + n + ' hợp lệ', true); } catch (e) { ck('mã trong trang ' + n + ' hợp lệ', false, e.message); }
}
// regex nhận tên người bình luận
const rx = /^(?:Bình luận|Phản hồi) (?:dưới tên|của) (.+?)(?: vào| \d|$)/i;
ck('nhận tên từ "Bình luận dưới tên Lê Văn A"', (('Bình luận dưới tên Lê Văn A').match(rx) || [])[1] === 'Lê Văn A');
// nhận số thành viên nhóm (chạy mã tìm nhóm trên DOM giả)
{
  const code = new Function(blk('TI32_GROUPS_JS') + '\nreturn TI32_GROUPS_JS;')();
  const mk = (href, name, box) => { const a = { href, innerText: name, parentElement: { innerText: box, parentElement: null } }; return a; };
  const doc = { querySelectorAll: () => [mk('https://www.facebook.com/groups/vpsvn/', 'Cộng đồng VPS Việt Nam', 'Cộng đồng VPS Việt Nam · Công khai · 12K thành viên · 10 bài viết mỗi ngày'), mk('https://www.facebook.com/groups/12345', 'Thuê VPS giá rẻ', 'Thuê VPS giá rẻ · Riêng tư · 850 thành viên'), mk('https://www.facebook.com/groups/feed/', 'Bảng tin', 'x')] };
  const out = JSON.parse(new Function('document', 'return ' + code)(doc));
  ck('tìm nhóm: đọc tên, link, 12K = 12000 thành viên, công khai', out.length === 2 && out[0].members === 12000 && out[0].isPublic && out[1].members === 850 && !out[1].isPublic, JSON.stringify(out));
}
// danh mục tách riêng
ck('menu có danh mục Tiện ích', html.includes('data-tab="tienich32"') && html.includes("PAGES.tienich32 = ['Tiện ích'"));
ck('nhật ký có loại "Tiện ích"', html.includes("tienich: 'Tiện ích'"));
ck('chỉ chạy khi bấm (tự nuôi mặc định tắt)', /nuoi: \{[^}]*auto: false/.test(html));
ck('không sửa hàm cũ: offerApply27 / autoAct / postToMain590 không gọi macro32', !/macro32/.test(blk('offerApply27') + blk('autoAct') + blk('postToMain590')));
ck('dừng ngay khi Facebook hỏi xác minh / mất đăng nhập', blk('ti32Tab').includes("g === 'checkpoint'") && blk('ti32Tab').includes("g === 'login'"));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
