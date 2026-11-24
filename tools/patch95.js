// fix95 (anh chốt 07/11 "màu ô đang chạy giống màu thanh tiến trình — áp dụng cho toàn bộ"):
// - Tiện ích 1 Nuôi tài khoản + 3 Quét tương tác giờ có thanh tiến trình riêng (Nuôi = hồng, Quét tương tác = cam), dừng riêng từng tài khoản
// - màu ô Tiện ích lúc chạy = đúng màu thanh của việc đó (Kết bạn vàng #ffd60a, Tham gia nhóm nâu #b07a3f, …)
// - ô bài ở trang Đăng bài lúc chạy = tím đúng màu thanh Đăng (#a855f7) thay vì xanh lá
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, repl) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không cắt được: ' + a.slice(0, 60)); s = s.slice(0, i) + repl + s.slice(j); };

// ---------- thanh tiến trình chung cho Nuôi + Quét tương tác ----------
const P95 = String.raw`// bản 5.90 fix95: thanh tiến trình cho Nuôi tài khoản + Quét người tương tác (mỗi tài khoản 1 thanh)
const P95 = {};
function p95(kind, acct, patch) { const k = kind + '|' + acct; if (patch === null) { delete P95[k]; } else { P95[k] = Object.assign(P95[k] || { kind, acct, n: 0, total: 1, msg: '', started: Date.now() }, patch || {}); } try { renderProgStack83(); } catch (e) {} }
function progBars95() { return Object.values(P95).map(p => ({ kind: p.kind, id: p.acct, title: (p.kind === 'nuoi' ? 'Nuôi · ' : 'Quét tương tác · ') + accName(p.acct), dn: p.n || 0, total: p.total || 1, pct: Math.min(100, Math.round((p.n || 0) * 100 / (p.total || 1))), next: p.msg || '', started: p.started })); }
async function ti32Nuoi(acct) {
  const c = ti32().nuoi, K = ti51K('nuoi', acct), S = Math.min(60, +c.scroll || 0), A = Math.min(20, +c.accept || 0); let likes = 0, acc = 0;
  p95('nuoi', acct, { n: 0, total: Math.max(1, S + A), msg: 'Mở bảng tin...' });
  try {
    await ti32Tab(acct, 'https://www.facebook.com/', async tab => {
      for (let i = 0; i < S && !ti49S(K); i++) {
        await tabEval71(acct, tab, 'window.scrollBy(0, ' + Math.round(450 + Math.random() * 500) + '); "ok"').catch(() => {});
        ti32Say('<b>Nuôi tài khoản</b> (' + esc(accName(acct)) + '): lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes);
        p95('nuoi', acct, { n: i + 1, msg: 'lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes });
        await ti32Sleep(2500, 6500);
        if (Math.random() * 100 < (+c.likePct || 0) && await ti32Click(acct, tab, TI32_LIKE_JS)) { likes++; p95('nuoi', acct, { msg: 'lướt bảng tin ' + (i + 1) + '/' + S + ' · đã like ' + likes }); await ti32Sleep(1500, 3500); }
      }
    });
    if (A > 0 && !ti49S(K)) await ti32Tab(acct, 'https://www.facebook.com/friends/requests', async tab => {
      p95('nuoi', acct, { n: S, msg: 'mở Lời mời kết bạn...' });
      for (let i = 0; i < A && !ti49S(K); i++) { if (!await ti32Click(acct, tab, TI32_ACCEPT_JS)) break; acc++; p95('nuoi', acct, { n: S + acc, msg: 'đã nhận ' + acc + ' lời mời kết bạn' }); await ti32Sleep(3000, 7000); }
    });
    c.last[acct] = Date.now();
    return 'like ' + likes + ' bài, chấp nhận ' + acc + ' lời mời kết bạn';
  } finally { p95('nuoi', acct, null); }
}
`;
cut("async function ti32Nuoi(acct) {", "// tự nuôi theo chu kỳ", P95);

// ---------- Quét tương tác: thanh + dừng riêng ----------
{
  const a = "async function ti32Harvest(acct) {", b = "async function h94Export(";
  const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error('không thấy ti32Harvest');
  let fn = s.slice(i, j);
  const nStop = fn.split('!ti32Stop').length - 1; if (nStop !== 4) throw new Error('ti32Stop trong harvest: ' + nStop);
  fn = fn.split('!ti32Stop').join("!ti49S(ti51K('harvest', acct))");
  const nSay = fn.split("ti32Say('<b>Quét tương tác</b> · ' + tag + ': ").length - 1; if (nSay !== 4) throw new Error('ti32Say harvest: ' + nSay);
  fn = fn.split("ti32Say('<b>Quét tương tác</b> · ' + tag + ': ").join("h95Say(acct, ui, urls.length, tag, '");
  fn = fn.replace("async function ti32Harvest(acct) {", "async function ti32Harvest95(acct) {");
  fn = fn.replace("    const url = urls[ui], tag = 'Bài ' + (ui + 1) + '/' + urls.length;", "    const url = urls[ui], tag = 'Bài ' + (ui + 1) + '/' + urls.length; p95('harvest', acct, { n: ui, total: urls.length, msg: tag + ': mở bài...' });");
  fn += "function h95Say(acct, ui, tot, tag, msg) { ti32Say('<b>Quét tương tác</b> · ' + tag + ': ' + msg); p95('harvest', acct, { n: ui, total: tot, msg: tag + ': ' + String(msg).replace(/<[^>]+>/g, '') }); }\n" +
    "async function ti32Harvest(acct) { try { return await ti32Harvest95(acct); } finally { p95('harvest', acct, null); } }   // bản 5.90 fix95\n";
  s = s.slice(0, i) + fn + s.slice(j);
}

