// fix178 (anh 01/12 + 04/12, mục 88): banner đỏ "Đồng bộ: máy này bỗng thiếu 738/2560 khách" báo nhầm
// Nguyên nhân: slim111 chuyển khách hạng X cũ hơn 2 ngày sang file lưu trữ (archive/leads-x*.jsonl) -> đồng bộ tưởng là xóa hàng loạt -> chốt chặn fix174 kêu.
// Sửa: khách đã nằm trong file lưu trữ không tính là "thiếu" (không gửi lệnh xóa, máy chủ vẫn giữ bản của họ, quên khỏi danh sách đã đồng bộ);
//      kéo về không đếm lệnh xóa khách hạng X, không kéo lại khách X đã lưu trữ.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. danh sách id khách đã lưu trữ (đọc 1 lần mỗi phiên)
rep("async function cl166Push() {",
  "// bản 5.90 fix178: id khách hạng X đã chuyển sang file lưu trữ (slim111) — không phải bị mất\n" +
  "async function cl166Arch178() { if (cl166.arch178) return cl166.arch178; const r = await api('/api/archids178', '').catch(() => null); if (!r || !r.ok || !Array.isArray(r.ids)) return null; cl166.arch178 = new Set(r.ids.map(String)); return cl166.arch178; }\n" +
  "function cl166LocalX178(it) { if (it.k !== 'lead') return false; const l = (db.leads || []).find(x => x && String(x.id) === it.id); return !!l && l.tier === 'X'; }\n" +
  "async function cl166Push() {");

// 2. đẩy lên: khách đã lưu trữ -> bỏ khỏi lệnh xóa, quên khỏi danh sách đã đồng bộ
rep("  for (const key of Object.keys(st.seen)) if (!present.has(key) && !key.startsWith('cfg|')) { const i = key.indexOf('|'); ch.push({ k: key.slice(0, i), id: key.slice(i + 1), d: null, h: null }); }\n",
  "  for (const key of Object.keys(st.seen)) if (!present.has(key) && !key.startsWith('cfg|')) { const i = key.indexOf('|'); ch.push({ k: key.slice(0, i), id: key.slice(i + 1), d: null, h: null }); }\n" +
  "  if (ch.some(x => !x.d && x.k === 'lead')) { const A = await cl166Arch178(); if (A) { let n178 = 0; for (let i = ch.length - 1; i >= 0; i--) { const x = ch[i]; if (!x.d && x.k === 'lead' && A.has(x.id)) { ch.splice(i, 1); delete st.seen['lead|' + x.id]; n178++; } }   // bản 5.90 fix178\n" +
  "    if (n178) { await cl166SaveSt(); addLog('dulieu', 'Đồng bộ: ' + n178 + ' khách hạng X đã chuyển sang file lưu trữ — không tính là thiếu (máy chủ vẫn giữ bản của họ).'); } } }\n");

// 3. kéo về: không đếm lệnh xóa khách hạng X ở máy; không kéo lại khách X đã lưu trữ
rep("  const base174 = {}, del174 = {}; let stop174 = ''; for (const x of cl166Items()) base174[x.k] = (base174[x.k] || 0) + 1;",
  "  const base174 = {}, del174 = {}; let stop174 = ''; for (const x of cl166Items()) base174[x.k] = (base174[x.k] || 0) + 1;\n  const A178 = await cl166Arch178();   // bản 5.90 fix178");
rep("if (it.k !== 'cfg' && (it.del || !it.d) && cl166Has174(it) && (del174[it.k]",
  "if (it.k !== 'cfg' && (it.del || !it.d) && cl166Has174(it) && !cl166LocalX178(it) && (del174[it.k]");
rep("      if (await cl166Apply(it)) n++;\n    }\n    if (stop174)",
  "      if (A178 && it.k === 'lead' && it.d && it.d.tier === 'X' && A178.has(it.id) && !cl166Has174(it)) continue;   // bản 5.90 fix178: khách X đã lưu trữ, không kéo lại\n" +
  "      if (await cl166Apply(it)) n++;\n    }\n    if (stop174)");

// 4. slim111: khách vừa chuyển lưu trữ -> thêm vào danh sách
rep("    db.leads = keep;\n  }",
  "    db.leads = keep;\n    try { if (cl166.arch178) for (const l of move) cl166.arch178.add(String(l.id)); } catch (e) {}   // bản 5.90 fix178\n  }");

// 5. hướng dẫn + phiên bản
rep("  '- (bản fix177) ", "  '- (bản fix178) Hết banner đỏ \"Đồng bộ: máy này bỗng thiếu … khách\" báo nhầm: khách hạng X cũ được chuyển sang file lưu trữ không còn bị tính là thiếu.\\n' +\n  '- (bản fix177) ");
rep("ver: 'bản 5.90 fix177'", "ver: 'bản 5.90 fix178'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix177)' + bs + 'n', b = '(bản 5.90 fix178)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);

// 6. C#: /api/archids178 trả id trong các file archive/leads-x*.jsonl
{ const p = path.join(D, 'App.cs'); let t = fs.readFileSync(p, 'utf8'); const a = '\t\t\t\tcase "/api/arch111":';
  if (t.split(a).length !== 2) throw new Error('cs');
  t = t.replace(a,
    '\t\t\t\tcase "/api/archids178":   // bản 5.90 fix178: id khách đã chuyển sang file lưu trữ\n' +
    '\t\t\t\t{\n' +
    '\t\t\t\t\ttry\n' +
    '\t\t\t\t\t{\n' +
    '\t\t\t\t\t\tHashSet<string> ids178 = new HashSet<string>();\n' +
    '\t\t\t\t\t\tstring d178 = Path.Combine(DataDir, "archive");\n' +
    '\t\t\t\t\t\tif (Directory.Exists(d178)) foreach (string f178 in Directory.GetFiles(d178, "leads-x*.jsonl")) foreach (string ln178 in File.ReadLines(f178, Encoding.UTF8))\n' +
    '\t\t\t\t\t\t{\n' +
    '\t\t\t\t\t\t\tif (ln178.Length < 2) continue;\n' +
    '\t\t\t\t\t\t\ttry { Dictionary<string, object> o178 = json.DeserializeObject(ln178) as Dictionary<string, object>; if (o178 != null && o178.ContainsKey("id") && o178["id"] != null) ids178.Add(Convert.ToString(o178["id"], System.Globalization.CultureInfo.InvariantCulture)); } catch { }\n' +
    '\t\t\t\t\t\t}\n' +
    '\t\t\t\t\t\tDictionary<string, object> r178 = Ok();\n' +
    '\t\t\t\t\t\tr178["ids"] = new List<string>(ids178).ToArray();\n' +
    '\t\t\t\t\t\tSendJson(stream, r178);\n' +
    '\t\t\t\t\t}\n' +
    '\t\t\t\t\tcatch (Exception ex178) { SendJson(stream, Fail("Không đọc được file lưu trữ: " + ex178.Message)); }\n' +
    '\t\t\t\t\tbreak;\n' +
    '\t\t\t\t}\n' + a);
  fs.writeFileSync(p, t); }
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.177.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.177.0').join('5.90.178.0')); }
console.log('patch178 OK');
