// fix111 (anh 11/11 "Build luôn đi" — mục 13–16 trước): AI hỏng tạm bỏ qua · data.json gọn · lỗi đọc trang ghi rõ · tự dọn nhật ký
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// ===== 13. AI hỏng (mất đăng nhập / hết tiền / khóa sai) -> nghỉ dài, kể cả khi chỉ có 1 khóa; báo 1 lần =====
rep("  if (/hết tiền|credit balance|insufficient_quota|exceeded your current quota|billing/i.test(msg)) return [6 * 60, 'hết tiền / hết hạn mức tài khoản'];",
  "  if (/hết tiền|credit balance|insufficient_quota|exceeded your current quota|billing/i.test(msg)) return [24 * 60, 'hết tiền / hết hạn mức tài khoản'];   // bản 5.90 fix111: 6 giờ -> 24 giờ");
rep("    if (rotate && st.restUntil > Date.now()) continue;              // khóa đang nghỉ (hết usage)",
  "    if ((rotate || st.hard111) && st.restUntil > Date.now()) continue;   // khóa đang nghỉ (hết usage) · bản 5.90 fix111: lỗi nặng thì nghỉ cả khi chỉ có 1 khóa");
rep("      st.lastOk = Date.now(); delete st.restUntil; delete st.why; st.model = cfg.model || '';",
  "      st.lastOk = Date.now(); delete st.restUntil; delete st.why; delete st.hard111; st.model = cfg.model || '';");
rep("      if (rotate && rest) {\n        st.restUntil = Date.now() + rest[0] * 60000; st.why = rest[1];",
  "      if (rest && /hết tiền|khóa sai/.test(rest[1])) { st.hard111 = 1; ai111Warn(p, id, rest[1]); }   // bản 5.90 fix111: báo Telegram 1 lần / ngày\n" +
  "      if (!rotate && rest && st.hard111) { st.restUntil = Date.now() + rest[0] * 60000; st.why = rest[1]; addLog('ai', (isSub(p) ? 'Tài khoản ' + SUBS[p].brand + ' \"' + acctName(keyAcct(id), p) + '\"' : 'Khóa \"' + keyLabel(id) + '\" (' + (AI_PROVIDERS[p] || {}).name + ')') + ' ' + rest[1] + ': tool tạm không dùng đến ' + hhmm(st.restUntil) + ' (khỏi báo lỗi lặp lại).'); save(); continue; }\n" +
  "      if (rotate && rest) {\n        st.restUntil = Date.now() + rest[0] * 60000; st.why = rest[1];");
rep("          st.restUntil = Date.now() + 30 * 60000; st.why = 'phiên đăng nhập hết hạn: cần đăng nhập lại';",
  "          st.restUntil = Date.now() + 7 * 24 * 3600e3; st.why = 'phiên đăng nhập hết hạn: cần đăng nhập lại'; st.hard111 = 1;   // bản 5.90 fix111: 30 phút -> tới khi anh đăng nhập lại (tối đa 7 ngày)");
rep("  subStates[P][acct] = { ...(subStates[P][acct] || {}), ...r, loggingIn: true, loginUrl: r.loginUrl || '' };",
  "  subStates[P][acct] = { ...(subStates[P][acct] || {}), ...r, loggingIn: true, loginUrl: r.loginUrl || '' };\n" +
  "  try { const st111 = keyStat(acctKey(acct, P)); delete st111.restUntil; delete st111.why; delete st111.hard111; save(); } catch (e) {}   // bản 5.90 fix111: đăng nhập lại -> dùng lại ngay");
