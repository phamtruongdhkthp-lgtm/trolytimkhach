// Kiểm tra fix59: cài đặt riêng từng ngành + hẹn giờ quét theo ngành
'use strict';
const fs = require('fs'), path = require('path');
const [dir, dataPath] = process.argv.slice(2);
const html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix59', (html.match(/\(bản 5\.90 fix59\)\\n/g) || []).length === 2);
const grab = (a, b) => { const i = html.indexOf(a); if (i < 0) throw new Error('no ' + a); const j = html.indexOf(b, i); return html.slice(i, j + b.length); };
const helpers = grab('const SET59_KEYS', "parseInt(pset59(pfById(pid), 'scanDays'), 10) || 7));");
const schedCode = grab('const sched59 = P =>', 'setInterval(checkSched59, 60000);').replace('setInterval(checkSched59, 60000);', '');
function env(db, o = {}) {
  const logs = [], started = [];
  const profiles = () => db.profiles, pfById = id => profiles().find(p => p.id === id) || profiles()[0];
  const E = { db, wsProf529: o.ws || null, curPF: null, profiles, pfById, pfView: () => profiles()[0], profOf: l => pfById(l.prof),
    pfShort: p => p.name, scanAccs55: pid => (o.ticks || {})[pid] || [], schedPick28: () => ({ groups: [], pids: [] }), profOfGroup529: g => g.prof,
    groupsOfProf529: pid => db.groups.filter(g => g.prof === pid), accName: a => a, hhmm: t => new Date(t).toTimeString().slice(0, 5), addLog: (k, m) => logs.push(m), save: () => {},
    toast: m => logs.push('toast:' + m), tgNotify: () => {}, startScanMulti55: (a, g, p, s) => started.push({ a, g: g.map(x => x.id), p }), DESKTOP: true, LANE: '', window: { __tlkReady: true },
    scanning: false, sending: false, accBusy44: a => (o.busy || []).includes(a), updSchedInfo560: () => {}, normT590: t => t, schedAt28: () => 0, $: () => ({}), document: {}, console };
  const f = new Function(...Object.keys(E), helpers + '\n' + schedCode + '\nreturn { pset59, setP59, autoFlag, autoFlagP59, autoAny59, dayLim59, days59, checkSched59, schedGroups59 };');
  return Object.assign(f(...Object.values(E)), { logs, started });
}
// 1) nâng cấp: mọi ngành giữ đúng giá trị chung đang dùng
const db1 = { settings: { autoComment: '1', autoDM: '1', autoDaily: '50', scanDays: '1' }, profiles: [{ id: 'cloud', name: 'Cloud' }, { id: 'bds', name: 'BĐS' }], groups: [] };
const e1 = env(db1, { ws: 'bds' });
ck('nâng cấp: ngành nào cũng giữ cài đặt cũ (bật/bật/50/1)', ['cloud', 'bds'].every(id => e1.autoFlagP59('autoComment', id) && e1.autoFlagP59('autoDM', id) && e1.days59(id) === 1) && e1.dayLim59(null) === 50);
// 2) đổi ở BĐS không ảnh hưởng Cloud
e1.setP59(db1.profiles[1], 'autoDM', ''); e1.setP59(db1.profiles[1], 'scanDays', '3'); e1.setP59(db1.profiles[1], 'autoDaily', '10');
ck('tắt tự nhắn tin ở BĐS: Cloud vẫn bật', !e1.autoFlagP59('autoDM', 'bds') && e1.autoFlagP59('autoDM', 'cloud'));
ck('số ngày quét riêng: BĐS 3, Cloud 1', e1.days59('bds') === 3 && e1.days59('cloud') === 1);
ck('khách theo ngành của khách: khách Cloud vẫn tự nhắn, khách BĐS không', e1.autoFlag('autoDM', { prof: 'cloud' }) && !e1.autoFlag('autoDM', { prof: 'bds' }));
ck('tối đa khách/ngày theo ngành của khách', e1.dayLim59({ prof: 'cloud' }) === 50 && e1.dayLim59({ prof: 'bds' }) === 10);
ck('ô trên giao diện hiện cài đặt ngành đang mở (BĐS)', !e1.autoFlag('autoDM') && e1.autoFlag('autoComment'));
ck('ngành tạo sau: lấy lần đặt gần nhất', (db1.profiles.push({ id: 'new', name: 'Mới' }), e1.days59('new') === 3));
// 3) hẹn giờ theo ngành: tới giờ quét bằng các tài khoản đã tick, chỉ nhóm của ngành
const db2 = { settings: { mig59: 1 }, profiles: [{ id: 'cloud', name: 'Cloud', sched59: { at: 1000 } }, { id: 'bds', name: 'BĐS', sched59: { at: 9e15 } }], groups: [{ id: 'g1', prof: 'cloud' }, { id: 'g2', prof: 'bds' }, { id: 'g3', prof: 'cloud' }] };
const e2 = env(db2, { ticks: { cloud: ['a1', 'a2'], bds: ['a3'] } });
e2.checkSched59();
ck('tới giờ: quét ngành Cloud bằng 2 tài khoản đã tick, chỉ nhóm Cloud', e2.started.length === 1 && e2.started[0].a.join() === 'a1,a2' && e2.started[0].g.join() === 'g1,g3' && e2.started[0].p.join() === 'cloud', JSON.stringify(e2.started));
ck('hẹn 1 lần: chạy xong xoá hẹn; ngành chưa tới giờ giữ nguyên', !db2.profiles[0].sched59 && !!db2.profiles[1].sched59);
const db3 = { settings: { mig59: 1 }, profiles: [{ id: 'cloud', name: 'Cloud', sched59: { at: 1000 } }], groups: [{ id: 'g1', prof: 'cloud' }] };
const e3 = env(db3, { ticks: { cloud: ['a1'] }, busy: ['a1'] });
e3.checkSched59();
ck('tài khoản đã tick đang bận: chờ, không mất hẹn', !e3.started.length && !!db3.profiles[0].sched59 && db3.profiles[0].sched59.waitLogged);
// 4) chỗ gắn trong code
ck('lượt quét dùng số ngày theo ngành', html.includes('const maxDays = Math.max(...scanPids.map(days59));') && !html.includes("numIn('scanDays'"));
ck('ô bình luận tự động: chỉ chặn quét ngành đang bật Tự bình luận', html.includes(".filter(id => autoFlagP59('autoComment', id))"));
ck('đổi ngành / đổi tick tài khoản: vẽ lại cài đặt + hẹn giờ', html.includes('renderSet59(); } catch (e59) {}   // bản 5.90 fix59') && html.includes('renderProfGate529(); try { updSchedInfo560(); } catch (e59) {}'));
ck('Agent có lệnh cai_dat_nganh + dòng hướng dẫn', html.includes('  cai_dat_nganh: { mo_ta:') && html.includes('(bản fix59) MỖI NGÀNH CÀI ĐẶT RIÊNG'));
// 5) dữ liệu thật của anh (chỉ đọc): nâng cấp giữ nguyên giá trị
if (dataPath && fs.existsSync(dataPath)) {
  const db = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^﻿/, ''));
  const before = ['autoComment', 'autoDM', 'autoDaily', 'scanDays'].map(k => db.settings[k]);
  const e = env(db, {});
  const same = db.profiles.every(P => ['autoComment', 'autoDM', 'autoDaily', 'scanDays'].every((k, i) => e.pset59(P, k) === (before[i] !== undefined && before[i] !== '' ? String(before[i]) : { autoComment: '', autoDM: '', autoDaily: '10', scanDays: '7' }[k])));
  console.log('  dữ liệu thật: ' + db.profiles.length + ' ngành, cài đặt chung cũ = ' + JSON.stringify(before));
  ck('dữ liệu thật: sau nâng cấp mọi ngành giữ đúng cài đặt cũ', same);
}
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
