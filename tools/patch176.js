// fix176 (anh 02/12, mục 89): "Nelson 106m" báo "Xong hôm nay" 0/0 vì bản sao "Nelson Láng Hạ" (cùng bài gốc, cùng 16 nhóm) xếp trước chiếm hết nhóm
// Anh chốt: các bản sao coi như 2 bài KHÔNG liên quan -> bỏ né nhóm giữa các bản sao (lúc xếp lượt fix136 + lúc đăng TRUNG_BAN_SAO fix103)
// Kèm: nhật ký Up ghi "6/5 lần" do đếm cả lượt đang chạy (upInfl171) — thực tế chỉ 5; nhật ký nay ghi số đã up thật
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. lúc đăng: không còn bỏ lượt vì bản sao đã lên nhóm đó
rep("  const fam = postFam103(post); if (fam.size < 2) return false;\n  const day = new Date().toDateString();",
  "  return false;   // bản 5.90 fix176: anh chốt các bản sao là bài riêng, được đăng chung nhóm\n  const fam = postFam103(post); if (fam.size < 2) return false;\n  const day = new Date().toDateString();");

// 2. lúc xếp lượt: không né nhóm bản sao đã / sẽ đăng hôm nay
rep("  const famToday = new Set(postRuns72().filter(x => x.postId !== pc.postId && fam.has(x.postId) && live(x)).map(x => x.target.id));",
  "  const famToday = new Set();   // bản 5.90 fix176: bỏ né nhóm của bản sao (trước: postRuns72 bản sao cùng bài gốc đã / sẽ đăng hôm nay)\n  void fam;");
rep("// bật bài, lưu cài đặt, và mỗi 5 phút (bài đang bật mà hết lượt chờ, còn khung giờ) đều xếp thêm; nhóm bản sao cùng bài đã / sẽ đăng hôm nay thì không xếp.",
  "// bật bài, lưu cài đặt, và mỗi 5 phút (bài đang bật mà hết lượt chờ, còn khung giờ) đều xếp thêm. (fix176: bản sao cùng bài gốc được đăng chung nhóm như bài riêng)");

// 3. nhật ký Up: số lần đã up thật (không cộng lượt đang chạy)
rep("(win88 ? ('tài khoản này ' + upCnt171(post.id, run.acct || 'main', win88.id) + '/' + upWinMax73(win88)",
  "(win88 ? ('tài khoản này ' + (upWinDb171().c[upCntK171(post.id, run.acct || 'main', win88.id)] || 0) + '/' + upWinMax73(win88)");

// 4. hướng dẫn + phiên bản
rep("  '- (bản fix175) ", "  '- (bản fix176) Đăng bài: các bản sao của cùng 1 bài (nhân bản trong Kho) giờ là bài riêng, được đăng chung nhóm, mỗi bản tự xếp đủ số bài/ngày của mình (trước đây bản xếp sau phải nhường nhóm nên có thể 0 lượt). Nhật ký Up ghi đúng số lần đã up trong khung.\\n' +\n  '- (bản fix175) ");
rep("ver: 'bản 5.90 fix175'", "ver: 'bản 5.90 fix176'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix175)' + bs + 'n', b = '(bản 5.90 fix176)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.175.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.175.0').join('5.90.176.0')); }
console.log('patch176 OK');