rep("// Lỗi hết usage -> cho khóa nghỉ: hết tiền 6 giờ,",
  "function ai111Warn(p, id, why) {   // bản 5.90 fix111: AI hỏng nặng -> báo Telegram 1 lần mỗi 24 giờ cho mỗi tài khoản / khóa\n" +
  "  db.settings.ai111W = db.settings.ai111W || {}; const k = p + '|' + id; if (Date.now() - (db.settings.ai111W[k] || 0) < 24 * 3600e3) return; db.settings.ai111W[k] = Date.now();\n" +
  "  const nm = isSub(p) ? SUBS[p].brand + ' \"' + acctName(keyAcct(id), p) + '\"' : (AI_PROVIDERS[p] || {}).name + ' \"' + keyLabel(id) + '\"';\n" +
  "  try { if (typeof tgNotify === 'function') tgNotify('alert', '⚠️ AI ' + nm + ': ' + why + '. Tool tạm không dùng tài khoản / khóa này (vào Kết nối AI để đăng nhập lại / nạp tiền).'); } catch (e) {}\n" +
  "}\n" +
  "// Lỗi hết usage -> cho khóa nghỉ: hết tiền 24 giờ (fix111),");
rep("          if (Date.now() - (st.loginNoted || 0) > 6 * 3600e3) { st.loginNoted = Date.now(); addLog('loi', 'Tài khoản ChatGPT \"' + nm + '\" hết phiên đăng nhập: tool chuyển tài khoản khác. Anh vào Kết nối AI bấm Đăng nhập lại cho tài khoản này.');\n            if (typeof tgNotify === 'function') tgNotify('alert', '⚠️ Tài khoản ChatGPT \"' + nm + '\" hết phiên đăng nhập, cần đăng nhập lại (Kết nối AI).'); }",
  "          if (Date.now() - (st.loginNoted || 0) > 24 * 3600e3) { st.loginNoted = Date.now(); addLog('loi', 'Tài khoản ChatGPT \"' + nm + '\" hết phiên đăng nhập: tool KHÔNG dùng tài khoản này nữa cho tới khi anh vào Kết nối AI bấm Đăng nhập lại.');\n            if (typeof tgNotify === 'function') tgNotify('alert', '⚠️ Tài khoản ChatGPT \"' + nm + '\" hết phiên đăng nhập — tool tạm bỏ qua, anh đăng nhập lại ở Kết nối AI.'); }");

