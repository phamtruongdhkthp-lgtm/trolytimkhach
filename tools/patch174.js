// fix174 (anh 01/12 "có vẻ mất toàn bộ dữ liệu cũ rồi"): mở fix173 lên, dữ liệu đọc không được -> tool chạy với dữ liệu trống, lưu đè data.json và đồng bộ gửi lệnh xóa 6.335 mục lên máy chủ
// Chốt chặn:
// - Đọc dữ liệu lỗi: thử lại 6 lần; vẫn lỗi -> KHÔNG lưu, KHÔNG đồng bộ, báo đỏ
// - Đồng bộ: chặn gửi / nhận lệnh xóa hàng loạt (> 30 mục và > 20% dữ liệu)
// - C#: lưu mà file mới nhỏ hơn 30% file cũ -> chép file cũ vào backups\truoc-khi-nho trước khi ghi
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. load(): lỗi đọc -> ném lỗi (để vòng thử lại bắt được), không lặng lẽ chạy dữ liệu trống
rep("  const r = await api('/api/state/get');\n  if (!r.ok) { showBanner('Không đọc được dữ liệu: ' + r.error, 'save'); return; }",
  "  const r = await api('/api/state/get');\n  if (!r.ok) throw new Error('Không đọc được dữ liệu: ' + r.error);   // bản 5.90 fix174");

// 1b. NGUYÊN NHÂN GỐC: lúc mở tool, rp126Render (setTimeout 0) -> accounts41() -> save() chạy khi db còn MẶC ĐỊNH; data.json 10MB đọc mất >1 giây
//     nên lệnh lưu dữ liệu trống (7KB) có thể tới C# trước lệnh đọc -> đè mất data.json. Từ nay: chưa đọc xong dữ liệu thì KHÔNG lưu.
rep("  if (r.state) { db = fromRaw(JSON.parse(r.state)); hasKey = keyFor(db.settings.aiProvider);",
  "  if (r.state) { db = fromRaw(JSON.parse(r.state)); window.__loaded174 = true; hasKey = keyFor(db.settings.aiProvider);");
rep("  // Lần đầu chạy bản này: chuyển dữ liệu của bản cũ (lưu trong trình duyệt) sang thư mục dữ liệu.\n",
  "  if (r.warning) throw new Error(r.warning);   // bản 5.90 fix174: có file dữ liệu mà đọc không được -> không chạy dữ liệu trống\n  window.__loaded174 = true;   // máy mới: chưa có dữ liệu\n  // Lần đầu chạy bản này: chuyển dữ liệu của bản cũ (lưu trong trình duyệt) sang thư mục dữ liệu.\n");
rep("  if (window.__noSave112) return false;   // bản 5.90 fix112: đang khôi phục bản sao lưu\n",
  "  if (window.__noSave112) return false;   // bản 5.90 fix112: đang khôi phục bản sao lưu\n  if (!window.__loaded174) return false;   // bản 5.90 fix174: chưa đọc xong dữ liệu -> không lưu (tránh đè data.json bằng dữ liệu trống)\n");
rep("  // bản 5.90 fix144: mỗi lần lưu gửi cả data.json (~10MB) -> gom lại, tối đa 1 lần / 2,5 giây (tắt tool vẫn lưu nốt ở pagehide)\n  if (saveTimer) return;\n",
  "  // bản 5.90 fix144: mỗi lần lưu gửi cả data.json (~10MB) -> gom lại, tối đa 1 lần / 2,5 giây (tắt tool vẫn lưu nốt ở pagehide)\n  if (!window.__loaded174) return;   // bản 5.90 fix174\n  if (saveTimer) return;\n");

// 2. khởi động: thử đọc lại; vẫn lỗi -> khóa lưu + đồng bộ
rep("  try { await load(); } catch (e) { /* lỗi đã hiện trên thanh báo */ }\n",
  "  { let e174 = null;   // bản 5.90 fix174: đọc dữ liệu lỗi thì thử lại, vẫn lỗi thì KHÔNG lưu đè, KHÔNG đồng bộ\n" +
  "    for (let i = 0; i < 6; i++) { try { await load(); e174 = null; break; } catch (e) { e174 = e; console.error(e); await new Promise(r => setTimeout(r, 1500 + i * 1000)); } }\n" +
  "    if (e174 && DESKTOP) { window.__noSave112 = true; window.__loadBad174 = true; setTimeout(() => showBanner('Không đọc được dữ liệu cũ (' + (e174.message || e174) + '). Tool tạm KHÔNG lưu và KHÔNG đồng bộ để khỏi ghi đè dữ liệu — anh đóng tool rồi mở lại; vẫn lỗi thì báo em.', 'severe'), 500); } }\n");
