// Chỉ ĐỌC data.json của anh: tìm tài khoản theo tên, in nhật ký hôm nay liên quan + trạng thái quét
const fs = require('fs');
const db = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const q = (process.argv[3] || '').toLowerCase().normalize('NFC');
const accs = (db.accounts41 || db.accounts || []);
const A = accs.filter(a => String(a.name || '').toLowerCase().normalize('NFC').includes(q));
console.log('ACCOUNTS:', JSON.stringify(A.map(a => ({ id: a.id, name: a.name, uid: a.uid, prof: a.prof, post: a.post, warn: a.warn || a.fbWarn || a.blocked, keys: Object.keys(a).join(',') })), null, 1));
const since = new Date(); since.setHours(0, 0, 0, 0);
const logs = (db.logs || []).filter(l => (l.t || 0) >= since.getTime());
console.log('LOGS today total', logs.length);
const ids = A.map(a => a.id), names = A.map(a => String(a.name));
const rel = logs.filter(l => { const m = String(l.msg || ''); return names.some(n => m.includes(n)) || ids.some(i => m.includes(i)) || String(l.acc || l.acct || '') && ids.includes(l.acc || l.acct); });
console.log('--- related logs (' + rel.length + ') last 80');
for (const l of rel.slice(-80)) console.log(new Date(l.t).toLocaleTimeString('vi-VN'), '[' + (l.type || l.kind || '') + ']', String(l.msg).slice(0, 300));
console.log('--- all error logs today (last 40)');
for (const l of logs.filter(l => /loi|error/i.test(l.type || l.kind || '') || /lỗi|thất bại|checkpoint|cảnh báo|không/i.test(l.msg || '')).slice(-40)) console.log(new Date(l.t).toLocaleTimeString('vi-VN'), '[' + (l.type || l.kind || '') + ']', String(l.msg).slice(0, 300));
console.log('--- settings keys with scan', Object.keys(db.settings || {}).filter(k => /scan|quet/i.test(k)).join(','));
