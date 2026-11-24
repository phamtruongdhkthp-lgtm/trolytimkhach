// fix126: "Đăng lại từ trang cá nhân" chạy thật 12/11 11:23 không ra bài: trang cá nhân Facebook giấu link bài + giờ đăng (chỉ hiện khi rê chuột thật),
// bài cũ hơn bị Facebook gỡ khỏi trang khi cuộn qua; album "+N": tổng ảnh = số ô - 1 + N (không phải số ô + N) và trang bài không có đủ ảnh gốc
'use strict';
const fs = require('fs');
const N = require('./rp126new.js');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const lineRep = (start, b) => { const a = s.indexOf(start); if (a < 0 || s.indexOf(start, a + 1) >= 0) throw new Error('mốc không duy nhất: ' + start.slice(0, 80)); const e = s.indexOf('\n', a); s = s.slice(0, a) + b + s.slice(e); };

// 0) gỡ RP126_LIST_JS cũ (đọc danh sách bài 1 lần sau khi cuộn — không còn dùng được)
{ const a = s.indexOf('const RP126_LIST_JS = `'); if (a < 0) throw new Error('không thấy RP126_LIST_JS'); const b = s.indexOf('`;\n', a); s = s.slice(0, a) + s.slice(b + 3); }

// 1) đoạn JS trang mới
const tpl = x => { if (/`|[$][{]/.test(x)) throw new Error('mẫu có ` hoặc ${'); return '`' + x + '`'; };
rep('async function rp126Load(acct, tab, ms) {',
  '// bản 5.90 fix126: trang cá nhân giấu link bài + giờ đăng tới khi rê chuột thật vào chữ giờ -> đọc từng bài: tìm, rê chuột (CDP), đọc link + ô ngày giờ\n' +
  'const RP126_OWNER_JS = ' + tpl(N.OWNER) + ';\n' +
  'const RP126_SEEK_JS = ' + tpl(N.SEEK) + ';\n' +
  'const RP126_HOVER_JS = ' + tpl(N.HOVER) + ';\n' +
  'const rp126Clean = ' + N.CLEAN.toString() + ';\n' +
  '// album: trang "bộ ảnh" của bài có đủ mọi ảnh; trang từng ảnh có bản gốc\n' +
  "const RP126_SET_JS = `(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 4; i++) { window.scrollBy(0, innerHeight); await wait(1200); }\n" +
  "  const sc = document.querySelector('[role=\"main\"]') || document; return JSON.stringify([...new Set([...sc.querySelectorAll('a[href*=\"fbid=\"]')].map(a => (a.href.match(/fbid=([0-9]+)/) || [])[1]).filter(Boolean))]); })()`;\n" +
  "const RP126_PHOTO_JS = `(async () => { const wait = ms => new Promise(r => setTimeout(r, ms));\n" +
  "  for (let i = 0; i < 8; i++) { const im = [...document.querySelectorAll('img')].filter(x => /fbcdn[.]net/.test(x.currentSrc || x.src) && x.naturalWidth >= 200).sort((a, b) => b.naturalWidth * b.naturalHeight - a.naturalWidth * a.naturalHeight)[0]; if (im) return im.currentSrc || im.src; await wait(800); }\n" +
  "  return ''; })()`;\n" +
  'async function rp126Album(acct, tab, d, say) {\n' +
  "  await tabNav72(acct, tab, 'https://www.facebook.com/media/set/?set=pcb.' + d.setId + '&type=3'); await rp126Load(acct, tab, 25000); await sleep(2500);\n" +
  "  const all = JSON.parse(await tabEval71(acct, tab, RP126_SET_JS) || '[]'), fb = (d.fbids || []).filter(x => all.includes(x));\n" +
  '  const ids = [...fb, ...all.filter(x => !fb.includes(x)).sort((a, b) => (a.length - b.length) || (a < b ? -1 : a > b ? 1 : 0))];   // ô hiện trên bài trước, ảnh ẩn sau (theo thứ tự tải lên)\n' +
  '  const out = [];\n' +
  "  for (let i = 0; i < ids.length; i++) { say('album ' + ids.length + ' ảnh: lấy ảnh gốc ' + (i + 1) + '/' + ids.length + '...'); await tabNav72(acct, tab, 'https://www.facebook.com/photo/?fbid=' + ids[i] + '&set=pcb.' + d.setId); await rp126Load(acct, tab, 20000); await sleep(1500); const u = await tabEval71(acct, tab, RP126_PHOTO_JS).catch(() => ''); if (!u) break; out.push(u); }\n" +
  '  return out;\n' +
  '}\n' +
  'async function rp126Load(acct, tab, ms) {');

// 2) rp126Scan: đọc từng bài (rê chuột thật vào chữ giờ) thay cho đọc 1 lần
rep("    const L = JSON.parse(await tabEval71(acct, tab, RP126_LIST_JS) || '{}');",
String.raw`    const L = JSON.parse(await tabEval71(acct, tab, RP126_OWNER_JS) || '{}'); L.posts = [];   // bản 5.90 fix126
    for (let k = 1, old = 0; k <= 10 && !stop(); k++) {
      const s1 = JSON.parse(await tabEval71(acct, tab, RP126_SEEK_JS.split('__K__').join(String(k))) || '{}');
      if (s1.end) break;
      let url = s1.url || '', time = '';
      if (s1.x !== null && s1.x !== undefined) {
        await tabMouse72(acct, tab, s1.x, s1.y, true).catch(() => {}); await sleep(1300);
        const s2 = JSON.parse(await tabEval71(acct, tab, RP126_HOVER_JS.split('__K__').join(String(k))) || '{}');
        url = s2.url || url; time = s2.tip || '';
        await tabMouse72(acct, tab, 3, 3, true).catch(() => {}); await sleep(400);
      }
      L.posts.push({ url: rp126Clean(url), head: s1.head || '', time, shared: !!s1.shared });
      const ag = rp126Age(time); if (ag !== null && ag > 76 * 3600e3) { if (++old >= 2) break; } else old = 0;   // 2 bài liền đã cũ thì thôi (bài ghim có thể cũ mà nằm đầu)
    }
    addLog('dangbai', 'Đăng lại từ trang cá nhân: ' + link + ' — đọc ' + L.posts.length + ' bài: ' + L.posts.map((p, i) => (i + 1) + ') ' + (p.time ? p.time.replace(/^[^,]*,\s*/, '') : 'không rõ giờ') + (p.url ? '' : ' [không có link]')).join(' · '), true);
    if (L.posts.length && !L.posts.some(p => p.url)) { const fd = await tabDiag72(acct, tab); addLog('dangbai', 'Đăng lại từ trang cá nhân: đọc được ' + L.posts.length + ' bài ở ' + link + ' nhưng Facebook không hiện link bài nào' + (fd ? ' (mẫu trang: ' + fd + ')' : '') + '.'); return null; }`);

// 3) RP126_POST_JS: số ảnh thật của album + mã bộ ảnh + mã các ô ảnh
rep("  return JSON.stringify({ href: location.href, text, ct, imgs, names,",
  "  const fbids = [...new Set([...root.querySelectorAll('a[href*=\"/photo\"]')].filter(a => !inCmt(a)).map(a => (a.href.match(/fbid=([0-9]+)/) || [])[1]).filter(Boolean))];   /* bản 5.90 fix126 */\n" +
  "  const setId = [...root.querySelectorAll('a[href*=\"set=pcb.\"]')].filter(a => !inCmt(a)).map(a => (a.href.match(/set=pcb[.]([0-9]+)/) || [])[1]).filter(Boolean)[0] || '';\n" +
  "  const cnt = +((html.match(/\"all_subattachments\":[{]\"count\":([0-9]+)/) || [])[1] || 0);\n" +
  "  return JSON.stringify({ href: location.href, text, ct, imgs, names, fbids, setId, cnt,");

// 4) album: đủ số ảnh thật (all_subattachments), "+N" = ô cuối che N ảnh (tổng = số ô - 1 + N); thiếu thì lấy từ trang bộ ảnh
lineRep('      if (d.plus > 0) { const extra',
String.raw`      const need = d.cnt > imgs.length ? d.cnt : (d.plus > 0 ? imgs.length - 1 + d.plus : imgs.length);   // bản 5.90 fix126
      if (need > imgs.length) {
        let full = [];
        if (d.setId) { try { full = await rp126Album(acct, tab, d, say); } catch (e) { if (isStopped(e)) throw e; addLog('dangbai', 'Đăng lại từ trang cá nhân: lỗi khi lấy album bài ' + p.url + ': ' + e.message, true); } }
        if (full.length < need) { const extra = (d.viewer || []).filter(u => !imgs.some(x => rp126File(x) === rp126File(u))); if (imgs.length + extra.length >= need) full = imgs.concat(extra).slice(0, need); }
        if (full.length < need) { addLog('dangbai', 'Đăng lại từ trang cá nhân: bài ' + p.url + ' có ' + need + ' ảnh nhưng chỉ lấy được ' + Math.max(full.length, imgs.length) + ' — bỏ bài này (không đăng thiếu), lấy bài kế.'); continue; }
        imgs = full;
      }`);
rep('(bản 5.90 fix125)\\n', '(bản 5.90 fix126)\\n', 2);
if (/RP126_LIST_JS/.test(s)) throw new Error('còn chỗ dùng RP126_LIST_JS');
fs.writeFileSync(f, s);
console.log('ok fix126');
