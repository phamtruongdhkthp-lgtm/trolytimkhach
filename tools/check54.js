// Kiểm tra bản fix54: não Sol hết hạn mức -> Luna (không dùng mô hình mặc định); trả sai JSON -> hỏi lại 1 lần; chữ thường -> gửi nguyên câu, không làm việc
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix54', (html.match(/\(bản 5\.90 fix54\)/g) || []).length === 2);
const fn = name => { const i = L.findIndex(l => l.startsWith('async function ' + name + '(') || l.startsWith('function ' + name + '(')); let j = i + 1; while (j < L.length && !/^\}/.test(L[j])) j++; return L.slice(i, j + 1).join('\n'); };
const parseJ = L.find(l => l.startsWith('const parseJ41'));
const logs = [];
(async () => {
  // ---- 1) callProvider: tài khoản dùng được Sol đang nghỉ, tài khoản còn lại không có Sol
  const mkProv = () => {
    const calls = []; let waited = 0;
    const env = {
      keysOf: () => ['codex@a', 'codex@b'], isSub: () => true, db: { settings: {} }, keyStat: k => k === 'codex@a' ? (env.sa = env.sa || { restUntil: Date.now() + 3600e3, calls: 0, fails: 0 }) : (env.sb = env.sb || { calls: 0, fails: 0 }),
      gptCan48: (a, m) => a === 'a', keyAcct: k => k.split('@')[1], callWithKey: async (p, id, cfg) => { calls.push(id + ':' + (cfg.model || 'mặc định')); return { text: 'trả lời của ' + (cfg.model || 'mặc định') }; },
      isStopped: () => false, addLog: (k, m) => logs.push(m), save: () => {}, renderStrip: () => {}, currentTab: '', renderKeys: () => {}, restFor: () => null, readLimits48: async () => {},
      waitAllOut48: async () => { waited++; return false; }, gptNoModel48: () => {}, AI_PROVIDERS: { codex: { name: 'ChatGPT' } }, prettyModel: (p, m) => m, SUBS: { codex: { brand: 'ChatGPT' } }, acctName: x => x,
    };
    const names = Object.keys(env);
    const f = new Function(...names, fn('callProvider') + '\nreturn callProvider;')(...names.map(n => env[n]));
    return { f, calls, w: () => waited };
  };
  let P = mkProv();
  const r1 = await P.f('codex', { model: 'gpt-6.1-sol' }, [], {});
  ck('việc thường (không phải não): vẫn dùng mô hình mặc định như cũ', r1 === 'trả lời của mặc định' && P.calls.join() === 'codex@b:mặc định', P.calls.join());
  P = mkProv(); let err = null;
  try { await P.f('codex', { model: 'gpt-6.1-sol', noFb54: true }, [], {}); } catch (e) { err = e; }
  ck('não (noFb54): KHÔNG dùng mô hình mặc định, báo lỗi hạn mức', err && /hạn mức/.test(err.message) && P.calls.length === 0, err && err.message);
  ck('não (noFb54): không bị treo chờ tài khoản mở lại', P.w() === 0);
  // ---- 2) callBrain: Sol hết hạn mức -> Luna
  const prov = [];
  const cb = new Function('db', 'DESKTOP', 'keyFor', 'callProvider', 'providerCfg', 'isStopped', 'addLog', 'callAI', 'BRAIN_MODEL_556', 'EASY_MODEL', 'BRAIN_QUOTA_PAT561', fn('callBrain') + '\nreturn callBrain;')(
    { settings: { aiProvider: 'codex' } }, true, () => true,
    async (p, cfg) => { prov.push(cfg.model + (cfg.noFb54 ? '+noFb54' : '')); if (cfg.model === 'gpt-6.1-sol') throw new Error('Mọi khóa của ChatGPT đang nghỉ do hết usage (hạn mức).'); return '{"tra_loi":"Luna đây"}'; },
    () => ({}), () => false, (k, m) => logs.push(m), async () => 'callAI', 'gpt-6.1-sol', 'gpt-6-luna', /hạn mức|quota|429|quá tải|capacity|serverOverloaded|hết hạn/i);
  const r2 = await cb([], {});
  ck('não: Sol hết hạn mức -> tự chuyển sang Luna', r2 === '{"tra_loi":"Luna đây"}' && prov.join() === 'gpt-6.1-sol+noFb54,gpt-6-luna', prov.join());
  // ---- 3) brainJ54
  const mkJ = seq => { const q = seq.slice(), sent = []; const f = new Function('callBrain', 'addLog', parseJ + '\n' + fn('brainJ54') + '\nreturn brainJ54;')(async m => { sent.push(m); return q.shift(); }, (k, m) => logs.push(m)); return { f, sent }; };
  let J = mkJ(['{"tra_loi":"ok"}']);
  ck('JSON đúng ngay: chỉ gọi 1 lần', (await J.f([{ role: 'user', content: 'x' }], {}, 't')).tra_loi === 'ok' && J.sent.length === 1);
  J = mkJ(['Dạ hôm nay Lê Hạnh chưa bình luận bài nào ạ.', '{"tra_loi":"Dạ hôm nay Lê Hạnh chưa bình luận bài nào ạ."}']);
  const r3 = await J.f([{ role: 'user', content: 'x' }], {}, 't');
  ck('sai khuôn lần 1: hỏi lại 1 lần và lấy được JSON', r3.tra_loi.startsWith('Dạ hôm nay') && J.sent.length === 2 && /DUY NHẤT một JSON/.test(J.sent[1].slice(-1)[0].content));
  ck('nhật ký ghi lại câu AI trả sai khuôn', logs.some(m => m.includes('sai khuôn JSON') && m.includes('Lê Hạnh chưa bình luận')));
  J = mkJ(['Dạ chưa ạ.', 'Dạ chưa ạ, hôm nay chưa có.']); err = null;
  try { await J.f([], {}, 't'); } catch (e) { err = e; }
  ck('sai cả 2 lần: ném lỗi kèm câu chữ AI viết (raw54)', err && err.raw54 === 'Dạ chưa ạ, hôm nay chưa có.' && J.sent.length === 2);
  J = mkJ(['{"tra_loi": "thiếu ngoặc"', '{"tra_loi":"đã sửa"}']);
  ck('JSON hỏng (thiếu ngoặc) cũng được hỏi lại', (await J.f([], {}, 't')).tra_loi === 'đã sửa');
  // ---- 4) agentBrain35: chữ thường -> gửi nguyên câu, không làm việc
  const ab = fn('agentBrain35');
  ck('Trợ lý: AI trả chữ thường thì gửi nguyên câu cho anh, không lập kế hoạch', /const plain54 = String\(e\.raw54 \|\| ''\)\.trim\(\);\n    if \(plain54 && !\/\[\{\}\]\/\.test\(plain54\) && plain54\.length <= 1500\) \{[^\n]*chatPush\('sol', plain54, src\); return; \}/.test(ab));
  ck('Trợ lý + lập kế hoạch dùng brainJ54', ab.includes("await brainJ54(") && fn('opusPlan41').includes('await brainJ54('));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
