// Kiểm tra bản fix33: bố cục ô nhập + đơn vị, Kết bạn thành viên nhóm có bạn chung
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// ô nhập + đơn vị nằm trong cùng 1 nhãn
const field = new Function('ti32', 'esc', blk('ti32Field') + '\nreturn ti32Field;')(() => ({ nuoi: { scroll: 12 } }), s => s);
const out = field('nuoi.scroll', 'Lướt bảng tin', 'text', 50, 'lần');
ck('ô nhập + "lần" cùng 1 khối label.ti32f', /^<label class="ti32f"><span>Lướt bảng tin<\/span><input[^>]+><span class="u">lần<\/span><\/label>$/.test(out), out);
ck('CSS khối không xuống dòng giữa chừng', /label\.ti32f\{display:inline-flex;[^}]*white-space:nowrap/.test(html));
ck('không còn chữ đơn vị rời (" lần · ", "% · ", " phút")', !/ti32Field\([^)]*\) \+ '(?: ?(?:lần|phút|lời mời|thành viên|ngày|câu|nhóm|giây)|%| · )/.test(blk('renderTi32')));

// mã tìm nút Thêm bạn bè: hợp lệ + chỉ chọn người đủ bạn chung, bỏ qua nút đã xét
const pre = blk('TI32_PT');
const gen = new Function(pre + '\n' + blk('TI32_GFRIEND_JS') + '\nreturn TI32_GFRIEND_JS;')();
try { new Function('return ' + gen(2)); ck('mã trong trang TI32_GFRIEND_JS hợp lệ', true); } catch (e) { ck('mã trong trang TI32_GFRIEND_JS hợp lệ', false, e.message); }
const mkRow = (name, uid, sub) => {
  const row = { innerText: name + '\n' + sub, parentElement: null, querySelector: () => a };
  const a = { innerText: name, href: 'https://www.facebook.com/groups/vps/user/' + uid + '/' };
  const b = { dataset: {}, parentElement: row, innerText: 'Thêm bạn bè', getAttribute: k => k === 'aria-label' ? 'Thêm bạn bè' : null,
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 80, height: 30 }), scrollIntoView() {} };
  return b;
};
const btns = [mkRow('Không chung', '111', 'Tham gia 2 năm trước'), mkRow('Một chung', '222', '1 bạn chung'), mkRow('Ba chung', '333', '3 bạn chung')];
const doc = { querySelectorAll: () => btns };
const run = n => new Function('document', 'return ' + gen(n))(doc);
const r1 = JSON.parse(run(2));
ck('chỉ chọn người có >= 2 bạn chung (bỏ "Không chung", "Một chung")', r1.uid === '333' && r1.mut === 3 && r1.name === 'Ba chung', JSON.stringify(r1));
ck('nút đã xét được đánh dấu, lần sau trả rỗng', run(2) === '');
ck('đặt mặc định có urls + minMut', /friend: \{ urls: '', minMut: 1,/.test(html));
ck('Kết bạn mở trang Thành viên của nhóm', blk('ti32Friend').includes("'/members'"));
ck('có giới hạn mỗi ngày + nghỉ giữa lời mời', /c\.day\.n >= cap/.test(blk('ti32Friend')) && /ti32Sleep\(gap \* 1000/.test(blk('ti32Friend')));
ck('không gửi lại người đã gửi (theo UID)', /c\.done\[r\.uid\]\) continue/.test(blk('ti32Friend')));
ck('nhật ký ghi bản fix33', html.includes('(bản 5.90 fix33)'));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
