// ---- 6. Kết bạn với thành viên nhóm có điểm chung ----
// Bản 5.90 fix41 (anh chốt 2026-11-03): làm đúng trình tự anh tả, ở cửa sổ HIỆN TRÊN MÀN HÌNH để anh xem:
// vào link nhóm -> bấm mục Thành viên -> cuộn tới "Thành viên có điểm chung" -> "Xem tất cả" -> bấm "Thêm bạn bè" từng người, cuộn tiếp, đủ số lời mời/ngày thì dừng.
// Kết bạn TOÀN BỘ người trong mục điểm chung (không xét điểm chung là gì). Bảng nhỏ hiện ra: bấm Xác nhận/OK/Đóng rồi làm tiếp;
// Facebook CẢNH BÁO (tạm chặn, quá nhanh, giới hạn) -> dừng kết bạn cả ngày + báo Telegram, không bấm tiếp. Giới hạn/ngày là tổng mọi nhóm.
// Nhóm không có mục điểm chung -> bỏ qua, ghi nhật ký, sang nhóm sau. Người đã gửi lưu theo UID/link trong friend.done (không gửi lại).
const TI41_COMMON_RE = 'Thành viên có điểm chung|Có điểm chung với bạn|Members with things in common|Things in common with you|in common with you';
const TI41_ADD_RE = '^(Thêm bạn bè|Kết bạn|Add friend|Add Friend)$';
const TI41_SENT_RE = 'Hủy lời mời|Huỷ lời mời|Đã gửi lời mời|Hủy yêu cầu|Cancel request|Request sent|Cancel Request';
const TI41_WARN_RE = 'tạm thời bị chặn|bị chặn|tạm khóa|quá nhanh|giới hạn|hạn chế|không thể gửi|không gửi được|spam|lạm dụng|temporarily blocked|you.re blocked|going too fast|too fast|limit|restricted|can.t send|misus|abus';
// bấm mục "Thành viên" (Mọi người / Members / People) trên thanh mục của nhóm
const TI41_MEMBERS_JS = `(() => { ${TI32_PT}
  const a = [...document.querySelectorAll('a[href*="/members"],[role="tab"]')].filter(vis).find(x => /^(Thành viên|Mọi người|Members|People)$/i.test((x.innerText || '').trim()));
  return a ? pt(a) : ''; })()`;
// tìm mục "Thành viên có điểm chung": 'none' = chưa thấy (cuộn tiếp); {p} = vị trí nút "Xem tất cả"; 'nosee' = có mục nhưng không có nút (làm ngay trong mục)
const TI41_COMMON_JS = `(() => { ${TI32_PT}
  const re = new RegExp(${JSON.stringify(TI41_COMMON_RE)}, 'i');
  const hd = [...document.querySelectorAll('h2,h3,h4,[role="heading"],span,strong')].filter(vis).find(x => x.children.length < 3 && (x.innerText || '').trim().length < 80 && re.test(x.innerText || ''));
  if (!hd) return 'none';
  let box = hd;
  for (let i = 0; i < 10 && box.parentElement; i++) {
    box = box.parentElement;
    const see = [...box.querySelectorAll('a,[role="button"],[role="link"]')].filter(vis).find(x => /^(Xem tất cả|See all|See All)$/i.test((x.innerText || x.getAttribute('aria-label') || '').trim()));
    if (see) return JSON.stringify({ p: JSON.parse(pt(see)) });
    if (box.querySelectorAll('[role="button"]').length > 3) { document.querySelectorAll('[data-ti41sec]').forEach(x => x.removeAttribute('data-ti41sec')); box.setAttribute('data-ti41sec', '1'); return 'nosee'; }
  }
  return 'nosee'; })()`;
// nút "Thêm bạn bè" kế tiếp chưa xét (trong mục điểm chung / danh sách "Xem tất cả"); đánh dấu hàng để kiểm tra sau khi bấm
const TI41_ADD_JS = `(() => { ${TI32_PT}
  const re = new RegExp(${JSON.stringify(TI41_ADD_RE)}, 'i'), cre = new RegExp(${JSON.stringify(TI41_COMMON_RE)}, 'i');
  const dl = [...document.querySelectorAll('[role="dialog"]')].filter(vis).find(d => cre.test(d.innerText || ''));
  const root = document.querySelector('[data-ti41sec]') || dl || document.querySelector('[role="main"]') || document.body;
  for (const b of root.querySelectorAll('[role="button"]')) {
    if (b.dataset.ti41x || !vis(b) || !re.test(lab(b))) continue;
    b.dataset.ti41x = '1';
    let row = b; for (let i = 0; i < 8 && row.parentElement; i++) { row = row.parentElement; if (row.querySelector('a[href*="/user/"],a[href*="profile.php"]') || row.querySelectorAll('a[href]').length) break; }
    const a = row.querySelector('a[href*="/user/"],a[href*="profile.php"]') || row.querySelector('a[href*="facebook.com/"]');
    const href = a ? a.href : '';
    const uid = (href.match(/\\/user\\/(\\d+)/) || href.match(/[?&]id=(\\d+)/) || href.match(/facebook\\.com\\/([A-Za-z0-9.]{3,})\\/?(?:[?#]|$)/) || [])[1] || '';
    document.querySelectorAll('[data-ti41row]').forEach(x => x.removeAttribute('data-ti41row')); row.setAttribute('data-ti41row', '1');
    return JSON.stringify({ p: JSON.parse(pt(b)), name: ((a && a.innerText) || (row.innerText || '')).trim().split('\\n')[0].slice(0, 80), uid });
  }
  return ''; })()`;
