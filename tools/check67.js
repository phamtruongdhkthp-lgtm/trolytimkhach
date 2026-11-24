// fix67: khách dưới bài đối thủ được gắn nội dung ô "Bình luận tự động" + vào hàng tự bình luận — thử trên bản sao khách thật (data.json chỉ đọc)
'use strict';
const fs = require('fs');
const [srcOld, srcNew, dataPath] = process.argv.slice(2);
const db0 = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^﻿/, ''));
function load(file) {
  const h = fs.readFileSync(file, 'utf8');
  const cut = re => { const m = h.match(re); if (!m) throw new Error('không cắt được ' + re); return m[0]; };
  const code = cut(/function offerLines27[\s\S]*?\nfunction offerAuto27[\s\S]*?\n\}\n/);
  const tick = cut(/function autoTick\(l\) \{[\s\S]*?\n\}\n/);
  const doC = cut(/doC = autoNeedC\(l\)[^,]*,/);
  const mig = (h.match(/let n67 = 0; for \(const l of db\.leads \|\| \[\]\) if \(([^)]*\)[^)]*\)[^)]*\)[^)]*)\) n67\+\+;/) || [])[1];
  return { code, tick, doC, mig };
}
function run(file, label) {
  const db = JSON.parse(JSON.stringify(db0));
  const P = id => (db.profiles || []).find(p => p.id === id);
  const { code, tick, doC } = load(file);
  const env = new Function('db', 'profOf', 'cmtMedia39', 'isCompetitor', 'autoNeedC', 'groupUrlOf', 'isTpl45', 'alreadyAnswered',
    code + tick + '\nreturn { offerApply27, offerAuto27, autoTick };')(
    db, l => P(l.prof) || {}, l => (P(l.prof) || {}).cmtMedia39 || null, () => false, l => true, () => '', l => l.replyBy === 'mau', () => false);
  const pend = db.leads.filter(l => l.onCompPost && l.type === 'comment' && l.prof === 'p1' && ['new', 'approved'].includes(l.status) && l.tier !== 'X' && Date.now() - (l.createdAt || 0) < 3 * 864e5);
  let applied = 0; for (const l of pend) if (env.offerApply27(l)) applied++;
  const te = db.leads.find(l => l.author === 'ThrillingElephant8677');
  return { label, pend: pend.length, applied, te, auto: te ? env.offerAuto27(Object.assign({}, te, { status: 'new' })) : null, tick: te ? env.autoTick(Object.assign({}, te, { status: 'new' })) : null, doC };
}
let ok = 0, bad = 0; const ck = (n, c, x) => { console.log((c ? 'ĐẠT ' : 'SAI ') + n + (x !== undefined ? ' — ' + x : '')); c ? ok++ : bad++; };
const o = run(srcOld, 'fix66'), n = run(srcNew, 'fix67');
console.log('khách ngành VPS dưới bài đối thủ, đang chờ, trong 3 ngày:', n.pend);
ck('bản cũ (fix66): không gắn nội dung ô cho khách nào dưới bài đối thủ', o.applied === 0, o.applied);
ck('bản mới (fix67): gắn nội dung ô cho mọi khách đó', n.applied === n.pend && n.pend > 0, n.applied + '/' + n.pend);
ck('ThrillingElephant8677 nhận đúng nội dung ô Bình luận tự động', n.te && n.te.replyBy === 'uu-dai' && /MIỄN PHÍ 1 NĂM/.test(n.te.reply), n.te && n.te.reply.slice(0, 70));
ck('ThrillingElephant8677 vào hàng tự bình luận (ảnh + chữ)', n.auto === true, n.auto);
ck('bản cũ: ThrillingElephant8677 KHÔNG vào hàng tự bình luận', o.auto === false, o.auto);
ck('lượt tự gửi không còn chặn bình luận dưới bài đối thủ', !/onCompPost/.test(n.doC) && /onCompPost/.test(o.doC), n.doC);
const h = fs.readFileSync(srcNew, 'utf8');
ck('lệnh AI không còn bảo để trống câu trả lời cho bài đối thủ', !/cau_tra_loi để trống, chỉ viết giai_phap/.test(h));
ck('khách bị loại / đối thủ thật vẫn bị chặn (isCompetitor còn trong offerAuto27)', /offerAuto27[\s\S]{0,400}!isCompetitor\(l\)/.test(h));
console.log('TỔNG: ' + ok + ' đạt, ' + bad + ' sai'); process.exit(bad ? 1 : 0);
