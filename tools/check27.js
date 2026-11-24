// Kiểm tra bản fix27: câu ưu đãi MIỄN PHÍ, hạng B tự bình luận, chặn bình luận khi chỉ-nhắn-riêng, thanh tiến trình, lấy link giờ đăng
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// 1) HOVER_POS_JS sinh ra đoạn mã chạy được
{
  const src = blk('POST_LINK_RE') + '\nconst PAGE_NORM = "const nz = s => String(s||\'\').toLowerCase();";\n' + blk('HOVER_POS_JS') + '\nreturn HOVER_POS_JS(12, "Cần 1 vps ils or agen để test");';
  try { const code = new Function(src)(); new Function('return ' + code); ck('mã tìm giờ đăng (HOVER_POS_JS) sinh ra JS hợp lệ', true); }
  catch (e) { ck('mã tìm giờ đăng (HOVER_POS_JS) sinh ra JS hợp lệ', false, e.message); }
}
const t = blk('HOVER_POS_JS');
ck('tìm lại bài theo nội dung khi số thứ tự trỏ sai / mất', t.includes('byText()'));
ck('nhận giờ đăng là thẻ a chưa có href', t.includes('a[role="link"]:not([href])'));
ck('giờ đăng có link thật sẵn thì lấy luôn', t.includes("JSON.stringify(['link'") && blk('grabLink532').includes("pt[0] === 'link'"));
ck('rê chuột đọc link theo số thứ tự mới', blk('grabLink532').includes('LINK_POS_JS(pos27)'));

// 2) câu ưu đãi + hạng B + cờ chỉ-nhắn-riêng (chạy đúng hàm trong app.html với dữ liệu giả)
const env = { leads: [], profiles: [] };
const mk = () => new Function('env', `
  const db = { profiles: env.profiles, leads: env.leads, settings: { autoComment: '1', autoDM: '1' } };
  const window = {}; const ACC = 'main';
  const profOf = l => db.profiles.find(p => p.id === l.prof) || {};
  const isCompetitor = () => false, isAnon = n => /ẩn danh/i.test(n || ''), groupUrlOf = () => '', leadAcc = () => 'main', personKey = l => (l.author || '').toLowerCase();
  const alreadyAnswered = l => db.leads.some(x => x !== l && x.author === l.author && ['approved','replied'].includes(x.status));
  const autoFlag = k => db.settings[k] === '1', autoOn = () => true, save = () => {}, logs = []; const addLog = (k, m) => logs.push(m);
  const vpsProfDirect86 = id => db.profiles.find(p => p.id === id) || null;
  const canComment = prof => !(prof && prof.vpsOnly === true);
  const isVpsFlagged = l => !canComment(l ? vpsProfDirect86(l.prof) : null);
  const isTpl45 = l => l.replyBy === 'mau';
  const autoNeedCBase = l => autoFlag('autoComment') && l.status === 'new' && !l.autoTried && !l.autoDone && !alreadyAnswered(l) && !!(l.reply || '').trim() && !isTpl45(l) && !!(l.postUrl || groupUrlOf(l.group));
  const autoNeedC = l => autoNeedCBase(l) && !isVpsFlagged(l);
  window.autoEligible = () => false; window.queueCmt52 = () => 0;
  window.autoTick = l => l.status === 'new' && ['S','A'].includes(l.tier) && !l.untick && !!l.postUrl && !!(l.reply||'').trim() && !isTpl45(l) && !alreadyAnswered(l);
  ${blk('OFFER27_DEFAULT')}
  ${blk('offerLines27')}
  ${blk('offerOn27')}
  ${blk('offerReply27')}
  ${blk('offerApply27')}
  ${blk('offerAuto27')}
  ${blk('autoEligible27')}
  ${lines.find(l => l.startsWith('window.autoEligible = l => autoEligible27'))}
  ${blk('autoTick27')}
  ${(() => { const i = lines.findIndex(l => l.startsWith('window.autoTick = l => {')); let j = i; while (!lines[j].startsWith('};')) j++; return lines.slice(i, j + 1).join('\n'); })()}
  ${blk('migrateOffer27')}
  return { db, window, offerApply27, offerAuto27, migrateOffer27, offerOn27, logs, OFFER27_DEFAULT };`)(env);