// hàng vừa bấm đã đổi sang "Hủy lời mời" chưa
const TI41_SENT_JS = `(() => { const r = document.querySelector('[data-ti41row]'); if (!r) return 'no'; return new RegExp(${JSON.stringify(TI41_SENT_RE)}, 'i').test((r.innerText || '') + ' ' + [...r.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label')).join(' ')) ? 'yes' : 'no'; })()`;
// bảng nhỏ hiện ra sau khi bấm: {warn, text} hoặc {p} = nút Xác nhận/OK/Đóng để bấm; '' = không có bảng
const TI41_DLG_JS = `(() => { ${TI32_PT}
  const cre = new RegExp(${JSON.stringify(TI41_COMMON_RE)}, 'i'), wre = new RegExp(${JSON.stringify(TI41_WARN_RE)}, 'i');
  const d = [...document.querySelectorAll('[role="dialog"],[role="alertdialog"]')].filter(vis).filter(x => !cre.test(x.innerText || '') && (x.innerText || '').trim().length < 1500).pop();
  if (!d) return '';
  const text = (d.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 300);
  if (wre.test(text)) return JSON.stringify({ warn: true, text });
  const bs = [...d.querySelectorAll('[role="button"],button')].filter(vis);
  const ok = bs.find(x => /^(Xác nhận|OK|Đồng ý|Đã hiểu|Gửi lời mời|Gửi yêu cầu|Confirm|Okay|Got it|Send request|Send friend request)$/i.test(lab(x)))
    || bs.find(x => /^(Đóng|Close|Xong|Done)$/i.test(lab(x)));
  return ok ? JSON.stringify({ p: JSON.parse(pt(ok)), text }) : JSON.stringify({ text }); })()`;
const TI41_SCROLL_JS = `(() => { const root = document.querySelector('[data-ti41sec]') || [...document.querySelectorAll('[role="dialog"]')].find(d => new RegExp(${JSON.stringify(TI41_COMMON_RE)}, 'i').test(d.innerText || ''));
  let sc = null; if (root) { let e = root; for (let i = 0; i < 12 && e; i++, e = e.parentElement) { const o = getComputedStyle(e).overflowY; if (e.scrollHeight > e.clientHeight + 40 && (o === 'auto' || o === 'scroll')) { sc = e; break; } } if (!sc) sc = [...root.querySelectorAll('div')].find(x => x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(x).overflowY)); }
  if (sc) sc.scrollTop += 900; window.scrollBy(0, 900); return 'ok'; })()`;
