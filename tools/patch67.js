// fix67 (anh chốt "Bình luận như bài khác"): khách dưới bài đối thủ được tự bình luận đúng nội dung ô "Bình luận tự động" (+ảnh) như mọi khách khác
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 90)); s = s.split(a).join(b); };
const C = '   // bản 5.90 fix67 (anh chốt): bài đối thủ bình luận như bài khác';
// AI viết lại câu cho khách dưới bài đối thủ (trước đây bỏ qua -> câu mẫu mãi)
rep("if (l.reply === l._auto && l.replyBy !== 'uu-dai' && !l.onCompPost && !l.ib51 && (r.cau_tra_loi || '').trim())", "if (l.reply === l._auto && l.replyBy !== 'uu-dai' && !l.ib51 && (r.cau_tra_loi || '').trim())");
// gợi ý "nên nhắn riêng" trên thẻ khách -> bỏ
rep("(l.onCompPost && l.type !== 'post' ? '<div class=\"hint\" style=\"color:#9fc3ff;margin-bottom:4px\">💡 Khách dưới bài quảng cáo của đối thủ: nên gửi tin nhắn riêng (bình luận chen dưới bài của người khác dễ bị xóa / báo cáo).</div>' : '');", "'';" + C);
// tích sẵn S/A
rep("['S', 'A'].includes(l.tier) && !l.untick && !l.onCompPost && !!(l.postUrl || groupUrlOf(l.group)) && !!(l.reply || '').trim() && !isTpl45(l) && !alreadyAnswered(l);", "['S', 'A'].includes(l.tier) && !l.untick && !!(l.postUrl || groupUrlOf(l.group)) && !!(l.reply || '').trim() && !isTpl45(l) && !alreadyAnswered(l);");
rep("(cmtBase52(l) && !l.onCompPost && autoNeedCBase(l)) ||", "(cmtBase52(l) && autoNeedCBase(l)) ||");
// lượt tự gửi: bình luận cả dưới bài đối thủ
rep("doC = autoNeedC(l) && !(l.type === 'comment' && l.onCompPost && !l.ib51),", "doC = autoNeedC(l),");
// Telegram: nút gửi bình luận + câu bình luận
rep("if (!l.onCompPost && (l.reply || '').trim()) btns.push(", "if ((l.reply || '').trim()) btns.push(");
rep("((l.reply || '').trim() && !l.onCompPost ? '\\n\\n💬 Câu bình luận: '", "((l.reply || '').trim() ? '\\n\\n💬 Câu bình luận: '");
// AI viết lại câu mẫu: gồm cả khách dưới bài đối thủ
rep("Date.now() - (l.createdAt || 0) < 7 * 864e5 && !(l.onCompPost && l.type === 'comment'));", "Date.now() - (l.createdAt || 0) < 7 * 864e5);");
rep("const cmtNeedC52 = l => !l.onCompPost && autoNeedC(l);", "const cmtNeedC52 = l => autoNeedC(l);" + C);
// câu ưu đãi (ô Bình luận tự động) cho cả khách dưới bài đối thủ
rep("if (!offerOn27(l) || l.tier === 'X' || l.replyBy === 'anh' || l.replyBy === 'uu-dai' || l.onCompPost) return false;", "if (!offerOn27(l) || l.tier === 'X' || l.replyBy === 'anh' || l.replyBy === 'uu-dai') return false;" + C);
rep("['S', 'A', 'B'].includes(l.tier) && !l.untick && !l.onCompPost && !isCompetitor(l) &&", "['S', 'A', 'B'].includes(l.tier) && !l.untick && !isCompetitor(l) &&");
rep("l.tier === 'B' && l.replyBy === 'uu-dai' && l.status === 'new' && !l.untick && !l.onCompPost && !!(l.postUrl", "l.tier === 'B' && l.replyBy === 'uu-dai' && l.status === 'new' && !l.untick && !!(l.postUrl");
// 1 lần khi mở bản này: khách đang chờ dưới bài đối thủ (câu mẫu / câu AI, chưa gửi, trong 3 ngày) -> gắn nội dung ô Bình luận tự động
const anchor = "const autoEligible27 = window.autoEligible;";
rep(anchor, `// bản 5.90 fix67: 1 lần khi mở bản này — khách đang chờ dưới bài đối thủ được gắn nội dung ô "Bình luận tự động" (trước đây bị bỏ qua)
setTimeout(() => { try {
  db.settings = db.settings || {}; if (db.settings.mig67) return;
  let n67 = 0; for (const l of db.leads || []) if (l.onCompPost && l.type === 'comment' && Date.now() - (l.createdAt || 0) < 3 * 864e5 && !alreadyAnswered(l) && offerApply27(l)) n67++;
  db.settings.mig67 = Date.now(); save();
  if (n67) addLog('caidat', 'Bản 5.90 fix67: khách dưới bài của đối thủ giờ được tự bình luận như bài khác — đã gắn nội dung "Bình luận tự động" cho ' + n67 + ' khách đang chờ.');
} catch (e) {} }, 2500);
` + anchor);
fs.writeFileSync(f, s);
console.log('ok; onCompPost còn lại:', (s.match(/onCompPost/g) || []).length);
