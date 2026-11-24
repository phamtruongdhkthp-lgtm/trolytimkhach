// Bản vá fix50: thanh tiến trình 1 dòng ~16px (vệt sáng ngay dưới chữ, bỏ Xem, ⏸/▶ cho Kết bạn + Tham gia nhóm) + danh sách tài khoản dọc có ID mờ
'use strict';
const fs = require('fs');
const f = process.argv[2]; let h = fs.readFileSync(f, 'utf8'); let miss = 0;
const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) { console.log('MISS(' + n + '): ' + a.slice(0, 90)); miss++; return; } h = h.replace(a, () => b); };
const repIn = (from, to, a, b) => { const i = h.indexOf(from), j = h.indexOf(to, i + 1); if (i < 0 || j < 0) { console.log('MISS block ' + from.slice(0, 50)); miss++; return; } const seg = h.slice(i, j); if (!seg.includes(a)) { console.log('MISS in block: ' + a.slice(0, 60)); miss++; return; } h = h.slice(0, i) + seg.replace(a, () => b) + h.slice(j); };

// ---- CSS: thanh 1 dòng mỏng + danh sách tài khoản ----
rep("#gProgStack .prog83.join .gp-fill{background:linear-gradient(90deg,#8b5a2b,#b07a3f,#d9a066)}",
`#gProgStack .prog83.join .gp-fill{background:linear-gradient(90deg,#8b5a2b,#b07a3f,#d9a066)}
/* bản 5.90 fix50 (anh chốt mẫu 2B, mỏng nhất): mỗi thanh 1 dòng ~16px — chữ 10.5px, vệt sáng 2px ngay DƯỚI chữ trong khung, không nút Xem;
   Kết bạn / Tham gia nhóm có ⏸/▶ tạm dừng + ■ dừng hẳn; Quét / Đăng bài chỉ ■. Tạm dừng: chữ mờ, vệt sáng đứng yên */
#gProgStack{gap:3px}
#gProgStack .prog83{padding:1px 6px 2px;border-radius:5px;box-shadow:0 2px 8px rgba(0,0,0,.35)}
#gProgStack .gp-row{font-size:10.5px;line-height:12px;gap:5px}
#gProgStack .gp-pct{font-size:10.5px;font-weight:600}
#gProgStack .gp-sub{display:none}
#gProgStack .gp-track{height:2px;margin-top:1px;border-radius:1px}
#gProgStack .gp-ic{background:none;border:0;padding:3px 3px;margin:-3px -1px;font-size:11px;line-height:12px;cursor:pointer;color:inherit;opacity:.85;flex:none}
#gProgStack .gp-ic:hover{opacity:1;filter:brightness(1.4)}
#gProgStack .gp-ic.gp-stop{color:#ff6b6b}
#gProgStack .prog83.paused .gp-txt,#gProgStack .prog83.paused .gp-pct{opacity:.5}
#gProgStack .prog83.paused .gp-track::after{animation-play-state:paused}
/* bản 5.90 fix50: mục Tiện ích — tài khoản xếp dọc, ID Facebook mờ ngay dưới tên (2 tài khoản trùng tên vẫn phân biệt được) */
.ti50acc{display:flex;flex-direction:column;gap:6px;margin:8px 0 2px}
.ti50a{display:flex;align-items:flex-start;gap:8px;cursor:pointer;margin:0}
.ti50a input{margin-top:3px}
.ti50a .nm{display:block}
.ti50a .id{display:block;font-size:11px;opacity:.5;font-family:var(--mono)}`);

// ---- thanh tiến trình: 1 dòng, bỏ Xem, ⏸/▶ ----
rep(`      return '<div class="prog83 ' + b.kind + '"><div class="gp-row"><span class="gp-txt">' + esc(b.title) + '</span><span class="gp-pct">' + b.pct + '%</span>' +
        '<button class="btn sm" data-progview83="' + b.kind + ':' + b.id + '">Xem</button>' +
        '<button class="btn sm" data-progstop83="' + b.kind + ':' + b.id + '" style="color:var(--bad)">■ Dừng</button></div>' +
        '<div class="gp-sub">' + esc(sub) + '</div>' +
        '<div class="gp-track"><div class="gp-fill" style="width:' + b.pct + '%"></div></div></div>';`,
`      // bản 5.90 fix50: 1 dòng "việc · tài khoản · tiến độ" (dài thì cắt "…", rê chuột xem đủ), không nút Xem
      const head = b.kind === 'scan' ? 'Quét · ' + b.title : b.kind === 'post' ? 'Đăng · ' + b.title : b.title;
      const pausable = b.kind === 'friend' || b.kind === 'join', line = head + ' · ' + (b.paused ? '⏸ tạm dừng · ' : '') + sub;
      return '<div class="prog83 ' + b.kind + (b.paused ? ' paused' : '') + '" title="' + esc(line) + '"><div class="gp-row"><span class="gp-txt">' + esc(line) + '</span><span class="gp-pct">' + b.pct + '%</span>' +
        (pausable ? '<button class="gp-ic" data-progpause50="' + b.kind + ':' + b.id + '" title="' + (b.paused ? 'Chạy tiếp' : 'Tạm dừng') + '">' + (b.paused ? '▶' : '⏸') + '</button>' : '') +
        '<button class="gp-ic gp-stop" data-progstop83="' + b.kind + ':' + b.id + '" title="Dừng hẳn">■</button></div>' +
        '<div class="gp-track"><div class="gp-fill" style="width:' + b.pct + '%"></div></div></div>';`);
