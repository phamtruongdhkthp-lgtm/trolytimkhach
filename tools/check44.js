// Kiểm tra bản fix44: đọc + AI trả lời câu hỏi tham gia nhóm, tự tick; Kết bạn chạy lặng
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix44', html.includes('(bản 5.90 fix44)'));
ck('tham gia nhóm gọi ti44Answer (không còn chỉ gõ 1 ô)', html.includes('const qa44 = await ti44Answer(acct, tab, g);') && !html.includes('if (c.answer && await ti32Click(acct, tab, TI32_QBOX_JS))'));
ck('ô cũ đổi thành "Gợi ý cho AI"', html.includes("ti32Field('grp.answer', 'Gợi ý cho AI khi trả lời câu hỏi của admin"));
ck('Kết bạn chạy lặng (không còn show: true)', !html.includes('}, { show: true });') && html.includes('Kết bạn chạy lặng ngoài màn hình như Quét / Đăng bài'));

const s = lines.findIndex(l => l.startsWith('// Bản 5.90 fix44 (anh chốt 2026-11-03): TRẢ LỜI CÂU HỎI')), e = lines.findIndex((l, i) => i > s && l.startsWith('// bản 5.90 fix34: tham gia nhóm theo link'));
function sim(qs, aiOut, aiThrow, hint) {
  const clicks = [], typed = [], logs = []; let submitted = false;
  const G = { answer: hint === undefined ? 'mình là môi giới căn hộ ở Hà Nội' : hint };
  const env = {
    TI32_PT: '', TI32_SUBMIT_JS: 'SUBMIT', ti32: () => ({ grp: G }), ti32Stop: false, ti32Sleep: async () => {}, macro32: t => t, isStopped: () => false,
    addLog: (k, m) => logs.push(m), easyRoute: () => ({}), callEasy: async (msgs) => { env.__msgs = msgs; if (aiThrow) throw new Error('hết lượt'); return aiOut; }, callBrain: async () => aiOut,
    tabEval71: async (a, t, js) => js.includes('data-ti44q],[data-ti44o]') ? JSON.stringify(qs) : '',
    ti32Click: async (a, t, js) => { if (js === 'SUBMIT') { submitted = true; return true; } const m = js.match(/data-ti44[oq]=\\?"([^"\\]+)/); clicks.push(m ? m[1] : js.slice(0, 40)); return true; },
    tabTypeHuman71: async (a, t, x) => typed.push(x), __msgs: null
  };
  const mod = new Function(...Object.keys(env), lines.slice(s, e).join('\n') + '\nreturn { ti44Answer, TI44_QREAD_JS, TI44_PT_JS };')(...Object.values(env));
  return mod.ti44Answer('hung', 't', { name: 'Thuê chung cư Hà Nội', slug: 'thuechungcuhn' }).then(r => ({ r, clicks, typed, logs, submitted, msgs: env.__msgs, mod }));
}
const QS = [
  { i: 0, kind: 'text', q: 'Bạn vào nhóm với mục đích gì?', opts: [], on: [] },
  { i: 1, kind: 'radio', q: 'Bạn là?', opts: ['Người thuê', 'Chủ nhà', 'Môi giới'], on: [false, false, false] },
  { i: 2, kind: 'text', q: 'Số điện thoại / Zalo của bạn?', opts: [], on: [] },
  { i: 3, kind: 'check', q: 'Khu vực quan tâm?', opts: ['Cầu Giấy', 'Đống Đa', 'Hà Đông'], on: [false, false, false] },
  { i: 4, kind: 'text', q: 'Gửi ảnh chụp màn hình đã like page', opts: [], on: [] },
  { i: 5, kind: 'rules', q: '', opts: ['Tôi đồng ý với quy tắc của nhóm'], on: [false] }
];
(async () => {
  let x = await sim(QS, '{"answers":[{"i":0,"text":"Mình đang tìm khách thuê căn hộ ở Hà Nội nên muốn tham gia để cập nhật tin."},{"i":1,"pick":[2]},{"i":3,"pick":[0,1]}]}');
  ck('câu tự trả lời: AI viết, tool gõ vào đúng ô', x.typed[0] && /tìm khách thuê/.test(x.typed[0]) && x.clicks.includes('0'));
  ck('câu chọn 1: tick đúng đáp án AI chọn', x.clicks.includes('1_2') && !x.clicks.includes('1_0'));
  ck('câu chọn nhiều: tick nhiều đáp án', x.clicks.includes('3_0') && x.clicks.includes('3_1'));
  ck('câu xin SĐT/Zalo: để trống, không hỏi AI', !x.clicks.includes('2') && !/Zalo/.test(JSON.stringify(x.msgs[1].content.match(/"cau_hoi":"[^"]*"/g))) && x.logs[0].includes('không đưa thông tin liên lạc'));
  ck('câu không trả lời được (gửi ảnh): để trống, vẫn gửi', !x.clicks.includes('4') && x.submitted && x.r === 'sent');
  ck('ô đồng ý nội quy: luôn tick', x.clicks.includes('5_0'));
  ck('nhật ký ghi từng câu hỏi + câu trả lời', /Bạn là\? → Môi giới/.test(x.logs[0]) && /Khu vực quan tâm\? → Cầu Giấy \/ Đống Đa/.test(x.logs[0]) && /đã gửi/.test(x.logs[0]));
  ck('AI được dặn: không bịa thông tin cá nhân, bỏ trống SĐT/email/Zalo', /KHÔNG bịa thông tin cá nhân/.test(x.msgs[0].content) && /số điện thoại, email, Zalo/.test(x.msgs[0].content) && /mình là môi giới căn hộ/.test(x.msgs[1].content) && /Thuê chung cư Hà Nội/.test(x.msgs[1].content));
  x = await sim(QS, '', true);
  ck('AI lỗi: câu tự trả lời dùng nguyên văn ô gợi ý, nội quy vẫn tick, vẫn gửi', x.typed[0] === 'mình là môi giới căn hộ ở Hà Nội' && x.clicks.includes('5_0') && !x.clicks.includes('1_0') && x.submitted);
  x = await sim(QS, '{"answers":[{"i":1,"pick":[0,2]},{"i":9,"pick":[0]}]}');
  ck('câu chọn 1 mà AI chọn 2 đáp án: chỉ tick 1; chỉ số lạ bị bỏ', x.clicks.includes('1_0') && !x.clicks.includes('1_2'));
  x = await sim([], '');
  ck('không có bảng câu hỏi: không làm gì', x.r === '' && !x.submitted);
  fs.writeFileSync(path.join(__dirname, '..', 'diag41', 'f44.js'), 'window.T44 = ' + JSON.stringify({ read: x.mod.TI44_QREAD_JS, pt: x.mod.TI44_PT_JS('@@') }) + ';');
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
