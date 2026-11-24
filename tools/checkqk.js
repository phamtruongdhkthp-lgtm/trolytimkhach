'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
let ok = 0, bad = 0; const ck = (n, c, x) => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
for (const f of ['shared.js', 'content.js', 'popup.js']) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  try { new Function(s); ck('cú pháp ' + f, true); } catch (e) { ck('cú pháp ' + f, false, e.message); }
  ck('không gửi mạng: ' + f, !/fetch\(|XMLHttpRequest|WebSocket|sendBeacon|https?:\/\/(?!www\.facebook\.com\/|web\.facebook\.com)/.test(s.replace(/'https:\/\/www\.facebook\.com\/[^']*'/g, '')));
}
const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
ck('manifest: chỉ quyền storage', JSON.stringify(m.permissions) === '["storage","unlimitedStorage"]' && !m.host_permissions && !m.background);
const { qkPhones, qkProfile } = require(path.join(dir, 'shared.js'));
ck('SĐT 0912 345 678', qkPhones('gọi em 0912 345 678 nhé')[0] === '0912345678');
ck('SĐT +84.912.345.678', qkPhones('zalo +84.912.345.678')[0] === '0912345678');
ck('SĐT 84987654321', qkPhones('84987654321')[0] === '0987654321');
ck('không nhận số 11 chữ số', qkPhones('01234567890123').length === 0);
ck('không nhận đầu 02', qkPhones('0212345678').length === 0);
ck('profile.php?id', qkProfile('https://www.facebook.com/profile.php?id=1000123&comment_id=5').uid === '1000123');
ck('groups/x/user/id', qkProfile('/groups/vps/user/555666/').uid === '555666');
ck('username', qkProfile('https://www.facebook.com/nguyen.van.a?comment_id=1').user === 'nguyen.van.a');
ck('bỏ link bài viết', qkProfile('https://www.facebook.com/nguyen.van.a/posts/123') === null);
ck('bỏ link nhóm', qkProfile('https://www.facebook.com/groups/12345') === null);
ck('bỏ trang ngoài', qkProfile('https://l.facebook.com/l.php?u=x') === null && qkProfile('https://google.com/abc') === null);
ck('bỏ /watch', qkProfile('https://www.facebook.com/watch') === null);
console.log(`\nTỔNG: ${ok} đạt, ${bad} lỗi`); process.exit(bad ? 1 : 0);
