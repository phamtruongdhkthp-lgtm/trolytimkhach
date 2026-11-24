// Kiểm cú pháp + chạy thử các chỗ sửa của bản fix25 (mục 3, 4, 5, 6, 7) bằng đúng hàm trong app.html
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const blk = name => { const lines = html.split('\n'); const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ /.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// Mục 4: N tính riêng từng tài khoản
{
  const f = new Function('uid', [blk('hm41'), blk('dailyRange41'), blk('drawBatch590'), blk('planTimes41'), blk('buildRuns72')].join('\n') + '\nreturn buildRuns72;');
  let n = 0; const build = f(() => 'r' + (++n));
  const d = new Date(); d.setHours(9, 0, 0, 0);
  const pc = { postId: 'p', kind: 'group', accts: ['A', 'B'], targets: [1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ id: 'g' + i })), cfg: { from: '00:00', to: '23:59', gap: 1, gapTo: 1, daily: 3, dailyFrom: 3, dailyTo: 3 } };
  const runs = build(pc, d.getTime()); const per = {}; runs.forEach(r => per[r.acct] = (per[r.acct] || 0) + 1);
  ck('mục 4: 2 tài khoản, 8 nhóm, 3 bài/ngày/tài khoản -> mỗi tài khoản 3 lượt', per.A === 3 && per.B === 3, JSON.stringify(per));
  ck('mục 4: giữ đúng thứ tự tick (A: g1,g3,g5 · B: g2,g4,g6)', runs.map(r => r.target.id).join(',') === 'g1,g2,g3,g4,g5,g6', runs.map(r => r.target.id).join(','));
  const pc1 = Object.assign({}, pc, { accts: ['A'], targets: pc.targets.slice(0, 2) });
  ck('mục 4: ít nhóm hơn N thì đăng hết nhóm đã tick', build(pc1, d.getTime()).length === 2);
}
// Mục 6: không đọc được giờ đăng thì không up
{
  const f = new Function(blk('upAcctAgeDays73') + '\nconst upAcctClean73 = u => u;\nconst isPostPage590 = () => true;\n' + blk('upAcctFilter73') + '\nreturn upAcctFilter73;')();
  const out = f([{ link: 'https://www.facebook.com/groups/1/posts/9/', text: 'x', timeText: '' }, { link: 'https://www.facebook.com/groups/1/posts/8/', text: 'y', timeText: '3 giờ' }], Date.now());
  ck('mục 6: bài không đọc được giờ đăng bị bỏ, bài 3 giờ vẫn giữ', out.length === 1 && out[0].link.endsWith('/8/'), JSON.stringify(out.map(x => x.link)));
  ck('mục 6: nhịp up theo tài khoản cũng bỏ bài không rõ tuổi', blk('upAcctTick73').includes('if (d.ageDays == null) continue;'));
}
// Mục 3: chống trùng 2 chế độ
{
  const js = new Function('return ' + html.match(/const UP_ACCT_OWN_JS = acctName => `[\s\S]*?\}\)\(\)`;/)[0].replace(/^const UP_ACCT_OWN_JS = /, '').replace(/;$/, ''))()('Lê Hạnh');
  // chạy đoạn JS trên DOM giả: 1 bình luận của tài khoản "Vừa xong"
  const art = (txt, tt) => ({ hasAttribute: () => false, innerText: txt, querySelectorAll: () => [{ innerText: tt }] });
  const document = { querySelectorAll: () => [art('Lê Hạnh\nCăn góc Han Jardin...', 'Vừa xong')] };
  const r = JSON.parse(new Function('document', 'return ' + js)(document));
  ck('mục 3: bình luận "Vừa xong" của tài khoản được tính (today=1, cách 0 phút)', r.today === 1 && r.lastMin === 0, JSON.stringify(r));
  const g = new Function(blk('upAcctOwnGuard73') + '\nreturn upAcctOwnGuard73;')();
  ck('mục 3: chốt chặn up theo tài khoản ngay sau bình luận vừa đăng', g(r, 5, 15).ok === false);
  const db = { up73: { 'p|g|a|r1': { on: true, link: 'https://www.facebook.com/groups/phongtroquantayho/posts/2962/', upTexts: ['câu theo bài'] } }, upAcctSt73: { 'a|g|2962': { upTexts: ['câu theo tài khoản'] } } };
  const h = new Function('db', 'postRuns72', blk('upPostIdFromLink590') + '\n' + blk('upFbLast590') + '\n' + blk('upFbOwner590') + '\n' + blk('upTextsByFb590') + '\nreturn { upTextsByFb590, upFbOwner590 };')(db, () => [{ status: 'done', postId: 'p', url: 'https://www.facebook.com/groups/1234567/posts/2962/' }]);
  ck('mục 3: nhận cùng bài dù link khác dạng (tên nhóm / số nhóm) bằng mã bài', h.upFbOwner590('2962') && h.upFbOwner590('2962').postId === 'p');
  ck('mục 3: dọn bình luận cũ của cả 2 chế độ trên cùng bài', h.upTextsByFb590('2962').sort().join('|') === 'câu theo bài|câu theo tài khoản', h.upTextsByFb590('2962').join('|'));
  const t = blk('upAcctTick73');
  ck('mục 3: up theo tài khoản bỏ bài Up theo bài đang lo (so mã bài, không so nguyên link)', t.includes('if (postModeIds25.has(postId)) continue;') && !t.includes('s.link === d.link'));
  ck('mục 3: giãn cách chung theo mã bài ở cả 2 chế độ', (html.match(/upFbLast590\(\)\[fb25\] = Date\.now\(\)/g) || []).length === 2 && t.includes('upFbLast590()[postId]') && blk('upTick73').includes('fbLast25'));
  ck('mục 3: cả 2 chế độ dọn bằng danh sách câu gộp', (html.match(/upDeleteOld73\(acct, tab, Object\.assign\(\{\}, st, \{ upTexts: \[\.\.\.new Set\(\(st\.upTexts \|\| \[\]\)\.concat\(upTextsByFb590/g) || []).length === 2);
}
// Mục 5: câu up tự viết đúng bài
{
  const t = blk('upAcctTick73');
  ck('mục 5: up theo tài khoản không còn dùng câu bài nguồn cho mọi bài', t.includes('texts: texts25') && !t.includes('texts: srcCfg.texts || []'));
  ck('mục 5: bài khác / bài đăng tay thì để AI viết theo nội dung chính bài đó', t.includes("(owner25 && owner25.postId === srcPost.id ? (srcCfg.texts || []) : [])"));
}
// Mục 7: tắt Up ở bài nào thì bài đó không bị up ké
{
  ck('mục 7: tắt Up ghi nhớ offAt590, bật lại thì bỏ', blk('upToggle73').includes('cfg.offAt590 = Date.now()') && blk('upToggle73').includes('if (on) delete cfg.offAt590;'));
  const db = { upCfg73: { A: { on: true, windows: [] }, B: { on: false, offAt590: 1 }, C: { on: false } } };
  const runs = [{ postId: 'A', status: 'done', acct: 'x', target: { id: 'g', type: 'group' } }, { postId: 'B', status: 'done', acct: 'x', target: { id: 'g', type: 'group' } }, { postId: 'C', status: 'done', acct: 'x', target: { id: 'g', type: 'group' } }];
  const f = new Function('db', 'posts41', 'postCfg72', 'postRuns72', 'bumpRuns72', 'runInCfg590', blk('bumpKeyRun72') + '\n' + blk('upCandRuns73') + '\nreturn upCandRuns73;')(db, () => [{ id: 'A' }, { id: 'B' }, { id: 'C' }], id => (id === 'A' ? { accts: ['x'], targets: [{ id: 'g' }], kind: 'group' } : null), () => runs, id => runs.filter(r => r.postId === id), () => true);
  const ids = f().map(c => c.run.postId);
  ck('mục 7: bài B đã tắt Up không bị up ké theo bài A; bài C chưa từng cài Up vẫn up ké như fix14', !ids.includes('B') && ids.includes('A') && ids.includes('C'), ids.join(','));
  ck('mục 7: up theo tài khoản bỏ bài anh đã tắt Up', blk('upAcctTick73').includes('offAt590) continue;'));
}
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi');
process.exit(bad ? 1 : 0);
