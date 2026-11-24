// Kiểm tra bản fix34: Tham gia nhóm theo từ khóa (+ số thành viên) hoặc theo link gửi sẵn
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

const slugs = new Function(blk('ti32GroupSlugs') + '\nreturn ti32GroupSlugs;')();
const s = slugs('https://www.facebook.com/groups/thuevps/\n  facebook.com/groups/123456?ref=share\nhttps://m.facebook.com/groups/thuevps\nhttps://www.facebook.com/groups/feed/\nlinh tinh\n');
ck('đọc link nhóm: bỏ trùng, bỏ /groups/feed, bỏ dòng rác', JSON.stringify(s) === '["thuevps","123456"]', JSON.stringify(s));

// mô phỏng: tham gia theo link chỉ tham gia đúng các nhóm trong link, bỏ nhóm đã gửi
const db = { ti32: { grp: { links: 'https://www.facebook.com/groups/a1\nhttps://www.facebook.com/groups/b2', max: 10, gap: 30, answer: '', found: [
  { slug: 'b2', name: 'B2', url: 'https://www.facebook.com/groups/b2', kw: 'vps', joined: true, pick: true },
  { slug: 'zz', name: 'ZZ', url: 'https://www.facebook.com/groups/zz', kw: 'vps', joined: false, pick: true }] } } };
const opened = [];
const env = {
  ti32: () => db.ti32, ti32Stop: false, save() {}, renderTi32() {}, ti32Say() {}, esc: x => x, addLog() {}, macro32: x => x,
  ti32Sleep: async () => {}, tabEval71: async () => '', tabTypeHuman71: async () => {},
  ti32Tab: async (acct, url, fn) => { opened.push(url); return fn('tab'); }, ti32Click: async () => true,
  TI32_JOIN_JS: '', TI32_QBOX_JS: '', TI32_SUBMIT_JS: ''
};
const mk = new Function(...Object.keys(env), blk('ti32GroupSlugs') + '\n' + blk('ti32Join') + '\n' + blk('ti32JoinLinks') + '\nreturn ti32JoinLinks;');
mk(...Object.values(env))('main').then(r => {
  ck('theo link: chỉ mở nhóm a1 (b2 đã gửi, zz không có trong link)', JSON.stringify(opened) === '["https://www.facebook.com/groups/a1"]', JSON.stringify(opened) + ' · ' + r);
  ck('nhóm theo link được thêm vào danh sách và đánh dấu đã gửi', db.ti32.grp.found.some(g => g.slug === 'a1' && g.kw === 'link' && g.joined === true));
  ck('mặc định có links + gap', /grp: \{[^}]*gap: 30, links: ''/.test(html));
  ck('nút "Tìm + tham gia theo từ khóa" và "Tham gia theo link"', html.includes("btn('findjoin'") && html.includes("btn('joinlinks'") && html.includes("k === 'joinlinks'") && html.includes("k === 'findjoin'"));
  ck('tìm + tham gia: chỉ tham gia nhóm vừa tìm được', /c\.found\.slice\(before\)/.test(blk('ti32FindJoin')));
  ck('lọc số thành viên vẫn áp dụng khi tìm', /g\.members < \+c\.minMem/.test(blk('ti32FindGroups')));
  ck('giãn cách giữa 2 nhóm theo ô "Cách nhau"', /ti32Sleep\(gap \* 1000, gap \* 1500\)/.test(blk('ti32Join')));
  ck('nhật ký ghi bản fix34', html.includes('(bản 5.90 fix34)'));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
}).catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
