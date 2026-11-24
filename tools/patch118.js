// fix118 (mục 22, đợt 2): gỡ 3 khối cũ ở Kết nối AI (thời còn khóa API / nhiều nhà cung cấp; nay chỉ ChatGPT đăng nhập) + mã chỉ phục vụ chúng
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
// cắt nguyên 1 phần tử HTML bắt đầu ở mốc (đếm thẻ cùng tên)
const cutEl = (mark, tag) => { const a = s.indexOf(mark); if (a < 0 || s.indexOf(mark, a + 1) >= 0) throw new Error('mốc không duy nhất: ' + mark.slice(0, 80));
  const re = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'g'); re.lastIndex = a; let d = 0, t;
  while ((t = re.exec(s))) { if (t[1]) d--; else d++; if (d === 0) { let b = t.index + t[0].length; if (s[b] === '\n') b++; let a2 = a; while (a2 > 0 && s[a2 - 1] === ' ') a2--; s = s.slice(0, a2) + s.slice(b); return; } }
  throw new Error('không thấy thẻ đóng: ' + mark.slice(0, 80)); };
// cắt đoạn mã từ mốc đầu tới hết mốc cuối
const cut = (startMark, endMark) => { const a = s.indexOf(startMark); if (a < 0 || s.indexOf(startMark, a + 1) >= 0) throw new Error('mốc đầu không duy nhất: ' + startMark.slice(0, 80)); const b = s.indexOf(endMark, a); if (b < 0) throw new Error('không thấy mốc cuối: ' + endMark.slice(0, 80)); s = s.slice(0, a) + s.slice(b + endMark.length); };

// ---- giao diện ----
cutEl('<div id="keyWrap">', 'div');                                         // ô Khóa API + bảng Các khóa / tài khoản
cutEl('<div class="card">\n    <h2>Dự phòng khi hết hạn mức</h2>', 'div'); // thẻ Dự phòng
rep('  <!-- Anh chốt 2026-10-17: việc khó (đọc bài + bình luận, chốt khách) luôn dùng AI chính; việc dễ chuyển sang GPT-6 Luna -->\n', '');
cutEl('<div class="card">\n    <h2>Việc dễ dùng mô hình rẻ hơn', 'div');   // thẻ Việc dễ

// ---- mã chỉ phục vụ 3 khối trên ----
rep("  $('aiKey').value = '';\n  $('aiKey').placeholder = hasKey ? 'Đã lưu khóa. Để trống nếu không đổi.' : 'Dán khóa API vào đây';\n  $('keyStatus').textContent = DESKTOP ? (hasKey ? '(đã lưu, đã mã hóa)' : '(chưa có)') : '(chỉ dùng được trong bản .exe)';\n", '');
rep("  const k = $('aiKey').value.trim();\n  if (!k || !DESKTOP) return true;", "  const k = (($('aiKey') || {}).value || '').trim();   // bản 5.90 fix118: ô Khóa API đã gỡ (chỉ dùng ChatGPT đăng nhập)\n  if (!k || !DESKTOP) return true;");
cut('// Bảng dự phòng: các nhà cung cấp khác, có khóa chưa, sẽ dùng mô hình nào, đang nghỉ không\nfunction renderFallback() {', "  db.settings.aiFallback = FB_ORDER.filter(x => cur.has(x)); save();\n});\n");
cut('// ----- Số dư tài khoản API: đọc trên trang billing chính thức của hãng', "  toast('Số dư khóa \"' + keyLabel(id) + '\": ' + v.balance, 6000);\n}\n");
cut('function renderKeys() {\n  const p = db.settings.aiProvider, wrap = $(\'keysWrap\');', "  }).join('') : '<p class=\"hint\">Chưa có khóa nào. Dán khóa vào ô \"Khóa API\" ở trên (khóa chính) hoặc thêm khóa bên dưới.</p>';\n}\n");
s = s.replace('function applyProviderUI() {', 'function renderKeys() { renderEasy(); }   // bản 5.90 fix118: bảng khóa API đã gỡ, chỉ còn cập nhật phần Việc dễ (nếu có)\nfunction applyProviderUI() {');
cut("$('easyAI').onchange = () => {", "    addLog('caidat', 'Xóa khóa \"' + keyLabel(id) + '\".');\n  }\n});\n");
rep('  renderFallback(); renderKeys();\n  const s = db.settings, prov = s.aiProvider', '  renderKeys();\n  const s = db.settings, prov = s.aiProvider');
rep("  $('keyWrap').hidden = isSub(prov);\n", '');
rep("  if (currentTab === 'ai') renderFallback();\n", '');
rep("    for (const id of ['aiBaseWrap', 'keyWrap', 'btnListModels', 'btnClearKey', 'btnCodexLogin', 'btnCodexLogout'])", "    for (const id of ['aiBaseWrap', 'btnListModels', 'btnClearKey', 'btnCodexLogin', 'btnCodexLogout'])");
rep("    for (const c of tab.querySelectorAll('.card')) if (c.querySelector('#fbList') || c.querySelector('#easyAI')) c.style.display = 'none';\n", '');

// không còn chỗ nào chạm tới các ô đã gỡ (trừ ô aiKey đã đọc an toàn)
for (const id of ['keyWrap', 'keyStatus', 'keysWrap', 'keysTitle', 'aiRotate', 'keyRows', 'newKeyLabel', 'newKey', 'btnAddKey', 'fbOn', 'fbList', 'renderFallback', 'readBalance', 'BALANCE_JS'])
  if (new RegExp("\\$\\('" + id + "'\\)|(?<![A-Za-z0-9_-])" + id + "\\(").test(s)) throw new Error('còn chỗ dùng ' + id);
rep('(bản 5.90 fix117)\\n', '(bản 5.90 fix118)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix118');
