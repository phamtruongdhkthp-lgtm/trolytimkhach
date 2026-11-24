// Kiểm tra bản fix38: nhận ra bình luận đã gửi khi câu có biểu tượng (🎁), kiểm tra trùng chạy được + so SĐT theo chữ số
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const grab = name => { const i = lines.findIndex(l => l.startsWith('const ' + name + ' =')); let j = i + 1; while (j < lines.length && !/^(const|let|function|async function|\/\/)\s/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const F = new Function(['PAGE_NORM', 'PICK_ROOT', 'VERIFY_JS', 'DM_VERIFY_JS', 'SUBMIT_BTN_JS', 'REFOCUS_TEXT_JS', 'OWN_CMT_JS563'].map(grab).join('\n') + '\nreturn { VERIFY_JS, DM_VERIFY_JS, SUBMIT_BTN_JS, REFOCUS_TEXT_JS, OWN_CMT_JS563 };')();
const R = '🎁 MIỄN PHÍ 1 NĂM toàn bộ Hosting, VPS, Domain, Cloud Server. Bạn cần thì liên hệ với mình nhé: 0935 480 817';
for (const k of ['VERIFY_JS', 'DM_VERIFY_JS', 'SUBMIT_BTN_JS', 'REFOCUS_TEXT_JS']) {
  const js = F[k](R); try { new Function('return ' + js); ck(k + ': JS hợp lệ, so khớp bỏ biểu tượng (nzw)', /nzw\(/.test(js)); } catch (e) { ck(k + ': JS hợp lệ', false, e.message); }
}
// DOM giả: bình luận đã hiện, biểu tượng bị Facebook vẽ thành hình (innerText không có 🎁), ô gõ đã trống
const mk = (txt, extra) => Object.assign({ innerText: txt, getAttribute: () => null, closest() { return this; }, querySelectorAll: () => [] }, extra || {});
const art = mk('Lê Hạnh · 1 phút @Mỹ Hạnh MIỄN PHÍ 1 NĂM toàn bộ Hosting, VPS, Domain, Cloud Server. Bạn cần thì liên hệ với mình nhé: 0935 480 817 Trả lời');
art.querySelectorAll = () => [Object.assign(mk(art.innerText), { closest: () => art })];
const doc = (arts, boxes) => ({ querySelectorAll: s => /contenteditable/.test(s) ? boxes : /article/.test(s) ? arts : /dialog/.test(s) ? [] : [], querySelector: () => null, body: null });
const run = (js, d) => { const D = d; D.body = { querySelectorAll: D.querySelectorAll }; D.querySelector = s => /main/.test(s) ? D.body : null; return new Function('document', 'return ' + js)(D); };
ck('câu có 🎁: bình luận đã hiện + ô trống -> "ok" (trước đây "missing" -> báo lỗi oan)', run(F.VERIFY_JS(R), doc([art], [mk('')])) === 'ok');
ck('câu có 🎁 còn nằm trong ô -> "still-in-box"', run(F.VERIFY_JS(R), doc([], [mk(R)])) === 'still-in-box');
const own = F.OWN_CMT_JS563('0935480817', R.slice(0, 60), 'cần vps');
ck('kiểm tra trùng: điền đúng giá trị (không còn tên biến phoneDigits/replyHead/postHead trong trang)', !/String\(phoneDigits|nzw?\(replyHead|nzw?\(postHead/.test(own));
const other = mk('Khách: cần vps sg giá rẻ'); other.querySelectorAll = () => [Object.assign(mk(other.innerText), { closest: () => other })];
ck('kiểm tra trùng: thấy SĐT "0935 480 817" có dấu cách -> "found"', run(own, doc([other, art], [])) === 'found');
ck('kiểm tra trùng: bài chưa có bình luận của mình -> "notfound" (vẫn gửi)', run(own, doc([other], [])) === 'notfound');
ck('sau khi gửi mà chưa khớp chữ: nhìn lại bài theo SĐT trước khi báo lỗi', /if \(v === 'missing'\) \{[\s\S]{0,200}OWN_CMT_JS563[\s\S]{0,200}pc38\.value === 'found'\) return \{ ok: true \}/.test(html));
ck('nhật ký ghi bản fix38', html.includes('(bản 5.90 fix38)'));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
