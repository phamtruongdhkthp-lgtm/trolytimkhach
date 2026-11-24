// CHỈ ĐỌC data.json: bài, cài đặt đăng, lượt đăng, trạng thái up, nhật ký đăng/up hôm nay
'use strict';
const fs = require('fs');
const db = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const since = new Date(process.argv[3] || '2026-10-30T00:00:00').getTime();
const acc = id => ((db.accounts || []).find(a => a.id === id) || {}).name || id;
const tm = t => t ? new Date(t).toLocaleString('vi-VN') : '-';
for (const p of db.posts || []) console.log('POST', p.id, JSON.stringify((p.text || '').slice(0, 60)));
for (const [pid, c] of Object.entries(db.postCfg72 || {})) console.log('CFG', pid, 'on', c.on, 'kind', c.kind, 'accts', (c.accts || []).map(acc).join(','), 'targets', (c.targets || []).map(t => t.id).join(','));
for (const [pid, c] of Object.entries(db.upCfg73 || {})) console.log('UPCFG', pid, 'on', c.on, JSON.stringify(c.windows));
for (const r of db.postRuns72 || []) console.log('RUN', r.postId, acc(r.acct), r.target && r.target.id, r.status, tm(r.doneAt || r.at), (r.url || '').slice(0, 90));
for (const [k, s] of Object.entries(db.up73 || {})) { const [pid, gid, a] = k.split('|'); console.log('UP', pid, gid, acc(a), 'on', s.on, 'cnt', s.count, 'last', tm(s.lastUpAt), (s.link || '').slice(0, 90), s.lastError || ''); }
for (const l of (db.logs || []).filter(l => (l.t || l.time || 0) >= since)) { const m = String(l.m || l.msg || l.text || ''); if (/up|Up|Đăng|đăng|link/.test(m) && !/Agent \[|Nhóm .*lấy được link bài của|Quét |cuộn/.test(m)) console.log(new Date(l.t || l.time).toTimeString().slice(0, 8), '|', m.slice(0, 260)); }
