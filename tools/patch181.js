// fix181 (anh 06/12, mục 94): dòng "🔗 … 111 bài cần link chưa có" báo chung chung -> tưởng lỗi.
// Thật ra 111 bài đó đều không thuộc ngành (tool cố ý chỉ lấy link bài liên quan, fix57). Sửa: tách rõ
//   - bài có khách / đối thủ / liên quan còn thiếu link (cam / đỏ — đáng chú ý)
//   - bài không thuộc ngành: không cần link (xám, ghi lý do)
//   - khách đăng ẩn danh chưa có link: ghi rõ lý do
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. phân loại bài thiếu link
rep("const needLink57 = r => !!r && !r.url && !oldSkip57(r);",
  "const needLink57 = r => !!r && !r.url && !oldSkip57(r);\n" +
  "// bản 5.90 fix181: bài thiếu link có ĐÁNG lấy không = có khách / đối thủ / liên quan tới ngành đang xem\n" +
  "const imp181 = r => { if (!r) return false; if ((r.good || 0) > 0 || (r.sellers || 0) > 0 || r.relevant || (Array.isArray(r.relPids) && r.relPids.length)) return true;\n" +
  "  const v = db.viewProfile; for (const [k, p] of Object.entries(r.profs || {})) { if (v && v !== 'all' && k !== v) continue; if (p && ((p.good || 0) > 0 || (p.sellers || 0) > 0)) return true; } return false; };\n" +
  "const needLink181 = r => needLink57(r) && imp181(r);\n" +
  "const skipLink181 = r => needLink57(r) && !imp181(r);\n" +
  "const anon181 = l => /ẩn danh|anonymous/i.test(String((l && (l.postAuthor || l.author)) || ''));");

// 2. dòng 🔗 trong Kết quả đọc
rep("  const L = (db.readLog || []).filter(inView), nL = L.filter(r => r.url).length, miss = L.filter(needLink57), old = L.filter(r => !r.url && oldSkip57(r)).length, khach = miss.filter(r => (r.good || 0) > 0).length;\n" +
  "  if (linkInfo) linkInfo.innerHTML = L.length ? '🔗 ' + L.length + ' bài · <b>' + nL + '</b> bài có link · ' + (miss.length ? '<b style=\"color:#f59e0b\">' + miss.length + ' bài cần link chưa có</b>' + (khach ? ' (<b style=\"color:#ef4444\">' + khach + ' bài có khách</b>)' : '') + ' (lọc \"⚠ Bài chưa có link\" để xem)' : '0 bài cần link còn thiếu') +\n" +
  "    (old ? ' · <span class=\"hint\">' + old + ' bài cũ bỏ qua (không cần link)</span>' : '') : '';",
  "  const L = (db.readLog || []).filter(inView), nL = L.filter(r => r.url).length, miss = L.filter(needLink181), skip = L.filter(skipLink181).length, old = L.filter(r => !r.url && oldSkip57(r)).length, khach = miss.filter(r => imp181(Object.assign({}, r, { relevant: false, relPids: [] }))).length;   // bản 5.90 fix181\n" +
  "  const anon = (db.leads || []).filter(l => inView(l) && !l.postUrl && /^[SAB]$/.test(l.tier || '') && anon181(l)).length;\n" +
  "  if (linkInfo) linkInfo.innerHTML = L.length ? '🔗 ' + L.length + ' bài · <b>' + nL + '</b> bài có link · ' +\n" +
  "    (miss.length ? '<b style=\"color:#f59e0b\">' + miss.length + ' bài liên quan còn thiếu link</b>' + (khach ? ' (<b style=\"color:#ef4444\">' + khach + ' bài có khách / đối thủ</b>)' : '') + ' — tool tự lấy lại ở lượt quét sau (lọc \"⚠ Bài chưa có link\" để xem)'\n" +
  "      : '<span style=\"color:#14b8a6\">✓ Bài có khách / liên quan đều đã có link</span>') +\n" +
  "    (skip ? ' · <span class=\"hint\" title=\"Tool chỉ lấy link cho bài liên quan tới ngành (đỡ tốn thời gian và đỡ thao tác thừa trên Facebook). Bài không thuộc ngành không bình luận, không nhắn tin nên không cần link.\">' + skip + ' bài không thuộc ngành — không cần link (bình thường, không phải lỗi)</span>' : '') +\n" +
  "    (old ? ' · <span class=\"hint\">' + old + ' bài cũ bỏ qua (không cần link)</span>' : '') +\n" +
  "    (anon ? ' · <span class=\"hint\" style=\"color:#f59e0b\">' + anon + ' khách đăng ẩn danh chưa có link — bài ẩn danh không có tên người đăng nên tool không tìm lại được, anh vào nhóm xem tay</span>' : '') : '';");

// 3. lọc "⚠ Bài chưa có link": chỉ bài liên quan
rep("(f === 'nolink' && needLink57(x.r))", "(f === 'nolink' && needLink181(x.r))");

// 4. tóm tắt cuối lượt quét
rep("withLink = scanned.filter(r => r.url).length, miss57 = scanned.filter(needLink57).length;",
  "withLink = scanned.filter(r => r.url).length, miss57 = scanned.filter(needLink181).length, skip181 = scanned.filter(skipLink181).length;   // bản 5.90 fix181");
rep("(scanned.length ? ' · ' + withLink + ' bài có link, ' + miss57 + ' bài cần link chưa có' : '') + '.';",
  "(scanned.length ? ' · ' + withLink + ' bài có link' + (miss57 ? ', ' + miss57 + ' bài liên quan còn thiếu link (lượt sau tự lấy lại)' : ', bài liên quan đều đã có link') + (skip181 ? ', ' + skip181 + ' bài không thuộc ngành không cần link' : '') : '') + '.';");

// 5. file xuất danh sách link
rep("L.filter(needLink57).length + ' bài cần link chưa có · '",
  "L.filter(needLink181).length + ' bài liên quan còn thiếu link · ' + L.filter(skipLink181).length + ' bài không thuộc ngành (không cần link) · '");

// 6. hướng dẫn + phiên bản
rep("  '- (bản fix180) ", "  '- (bản fix181) Quét khách: dòng 🔗 ghi rõ — bài liên quan còn thiếu link (cam), bài không thuộc ngành không cần link (xám, không phải lỗi), khách đăng ẩn danh chưa có link (ghi lý do).\\n' +\n  '- (bản fix180) ");
rep("ver: 'bản 5.90 fix180'", "ver: 'bản 5.90 fix181'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix180)' + bs + 'n', b = '(bản 5.90 fix181)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.180.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.180.0').join('5.90.181.0')); }
console.log('patch181 OK');