// ===== 14. data.json gọn: người hạng X cũ > 7 ngày sang file lưu trữ; cắt lịch sử cũ > 30 ngày =====
const MAIN14 = String.raw`// ---------- bản 5.90 fix111 (mục 14): data.json gọn ----------
// Người hạng X (người bán / môi giới) cũ hơn 7 ngày: chuyển sang file lưu trữ riêng (C# /api/arch111, nối thêm, không mất);
// vẫn nhớ link bài / bình luận của họ trong db.xSeen111 để không quét lại. Lịch sử cũ hơn 30 ngày: cắt bớt.
function h111(s) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; s = String(s); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }
function ex111(keys) { const S = new Set(keys), X = (typeof db !== 'undefined' && db.xSeen111) || {}; return { has: k => S.has(k) || !!X[h111(k)], add: k => { S.add(k); return S; } }; }   // khóa trùng gồm cả người hạng X đã chuyển sang lưu trữ
async function slim111(force) {
  if (!DESKTOP || typeof db === 'undefined' || !db || !Array.isArray(db.leads)) return '';
  const S = db.settings = db.settings || {}; if (!force && Date.now() - (S.slim111At || 0) < 20 * 3600e3) return '';
  if (typeof scanning !== 'undefined' && scanning) return '';
  const now = Date.now(), D7 = now - 7 * 864e5, D30 = now - 30 * 864e5, before = JSON.stringify(db).length;
  const keep = [], move = [], D1 = now - 864e5, thin = [];
  for (const l of db.leads) { const t = +l.createdAt || +l.at || 0; if (l && l.tier === 'X' && t && t < D7 && !l.pinned && l.status !== 'sent' && !l.sentAt) move.push(l); else { keep.push(l); if (l && l.tier === 'X' && t && t < D1 && !l.slim111 && !l.sentAt) thin.push(l); } }
  // người hạng X quá 1 ngày: cất bản đầy đủ vào file lưu trữ, trong danh sách chỉ giữ phần gọn (bỏ bài gốc, lý do chấm, chi tiết AI)
  if (thin.length) {
    const r0 = await api('/api/arch111', JSON.stringify({ name: 'leads-x-full', rows: thin })).catch(e => ({ ok: false, error: e.message }));
    if (r0 && r0.ok) for (const l of thin) { delete l.reasons; delete l.postText; delete l.need; delete l.pain; delete l.reply; delete l.solution; if (l.agent) l.agent = { role: l.agent.role, conf: l.agent.conf, at: l.agent.at }; if (l.text && l.text.length > 300) l.text = l.text.slice(0, 300); l.slim111 = 1; }
  }
  const moveNew = move.filter(l => !l.slim111);
  if (move.length) {
    const r = moveNew.length ? await api('/api/arch111', JSON.stringify({ name: 'leads-x', rows: moveNew })).catch(e => ({ ok: false, error: e.message })) : { ok: true };
    if (!r || !r.ok) { addLog('loi', 'Dọn dữ liệu: không ghi được file lưu trữ (' + ((r && r.error) || '') + ') — giữ nguyên, lần sau thử lại.'); return ''; }
    const xs = db.xSeen111 = db.xSeen111 || {};
    for (const l of move) xs[h111(leadKey(l.prof, l.author, l.text))] = Math.round((+l.createdAt || now) / 864e5);   // ngày (để sau 180 ngày tự quên)
    db.leads = keep;
  }
  { const xs = db.xSeen111 || {}, d180 = Math.round(now / 864e5) - 180; for (const k of Object.keys(xs)) if (xs[k] < d180) delete xs[k]; }
  if (move.length) {
  }
  const cut = (o, getT) => { if (!o || typeof o !== 'object') return 0; let n = 0; if (Array.isArray(o)) { const k2 = o.filter(x => { const t = getT(x); return !t || t >= D30; }); n = o.length - k2.length; o.length = 0; o.push(...k2); return n; }
    for (const k of Object.keys(o)) { const t = getT(o[k]); if (t && t < D30) { delete o[k]; n++; } } return n; };
  const T = x => { if (x === null || x === undefined) return 0; if (typeof x === 'number') return x > 1e12 ? x : 0; if (typeof x === 'object') return +(x.at || x.t || x.time || x.lastAt || x.createdAt || x.ts || 0) || 0; return 0; };
  let cutN = 0;
  for (const key of ['readLog', 'postRuns72', 'upFbLast590']) { try { cutN += cut(db[key], T); } catch (e) {} }
  const after = JSON.stringify(db).length; S.slim111At = now;
  const m = 'Dọn dữ liệu: ' + (thin.length ? 'thu gọn ' + thin.length.toLocaleString('vi-VN') + ' người hạng X quá 1 ngày (bản đầy đủ cất ở file lưu trữ), ' : '') + (move.length ? 'chuyển ' + move.length.toLocaleString('vi-VN') + ' người hạng X cũ hơn 7 ngày sang file lưu trữ (vẫn nhớ để không quét lại)' : 'không có người hạng X cũ') + (cutN ? ', bỏ ' + cutN.toLocaleString('vi-VN') + ' mục lịch sử cũ hơn 30 ngày' : '') + ' — dữ liệu ' + (before / 1048576).toFixed(1) + ' MB → ' + (after / 1048576).toFixed(1) + ' MB.';
  if (move.length || cutN || thin.length) { save(); addLog('caidat', m); }
  return m;
}
setTimeout(() => { slim111(false).catch(() => {}); }, 90000);
setInterval(() => { slim111(false).catch(() => {}); }, 3600e3);
`;
rep("// ---- bản 5.90 fix110: tên Facebook cho file UID + SĐT ----", MAIN14 + "// ---- bản 5.90 fix110: tên Facebook cho file UID + SĐT ----");

rep("  const existing = new Set(db.leads.map(l => leadKey(l.prof, l.author, l.text)));", "  const existing = ex111(db.leads.map(l => leadKey(l.prof, l.author, l.text)));   // bản 5.90 fix111");
rep("  const res = r.result, existing = new Set(db.leads.map(l => leadKey(l.prof, l.author, l.text)));", "  const res = r.result, existing = ex111(db.leads.map(l => leadKey(l.prof, l.author, l.text)));   // bản 5.90 fix111");
rep('(bản 5.90 fix110)\\n', '(bản 5.90 fix111)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix111 js');
