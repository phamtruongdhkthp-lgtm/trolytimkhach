// fix125: Đăng lại từ trang cá nhân — ảnh có thông tin cá nhân thì bỏ bài, lấy bài khác (anh 12/11)
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// 1) gói ChatGPT (Codex) nhận ảnh đính kèm qua extra.images; nhà cung cấp khác không gửi trường này
rep("json: false, system: sys, user }), { 'Content-Type': 'application/json' });",
  "json: false, system: sys, user, images: (extra && extra.images) || undefined }), { 'Content-Type': 'application/json' });   // bản 5.90 fix125: ảnh cho AI xem");
rep("const payload = JSON.stringify({ model: cfg.model, messages, ...(extra || {}) });",
  "const payload = JSON.stringify({ model: cfg.model, messages, ...(extra || {}), images: undefined });");

// 2) AI xem ảnh của bài
rep(String.raw`const RP126_PHONE = /(?:\+?84|0)(?:[\s.-]?[0-9]){9}/g;`,
String.raw`// bản 5.90 fix125: AI (ChatGPT) xem ảnh — có thông tin cá nhân thì bỏ bài. Trả null = sạch, {anh, loai} = có; lỗi thì ném lỗi
const RP125_SYS = 'Bạn kiểm tra ảnh trước khi đăng lại lên Facebook. Một ảnh CÓ THÔNG TIN CÁ NHÂN nếu nhìn thấy rõ một trong các thứ sau: ' +
  '(1) giấy tờ tùy thân: CCCD, CMND, hộ chiếu, bằng lái, thẻ các loại; ' +
  '(2) giấy tờ có họ tên người kèm số giấy tờ, ngày sinh hoặc địa chỉ: sổ đỏ / sổ hồng, hợp đồng, hóa đơn, đơn từ, hồ sơ bệnh án, giấy khai sinh, bằng cấp; ' +
  '(3) ảnh chụp màn hình tin nhắn / Zalo / Messenger / cuộc gọi / danh bạ / email có tên, số điện thoại hoặc ảnh đại diện của người khác; ' +
  '(4) sao kê, biên lai chuyển khoản, số tài khoản hoặc thẻ ngân hàng, mã QR thanh toán, mã QR Zalo cá nhân; ' +
  '(5) số điện thoại của một người viết tay hoặc in trong ảnh (kể cả banner, ảnh quảng cáo có số hotline); ' +
  '(6) biển số xe đọc rõ được. ' +
  'KHÔNG tính: ảnh người / khuôn mặt bình thường, ảnh sản phẩm, nhà cửa, công trình, phong cảnh, banner chỉ có tên thương hiệu / giá / địa chỉ dự án mà không có số điện thoại. ' +
  'Xem kỹ từng ảnh, kể cả chữ nhỏ. Trả về DUY NHẤT một JSON: {"co": true hoặc false, "anh": [số thứ tự các ảnh có thông tin cá nhân, đếm từ 1], "loai": "ghi ngắn đã thấy gì, không chép lại số / tên trong ảnh"}';
async function rp125Pii(post, files) {
  const imgs = (files || []).slice(0, (post.imgs || []).length);
  if (!imgs.length) return null;
  if (!keysOf('codex').length) throw new Error('chưa đăng nhập ChatGPT ở Kết nối AI — cần ChatGPT để AI xem ảnh');
  const bad = [], why = [];
  for (let i = 0; i < imgs.length; i += 8) {
    const part = imgs.slice(i, i + 8);
    const raw = await callProvider('codex', { ...providerCfg('codex'), effort: 'low' }, [{ role: 'system', content: RP125_SYS }, { role: 'user', content: 'Có ' + part.length + ' ảnh đính kèm, theo thứ tự 1 tới ' + part.length + '. Kiểm tra từng ảnh.' }], { images: part });
    const j = w115J(raw);
    if (!j || (j.co !== true && j.co !== false && j.co !== 'true' && j.co !== 'false')) throw new Error('AI trả lời không rõ có / không');
    if (j.co === true || j.co === 'true') { why.push(String(j.loai || '').replace(/\s+/g, ' ').slice(0, 160)); for (const n of (Array.isArray(j.anh) ? j.anh : [])) if (+n >= 1 && +n <= part.length) bad.push(+n + i); }
  }
  return why.length ? { anh: [...new Set(bad)].sort((x, y) => x - y), loai: why.filter(Boolean).join('; ') } : null;
}
const RP126_PHONE = /(?:\+?84|0)(?:[\s.-]?[0-9]){9}/g;`);