rep("      if (nOff88 || saveTimer) fetch('/api/state/save',", "      if ((nOff88 || saveTimer) && !window.__noSave112 && window.__loaded174) fetch('/api/state/save',");
rep("async function cloudBoot166() {\n  if (LANE || !DESKTOP) return;", "async function cloudBoot166() {\n  if (LANE || !DESKTOP || window.__loadBad174 || !window.__loaded174) return;   // bản 5.90 fix174");
rep("  if (!cl166.tok || LANE) return;\n  if (cl166.busy)", "  if (!cl166.tok || LANE || window.__loadBad174) return;\n  if (cl166.busy)");

// 3. đẩy lên: chặn lệnh xóa hàng loạt
rep("  for (const key of Object.keys(st.seen)) if (!present.has(key) && !key.startsWith('cfg|')) { const i = key.indexOf('|'); ch.push({ k: key.slice(0, i), id: key.slice(i + 1), d: null, h: null }); }\n",
  "  for (const key of Object.keys(st.seen)) if (!present.has(key) && !key.startsWith('cfg|')) { const i = key.indexOf('|'); ch.push({ k: key.slice(0, i), id: key.slice(i + 1), d: null, h: null }); }\n" +
  "  { const dk = {}, sk = {}; for (const x of ch) if (!x.d) dk[x.k] = (dk[x.k] || 0) + 1; for (const key of Object.keys(st.seen)) { const k = key.slice(0, key.indexOf('|')); sk[k] = (sk[k] || 0) + 1; }   // bản 5.90 fix174: máy này bỗng thiếu nhiều mục (đọc dữ liệu lỗi?) -> không gửi lệnh xóa\n" +
  "    const bad = Object.keys(dk).filter(k => dk[k] > 30 && dk[k] > (sk[k] || 0) * 0.2); if (bad.length) { for (let i = ch.length - 1; i >= 0; i--) if (!ch[i].d && bad.includes(ch[i].k)) ch.splice(i, 1); cl166Warn174('Đồng bộ: máy này bỗng thiếu ' + bad.map(k => dk[k] + '/' + sk[k] + ' ' + (CL166_NAME174[k] || k)).join(', ') + ' so với lần đồng bộ trước — CHẶN gửi lệnh xóa lên máy chủ để bảo vệ dữ liệu. Nếu anh cố ý xóa nhiều thế, báo em.'); } }\n");

// 4. kéo về: chặn nhận lệnh xóa hàng loạt
rep("async function cl166Pull() {\n  const st = await cl166LoadSt(), dev = cl166cfg().dev; let n = 0;\n  for (let guard = 0; guard < 500; guard++) {\n    const r = await cl166Api('/api/sync/pull?since=' + (st.rev || 0) + '&limit=400');\n    for (const it of r.items || []) {\n",
  "const CL166_NAME174 = { lead: 'khách', group: 'nhóm', post: 'bài', comp: 'đối thủ', ct: 'người đã liên hệ', cluster: 'cụm nhóm', prof: 'ngành' };\n" +
  "function cl166Warn174(m) { addLog('dulieu', m, true); if (cl166.warned174 !== m) { cl166.warned174 = m; showBanner(m, 'severe'); } }   // bản 5.90 fix174\n" +
  "function cl166Has174(it) { if (it.k === 'ct') return !!db.contacted && it.id in db.contacted; const a = CL166_ARR[it.k] ? CL166_ARR[it.k]() : null; return !!a && a.some(x => x && String(x.id) === it.id); }\n" +
  "async function cl166Pull() {\n  const st = await cl166LoadSt(), dev = cl166cfg().dev; let n = 0;\n  const base174 = {}, del174 = {}; let stop174 = ''; for (const x of cl166Items()) base174[x.k] = (base174[x.k] || 0) + 1;\n  for (let guard = 0; guard < 500 && !stop174; guard++) {\n    const r = await cl166Api('/api/sync/pull?since=' + (st.rev || 0) + '&limit=400');\n    for (const it of r.items || []) {\n" +
  "      if (it.k !== 'cfg' && (it.del || !it.d) && cl166Has174(it) && (del174[it.k] = (del174[it.k] || 0) + 1) > 30 && del174[it.k] > (base174[it.k] || 0) * 0.2) { stop174 = it.k; break; }   // bản 5.90 fix174\n");
