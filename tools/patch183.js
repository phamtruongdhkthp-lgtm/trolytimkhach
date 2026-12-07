// fix183 (anh 07/12, mục 97): bài mở đầu bằng biểu tượng cảm xúc (À LA CARTE 🌊 📍) không bao giờ lấy được link -> Up "Chờ link".
// Facebook vẽ emoji thành ảnh nên chữ trên trang không có emoji; so chữ đầu bài chỉ còn chữ + số.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const OLD = "const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/\\\\s+/g, ' ').trim();";
const NEW = "const nz = x => (x || '').normalize('NFC').toLowerCase().replace(/[^\\\\p{L}\\\\p{N}]+/gu, ' ').trim();   /* bản 5.90 fix183: bỏ emoji / dấu câu khi so chữ đầu bài */";
// 1. Up tìm lại bài trong nhóm (captureLink71)
rep("const BUMP_FIND_JS = (acctName, head) => `(() => { " + OLD, "const BUMP_FIND_JS = (acctName, head) => `(() => { " + NEW);
// 2. lấy link ngay sau khi đăng
rep("const FIND_POSTED_BODY_590 = head => `" + OLD, "const FIND_POSTED_BODY_590 = head => `" + NEW);
// 3. 1 lần: các nhóm đang "không tìm thấy bài trong nhóm" thử lấy link lại ngay
rep('// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn',
  "// bản 5.90 fix183: một lần sau khi mở tool (đã đọc xong dữ liệu) — nhóm Up đang \"không tìm thấy bài trong nhóm\" thử lấy link lại ngay, không chờ 3 giờ\n" +
  "{ const t183 = setInterval(() => { try { if (!window.__tlkReady || !db || !db.settings) return; clearInterval(t183); if (db.settings.mig183) return;\n" +
  "  let n = 0; for (const x of Object.values(db.up73 || {})) if (x && !x.link && /không tìm thấy bài trong nhóm/.test(x.lastError || '')) { x.linkTryAt590 = 0; x.linkTries590 = 0; x.lastError = 'đang tìm lại link (bản fix183 sửa lỗi bài có biểu tượng cảm xúc)'; n++; }\n" +
  "  db.settings.mig183 = 1; save(); if (n) addLog('daybai', 'Bản fix183: ' + n + ' nhóm Up đang \"Chờ link\" (bài mở đầu bằng biểu tượng cảm xúc nên trước đây không tìm thấy bài) — tool tìm lại link ngay, mỗi nhóm cách nhau khoảng 1 phút.');\n" +
  "  } catch (e) { console.error(e); } }, 5000); }\n" +
  '// bản 5.90 fix41: nút 💾 Lưu ở mục Kết bạn');
// 4. hướng dẫn + phiên bản
rep("  '- (bản fix182) ", "  '- (bản fix183) Đăng bài / Up: bài mở đầu bằng biểu tượng cảm xúc (vd \"À LA CARTE 🌊 📍\") nay lấy được link bài (trước đây so chữ có emoji nên luôn báo không tìm thấy bài, Up đứng ở Chờ link).\\n' +\n  '- (bản fix182) ");
rep("ver: 'bản 5.90 fix182'", "ver: 'bản 5.90 fix183'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix182)' + bs + 'n', b = '(bản 5.90 fix183)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.182.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.182.0').join('5.90.183.0')); }
console.log('patch183 OK');
