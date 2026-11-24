// fix66: bình luận up cùng ngôn ngữ với bài — thử với bài thật trong Kho (đọc data.json, không ghi) + AI giả
'use strict';
const fs = require('fs');
const [htmlPath, dataPath] = process.argv.slice(2);
const html = fs.readFileSync(htmlPath, 'utf8');
const db = JSON.parse(fs.readFileSync(dataPath, 'utf8').replace(/^﻿/, ''));
const pick = (re) => { const m = html.match(re); if (!m) throw new Error('không cắt được ' + re); return m[0]; };
const code = pick(/function upAiValid73[\s\S]*?\n\}\n/) + pick(/async function upAiText73[\s\S]*?\nfunction upLang66[\s\S]*?\n\}\n/);
let ok = 0, bad = 0; const ck = (n, c, x) => { console.log((c ? 'ĐẠT ' : 'SAI ') + n + (x ? ' — ' + x : '')); c ? ok++ : bad++; };
const mk = (aiReplies, sent) => new Function('callAI', 'upState73', 'bumpKeyRun72', 'NZ71', code + '\nreturn { upAiText73, upLang66 };')(
  async (msgs) => { sent.push(msgs); return aiReplies.length > 1 ? aiReplies.shift() : aiReplies[0]; }, () => ({}), () => 'k', s => String(s).toLowerCase().trim());
(async () => {
  const posts = db.posts || [];
  const kr = posts.find(p => /[가-힯]/.test(p.text || '')), vn = posts.find(p => /Sun Lương Yên/.test(p.text || '')), eco = posts.find(p => /Ecolife/.test(p.text || ''));
  const { upLang66 } = mk(['x'], []);
  ck('bài Han Jardin tiếng Hàn trong Kho -> tiếng Hàn (dù có chữ "Ngoại Giao Đoàn")', kr && upLang66(kr.text) === 'ko', kr && upLang66(kr.text));
  ck('bài Sun Lương Yên -> tiếng Việt', vn && upLang66(vn.text) === 'vi', vn && upLang66(vn.text));
  ck('bài Ecolife -> tiếng Việt', eco && upLang66(eco.text) === 'vi', eco && upLang66(eco.text));
  ck('mọi bài khác trong Kho (không có chữ Hàn) -> tiếng Việt', posts.filter(p => p !== kr).every(p => upLang66(p.text) === 'vi'), posts.filter(p => p !== kr).map(p => upLang66(p.text)).join(','));
  ck('tiếng Anh / Nhật / Trung / Thái nhận đúng', upLang66('Corner apartment for rent, 4 bedrooms, fully furnished') === 'en' && upLang66('ハノイの角部屋を賃貸します') === 'ja' && upLang66('河内公寓出租，四个卧室') === 'zh' && upLang66('ให้เช่าคอนโดฮานอย') === 'th');
  const run = { id: 'r', postId: 'p', acct: 'main', target: { id: 'g', name: '1776135166942358' } };
  // bài Hàn: AI trả lời tiếng Hàn -> dùng luôn, lệnh gửi AI yêu cầu tiếng Hàn
  let sent = []; let f = mk(['한 자르댕 코너 세대 아직 임대 가능합니다! 문의: 0962 832 596'], sent);
  let t = await f.upAiText73(kr, run, {});
  ck('bài Hàn: bình luận tiếng Hàn được dùng', /[가-힯]/.test(t), t);
  ck('bài Hàn: lệnh gửi AI bắt viết tiếng Hàn, không còn ép "bên mình"', /tiếng Hàn/.test(sent[0][0].content) && /한국어/.test(sent[0][1].content) && !/Xưng "bên mình"/.test(sent[0][0].content));
  // bài Hàn: AI lỡ viết tiếng Việt lần 1 -> hỏi lại, lần 2 tiếng Hàn -> dùng
  sent = []; f = mk(['Bên mình vẫn cho thuê căn góc Han Jardin nhé!', '코너 세대 임대 중입니다. 연락 주세요!'], sent);
  t = await f.upAiText73(kr, run, {});
  ck('bài Hàn: AI viết nhầm tiếng Việt thì hỏi lại 1 lần và dùng câu tiếng Hàn', sent.length === 2 && /[가-힯]/.test(t), t);
  // bài Hàn: AI viết tiếng Việt cả 2 lần -> bỏ lượt (không đăng)
  sent = []; f = mk(['Bên mình vẫn cho thuê căn góc Han Jardin nhé!'], sent);
  let err = ''; try { await f.upAiText73(kr, run, {}); } catch (e) { err = e.message; }
  ck('bài Hàn: 2 lần vẫn sai ngôn ngữ -> báo lỗi, KHÔNG đăng', /sai ngôn ngữ/.test(err), err);
  // bài Việt: giữ nguyên như cũ (1 lần gọi, lệnh cũ)
  sent = []; f = mk(['Bên mình vẫn cho thuê căn 2PN tại Sun Lương Yên nhé bạn!'], sent);
  t = await f.upAiText73(vn, run, {});
  ck('bài Việt: giữ nguyên cách cũ (xưng "bên mình", 1 lần gọi AI)', sent.length === 1 && /Xưng "bên mình"/.test(sent[0][0].content) && /Sun Lương Yên/.test(t), t);
  console.log('TỔNG: ' + ok + ' đạt, ' + bad + ' sai'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
