// Chỉ ĐỌC: thống kê nhật ký hôm nay của tài khoản (gom theo mẫu câu) + các dòng không phải "đọc bài"/"chưa có link"
const fs = require('fs');
const db = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const tag = '[' + process.argv[3] + ']';
const since = new Date(); since.setHours(0, 0, 0, 0);
const logs = (db.logs || []).filter(l => (l.t || 0) >= since.getTime());
const mine = logs.filter(l => String(l.msg || '').includes(tag));
const pat = m => m.replace(/Bài của .*? (chưa có link|: không chuyển)/, 'Bài của X $1').replace(/đọc bài của .*? \(/, 'đọc bài của X (').replace(/Tóm tắt:.*/, '').replace(/[0-9]+/g, 'N');
const cnt = {}; for (const l of mine) { const k = (l.type || '') + ' ' + pat(String(l.msg)).slice(0, 160); cnt[k] = (cnt[k] || 0) + 1; }
console.log('== mẫu câu (' + mine.length + ' dòng)'); Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 30).forEach(([k, v]) => console.log(String(v).padStart(4), k));
console.log('== dòng khác (không phải đọc bài / chưa có link / tất cả bình luận)');
for (const l of mine.filter(l => !/đọc bài của|chưa có link|Tất cả bình luận/.test(l.msg))) console.log(new Date(l.t).toLocaleTimeString('vi-VN'), '[' + l.type + ']', String(l.msg).slice(0, 260));
console.log('== dòng chung quanh quét (không gắn tên) hôm nay, 40 cuối');
for (const l of logs.filter(l => !/\[[^\]]+\]/.test(String(l.msg).slice(0, 40)) && /quét|Quét|lỗi|Lỗi|dừng|Dừng|checkpoint|cảnh báo/.test(l.msg)).slice(-40)) console.log(new Date(l.t).toLocaleTimeString('vi-VN'), '[' + l.type + ']', String(l.msg).slice(0, 260));
const rl = (db.readLog || []).filter(r => (r.t || 0) >= since.getTime());
console.log('== readLog hôm nay', rl.length, 'có url', rl.filter(r => r.url).length, 'không url', rl.filter(r => !r.url).length, '| trạng thái', JSON.stringify(rl.reduce((o, r) => (o[r.status] = (o[r.status] || 0) + 1, o), {})));