rep("      if (await cl166Apply(it)) n++;\n    }\n    st.rev = r.rev;\n",
  "      if (await cl166Apply(it)) n++;\n    }\n    if (stop174) { cl166Warn174('Đồng bộ: máy chủ yêu cầu xóa hơn ' + del174[stop174] + '/' + base174[stop174] + ' ' + (CL166_NAME174[stop174] || stop174) + ' trên máy này (quá 20%) — CHẶN lại, chưa xóa tiếp. Anh báo em kiểm tra.'); break; }\n    st.rev = r.rev;\n");

rep("  '- (bản fix162) ", "  '- (bản fix174) Bảo vệ dữ liệu: mở tool mà đọc dữ liệu lỗi thì tool thử lại, vẫn lỗi thì không lưu đè và không đồng bộ (báo đỏ); đồng bộ chặn lệnh xóa hàng loạt (quá 30 mục và 20% dữ liệu) cả chiều gửi lẫn nhận; file dữ liệu bỗng nhỏ đi nhiều thì bản cũ được chép vào backups/truoc-khi-nho." + String.fromCharCode(92) + "n' +\n  '- (bản fix162) ");
rep("ver: 'bản 5.90 fix173'", "ver: 'bản 5.90 fix174'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix173)' + bs + 'n', b = '(bản 5.90 fix174)' + bs + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);

// ---- App.cs ----
{
  const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8');
  const r2 = (a, b) => { const c = t.split(a).length - 1; if (c !== 1) throw new Error('App.cs khớp ' + c + ' lần: ' + a.slice(0, 80)); t = t.split(a).join(b); };
  r2('\t\t\t\tstring text2 = StateFile + ".tmp";\n\t\t\t\tFile.WriteAllText(text2, text,',
    '\t\t\t\ttry   // bản 5.90 fix174: file mới nhỏ hơn 30% file cũ (đọc lỗi -> dữ liệu trống?) -> giữ bản cũ trong backups\\truoc-khi-nho (10 bản)\n\t\t\t\t{\n' +
    '\t\t\t\t\tFileInfo fi174 = new FileInfo(StateFile);\n' +
    '\t\t\t\t\tint nb174 = Encoding.UTF8.GetByteCount(text);\n' +
    '\t\t\t\t\tif (fi174.Exists && fi174.Length > 300000 && nb174 < fi174.Length * 0.3)\n\t\t\t\t\t{\n' +
    '\t\t\t\t\t\tstring bd174 = Path.Combine(DataDir, "backups", "truoc-khi-nho"); Directory.CreateDirectory(bd174);\n' +
    '\t\t\t\t\t\tFile.Copy(StateFile, Path.Combine(bd174, "data-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".json"), true);\n' +
    '\t\t\t\t\t\tLog("Dữ liệu sắp lưu nhỏ hơn nhiều so với data.json cũ (" + nb174 + " / " + fi174.Length + ") — đã chép bản cũ vào " + bd174);\n' +
    '\t\t\t\t\t\tList<string> o174 = new List<string>(Directory.GetFiles(bd174)); o174.Sort();\n' +
    '\t\t\t\t\t\tfor (int i174 = 0; i174 < o174.Count - 10; i174++) { try { File.Delete(o174[i174]); } catch { } }\n' +
    '\t\t\t\t\t}\n\t\t\t\t}\n\t\t\t\tcatch (Exception e174) { Log("Không chép được bản cũ trước khi lưu: " + e174.Message); }\n' +
    '\t\t\t\tstring text2 = StateFile + ".tmp";\n\t\t\t\tFile.WriteAllText(text2, text,');
  fs.writeFileSync(p, t);
}
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.173.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.173.0').join('5.90.174.0')); }
console.log('patch174 OK');
