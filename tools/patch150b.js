// fix150 phần 2: Tổng quan tự vẽ lại liên tục -> số / cột / thanh của thẻ vẽ lại chạy TIẾP đúng nhịp (theo mốc bắt đầu cũ), không đứng ở số cuối.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

// số: tính theo mốc tuyệt đối (delay có thể âm = đã chạy được một đoạn), hiện ngay giá trị đúng của thời điểm đó
rep("  let last = fmt(0); el.textContent = last;\n  const t0 = performance.now() + delay, dur = 1600;   // bản 5.90 fix145: chậm hơn\n",
  "  const t0 = performance.now() + delay, dur = 1600;   // bản 5.90 fix145: chậm hơn\n" +
  "  const k0 = Math.max(0, Math.min(1, (performance.now() - t0) / dur)); if (k0 >= 1) return;   // bản 5.90 fix150: thẻ vẽ lại giữa chừng -> chạy tiếp từ đúng chỗ\n" +
  "  let last = fmt(target * (1 - Math.pow(1 - k0, 3))); el.textContent = last;\n");

// tách phần số / cột / thanh thành hàm dùng chung cho thẻ mới và thẻ vẽ lại
rep("  // số lớn trong thẻ vừa hiện chạy từ 0 lên; thanh tiến trình trong thẻ chạy dần từ trái\n  for (const [c, delay] of fresh) {\n",
  "  for (const [c, delay] of fresh) anim150Inner(c, delay, ease);\n}\n" +
  "// bản 5.90 fix150: số chạy từ 0, cột đứng mọc từ đáy, thanh ngang chạy từ trái — delay âm = tiếp tục từ giữa chừng (thẻ vừa được trang vẽ lại)\n" +
  "function anim150Inner(c, delay, ease) {\n  {\n");
rep("    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < 950) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d0, easing: ease, fill: 'backwards' }); } continue; }",
  "    if (st.sigs.has(sig)) { const s0 = st.sigs.get(sig); if (now - s0 < 950) { const d0 = s0 - now; c.animate([{ opacity: 0, transform: 'translateY(22px) scale(.975)' }, { opacity: 1, transform: 'none' }], { duration: 950, delay: d0, easing: ease, fill: 'backwards' }); } if (now - s0 < 3200) { try { anim150Inner(c, s0 - now, ease); } catch (e) { /* bỏ qua */ } } continue; }");
rep("  st.t = setTimeout(() => { try { st.obs && st.obs.disconnect(); } catch (e) { /* bỏ qua */ } }, 2200);", "  st.t = setTimeout(() => { try { st.obs && st.obs.disconnect(); } catch (e) { /* bỏ qua */ } }, 3500);   // bản 5.90 fix150: đủ lâu để số / cột chạy xong dù trang vẽ lại");
fs.writeFileSync(f, s);
console.log('patch150b OK');
