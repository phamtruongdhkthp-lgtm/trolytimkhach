// fix128: sau fix127 không đăng được nữa (anh 12/11 12:2x):
//  (1) tài khoản đọc trang có thông báo FB -> trang có h1 "Thông báo" -> tool tưởng là tên chủ trang -> loại hết bài -> báo "Không có bài mới"
//  (2) 12:21 gõ xong cả bài nhưng kiểm "ô soạn đã có chữ" không khớp -> không bấm Đăng, không lưu mẫu trang
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// (1a) tên chủ trang: chỉ h1 trong vùng nội dung chính (h1 "Thông báo" / "Chats" của bảng nổi không tính)
rep("const owner = ((document.querySelector('[role=\"main\"] h1') || document.querySelector('h1') || {}).innerText || '').split(NL)[0].trim() || (t0 && !/^facebook$/i.test(t0) ? t0 : '');\n  return JSON.stringify({ owner, n:",
  "const owner = ((document.querySelector('[role=\"main\"] h1') || {}).innerText || '').split(NL)[0].trim() || (t0 && !/^facebook$/i.test(t0) ? t0 : '');\n  return JSON.stringify({ owner, n:");
// (1b) tên chủ trang không khớp người đăng bài nào -> dùng tên người đăng của đa số bài; không còn bài hợp lệ thì ghi rõ lý do
rep("    let own = rp126Nz(L.owner);\n    if (!own) { const hs = L.posts.map(p => rp126Nz(p.head)).filter(Boolean); own = hs.slice().sort((x, y) => x.length - y.length).find(h => hs.filter(z => z.startsWith(h)).length >= Math.ceil(hs.length / 2)) || ''; }",
  "    let own = rp126Nz(L.owner);\n    const hs = L.posts.map(p => rp126Nz(p.head)).filter(Boolean), maj = hs.slice().sort((x, y) => x.length - y.length).find(h => hs.filter(z => z.startsWith(h)).length >= Math.ceil(hs.length / 2)) || '';\n" +
  "    if (!own || (hs.length && !hs.some(h => h.startsWith(own)))) { if (own) addLog('dangbai', 'Đăng lại từ trang cá nhân: tên chủ trang đọc được \"' + L.owner + '\" không khớp người đăng bài nào — dùng tên người đăng của đa số bài \"' + maj + '\".', true); own = maj; L.owner = own ? L.posts.find(p => rp126Nz(p.head).startsWith(own)).head : L.owner; }   // bản 5.90 fix128");
rep("    say('trang ' + (L.owner || link) + ': ' + L.posts.length + ' bài, ' + cands.length + ' bài chính chủ chưa lấy');",
  "    say('trang ' + (L.owner || link) + ': ' + L.posts.length + ' bài, ' + cands.length + ' bài chính chủ chưa lấy');\n" +
  "    if (!cands.length) { const nD = L.posts.filter(p => p.url && c.done[rp126Key(p.url)]).length, nO = L.posts.filter(p => own && !rp126Nz(p.head).startsWith(own)).length, nS = L.posts.filter(p => p.shared || /▶|►/.test(p.head)).length;   // bản 5.90 fix128\n" +
  "      addLog('dangbai', 'Đăng lại từ trang cá nhân: ' + (L.owner || link) + ' — ' + L.posts.length + ' bài, không bài nào lấy được: ' + nD + ' bài đã lấy, ' + nO + ' bài không phải chủ trang đăng, ' + nS + ' bài chia sẻ / đăng lên tường.', true); }");

// (2a) kiểm "ô soạn đã có chữ": so thêm phần chữ + số (bỏ emoji / dấu câu Facebook có thể tự đổi)
rep("  return nz(e.innerText).includes(nz(${JSON.stringify((s || '').slice(0, 30))})) ? 'yes' : nz(e.innerText) ? 'other' : 'empty'; })()`;",
  "  const want = ${JSON.stringify((s || '').slice(0, 30))}, al = x => nz(x).toLowerCase().replace(/[^0-9a-zà-ỹđ]/g, '');   /* bản 5.90 fix128: so thêm phần chữ + số */\n" +
  "  return (nz(e.innerText).includes(nz(want)) || (al(want).length >= 8 && al(e.innerText).includes(al(want)))) ? 'yes' : nz(e.innerText) ? 'other' : 'empty'; })()`;");
// (2b) bài trang cá nhân (Viết bài từ Google / Đăng lại): gõ không khớp -> ghi ô soạn đang có gì, thử dán cả bài, vẫn không được thì lưu mẫu trang
rep("      if (attempt === 1) throw new Error('gõ nội dung vào khung soạn không được (ô chưa nhận chữ)');",
String.raw`      if (attempt === 1 && run.w115) {   // bản 5.90 fix128
        const st0 = await ev(EDITOR_HAS_JS(first)).catch(() => '?');
        const pk = String(await ev(EDITOR_PEEK128_JS).catch(() => '') || '');
        addLog('dangbai', 'Gõ xong nhưng chưa thấy đúng chữ trong ô soạn (' + st0 + (pk ? ', ô đang có: "' + pk + '"' : '') + '; cần có: "' + first.slice(0, 40) + '") — thử dán cả bài vào ô soạn.', true);
        const ps = await ev(PASTE_TEXT_JS(text)).catch(e => 'lỗi ' + e.message); await sleep(1500);
        if (ps === 'ok' && await ev(EDITOR_HAS_JS(first)) === 'yes') { addLog('dangbai', 'Dán cả bài vào ô soạn: được.', true); break; }
        const fd = await diagMain590(acct).catch(() => '');
        throw new Error('gõ nội dung vào khung soạn không được (ô soạn: ' + st0 + (pk ? ', đang có "' + pk.slice(0, 50) + '"' : '') + '; dán: ' + ps + ')' + (fd ? ' — mẫu trang: ' + fd : ''));
      }
      if (attempt === 1) throw new Error('gõ nội dung vào khung soạn không được (ô chưa nhận chữ)');`);
rep("const PASTE_TEXT_JS = s => `",
  "const EDITOR_PEEK128_JS = `(() => { const root = document.querySelector('[data-tlk-composer]'); const e = root && (root.querySelector('[contenteditable=\"true\"][role=\"textbox\"]') || root.querySelector('[contenteditable=\"true\"]')); if (!e) return root ? 'không thấy ô gõ' : 'không thấy khung soạn'; return (e.innerText || '').replace(/[ ]+/g, ' ').trim().slice(0, 80); })()`;   // bản 5.90 fix128\n" +
  "const PASTE_TEXT_JS = s => `");
rep('(bản 5.90 fix127)\\n', '(bản 5.90 fix128)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix128');
