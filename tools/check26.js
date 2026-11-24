// Chạy thử phần dò bài an toàn của Up theo tài khoản (bản fix26) bằng đúng hàm trong app.html, Facebook giả
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const blk = name => { const lines = html.split('\n'); const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ /.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const mk = (env) => new Function('env', `
    const db = env.db, upAccts590 = env.upAccts590, upAcctCache73 = env.cache;
    const isPostingAcc590 = a => env.posting.has(a), accBusy44 = a => env.scanning.has(a);
    const accName = a => a, addLog = (k, m) => env.logs.push(m), save = () => {}, document = { addEventListener() {} };
    const upAcctPostId73 = l => (String(l).match(/posts\\/(\\d+)/) || [])[1] || '';
    const upAcctDiscover73 = async (acct, gid) => { env.calls.push(acct + '|' + gid); env.during.push([...upAccts590.values()].includes(acct)); await new Promise(r => setTimeout(r, 30)); return env.result(acct, gid); };
    ${blk('UP_ACCT_DISC_SOON_26')}
    ${blk('upAcctDiscBusy26')}
    ${blk('upAcctDiscStart26')}
    return { upAcctDiscStart26, upAcctDiscBusy26 };`)(env);
  const base = () => ({ db: {}, upAccts590: new Map(), cache: {}, posting: new Set(), scanning: new Set(), logs: [], calls: [], during: [], result: () => ({ ok: true }) });
  const now = Date.now();
  const want = [{ acct: 'A', gid: 'g1', soonAt: now + 5 * 60000, gname: 'G1' }, { acct: 'A', gid: 'g2', soonAt: now, gname: 'G2' }, { acct: 'B', gid: 'g3', soonAt: now, gname: 'G3' }, { acct: 'C', gid: 'g4', soonAt: now, gname: 'G4' }];
  {
    const env = base(); env.posting.add('B'); env.scanning.add('C');
    const f = mk(env); const n = f.upAcctDiscStart26(want, now, new Set());
    await sleep(80);
    ck('1 tài khoản chỉ dò 1 nhóm mỗi lần, nhóm có khung Up mở sớm nhất trước', n === 1 && env.calls.join() === 'A|g2', env.calls.join());
    ck('tài khoản đang đăng (B) / đang quét (C) thì không dò', !env.calls.some(c => c.startsWith('B') || c.startsWith('C')));
    ck('trong lúc dò tài khoản bị khóa (lượt đăng chờ), dò xong thì mở khóa', env.during.every(x => x) && env.upAccts590.size === 0 && f.upAcctDiscBusy26.size === 0);
  }
  {
    const env = base(); env.upAccts590.set('k', 'A');
    const f = mk(env); f.upAcctDiscStart26(want.slice(0, 2), now, new Set()); await sleep(50);
    ck('tài khoản đang up thì không dò', env.calls.length === 0);
  }
  {
    const env = base(); env.result = () => ({ err: 'mất phiên đăng nhập' });
    const f = mk(env); f.upAcctDiscStart26([want[1]], now, new Set()); await sleep(80);
    const e1 = env.db.upAcctDiscErr26['A|g2'];
    ck('dò lỗi lần 1: nghỉ 30 phút + ghi nhật ký 1 dòng', e1 && e1.n === 1 && Math.abs(e1.until - Date.now() - 30 * 60000) < 5000 && env.logs.length === 1, env.logs[0]);
    f.upAcctDiscStart26([want[1]], Date.now() + 60000, new Set()); await sleep(50);
    ck('trong 30 phút nghỉ thì nhịp 60 giây sau KHÔNG mở tab dò lại', env.calls.length === 1);
    f.upAcctDiscStart26([want[1]], e1.until + 1000, new Set()); await sleep(80);
    const e2 = env.db.upAcctDiscErr26['A|g2'];
    ck('lỗi lần 2: nghỉ 2 giờ', e2.n === 2 && e2.until - Date.now() > 110 * 60000);
    env.result = () => ({ ok: true }); env.cache['A|g2'] = { posts: [{ link: 'https://www.facebook.com/groups/1/posts/77/' }] };
    f.upAcctDiscStart26([want[1]], e2.until + 1000, new Set(['77'])); await sleep(80);
    ck('dò được thì xóa trạng thái lỗi; nhóm chỉ có bài Up theo bài đã lo thì đánh dấu 2 giờ mới dò lại', !env.db.upAcctDiscErr26['A|g2'] && env.cache['A|g2'].allKnown26 === true);
  }
  const t = blk('upAcctTick73');
  ck('nhịp up theo tài khoản không còn gọi dò trực tiếp (không chờ, không kiểm bận)', !/upAcctDiscover73\(acct, gid\)\.catch/.test(t));
  ck('chỉ dò khi khung Up đang mở hoặc mở trong 15 phút tới', t.includes('soonAt26 - now <= UP_ACCT_DISC_SOON_26'));
  ck('đang chờ dò lại vẫn up theo danh sách cũ (không ngưng up)', t.includes("if (!cache || !cache.posts) continue;") && !t.includes('> UP_ACCT_SCAN_MS) {'));
  ck('up theo tài khoản khóa tài khoản trong lúc up', t.includes("const lock26 = 'acct26|' + ua; upAccts590.set(lock26, ua);") && t.includes('upAccts590.delete(lock26)'));
  ck('lượt đăng chờ khi tài khoản đang bị khóa (dò / up)', /upNow = new Set\(upAccts590\.values\(\)\)/.test(html) && /upNow\.has\(a\)/.test(html));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})();
