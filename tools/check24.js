// Kiểm chứng một số điểm nghi ngờ của bản fix24 bằng cách chạy đúng hàm trong app.html (không đụng Facebook)
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
const pick = re => { const m = html.match(re); if (!m) throw new Error('không thấy ' + re); return m[0]; };
const blk = name => { const lines = html.split('\n'); const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l));
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ /.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// 1) buildRuns72: "Số bài / ngày / tài khoản" từ–đến = 3–3, 2 tài khoản, 6 nhóm
{
  const src = [blk('hm41'), blk('dailyRange41'), blk('drawBatch590'), blk('planTimes41'), blk('buildRuns72')].join('\n');
  const f = new Function('uid', src + '\nreturn buildRuns72;');
  let n = 0; const build = f(() => 'r' + (++n));
  const pc = { postId: 'p', kind: 'group', accts: ['A', 'B'], targets: [1, 2, 3, 4, 5, 6].map(i => ({ id: 'g' + i })), cfg: { from: '00:00', to: '23:59', gap: 1, gapTo: 1, daily: 3, dailyFrom: 3, dailyTo: 3 } };
  const d = new Date(); d.setHours(9, 0, 0, 0);
  const runs = build(pc, d.getTime());
  const per = {}; runs.forEach(r => per[r.acct] = (per[r.acct] || 0) + 1);
  console.log('1) 2 tài khoản, 6 nhóm, "3 bài/ngày/tài khoản" -> xếp', runs.length, 'lượt', JSON.stringify(per), '(mong đợi 3 + 3 = 6)');
}
// 2) Up theo tài khoản: chốt chống trùng có thấy bình luận "Vừa xong" không
{
  const js = new Function('return ' + pick(/const UP_ACCT_OWN_JS = acctName => `[\s\S]*?\}\)\(\)`;/).replace(/^const UP_ACCT_OWN_JS = /, '').replace(/;$/, ''))();
  console.log('2) UP_ACCT_OWN_JS có xử lý chữ "vừa xong":', /vừa/.test(js('Lê Hạnh')));
}
// 3) tuổi bài không đọc được thì có bị tính là bài hôm nay không
{
  const f = new Function(blk('upAcctAgeDays73') + '\n' + 'const upAcctClean73 = u => u;\nconst isPostPage590 = () => true;\n' + blk('upAcctFilter73') + '\nreturn upAcctFilter73;')();
  const out = f([{ link: 'https://www.facebook.com/groups/1/posts/9/', text: 'x', timeText: '' }], Date.now());
  console.log('3) bài không đọc được giờ đăng vẫn được giữ để up:', out.length === 1, '(ageDays =', out[0] && out[0].ageDays, ')');
}
// 4) Up theo tài khoản dùng nội dung tự viết của bài nguồn cho mọi bài của tài khoản
console.log('4) jobs up theo tài khoản dùng texts của bài nguồn:', /texts: srcCfg\.texts \|\| \[\]/.test(blk('upAcctTick73')));
// 5) dò bài theo tài khoản gọi không chờ, không kiểm tài khoản đang đăng / quét
const t = blk('upAcctTick73');
console.log('5) upAcctDiscover73 gọi không await:', /upAcctDiscover73\(acct, gid\)\.catch/.test(t), '| kiểm tài khoản bận trước khi dò:', /isPostingAcc590|accBusy44/.test(t.split('upAcctDiscover73')[0]));
// 6) chống trùng giữa 2 chế độ Up: so link nguyên chuỗi
console.log('6) so trùng với Up theo bài bằng nguyên chuỗi link:', /s\.link === d\.link/.test(t));
// 7) Up theo bài mở rộng: bài đã TẮT Up riêng vẫn bị up theo bài nguồn
console.log('7) bài mở rộng chỉ bỏ qua khi bài đó đang BẬT Up riêng:', /if \(\(db\.upCfg73\[r\.postId\] \|\| \{\}\)\.on\) continue;/.test(blk('upCandRuns73')));