// ---------- chồng thanh tiến trình ----------
rep("typeof progUidBars78 === 'function' ? progUidBars78() : [])", "typeof progUidBars78 === 'function' ? progUidBars78() : [], typeof progBars95 === 'function' ? progBars95() : [])");
rep("const sub = b.kind === 'send' || b.kind === 'uid'", "const sub = b.kind === 'send' || b.kind === 'uid' || b.kind === 'nuoi' || b.kind === 'harvest'");
rep("if (parts[0] === 'friend' || parts[0] === 'join' || parts[0] === 'gcmt' || parts[0] === 'uid') { const a49 = parts[1];",
  "if (parts[0] === 'friend' || parts[0] === 'join' || parts[0] === 'gcmt' || parts[0] === 'uid' || parts[0] === 'nuoi' || parts[0] === 'harvest') { const a49 = parts[1]; if (parts[0] === 'nuoi' || parts[0] === 'harvest') p95(parts[0], a49, { msg: 'Đang dừng...' });");
// ô Tiện ích: tiến độ + màu = màu thanh
rep("it.kind === 'uid' ? progUidBars78() : []); } catch (e) { bars = []; }", "it.kind === 'uid' ? progUidBars78() : (it.kind === 'nuoi' || it.kind === 'harvest') ? progBars95().filter(x => x.kind === it.kind) : []); } catch (e) { bars = []; }");
rep("const TI74_COLOR = { uid: '#06b6d4', gcmt: '#ef4444', friend: '#eab308', join: '#b45309', nuoi: '#14b8a6', reply: '#14b8a6', harvest: '#14b8a6' };",
  "const TI74_COLOR = { uid: '#06b6d4', gcmt: '#ef4444', friend: '#ffd60a', join: '#b07a3f', nuoi: '#ec4899', reply: '#14b8a6', harvest: '#f97316' };   // bản 5.90 fix95: đúng màu thanh tiến trình của từng việc");
rep("if (kind === 'uid') uid78P(a, { msg: 'Đang dừng, ghi file...' });", "if (kind === 'uid') uid78P(a, { msg: 'Đang dừng, ghi file...' }); if (kind === 'nuoi' || kind === 'harvest') p95(kind, a, { msg: 'Đang dừng...' });");
// CSS thanh mới + ô Đăng bài tím
rep("#gProgStack .prog83.uid{border:1px solid #06b6d4;background:#062126}",
  "#gProgStack .prog83.uid{border:1px solid #06b6d4;background:#062126}\n" +
  "#gProgStack .prog83.nuoi{border:1px solid #ec4899;background:#2a0b1c}#gProgStack .prog83.nuoi .gp-txt{color:#fce7f3}#gProgStack .prog83.nuoi .gp-pct{color:#f472b6}#gProgStack .prog83.nuoi .gp-track{background:#3a1029}#gProgStack .prog83.nuoi .gp-track::after{background:linear-gradient(90deg,transparent,rgba(244,114,182,.95),transparent)}#gProgStack .prog83.nuoi .gp-fill{background:linear-gradient(90deg,#be185d,#ec4899,#f9a8d4)}   /* bản 5.90 fix95: Nuôi = hồng */\n" +
  "#gProgStack .prog83.harvest{border:1px solid #f97316;background:#2a1406}#gProgStack .prog83.harvest .gp-txt{color:#ffedd5}#gProgStack .prog83.harvest .gp-pct{color:#fb923c}#gProgStack .prog83.harvest .gp-track{background:#3a1c08}#gProgStack .prog83.harvest .gp-track::after{background:linear-gradient(90deg,transparent,rgba(251,146,60,.95),transparent)}#gProgStack .prog83.harvest .gp-fill{background:linear-gradient(90deg,#c2410c,#f97316,#fdba74)}   /* Quét tương tác = cam */");
rep(".post-card76.run{--c87:#22c55e;border-color:var(--c87);background-image:linear-gradient(90deg,rgba(34,197,94,.10),rgba(34,197,94,0) 55%);box-shadow:0 0 0 1px var(--c87)}",
  ".post-card76.run{--c87:#a855f7;border-color:var(--c87);background-image:linear-gradient(90deg,rgba(168,85,247,.12),rgba(168,85,247,0) 55%);box-shadow:0 0 0 1px var(--c87)}   /* bản 5.90 fix95: tím đúng màu thanh Đăng */");
fs.writeFileSync(f, s);
console.log('ok');