// 3) sau khi tải ảnh: AI xem ảnh; có thông tin cá nhân -> bỏ bài (đánh dấu không lấy lại, xóa file vừa tải), tìm bài khác ở trang đó hoặc trang sau
rep("post = null; files = null; }\n    }\n    if (!post || !files) {",
String.raw`post = null; files = null; }
    if (files && post && post.imgs.length) {   // bản 5.90 fix125: ảnh có thông tin cá nhân -> bỏ bài, lấy bài khác
      say('AI xem ' + post.imgs.length + ' ảnh có thông tin cá nhân không...');
      let pii = null, err = '';
      for (let t = 0; t < 2; t++) { if (stop()) return 'đã dừng'; try { pii = await rp125Pii(post, files); err = ''; break; } catch (e) { if (isStopped(e)) throw e; err = e.message; if (!t) await sleep(5000); } }
      if (err) { const m = 'AI chưa xem được ảnh của bài ' + post.url + ' (' + err + ') — tool không đăng bài chưa kiểm tra ảnh, hôm nay chưa đăng.'; addLog('loi', 'Đăng lại từ trang cá nhân: ' + m); tgNotify('err', '❌ Đăng lại từ trang cá nhân: ' + m); hist(m, { src: post.url }); return m; }
      if (pii) {
        addLog('dangbai', '🚫 Đăng lại từ trang cá nhân: bài ' + post.url + ' có ảnh chứa thông tin cá nhân (' + (pii.anh.length ? 'ảnh ' + pii.anh.join(', ') + ' / ' + post.imgs.length + ': ' : '') + (pii.loai || 'giấy tờ / tin nhắn / số cá nhân') + ') — bỏ bài này, lấy bài khác.');
        hist('Bỏ bài có ảnh chứa thông tin cá nhân' + (pii.loai ? ' (' + pii.loai.slice(0, 80) + ')' : ''), { src: post.url });
        c.done[post.key] = -Date.now(); save();
        api('/api/media125del', JSON.stringify(files)).catch(() => {});
        post = null; files = null;
      }
    }
    }
    if (!post || !files) {`);
rep("const m = 'Không có bài mới (chính chủ đăng trong 72 giờ, chưa lấy, tải đủ ảnh / video) ở cả ' + links.length + ' trang — hôm nay không đăng gì.';",
  "const m = 'Không có bài mới (chính chủ đăng trong 72 giờ, chưa lấy, tải đủ ảnh / video, ảnh không có thông tin cá nhân) ở cả ' + links.length + ' trang — hôm nay không đăng gì.';");
rep("for (let tries = 0; tries < 6 && !files; tries++) {", "for (let tries = 0; tries < 8 && !files; tries++) {");

// 4) chữ hướng dẫn: thẻ, lệnh Telegram, TOOL_GUIDE
rep("video không tải được (hoặc album lấy thiếu ảnh) thì bỏ bài đó, lấy bài kế. ",
  "video không tải được (hoặc album lấy thiếu ảnh) thì bỏ bài đó, lấy bài kế. <b>Ảnh có thông tin cá nhân</b> (giấy tờ tùy thân, hợp đồng / sổ đỏ, ảnh chụp tin nhắn, sao kê / số tài khoản, SĐT hay mã QR cá nhân, biển số xe) thì AI bỏ bài đó, lấy bài khác ở trang đó hoặc trang sau. ");
rep("(video không tải được thì bỏ bài đó lấy bài kế)",
  "(video không tải được thì bỏ bài đó lấy bài kế; ảnh có thông tin cá nhân — giấy tờ, ảnh chụp tin nhắn, sao kê / số tài khoản, SĐT / mã QR cá nhân, biển số xe — thì AI bỏ bài đó lấy bài khác)");
rep("kèm nguyên ảnh / video, đăng CÔNG KHAI", "kèm nguyên ảnh / video (bài có ảnh chứa thông tin cá nhân thì bỏ, lấy bài khác), đăng CÔNG KHAI");
rep('(bản 5.90 fix124)\\n', '(bản 5.90 fix125)\\n', 2);
fs.writeFileSync(f, s);
console.log('ok fix125');
