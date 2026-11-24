// Kiểm tra bản fix52: đăng lặp nhóm cho đủ N bài; cùng nhóm cách nhau >= 60 phút; tắt ô thì như cũ
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix52', html.includes('(bản 5.90 fix52)'));
ck('có ô tick "Đăng lặp nhóm" (mặc định bật, lưu theo bài)', html.includes('id="p41Rep52"') && html.includes("if ($('p41Rep52')) cfg.repeat52 = $('p41Rep52').checked;"));
const fn = name => { const i = L.findIndex(l => l.startsWith('function ' + name + '(')); let j = i + 1; while (j < L.length && !/^\}/.test(L[j])) j++; return L.slice(i, j + 1).join('\n'); };
const code = ['buildRuns72', 'drawBatch590', 'planTimes41', 'hm41', 'dailyRange41'].map(fn).join('\n');
let n = 0; const mod = new Function('uid', code + '\nreturn { buildRuns72 };')(() => 'r' + (++n));
const today = h => { const d = new Date(); d.setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0); return d.getTime(); };
const groups = k => Array.from({ length: k }, (_, i) => ({ type: 'group', id: 'g' + i, name: 'Nhóm ' + i }));
const cfg = o => Object.assign({ from: '07:08', to: '20:00', gap: 5, gapTo: 17, dailyFrom: 32, dailyTo: 50, daily: 50 }, o || {});
const spacingOk = runs => { const by = {}; for (const r of runs.filter(r => r.status === 'pending')) (by[r.acct + '|' + r.target.id] = by[r.acct + '|' + r.target.id] || []).push(r.at); return Object.values(by).every(a => a.sort((x, y) => x - y).every((t, i) => !i || t - a[i - 1] >= 60 * 60000)); };
// 1) đúng trường hợp của anh: 16 nhóm, 1 tài khoản, 32–50
let ns = [];
for (let k = 0; k < 20; k++) { const runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(16), accts: ['main'], cfg: cfg() }, today(7.2)); ns.push(runs.length); if (k === 0) { const ids = runs.map(r => r.target.id); ck('16 nhóm, N=32–50: số lịch nằm trong 32–50 (không còn kẹt ở 16)', runs.length >= 32 && runs.length <= 50, 'số lịch ' + runs.length); ck('vòng 1 đăng đủ 16 nhóm theo thứ tự tick, rồi mới lặp', ids.slice(0, 16).join() === groups(16).map(g => g.id).join() && runs.slice(16).every(r => r.repeat52 >= 1)); ck('các nhóm được lặp đều nhau (chênh nhau tối đa 1 lần)', (() => { const c = {}; ids.forEach(x => c[x] = (c[x] || 0) + 1); const v = Object.values(c); return Math.max(...v) - Math.min(...v) <= 1; })()); ck('cùng 1 nhóm cách nhau ít nhất 60 phút', spacingOk(runs)); ck('mọi lịch đều trong khung 07:08–20:00 hôm nay', runs.every(r => { const d = new Date(r.at), m = d.getHours() * 60 + d.getMinutes(); return m >= 428 && m <= 1200; })); } }
ck('20 lần xếp: số lịch luôn trong 32–50 và thay đổi ngẫu nhiên', ns.every(x => x >= 32 && x <= 50) && new Set(ns).size > 1, ns.join(','));
// 2) tắt ô Đăng lặp nhóm -> như cũ: 16
let runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(16), accts: ['main'], cfg: cfg({ repeat52: false }) }, today(7.2));
ck('tắt "Đăng lặp nhóm": mỗi nhóm 1 lần (16 lịch)', runs.length === 16);
// 3) nhiều nhóm hơn N: không lặp
runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(60), accts: ['main'], cfg: cfg() }, today(7.2));
ck('60 nhóm, N=32–50: không lặp nhóm nào', runs.length >= 32 && runs.length <= 50 && new Set(runs.map(r => r.target.id)).size === runs.length && !runs.some(r => r.repeat52));
// 4) chỉ 2 nhóm: cách nhau >= 60 phút, lịch hết khung thì bỏ
runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(2), accts: ['main'], cfg: cfg({ dailyFrom: 20, dailyTo: 20 }) }, today(7.2));
const pend = runs.filter(r => r.status === 'pending');
ck('chỉ 2 nhóm, N=20: mỗi nhóm cách nhau >= 60 phút (không dồn dập), lượt quá khung giờ thì bỏ', spacingOk(runs) && pend.length <= 20 && pend.length >= 10, 'xếp được ' + pend.length + '/20 trong ngày');
// 4b) 2 nhóm, N=40: không nhét đủ 40 vào 1 ngày vì phải cách 60 phút -> phần dư bị bỏ
runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(2), accts: ['main'], cfg: cfg({ dailyFrom: 40, dailyTo: 40 }) }, today(7.2));
ck('2 nhóm, N=40: giữ khoảng 60 phút, phần không vừa khung giờ bị bỏ', spacingOk(runs) && runs.filter(r => r.status === 'skipped').length > 0, 'xếp ' + runs.filter(r => r.status === 'pending').length + ', bỏ ' + runs.filter(r => r.status === 'skipped').length);
// 5) 2 tài khoản, 16 nhóm: mỗi tài khoản 8 nhóm, mỗi tài khoản đủ N riêng
runs = mod.buildRuns72({ postId: 'p', kind: 'group', targets: groups(16), accts: ['A', 'B'], cfg: cfg({ dailyFrom: 20, dailyTo: 20 }) }, today(7.2));
const cA = runs.filter(r => r.acct === 'A'), cB = runs.filter(r => r.acct === 'B');
ck('2 tài khoản: mỗi tài khoản đủ N=20 riêng, chỉ lặp trong nhóm của chính mình', cA.length === 20 && cB.length === 20 && new Set(cA.map(r => r.target.id)).size === 8 && cA.every(r => +r.target.id.slice(1) % 2 === 0), 'A=' + cA.length + ' B=' + cB.length);
// 6) trang cá nhân / fanpage: không lặp
runs = mod.buildRuns72({ postId: 'p', kind: 'page', targets: [{ type: 'page', id: 'pg' }], accts: ['main'], cfg: cfg() }, today(7.2));
ck('đăng Fanpage / trang cá nhân: không áp dụng lặp', runs.length === 1);
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
