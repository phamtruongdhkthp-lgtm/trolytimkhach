// fix175 (anh 01/12, mục 87): bài vừa đăng ~2 phút đã bị up, trong khi bài khác chưa tới lượt
// - Lượt đăng mới phải chờ tối thiểu N phút (mặc định 60, anh chỉnh ở trang Up và Đăng lại) tính từ lúc đăng (r.doneAt) mới up lần đầu
// - Thứ tự: ít up nhất trong khung đi trước (giữ), rồi lượt CHỜ LÂU NHẤT kể từ lần up gần nhất (chưa up thì tính từ lúc đăng)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1. hàm đọc số phút chờ
rep("const upTooOld590 = (r, now) =>",
  "function upWait175() { const v = Number((db.settings || {}).upWait175); return Number.isFinite(v) && v >= 0 ? Math.min(720, Math.round(v)) : 60; }   // bản 5.90 fix175: phút chờ sau khi đăng mới up lần đầu\n" +
  "const upTooOld590 = (r, now) =>");

// 2. upTick73: lượt mới đăng chưa đủ N phút -> hẹn giờ up đầu tiên = lúc đăng + N phút
rep("        if (!st.nextUpAt || st.nextUpAt <= now) { const ownUp = upCfg73(postId);",
  "        { const w175 = upWait175() * 60000; if (w175 && r.doneAt && !st.lastUpAt && now - r.doneAt < w175) { if (st.nextUpAt !== r.doneAt + w175) { st.nextUpAt = r.doneAt + w175; dirty = true; } continue; } }   // bản 5.90 fix175: mới đăng chưa đủ N phút thì chưa up\n" +
  "        if (!st.nextUpAt || st.nextUpAt <= now) { const ownUp = upCfg73(postId);");

// 3. thứ tự: bỏ "chưa up lần nào đi trước hết" -> lượt chờ lâu nhất đi trước
rep("    jobs.sort((a, b) => (wc171(a) - wc171(b)) || (((a[2].count || 0) === 0 ? 0 : 1) - ((b[2].count || 0) === 0 ? 0 : 1)) || ((a[2].nextUpAt || 0) - (b[2].nextUpAt || 0)));",
  "    const ls175 = j => j[2].lastUpAt || j[1].doneAt || 0;   // bản 5.90 fix175: lần up gần nhất, chưa up thì lúc đăng\n" +
  "    jobs.sort((a, b) => (wc171(a) - wc171(b)) || (ls175(a) - ls175(b)) || ((a[2].nextUpAt || 0) - (b[2].nextUpAt || 0)));");

// 4. trang Up và Đăng lại: ô chỉnh số phút
rep("  return '<div class=\"up169head\"><h2>⬆ Up bài</h2><span class=\"up169sum\">' + nOn + ' bài đang bật · ' + today + ' lượt up hôm nay</span></div>' +",
  "  return '<div class=\"up169head\"><h2>⬆ Up bài</h2><label class=\"up175w\" title=\"Bài vừa đăng vào nhóm phải chờ chừng này phút mới được up lần đầu (0 = không chờ)\">Bài mới đăng chờ <input type=\"number\" min=\"0\" max=\"720\" step=\"5\" data-up175wait=\"1\" value=\"' + upWait175() + '\"> phút mới up</label><span class=\"up169sum\">' + nOn + ' bài đang bật · ' + today + ' lượt up hôm nay</span></div>' +");
rep("Up chỉ chạy cho bài đăng trong 7 ngày gần nhất; mỗi bài cách nhau ít nhất 15 phút.</p>';",
  "Up chỉ chạy cho bài đăng trong 7 ngày gần nhất; mỗi lượt đăng cách nhau ít nhất 15 phút; lượt nào chờ lâu nhất thì được up trước.</p>';");
rep("document.addEventListener('change', e => { if (e.target && e.target.dataset && e.target.dataset.up73toggle && currentTab === 'updanglai')",
  "document.addEventListener('change', e => { const t = e.target; if (!t || !t.dataset || !t.dataset.up175wait) return; let v = Math.round(Number(t.value)); if (!Number.isFinite(v) || v < 0) v = 60; v = Math.min(720, v); t.value = v; db.settings = db.settings || {}; db.settings.upWait175 = v; save(); addLog('daybai', 'Up: bài mới đăng chờ ' + v + ' phút mới up lần đầu'); const el = $('up169card'); if (el) el.dataset.sig = ''; });   // bản 5.90 fix175\n" +
  "document.addEventListener('change', e => { if (e.target && e.target.dataset && e.target.dataset.up73toggle && currentTab === 'updanglai')");
rep("'#up169card{margin-bottom:14px}.up169head{display:flex;align-items:center;gap:12px;margin-bottom:10px}",
  "'#up169card{margin-bottom:14px}.up175w{font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px;white-space:nowrap}.up175w input{width:64px;padding:4px 6px}.up169head{display:flex;align-items:center;gap:12px;margin-bottom:10px;flex-wrap:wrap}");

// 5. lệnh agent
rep("  hieu_ung_chuyen_dong: { mo_ta:",
  "  cho_up_bai_moi: { mo_ta: 'Đặt số phút bài vừa đăng vào nhóm phải chờ trước khi được Up lần đầu (mặc định 60, 0 = không chờ). Không có tham số thì cho biết số hiện tại. tham_so: {phut}', run: async a => {   // bản 5.90 fix175\n" +
  "    if (a.phut === undefined || a.phut === null || a.phut === '') return 'Bài mới đăng hiện chờ ' + upWait175() + ' phút mới up lần đầu.';\n" +
  "    let v = Math.round(Number(String(a.phut).replace(/[^0-9.]/g, ''))); if (!Number.isFinite(v) || v < 0) return 'Số phút không hợp lệ.'; v = Math.min(720, v);\n" +
  "    db.settings = db.settings || {}; db.settings.upWait175 = v; save(); try { const el = $('up169card'); if (el) el.dataset.sig = ''; up169Render(); } catch (e) {}\n" +
  "    return v ? 'Đã đặt: bài mới đăng chờ ' + v + ' phút mới up lần đầu.' : 'Đã tắt chờ: bài mới đăng được up ngay khi tới khung giờ.';\n" +
  "  } },\n" +
  "  hieu_ung_chuyen_dong: { mo_ta:");

// 6. hướng dẫn + phiên bản
rep("  '- (bản fix174) ", "  '- (bản fix175) Up bài: bài vừa đăng vào nhóm chờ 60 phút (chỉnh ở trang Up và Đăng lại hoặc lệnh cho_up_bai_moi) mới up lần đầu; lượt chờ lâu nhất kể từ lần up gần nhất được up trước, bài mới đăng không chen lên đầu nữa.\\n' +\n  '- (bản fix174) ");
rep("ver: 'bản 5.90 fix174'", "ver: 'bản 5.90 fix175'");
{ const bs = String.fromCharCode(92), a = '(bản 5.90 fix174)' + bs + 'n', b = '(bản 5.90 fix175)' + bs + 'n'; const c = s.split(a).length - 1; if (c < 1) throw new Error('ver2'); s = s.split(a).join(b); }
fs.writeFileSync(f, s);

for (const n of ['App.cs']) { const p = path.join(D, n); let t = fs.readFileSync(p, 'utf8'); const c = t.split('fix174').length - 1; console.log(n, 'fix174 x' + c); }
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.174.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.174.0').join('5.90.175.0')); }
console.log('patch175 OK');
