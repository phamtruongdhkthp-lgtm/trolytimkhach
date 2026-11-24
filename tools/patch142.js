// fix142 (anh 17/11, mục 40): quét đọc thiếu bình luận.
// (a) bài đọc được 0% không được đọc lại ((p.coverage || 100) coi 0 là 100) -> dùng ?? 100
// (b) đọc được 0 mà Facebook ghi có bình luận: bấm nút "N bình luận" để bung khung, bung lại, trích lại; vẫn 0 thì lưu mẫu trang bài (tối đa 6 mẫu/ngày)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };

rep('(p.coverage || 100) < 90', '(p.coverage ?? 100) < 90', 2);

rep("const DEEP_EXTRACT_JS = `(() => {", `// bản 5.90 fix142: bài Facebook ghi có bình luận mà tool đọc được 0 -> bấm nút "N bình luận" của chính bài (không nằm trong bình luận) để bung khung bình luận
const CMT_COUNT_BTN142_JS = \`(() => { \${PICK_ROOT}
  const R0 = tlkRoot(), root = (R0.matches('[role="dialog"]') && R0.querySelector('[aria-posinset]')) || R0;
  const bs = [...root.querySelectorAll('div[role="button"],span[role="button"]')].filter(b => !b.closest('div[role="article"][aria-label]') && /^[\\\\d.,]+\\\\s*[KkMN]?\\\\s*(bình luận|comments?)$/i.test((b.innerText || '').trim()));
  if (!bs.length) return 'none'; try { bs[0].scrollIntoView({ block: 'center' }); bs[0].click(); return 'clicked'; } catch (e) { return 'err'; } })()\`;
// mẫu trang khung bài (bỏ script/ảnh) + nhãn các khung bài/bình luận để chỉnh khi vẫn đọc được 0
const CMT_DIAG142_JS = \`(() => { \${PICK_ROOT}
  const R0 = tlkRoot(); const labs = [...R0.querySelectorAll('div[role="article"]')].map(a => a.getAttribute('aria-label') || '(không nhãn)').slice(0, 40);
  const btns = [...R0.querySelectorAll('div[role="button"],span[role="button"]')].map(b => (b.innerText || '').trim()).filter(t => t && t.length < 60).slice(0, 80);
  const c = R0.cloneNode(true); c.querySelectorAll('script,style,svg,img,video,link,noscript').forEach(e => e.remove());
  return '<!-- fix142 ' + location.href + ' | khung: ' + (R0.getAttribute('role') || R0.tagName) + ' | article: ' + JSON.stringify(labs).replace(/--/g, '- -') + ' | nút: ' + JSON.stringify(btns).replace(/--/g, '- -') + ' -->' + c.outerHTML.slice(0, 400000); })()\`;
const diag142 = { day: '', n: 0 };
const DEEP_EXTRACT_JS = \`(() => {`);

rep("  const d = JSON.parse(r.value || '{}');\n", `  let d = JSON.parse(r.value || '{}');
  // bản 5.90 fix142: Facebook ghi có bình luận mà đọc được 0 -> bấm "N bình luận" để bung khung, bung lại rồi trích lại; vẫn 0 thì lưu mẫu trang
  if (!(d.comments || []).length && (countNum(d.commentsCount) || total) > 0 && !scanStop) {
    try {
      const cb = await apiW(w, '/api/cdp/eval', CMT_COUNT_BTN142_JS);
      if (cb.ok && cb.value === 'clicked') {
        await waitLoaded(label + ': bung khung bình luận', w, say);
        for (let k = 0, idle = 0; k < 15 && idle < 2 && !scanStop; k++) {
          const r2 = await apiW(w, '/api/cdp/eval', MORE_COMMENTS_JS); if (!r2.ok) break;
          let v = { n: 0 }; try { v = JSON.parse(r2.value); } catch (e) { /* bỏ qua */ }
          idle = v.n ? 0 : idle + 1;
          await waitLoaded(label + ': đang mở hết bình luận (thử lại, lượt ' + (k + 1) + ')', w, say, v.c);
        }
        await apiW(w, '/api/cdp/eval', SEE_MORE_JS); await sleep(800);
        const r3 = await apiW(w, '/api/cdp/eval', DEEP_EXTRACT_JS);
        if (r3.ok) { const d3 = JSON.parse(r3.value || '{}'); if ((d3.comments || []).length) { d = d3; addLog('nhom', 'Bài của ' + (p.author || '?') + ': lần đầu đọc được 0 bình luận, bấm "' + (d3.commentsCount || 'N') + ' bình luận" để bung khung thì đọc được ' + d3.comments.length + '.', true); } }
      }
      if (!(d.comments || []).length) {
        const today = new Date().toDateString(); if (diag142.day !== today) { diag142.day = today; diag142.n = 0; }
        if (diag142.n < 6) {
          diag142.n++;
          const dg = await apiW(w, '/api/cdp/eval', CMT_DIAG142_JS);
          if (dg.ok && dg.value) { const sv = await api('/api/diag', dg.value); if (sv.ok && sv.file) d._diag142 = sv.file; }
        }
      }
    } catch (e) { /* bỏ qua: vẫn trả kết quả lần đọc đầu */ }
  }
`);

rep("  return d;\n}\n\n// Bài có thuộc NGÀNH", `  if (d._diag142) addLog('nhom', 'Bài của ' + (p.author || '?') + ': vẫn đọc được 0 bình luận (Facebook ghi ' + want + ') — đã lưu mẫu trang bài để chỉnh: ' + d._diag142, true);
  delete d._diag142;
  return d;
}

// Bài có thuộc NGÀNH`);

rep("  '- Mã PIN Messenger (mục",
  "  '- (bản fix142) Quét đọc bình luận: bài đọc được 0% bình luận nay cũng được đọc lại 1 lần sau 2 phút; Facebook ghi có bình luận mà đọc được 0 thì tool bấm nút \"N bình luận\" để bung khung rồi đọc lại, vẫn 0 thì lưu mẫu trang bài vào thư mục logs (tối đa 6 mẫu/ngày).\\n' +\n  '- Mã PIN Messenger (mục");

{ const a = '(bản 5.90 fix141)' + '\\' + 'n', b = '(bản 5.90 fix142)' + '\\' + 'n'; rep(a, b, 2); }
fs.writeFileSync(f, s);
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.141.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.141.0').join('5.90.142.0')); }
console.log('patch142 OK');