const ti32GroupSlugs = txt => [...new Set(String(txt || '').split(/\n/).map(x => (x.trim().match(/facebook\.com\/groups\/([^/?#\s]+)/) || [])[1]).filter(Boolean))];
async function ti41Dialog(acct, tab, who) {
  for (let k = 0; k < 3; k++) {
    let d = null; try { d = JSON.parse(await tabEval71(acct, tab, TI41_DLG_JS) || 'null'); } catch (e) { d = null; }
    if (!d) return '';
    if (d.warn) return d.text || 'Facebook cảnh báo';
    if (!d.p) { addLog('tienich', 'Kết bạn ' + (who || '') + ': có bảng thông báo nhưng không thấy nút Xác nhận/OK/Đóng ("' + (d.text || '').slice(0, 120) + '").'); return ''; }
    addLog('tienich', 'Kết bạn ' + (who || '') + ': bấm đóng bảng thông báo "' + (d.text || '').slice(0, 100) + '".');
    await tabMouse72(acct, tab, d.p[0], d.p[1]); await ti32Sleep(1200, 2000);
  }
  return '';
}
async function ti32Friend(acct) {
  const c = ti32().friend, today = new Date().toDateString();
  if (c.day.d !== today) c.day = { d: today, n: 0 };
  const cap = Math.max(1, +c.max || 10), gap = Math.max(10, +c.gap || 60);
  if (c.day.warn) return 'Facebook đã cảnh báo hôm nay ("' + c.day.warn.slice(0, 120) + '"): tool không kết bạn tiếp đến ngày mai';
  if (c.day.n >= cap) return 'đã đủ ' + cap + ' lời mời hôm nay';
  const groups = ti32GroupSlugs(c.urls);
  if (!groups.length) return 'chưa nhập link nhóm (mỗi dòng 1 link dạng facebook.com/groups/...)';
  let n = 0, warned = '';
  for (const g of groups) {
    if (ti32Stop || warned || c.day.n >= cap) break;
    let sent = 0, skip = '';
    await ti32Tab(acct, 'https://www.facebook.com/groups/' + g, async tab => {
      // 2. bấm mục Thành viên (không thấy nút thì mở thẳng trang Thành viên)
      ti32Say('<b>Kết bạn</b>: nhóm ' + esc(g) + ' — mở mục Thành viên...');
      if (!await ti32Click(acct, tab, TI41_MEMBERS_JS)) await tabEval71(acct, tab, 'location.href = "https://www.facebook.com/groups/' + g + '/members"; "ok"').catch(() => {});
      await ti32Sleep(4000, 6000);
      // 3. cuộn xuống tới mục "Thành viên có điểm chung", 4. bấm "Xem tất cả"
      let sec = 'none';
      for (let i = 0; i < 20 && !ti32Stop; i++) {
        sec = await tabEval71(acct, tab, TI41_COMMON_JS).catch(() => 'none');
        if (sec !== 'none') break;
        await tabEval71(acct, tab, 'window.scrollBy(0, 900); "ok"').catch(() => {}); await ti32Sleep(1500, 2500);
      }
      if (sec === 'none') { const file = await tabDiag72(acct, tab); skip = 'không thấy mục "Thành viên có điểm chung" (tài khoản chưa vào nhóm, nhóm ẩn danh sách thành viên, hoặc không ai có điểm chung)' + (file ? '. Mẫu trang: ' + file : ''); return; }
      if (sec !== 'nosee') { let s = null; try { s = JSON.parse(sec); } catch (e) {} if (s && s.p) { await ti32Sleep(500, 1000); await tabMouse72(acct, tab, s.p[0], s.p[1]); await ti32Sleep(3500, 5500); } }
      ti32Say('<b>Kết bạn</b>: nhóm ' + esc(g) + ' — đang tìm "Thêm bạn bè" trong mục điểm chung...');
      // 5–7. bấm "Thêm bạn bè" từng người, cuộn tiếp, đủ số lời mời thì dừng
      let idle = 0, found = 0;
      for (let i = 0; i < 400 && idle < 6 && !ti32Stop && c.day.n < cap; i++) {
        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, TI41_ADD_JS) || 'null'); } catch (e) { r = null; }
        if (!r) { idle++; await tabEval71(acct, tab, TI41_SCROLL_JS).catch(() => {}); await ti32Sleep(2000, 3500); continue; }
        idle = 0; found++;
        const key = r.uid || r.name;
        if (key && c.done[key]) continue;
        await ti32Sleep(600, 1400); await tabMouse72(acct, tab, r.p[0], r.p[1]); await ti32Sleep(1500, 2500);
        // bảng nhỏ hiện ra: thường -> bấm Xác nhận/OK/Đóng; cảnh báo -> dừng cả ngày
        const w = await ti41Dialog(acct, tab, r.name);
        n++; sent++; c.day.n++; if (key) c.done[key] = Date.now();
        if (w) {
          warned = w; c.day.warn = w; const file = await tabDiag72(acct, tab); save();
          const m = 'Kết bạn: Facebook cảnh báo "' + w.slice(0, 160) + '" — tool DỪNG kết bạn cả hôm nay để giữ an toàn cho tài khoản ' + accName(acct) + '.' + (file ? ' Mẫu trang: ' + file : '');
          addLog('loi', m); try { tgNotify('alert', m); } catch (e) {}
          return;
        }
        const ok = await tabEval71(acct, tab, TI41_SENT_JS).catch(() => 'no');
        addLog('tienich', 'Gửi lời mời kết bạn tới ' + (r.name || '?') + ' (nhóm ' + g + ')' + (ok === 'yes' ? '.' : ' — chưa thấy nút đổi sang "Hủy lời mời", anh xem lại giúp.'));
        ti32Say('<b>Kết bạn</b>: nhóm ' + esc(g) + ' — hôm nay ' + c.day.n + '/' + cap + ' lời mời'); save();
        if (c.day.n < cap) await ti32Sleep(gap * 1000, gap * 1500);
      }
      if (!found) { const file = await tabDiag72(acct, tab); skip = 'mục "Thành viên có điểm chung" không còn ai để bấm "Thêm bạn bè" (đã là bạn bè hoặc đã gửi lời mời hết)' + (file ? '. Mẫu trang: ' + file : ''); }
    }, { show: true });
    if (skip) addLog('tienich', 'Nhóm ' + g + ': ' + skip + ' — bỏ qua, sang nhóm sau.');
    else if (!warned) addLog('tienich', 'Nhóm ' + g + ': đã gửi ' + sent + ' lời mời.');
  }
  return warned ? 'Facebook cảnh báo, đã dừng cả hôm nay — đã gửi ' + n + ' lời mời' : 'đã gửi ' + n + ' lời mời (hôm nay ' + c.day.n + '/' + cap + ')';
}
