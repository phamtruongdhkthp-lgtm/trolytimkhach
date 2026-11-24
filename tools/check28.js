// Kiểm tra bản fix28: 1 tài khoản chạy song song nhiều việc (cửa sổ riêng), nhớ cụm/nhóm đã tick, hẹn giờ quét 1 lần
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
const cdp = fs.readFileSync(path.join(dir, 'Cdp.cs'), 'utf8'), app = fs.readFileSync(path.join(dir, 'App.cs'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^window\.|^\$\(/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// 1) C#: cửa sổ đăng bài riêng
ck('Cdp: 5 cửa sổ (0–3 quét, 4 đăng bài)', /new Conn\[5\]/.test(cdp) && cdp.includes('"cửa sổ đăng bài"') && /w < 1 \|\| w > 4/.test(cdp));
ck('App: nhận X-Win 4', /result2 < 0 \|\| result2 > 4/.test(app));
ck('quét xong không đóng cửa sổ đăng bài', /for \(int i = 1; i < PostWin28; i\+\+\)   \/\/ bản 5.90 fix28: quét xong/.test(cdp));
ck('cửa sổ / tab mở thêm đậu ngoài màn hình khi chạy lặng', (cdp.match(/Park28\(/g) || []).length >= 3 && cdp.includes('Browser.setWindowBounds'));
ck('tab đẩy bài / lấy link mở cửa sổ riêng', /\{ "newWindow", true \},   \/\/ bản 5.90 fix28/.test(cdp));

// 2) JS: đăng bài dùng cửa sổ 4, bỏ chặn chéo
ck('"chạy ẩn" = cửa sổ thật ngoài màn hình (không đổi headless nữa)', blk('hlMode').includes("'windowq'") && !/hlMode = \(\) => [^\n]*'headless'/.test(html));
const post = blk('postToMain590');
ck('đăng bài gửi lệnh vào cửa sổ đăng riêng', post.includes("'X-Win': POST_WIN28") && /const POST_WIN28 = '4'/.test(html));
ck('mẫu trang + chuyển về cá nhân + nút Hiện cửa sổ đăng dùng cửa sổ đăng', blk('diagMain590').includes('POST_WIN28') && (html.match(/'X-Win': POST_WIN28/g) || []).length >= 4);
ck('quét / gửi tin không còn bị chặn khi đang đăng bài', /const postBlocks44 = \(\) => false;/.test(html));
ck('hộp Quét nhóm: đang đăng / up vẫn bấm quét được', !/accBusy44\(cp44Acc\) \|\| isPostingAcc590\(cp44Acc\)/.test(html));
ck('đăng bài không chờ quét / up của cùng tài khoản', !/!accBusy44\(r\.acct\)/.test(html) && !/upNow\.has\(a\)/.test(html));
ck('Up / dò bài không chờ đăng bài / quét', !/isPostingAcc590\(ua\) \|\| accBusy44\(ua\)/.test(html) && !/isPostingAcc590\(w\.acct\)/.test(html) && !/upAccts590\.size \|\| isPostingAcc590/.test(html));
ck('vẫn giữ: 1 tài khoản không quét 2 lượt cùng lúc', /if \(accBusy44\(cp44Acc\)\) \{ toast/.test(html));

// 3) nhớ cụm / nhóm đã tick (chạy đúng hàm với dữ liệu giả)
{
  const f = new Function(`
    const db = { settings: {} }; let saved = 0; const save = () => saved++;
    const pick44 = {}; let cp44Acc = 'acc1';
    const CL = [{ id: 'c1', prof: 'vps', gids: ['g1', 'g2', 'g3'] }, { id: 'c2', prof: 'nha', gids: ['g4'] }, { id: 'c3', prof: 'vps', gids: ['g5'] }];
    const clusters44 = () => CL, accProf44 = a => a === 'acc2' ? 'nha' : 'vps', grp44 = id => ({ id, name: id });
    ${blk('pickState44')}
    ${blk('scanPickMem28')}
    ${blk('scanPickLoad28')}
    ${blk('scanPickSave28')}
    ${blk('pickedGroups44')}
    ${blk('schedPick28')}
    return { db, pick44, scanPickLoad28, scanPickSave28, pickedGroups44, schedPick28, setAcc: a => { cp44Acc = a; } };`)();
  let s = f.scanPickLoad28('acc1');
  ck('lần đầu (chưa nhớ gì): tick các cụm thuộc ngành của tài khoản', [...s.cl].sort().join() === 'c1,c3');
  s.cl.delete('c3'); s.off.add('g2'); f.scanPickSave28();
  s = f.scanPickLoad28('acc1');
  ck('mở lại: giữ đúng cụm đã tick và nhóm đã bỏ tick', [...s.cl].join() === 'c1' && s.off.has('g2'));
  ck('danh sách quét đúng nhóm đã chọn', f.pickedGroups44('scan').map(g => g.id).join() === 'g1,g3');
  ck('mỗi tài khoản nhớ riêng', [...f.scanPickLoad28('acc2').cl].join() === 'c2');
  const sp = f.schedPick28('acc1');
  ck('hẹn giờ quét dùng đúng lựa chọn đã nhớ', sp.groups.map(g => g.id).join() === 'g1,g3' && sp.pids.join() === 'vps');
}
ck('hộp Quét nhóm ẩn cụm ngành khác (có nút hiện)', blk('pickHtml44').includes('other28') && html.includes('data-pkother28'));
ck('đổi tài khoản trong hộp: nạp lựa chọn đã nhớ của tài khoản đó', /if \(t\.id === 'cp44Acc'\) \{ cp44Acc = t\.value; scanPickLoad28\(cp44Acc\)/.test(html));
ck('mỗi lần tick / bỏ tick đều lưu', (html.match(/if \(key === 'scan'\) scanPickSave28\(\);/g) || []).length === 3);

// 4) hẹn giờ quét 1 lần (chạy đúng hàm với đồng hồ giả)
{
  const mk = (st) => new Function('st', `
    const DESKTOP = true, window = { __tlkReady: true }, db = { settings: st.settings };
    let scanning = st.scanning, sending = false; const logs = [], started = [];
    const save = () => {}, addLog = (k, m) => logs.push(m), tgNotify = () => {}, toast = () => {}, $ = () => null, esc = s => s;
    const accounts41 = () => [{ id: 'main', name: 'Lê Hạnh' }], accName = a => a, accBusy44 = () => false, pfShort = p => p, pfById = id => id;
    const hhmm = t => new Date(t).toTimeString().slice(0, 5);
    const scanPickMem28 = () => (db.settings.scanPick28 = db.settings.scanPick28 || {});
    const clusters44 = () => [{ id: 'c1', prof: 'vps', gids: ['g1', 'g2'] }], accProf44 = () => 'vps', grp44 = id => ({ id });
    const startScan44 = (acc, gs, pids) => started.push([acc, gs.length, pids.join()]);
    ${blk('schedHM560')}
    ${blk('schedPick28')}
    ${blk('schedAt28')}
    ${blk('updSchedInfo560')}
    ${blk('checkScanSched560')}
    return { db, logs, started, check: checkScanSched560, schedAt28, setScanning: v => { scanning = v; } };`)(st);
  const now = Date.now();
  const st = { settings: { scanOnce28: { at: now + 60000, acc: 'main' } }, scanning: false };
  const f = mk(st);
  ck('chưa tới giờ: không quét', f.check(new Date(now)) === false && !f.started.length);
  f.setScanning(true);
  ck('tới giờ mà tài khoản đang quét: CHỜ (không bỏ lượt)', f.check(new Date(now + 120000)) === 'wait' && !!f.db.settings.scanOnce28 && f.logs.length === 1);
  f.check(new Date(now + 180000));
  ck('chờ: chỉ ghi nhật ký 1 lần', f.logs.length === 1);
  f.setScanning(false);
  ck('rảnh thì chạy ngay, đúng tài khoản + nhóm', f.check(new Date(now + 240000)) === true && f.started.length === 1 && f.started[0][0] === 'main' && f.started[0][1] === 2);
  ck('hẹn 1 lần: chạy xong là xóa hẹn, không lặp lại', !f.db.settings.scanOnce28 && f.check(new Date(now + 864e5 + 240000)) === false && f.started.length === 1);
  const a = f.schedAt28('07:30', 1), d = new Date(a);
  ck('giờ hẹn "ngày mai 07:30" tính đúng', d.getHours() === 7 && d.getMinutes() === 30 && a > Date.now());
}
ck('bỏ ô "Bật lịch quét hàng ngày", thêm hẹn giờ 1 lần', !html.includes('Bật lịch quét hàng ngày</label>') && html.includes('Hẹn quét 1 lần') && html.includes('id="scanOnceAcc28"') && html.includes('id="scanSchedInfo"'));
ck('tắt lịch hàng ngày cũ đang bật (1 lần, có ghi nhật ký)', html.includes('db.settings.mig28sched = 1; db.settings.scanSchedOn = false'));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
