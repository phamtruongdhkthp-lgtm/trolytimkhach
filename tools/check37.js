// Kiểm tra bản fix37: tự nhập mã PIN Messenger (lưu mã hoá ở C#, JS không đọc lại được mã), chặn mã PIN đi qua Telegram / AI
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), cs = fs.readFileSync(path.join(dir, 'App.cs'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// ---- C# ----
ck('C#: có lệnh lưu / hỏi / gõ / liệt kê mã PIN', ['"/api/pin37/set"', '"/api/pin37/has"', '"/api/pin37/type"', '"/api/pin37/list"'].every(k => cs.includes(k)));
ck('C#: mã PIN mã hoá Windows (DPAPI) theo người dùng', /ProtectedData\.Protect\(Encoding\.UTF8\.GetBytes\(pinNew37\), salt37, \(DataProtectionScope\)0\)/.test(cs) && /ProtectedData\.Unprotect\(File\.ReadAllBytes\(file37\), salt37/.test(cs));
ck('C#: không bao giờ trả mã PIN về giao diện', !/r37\["pin"\]|\["pin"\] = pinRead37|rl37\["pin/.test(cs));
ck('C#: không ghi mã PIN vào app.log', !/Log\([^;]*pin(Read|New)37/.test(cs));
ck('C#: chỉ nhận mã PIN 4–8 chữ số, tên tài khoản an toàn (không đường dẫn lạ)', cs.includes('"^[0-9]{4,8}$"') && cs.includes('"^[A-Za-z0-9_-]{1,40}$"'));
ck('C#: gõ từng số có nghỉ ngẫu nhiên vào Chrome đúng hồ sơ (cdp của X-Profile)', /foreach \(char ch37 in pinRead37\)[\s\S]{0,200}cdp\.Call\("Input\.insertText"/.test(cs));

// ---- JS tĩnh ----
ck('gửi tin: Messenger hỏi PIN -> tự nhập rồi chờ ô gõ', /if \(st === 'pin' && typeof pinFill37 === 'function'\) \{ const pf37 = await pinFill37\(\); if \(pf37 === 'ok'\) st = await waitBox\(24, true\)/.test(html));
ck('gõ PIN vào đúng Chrome của tài khoản (X-Profile = scanProf31)', /api\('\/api\/pin37\/type', JSON\.stringify\(\{ acct: ACC \}\), \{ 'X-Profile': scanProf31\(\) \}\)/.test(html));
ck('mục Tài khoản có thẻ Mã PIN Messenger (ô mật khẩu, không hiện lại mã)', /id="pin37Val"[^>]*/.test(html) && html.includes('type="password" id="pin37Val"') && html.includes("tab === 'taikhoan') renderPinCard37()"));
ck('trợ lý biết tài khoản nào đã lưu mã PIN + biết chỗ lưu', html.includes('co_ma_pin:') && html.includes('Mã PIN Messenger (mục "Tài khoản"'));
ck('thông báo Telegram có loại "tự nhập mã PIN"', html.includes("pin: 'Tool tự nhập mã PIN Messenger'"));

// ---- mô phỏng pinFill37 ----
const calls = [], logs = [], notes = [];
let has = true, boxOk = true, wrong = false;
const api = async (p, body, h) => { calls.push({ p, body, h }); if (p === '/api/pin37/has') return { ok: true, has };
  if (p === '/api/pin37/type') return { ok: true, has: true }; if (p === '/api/pin37/list') return { ok: true, accts: ['a2'] };
  if (p === '/api/cdp/eval') { if (body.includes('ins[0]')) return { ok: true, value: boxOk ? 'ok' : 'none' }; return { ok: true, value: wrong ? 'wrong' : 'no' }; } return { ok: true }; };
const env = { api, ACC: 'a2', accName: id => id === 'a2' ? 'Lê Hạnh' : id, addLog: (k, m) => logs.push(m), tgNotify: (k, m) => notes.push(k + ':' + m), sleep: async () => {}, scanProf31: () => 'a2zscan',
  $: () => null, accounts41: () => [], esc: s => s, toast() {}, ask: async () => true, document: { addEventListener() {} }, window: { showTab() {} }, setTimeout() {}, DESKTOP: false };
const start = lines.findIndex(l => l.includes('Bản 5.90 fix37 (anh chốt 2026-11-02): TỰ NHẬP MÃ PIN MESSENGER'));
let end = start; while (end < lines.length && !lines[end].includes('</script>')) end++;
const mod = new Function(...Object.keys(env), lines.slice(start, end).join('\n') + '\nreturn { pinFill37, PIN_BOX37, PIN_WRONG37, pinTried37 };')(...Object.values(env));
(async () => {
  try { new Function('return ' + mod.PIN_BOX37); new Function('return ' + mod.PIN_WRONG37); ck('mã tìm ô PIN / báo sai PIN là JS hợp lệ', true); } catch (e) { ck('mã tìm ô PIN / báo sai PIN là JS hợp lệ', false, e.message); }
  // ô PIN trên DOM giả
  const mkIn = (attrs, w = 40) => ({ type: attrs.type || 'text', maxLength: attrs.maxLength || -1, name: '', id: '', getAttribute: k => attrs[k] || null, getBoundingClientRect: () => ({ width: w, height: 30 }), scrollIntoView() {}, focus() { this.f = 1; }, click() {} });
  const pinIn = mkIn({ 'aria-label': 'Mã PIN', inputmode: 'numeric', maxLength: 1 }), searchIn = mkIn({ type: 'search', 'aria-label': 'Tìm kiếm' });
  const r0 = new Function('document', 'return ' + mod.PIN_BOX37)({ querySelectorAll: () => [searchIn, pinIn] });
  ck('tìm đúng ô nhập PIN, bỏ qua ô tìm kiếm', r0 === 'ok' && pinIn.f === 1 && !searchIn.f);

  has = false; ck('chưa lưu mã PIN -> giữ cách cũ (mở cửa sổ cho anh tự nhập)', await mod.pinFill37() === 'none' && !calls.some(c => c.p === '/api/pin37/type'));
  has = true; let r = await mod.pinFill37();
  const tc = calls.find(c => c.p === '/api/pin37/type');
  ck('có mã PIN: tìm ô -> nhờ C# gõ -> báo "ok"', r === 'ok' && tc && JSON.parse(tc.body).acct === 'a2' && tc.h['X-Profile'] === 'a2zscan', r);
  ck('báo anh qua Telegram bằng giọng trợ lý, không kèm mã PIN', notes.some(n => n.startsWith('pin:') && /em đã tự nhập rồi ạ/.test(n)) && !notes.some(n => /\d{4,}/.test(n)));
  const n0 = calls.filter(c => c.p === '/api/pin37/type').length;
  r = await mod.pinFill37();
  ck('Messenger hỏi lại trong 30 phút -> KHÔNG nhập lại (tránh bị khoá), báo anh', calls.filter(c => c.p === '/api/pin37/type').length === n0 && /không nhập lại/.test(r), r);
  delete mod.pinTried37.a2; wrong = true; r = await mod.pinFill37();
  ck('sai mã PIN -> dừng, báo anh sửa, không thử lại', /không đúng/.test(r) && notes.some(n => n.startsWith('alert:') && /không đúng/.test(n)), r);
  wrong = false; const n1 = calls.filter(c => c.p === '/api/pin37/type').length; await mod.pinFill37();
  ck('sau khi sai mã: không tự nhập nữa cho tới khi anh lưu mã mới', calls.filter(c => c.p === '/api/pin37/type').length === n1);
  delete mod.pinTried37.a2; boxOk = false; r = await mod.pinFill37();
  ck('không thấy ô nhập PIN -> không gõ bừa, về cách cũ', r === 'none');

  // ---- trợ lý: anh lỡ nhắn mã PIN qua Telegram ----
  const pushed = []; let brain = 0;
  const ask = new Function('chatPush', 'norm', 'addLog', 'lastSrc41', 'callBrain', 'agentBrain35',
    blk('agentAsk').replace(/^async function agentAsk/, 'return async function agentAsk'))(
    (w, t) => pushed.push(w + ':' + t), s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'), () => {}, 'app', () => { brain++; }, () => { brain++; });
  await ask('mã pin của Hạnh là 123456 nhé', 'tg');
  ck('lỡ nhắn mã PIN: lịch sử che số, không gửi lên AI, nhắc lưu trong tool', pushed[0] === 'me:mã pin của Hạnh là •••• nhé' && /mục Tài khoản > Mã PIN Messenger/.test(pushed[1]) && brain === 0, JSON.stringify(pushed));
  ck('nhật ký ghi bản fix37', html.includes('(bản 5.90 fix37)'));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