env.profiles.push({ id: 'p1', name: 'Cloud Server / VPS / S3 / Máy chủ vật lý', phone: '0935 480 817', vpsOnly: true });
env.profiles.push({ id: 'p2', name: 'Nội thất', phone: '0900' });
const now = Date.now();
env.leads.push({ id: 'a', prof: 'p1', type: 'comment', tier: 'B', score: 55, status: 'new', author: 'Đỗ Tiến Đạt', group: 'g1', postUrl: 'https://www.facebook.com/groups/1/posts/2/', reply: 'câu AI', replyBy: 'ai', createdAt: now });
env.leads.push({ id: 'b', prof: 'p1', type: 'comment', tier: 'A', score: 89, status: 'new', author: 'Nguyễn Duy', group: 'g1', postUrl: 'https://www.facebook.com/groups/1/posts/3/', reply: 'anh sửa', replyBy: 'anh', createdAt: now });
env.leads.push({ id: 'c', prof: 'p2', type: 'comment', tier: 'B', score: 55, status: 'new', author: 'X', group: 'g1', postUrl: 'https://www.facebook.com/groups/1/posts/4/', reply: 'câu AI', replyBy: 'ai', createdAt: now });
env.leads.push({ id: 'd', prof: 'p1', type: 'comment', tier: 'X', score: 10, status: 'new', author: 'Y', group: 'g1', postUrl: 'https://www.facebook.com/groups/1/posts/5/', reply: '', createdAt: now });
const f = mk();
const P1 = env.profiles[0];
// trước khi chuyển: cờ chỉ-nhắn-riêng chặn tích sẵn bình luận
ck('hồ sơ chỉ-nhắn-riêng: không tích sẵn bình luận công khai (lỗi cũ)', f.window.autoTick({ ...env.leads[1], replyBy: 'ai', tier: 'A' }) === false);
f.migrateOffer27();
const lines10 = (P1.offer27 || '').split('\n');
ck('chuyển 1 lần: hồ sơ Cloud Server có đúng 10 câu ưu đãi', lines10.length === 10, lines10.length + ' câu');
ck('câu nào cũng có chữ MIỄN PHÍ viết hoa', lines10.every(x => x.includes('MIỄN PHÍ')));
ck('câu nào cũng có số Lê Hạnh 0935 480 817', lines10.every(x => x.includes('0935 480 817')));
ck('10 câu khác nhau', new Set(lines10).size === 10);
ck('bỏ cờ chỉ-nhắn-riêng ở hồ sơ Cloud Server', P1.vpsOnly === false);
ck('hồ sơ khác (Nội thất) không bị gắn câu ưu đãi', !env.profiles[1].offer27);
const [a, b, c, d] = env.leads;
ck('khách hạng B đang chờ được đổi sang câu ưu đãi', a.replyBy === 'uu-dai' && lines10.includes(a.reply));
ck('câu anh tự sửa giữ nguyên', b.reply === 'anh sửa' && b.replyBy === 'anh');
ck('khách hạng X không có câu', !d.reply);
ck('khách hạng B được tự bình luận', f.window.autoEligible(a) === true);
ck('khách hạng B được tích sẵn trong Kết quả đọc', f.window.autoTick(a) === true);
ck('khách hồ sơ khác hạng B: vẫn như cũ (không tự bình luận)', f.window.autoEligible(c) === false);
f.db.mig27 = 0; const before = P1.offer27; P1.offer27 = 'câu riêng của anh'; f.migrateOffer27();
ck('anh đã tự nhập câu ưu đãi thì lần chuyển không ghi đè', P1.offer27 === 'câu riêng của anh'); P1.offer27 = before;
f.db.mig27 = 1; P1.offer27 = ''; f.migrateOffer27();
ck('chỉ chuyển 1 lần (anh xóa câu sau đó thì không tự thêm lại)', P1.offer27 === ''); P1.offer27 = before;
// không lặp câu vừa dùng trong cùng nhóm
{ const seen = []; for (let i = 0; i < 40; i++) { const l = { prof: 'p1', tier: 'A', status: 'new', group: 'g9' }; f.offerApply27(l); seen.push(l.reply); }
  ck('không dùng 1 câu 2 lần liền trong cùng nhóm', seen.every((x, i) => i === 0 || x !== seen[i - 1])); ck('dùng nhiều câu khác nhau', new Set(seen).size >= 6, new Set(seen).size + ' câu'); }
// mỗi người 1 lần
a.status = 'replied';
const a2 = { ...a, id: 'a2', status: 'new', reply: lines10[0], replyBy: 'uu-dai' }; env.leads.push(a2);
ck('cùng người đã được bình luận: không bình luận lần 2', f.window.autoEligible(a2) === false);

// 3) các chỗ sửa khác (đọc mã)
ck('autoAct: khách hạng B nhờ câu ưu đãi chỉ bình luận, không nhắn riêng', blk('autoAct').includes('doD = autoNeedD(l) && dmOk27'));
ck('Luna không viết đè câu ưu đãi', blk('writeReplies').includes("l.replyBy !== 'uu-dai'"));
ck('quy tắc ib không đè câu ưu đãi', blk('applyIb51').includes('offerOn27(l)'));
ck('lúc quét: gắn câu ưu đãi cho khách mới (2 đường)', (html.match(/offerApply27\(l\);/g) || []).length >= 2);
ck('Duyệt nhanh: gộp các dòng của cùng 1 người', blk('qaOpen').includes('seen27'));
ck('Duyệt nhanh: Enter không biến thành bình luận khi chỉ-nhắn-riêng', blk('qaAct').includes('isVpsFlagged(l) && !l.ib51'));
ck('Gửi các tin đã duyệt: chặn bình luận lọt khi chỉ-nhắn-riêng', blk('sendApprovedRun').includes('isVpsFlagged(l) && !l.ib51'));
ck('ô "Câu ưu đãi" trong hồ sơ + lưu theo hồ sơ', html.includes('id="pOffer27"') && html.includes("pOffer27: 'offer27'") && /PFIELDS = \[[^\]]*'offer27'/.test(html));
ck('chạy chuyển đổi lúc mở tool', html.includes('try { migrateOffer27(); }'));
ck('thanh tiến trình: đang chạy không tô màu, chỉ vệt sáng qua lại', html.includes('#gProgStack .gp-fill{visibility:hidden}') && /#gProgStack \.gp-track::after\{[^}]*infinite alternate/.test(html));
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