// nút ⏸/▶: tạm dừng / chạy tiếp đúng tài khoản của thanh đó
rep("document.addEventListener('click', e => {\n  const v = e.target.closest && e.target.closest('[data-progview83]');",
`document.addEventListener('click', e => {
  const pz = e.target.closest && e.target.closest('[data-progpause50]');   // bản 5.90 fix50
  if (pz) { const a50 = (pz.dataset.progpause50 || '').split(':')[1]; if (ti50Pause.has(a50)) { ti50Pause.delete(a50); addLog('tienich', accName(a50) + ': chạy tiếp.'); } else { ti50Pause.add(a50); addLog('tienich', accName(a50) + ': tạm dừng (sau bước đang làm).'); } try { renderProgStack83(); } catch (er) {} return; }
  const v = e.target.closest && e.target.closest('[data-progview83]');`);

// ---- tạm dừng theo tài khoản ----
rep("const ti49Stop = new Set();", `const ti49Stop = new Set();
// bản 5.90 fix50: ⏸ tạm dừng theo tài khoản — dừng ở bước kế tiếp, giữ nguyên cửa sổ, ▶ chạy tiếp từ chỗ dở; ■ dừng hẳn vẫn thoát được khi đang tạm dừng
const ti50Pause = new Set();
async function ti50Hold(a) { while (ti50Pause.has(a) && !ti49S(a)) await sleep(800); }`);
rep("  finally { ti32Busy.delete(acct); save(); try { renderTi32(); } catch (e) {} }", "  finally { ti32Busy.delete(acct); ti50Pause.delete(acct); save(); try { renderTi32(); } catch (e) {} }");
repIn("async function ti32FindGroups(acct, hits) {", "const TI32_JOIN_JS", "if (ti49S(acct)) break;", "await ti50Hold(acct); if (ti49S(acct)) break;");
repIn("async function ti32Join(acct, only) {", "async function ti44Answer(", "if (ti49S(acct)) break;", "await ti50Hold(acct); if (ti49S(acct)) break;");
repIn("async function ti41Friend(acct) {", "// ---- giao diện danh mục ----", "    if (ti49S(acct) || warned || day.n >= cap) break;", "    await ti50Hold(acct); if (ti49S(acct) || warned || day.n >= cap) break;");
repIn("async function ti41Friend(acct) {", "// ---- giao diện danh mục ----", "        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, TI41_ADD_JS)", "        await ti50Hold(acct); if (ti49S(acct)) break;\n        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, TI41_ADD_JS)");
rep("  return Object.values(ti41Progs).map(p => ({ kind: 'friend', id: p.acct,", "  return Object.values(ti41Progs).map(p => ({ paused: ti50Pause.has(p.acct), kind: 'friend', id: p.acct,");
rep("  return Object.values(ti45Progs).map(p => ({ kind: 'join', id: p.acct,", "  return Object.values(ti45Progs).map(p => ({ paused: ti50Pause.has(p.acct), kind: 'join', id: p.acct,");
// bộ đếm "đã gửi" trên thanh vàng: chỉ cần số + người vừa gửi (dòng đã có "Kết bạn · tên")
// ---- danh sách tài khoản dọc có ID mờ ----
rep(`'<div class="card"><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap"><b>Chạy bằng tài khoản</b>' + accounts41().map(x => '<label class="chk" style="margin:0"><input type="checkbox" data-ti49a="' + x.id + '"' + (ti49Accts().includes(x.id) ? ' checked' : '') + '> ' + esc(x.name || x.id) + '</label>').join('') +`,
    `'<div class="card"><b>Chạy bằng tài khoản</b><div class="ti50acc">' + accounts41().map(x => '<label class="ti50a"><input type="checkbox" data-ti49a="' + x.id + '"' + (ti49Accts().includes(x.id) ? ' checked' : '') + '><span><span class="nm">' + esc(x.name || x.id) + '</span><span class="id">ID: ' + esc(x.uid || x.id) + '</span></span></label>').join('') + '</div><div class="row" style="align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px">' +`);
rep("(bản 5.90 fix49)\\nXuất", "(bản 5.90 fix50)\\nXuất"); rep("(bản 5.90 fix49)\\nNgày", "(bản 5.90 fix50)\\nNgày");
fs.writeFileSync(f, h); console.log(miss ? 'XONG, thiếu ' + miss : 'XONG, đủ');
