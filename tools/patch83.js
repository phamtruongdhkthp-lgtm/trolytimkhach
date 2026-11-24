// fix83 (anh nhắc 06/11): ảnh đại diện tài khoản không lấy được ("không tìm thấy ảnh trong nút tài khoản", "chưa mở Chrome").
// 1) thêm cách lấy ảnh không phụ thuộc giao diện: đọc ảnh đại diện trong dữ liệu trang cá nhân của CHÍNH tài khoản (đã đăng nhập)
// 2) nút "🖼 Lấy ảnh đại diện" ở trang Tài khoản: tài khoản chưa có ảnh -> Chrome chưa mở thì mở lặng ngoài màn hình rồi lấy ảnh
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep("  return JSON.stringify({ name: n.slice(0, 60), uid: uid590, avatar: av581 }); })()`;",
  "  // bản 5.90 fix83: chưa thấy ảnh trên thanh trên (cửa sổ chạy lặng / Facebook đổi giao diện) -> đọc ảnh đại diện trong dữ liệu trang cá nhân của chính mình\n" +
  "  if (!av581 && /(^|\\\\.)facebook\\\\.com$/.test(location.hostname)) { try {\n" +
  "    const h83 = await (await fetch(uid590 ? '/profile.php?id=' + uid590 : '/me', { credentials: 'include' })).text();\n" +
  "    const K83 = ['profilePicLarge', 'profilePic160', 'profilePicMedium', 'profilePicNormal', 'profile_picture', 'profilePicture', 'profilePicSmall'];\n" +
  "    for (const k of K83) { const m = h83.match(new RegExp('\"' + k + '\":\\\\{\"uri\":\"(https:[^\"]+)\"')); if (m) { try { av581 = JSON.parse('\"' + m[1] + '\"'); } catch (e) { av581 = m[1].split(String.fromCharCode(92)).join(''); } break; } }\n" +
  "    if (av581 && !/^https:\\\\/\\\\/[^/]*(fbcdn\\\\.net|facebook\\\\.com)\\\\//.test(av581)) av581 = '';\n" +
  "  } catch (e) {} }\n" +
  "  if (av581.length > 2000) av581 = '';\n" +
  "  return JSON.stringify({ name: n.slice(0, 60), uid: uid590, avatar: av581 }); })()`;");

rep(`<div class="row" style="justify-content:flex-end"><button class="btn pri" style="flex:0 0 auto" data-goto41b="addacc">+ Thêm tài khoản</button></div>`,
  `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" style="flex:0 0 auto" id="btnAv83" title="Lấy ảnh đại diện Facebook cho các tài khoản chưa có ảnh (Chrome chưa mở thì tool mở lặng ngoài màn hình)">🖼 Lấy ảnh đại diện</button><button class="btn pri" style="flex:0 0 auto" data-goto41b="addacc">+ Thêm tài khoản</button></div>`);

rep("// Tài khoản chưa có ảnh: thử lại lặng lẽ (mở tool, sau lượt đăng). Mỗi tài khoản tối đa 1 lần / 30 phút để không mở Chrome liên tục.",
  String.raw`// bản 5.90 fix83: nút "🖼 Lấy ảnh đại diện" — lần lượt từng tài khoản chưa có ảnh (đều có ảnh thì lấy lại hết cho mới);
// Chrome của tài khoản chưa mở thì mở lặng ngoài màn hình (không che màn hình anh), tài khoản đang quét / đăng / Up thì để lần sau
let av83Busy = false;
async function avAll83() {
  if (av83Busy) { toast('Đang lấy ảnh đại diện, chờ xong nhé.'); return; }
  if (!DESKTOP) { toast('Chỉ dùng được trong bản TroLyTimKhach.exe.'); return; }
  const A = accounts41(), need = A.filter(a => !a.avatar), list = need.length ? need : A.slice();
  av83Busy = true; const btn = $('btnAv83'); if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang lấy ảnh…'; }
  const ok = [], bad = [];
  try {
    for (const a of list) {
      if (accBusy44(a.id) || isPostingAcc590(a.id) || (typeof upAccts590 !== 'undefined' && upAccts590.has(a.id))) { bad.push((a.name || a.id) + ' (đang chạy việc khác, lần sau)'); continue; }
      if (btn) btn.textContent = '⏳ ' + (a.name || a.id) + '…';
      const st = await api('/api/cdp/status', '', { 'X-Profile': a.id }).catch(() => ({}));
      if (!st.ok || !st.state || st.state === 'off') { const r = await openBrowser('windowq', 'https://www.facebook.com/', a.id).catch(e => ({ ok: false, error: e.message })); if (!r.ok) { bad.push((a.name || a.id) + ' (không mở được Chrome)'); continue; } await sleep(5000); }
      a.avErr = null;
      const got = await accAvatarAuto590(a.id, true).catch(() => false);
      if (got) ok.push(a.name || a.id); else bad.push((a.name || a.id) + ' (' + (AV_ERR_LABEL585[a.avErr] || a.avErr || 'không lấy được') + ')');
    }
  } finally {
    av83Busy = false; if (btn) { btn.disabled = false; btn.textContent = '🖼 Lấy ảnh đại diện'; }
    save(); renderAccounts(); try { if (wsProf529) renderProfGate529(); } catch (e) {}
  }
  const m = 'Ảnh đại diện: ' + (ok.length ? 'đã lấy ' + ok.length + ' tài khoản (' + ok.join(', ') + ')' : 'chưa lấy được tài khoản nào') + (bad.length ? '; chưa được: ' + bad.join('; ') : '') + '.';
  toast(m, 9000); addLog('caidat', m);
}
document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('#btnAv83')) { e.preventDefault(); avAll83(); } });
// Tài khoản chưa có ảnh: thử lại lặng lẽ (mở tool, sau lượt đăng). Mỗi tài khoản tối đa 1 lần / 30 phút để không mở Chrome liên tục.`);
// ảnh mới lấy được -> thanh Tài khoản quét (thẻ Quét nhóm) cũng đổi theo
rep("    if (await avSave585(a, v.avatar, v.uid)) { addLog('caidat', 'Đã lấy ảnh đại diện cho ' + (a.name || id) + '.'); return true; }",
  "    if (await avSave585(a, v.avatar, v.uid)) { addLog('caidat', 'Đã lấy ảnh đại diện cho ' + (a.name || id) + '.'); try { if (wsProf529) setTimeout(renderProfGate529, 50); } catch (e) {} return true; }");
// lỗi gốc từ bản 5.81: /^https?:\/\// trong chuỗi mẫu thành /^https?:/// (chú thích) -> cả ACCOUNT_JS lỗi cú pháp, chưa bao giờ đọc được ảnh / tên
rep("    if (avImg581 && avImg581.src && /^https?:\\/\\//.test(avImg581.src)) av581 = avImg581.src;",
  "    if (avImg581 && avImg581.src && /^https?:\\\\/\\\\//.test(avImg581.src)) av581 = avImg581.src;   // bản 5.90 fix83: sửa lỗi cú pháp");
rep("if (/^https?:\\/\\//.test(h581)) av581 = h581; } }",
  "if (/^https?:\\\\/\\\\//.test(h581)) av581 = h581; } }");
fs.writeFileSync(f, s);
console.log('ok');
