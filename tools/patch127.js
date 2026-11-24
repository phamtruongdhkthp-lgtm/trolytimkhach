// fix127 (mục 28, anh chọn "Ô ở trang Tài khoản"): khôi phục ô chọn ngành / hồ sơ cho từng tài khoản (a.prof); handler data-accprof đã có sẵn
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) ô chọn ngành ngay sau tên tài khoản; dòng phụ không ghi ngành nữa (đã có ô)
rep("const meta589 = esc(pf589) + ' · ' + (a.uid", "const meta589 = (a.uid");
rep("(a.id === 'main' ? '<span class=\"acc-main\">tài khoản quét</span>' : '') +\n    '<span class=\"acc-meta589\"",
  "(a.id === 'main' ? '<span class=\"acc-main\">tài khoản quét</span>' : '') +\n" +
  "    '<select class=\"acc-pf127\" data-accprof=\"' + a.id + '\" title=\"Ngành / hồ sơ của tài khoản: bình luận, nhắn tin theo ngành này; đăng lại bài lấy SĐT / tên liên hệ theo hồ sơ này\">' + PS.map(p => '<option value=\"' + esc(p.id) + '\"' + (p.id === accProf44(a.id) ? ' selected' : '') + '>' + esc(pfShort(p)) + '</option>').join('') + '</select>' +   // bản 5.90 fix127\n" +
  "    '<span class=\"acc-meta589\"");
rep("#accBody .acc-meta589{flex:1 1 auto;",
  "#accBody .acc-pf127{flex:0 0 auto;width:auto;max-width:200px;margin:0;padding:3px 6px;height:28px;font-size:12.5px}\n#accBody .acc-meta589{flex:1 1 auto;");
rep("a.prof = t.value; save(); addLog('caidat', 'Tài khoản ' + (a.name || a.id) + ' gắn ngành ' + pfShort(pfById(a.prof)) + '.'); renderLanes44(); return;",
  "a.prof = t.value; save(); addLog('caidat', 'Tài khoản ' + (a.name || a.id) + ' gắn ngành ' + pfShort(pfById(a.prof)) + '.'); toast('Đã gắn ' + (a.name || a.id) + ' với ngành / hồ sơ ' + pfShort(pfById(a.prof)) + '.'); renderLanes44(); return;");

// 2) Đăng lại: ghi rõ hồ sơ dùng cho từng tài khoản
rep("        const P = pfById(accProf44(a)) || {};\n",
  "        const P = pfById(accProf44(a)) || {};\n        addLog('dangbai', 'Đăng lại từ trang cá nhân: ' + accName(a) + ' lấy liên hệ theo hồ sơ ' + pfShort(P) + ' (' + [P.contact, P.phone].filter(Boolean).join(' · ') + ') — đổi ở trang Tài khoản, ô ngành cạnh tên.');   // bản 5.90 fix127\n");
rep("bằng của anh theo hồ sơ ngành của tài khoản đăng, không ghi nguồn.",
  "bằng của anh theo hồ sơ ngành của tài khoản đăng (chọn ở trang <b>Tài khoản</b>, ô ngành cạnh tên), không ghi nguồn.");

// 3) Agent / Telegram
rep("  cai_dat_nganh: { mo_ta:",
String.raw`  gan_nganh_tai_khoan: { mo_ta: 'Trang Tài khoản › ô NGÀNH / HỒ SƠ cạnh tên từng tài khoản: tài khoản bình luận / nhắn tin theo ngành này, Đăng lại từ trang cá nhân lấy SĐT / tên liên hệ theo hồ sơ này. tham_so: {tai_khoan: tên hoặc [..] hoặc "tat_ca", nganh: "tên ngành"}; chỉ {tai_khoan} để xem', outward: true, run: async a => {   // bản 5.90 fix127
    const r = ag35Accs(a.tai_khoan); if (r.err) return r.err;
    if (!a.nganh) return r.ids.map(id => accName(id) + ': ' + pfShort(pfById(accProf44(id)))).join('\n');
    const P = profiles().find(p => ag35Like(p.name, a.nganh)); if (!P) return 'Không thấy ngành "' + a.nganh + '" (có: ' + profiles().map(p => p.name).join(', ') + ').';
    for (const id of r.ids) { const x = accounts41().find(y => y.id === id); if (x) x.prof = P.id; }
    save(); try { if (currentTab === 'taikhoan') renderAccounts(); } catch (e) {}
    addLog('caidat', 'Gắn ' + r.ids.map(accName).join(', ') + ' với ngành ' + pfShort(P) + ' (lệnh Agent).');
    return 'Đã gắn ' + r.ids.map(accName).join(', ') + ' với ngành / hồ sơ ' + pfShort(P) + '.';
  } },
  cai_dat_nganh: { mo_ta:`);
rep("thay SĐT / Zalo / tên / link liên hệ bằng của anh theo hồ sơ ngành, ảnh / video giữ nguyên",
  "thay SĐT / Zalo / tên / link liên hệ bằng của anh theo hồ sơ ngành gắn với tài khoản đăng (ô ngành cạnh tên ở trang Tài khoản, lệnh gan_nganh_tai_khoan), ảnh / video giữ nguyên");
rep('(bản 5.90 fix126)\\n', '(bản 5.90 fix127)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix127');
