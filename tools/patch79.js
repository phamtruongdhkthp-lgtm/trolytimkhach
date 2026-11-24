// fix79 (anh chốt 06/11 "Làm 1 + 2 + 3 + 5"): Quét UID nhanh hơn cho nhóm đông
// 1 chờ thông minh (thấy người mới là cuộn tiếp) · 2 trang nhẹ (không tải ảnh, ẩn hàng đã đọc) ·
// 3 đọc UID từ dữ liệu Facebook gửi về khi cuộn · 5 gọi thẳng trang kế tiếp của danh sách (không cuộn), lỗi thì quay về cuộn.
'use strict';
const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const cut = (a, b, repl) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); if (i < 0 || j < 0 || s.indexOf(a, i + 1) >= 0) throw new Error('không cắt được: ' + a.slice(0, 60)); s = s.slice(0, i) + repl + s.slice(j); };

const JS = String.raw`// bản 5.90 fix79: (3) móc vào yêu cầu tải danh sách thành viên của chính trang — đọc UID từ dữ liệu trả về, nhớ yêu cầu để (5) gọi thẳng trang kế tiếp
const UID79_HOOK_JS = ${'`'}(() => { if (window.__h79) return 'ok'; window.__h79 = 1;
  const S = window.__u78 = window.__u78 || new Set(); window.__pend79 = window.__pend79 || [];
  const walk = (o, best, d) => { if (!o || typeof o !== 'object' || d > 40) return; if (Array.isArray(o)) { for (const x of o) walk(x, best, d + 1); return; }
    if (Array.isArray(o.edges) && o.page_info) { const ids = o.edges.map(e => e && e.node && e.node.id).filter(id => typeof id === 'string' && /^[0-9]{5,}$/.test(id)); if (ids.length && ids.length >= best.n) { best.n = ids.length; best.ids = ids; best.pi = o.page_info; } }
    for (const k in o) walk(o[k], best, d + 1); };
  window.__parse79 = txt => { const best = { n: 0, ids: [], pi: null }; let err = '';
    for (const line of String(txt || '').replace(/^for \\(;;\\);/, '').split('\\n')) { const t = line.trim(); if (!t || t[0] !== '{') continue; let j = null; try { j = JSON.parse(t); } catch (e) { continue; }
      if (j.errors && j.errors.length) err = String(j.errors[0].message || j.errors[0].summary || 'lỗi'); if (j.error) err = String(j.errorSummary || j.error); walk(j.data || j, best, 0); }
    const add = []; for (const id of best.ids) if (!S.has(id)) { S.add(id); add.push(id); }
    return { add, pi: best.pi, err, n: best.n }; };
  const isQ = (u, body) => { if (!String(u || '').includes('/api/graphql') ||typeof body !== 'string') return false; const p = new URLSearchParams(body); return /Members/i.test(p.get('fb_api_req_friendly_name') || '') && /"cursor"/.test(p.get('variables') || ''); };
  const X = XMLHttpRequest.prototype, oO = X.open, oS = X.send, oH = X.setRequestHeader;
  X.open = function (m, u) { this.__u79 = u; this.__hd79 = {}; return oO.apply(this, arguments); };
  X.setRequestHeader = function (k, v) { try { this.__hd79[k] = v; } catch (e) {} return oH.apply(this, arguments); };
  X.send = function (body) { try { if (isQ(this.__u79, body)) { const me = this; window.__q79 = { url: String(this.__u79), body: body, hd: this.__hd79 || {} };
    this.addEventListener('load', () => { try { const r = window.__parse79(me.responseText); window.__pend79.push(...r.add); if (r.pi) window.__pi79 = r.pi; } catch (e) {} }); } } catch (e) {} return oS.apply(this, arguments); };
  return 'ok'; })()${'`'};
// (1)(2)(3) đọc UID trên trang + UID từ dữ liệu trả về; ẩn hàng đã đọc (giữ 40 hàng cuối) cho trang luôn nhẹ; scroll = cuộn xuống cuối
const UID79_SCAN_JS = scroll => ${'`'}(() => { const S = window.__u78 = window.__u78 || new Set(), out = (window.__pend79 || []).splice(0), rows = window.__rows79 = window.__rows79 || [];
  for (const a of document.querySelectorAll('a[href*="/user/"]:not([data-u79]),a[href*="profile.php?id="]:not([data-u79])')) {
    const h = a.href || '', m = h.match(/\\/groups\\/[^/]+\\/user\\/(\\d{5,})/) || h.match(/profile\\.php\\?id=(\\d{5,})/); a.dataset.u79 = '1'; if (!m) continue;
    if (!S.has(m[1])) { S.add(m[1]); out.push(m[1]); }
    let row = a, ok = false; for (let i = 0; i < 10 && row.parentElement; i++) { const p = row.parentElement; if (p.childElementCount >= 4) { ok = true; break; } row = p; }
    if (ok && !rows.includes(row)) rows.push(row);
  }
  while (rows.length > 40) { const r = rows.shift(); try { const ids = new Set([...r.querySelectorAll('a[href*="/user/"],a[href*="profile.php?id="]')].map(x => (x.href.match(/(\\d{5,})/) || [])[1])); if (ids.size <= 1 && r.getBoundingClientRect().height < 220) r.style.display = 'none'; } catch (e) {} }
  const t = ((document.querySelector('[role="main"]') || document.body).innerText || '').slice(0, 6000);
  const mm = t.match(/(?:Thành viên|Members)\\s*[·•]\\s*([\\d.,]+)/i);
  const name = (document.title || '').replace(/^\\(\\d+\\)\\s*/, '').replace(/\\s*\\|\\s*Facebook\\s*$/i, '').replace(/^(?:Thành viên|Members)\\s*[|·•-]\\s*/i, '').trim();
  ${'$'}{scroll ? "window.scrollTo(0, document.documentElement.scrollHeight);" : ""}
  const pi = window.__pi79; return JSON.stringify({ add: out, total: mm ? parseInt(mm[1].replace(/[.,]/g, ''), 10) || 0 : 0, name, q: !!(window.__q79 && pi && pi.has_next_page && pi.end_cursor) }); })()${'`'};
// (5) gọi thẳng trang kế tiếp của danh sách bằng chính yêu cầu trang vừa gửi (đổi con trỏ), không cuộn
const UID79_API_JS = ${'`'}(async () => { const q = window.__q79, pi = window.__pi79;
  if (!q || !pi) return JSON.stringify({ state: 'noq' }); if (!pi.has_next_page || !pi.end_cursor) return JSON.stringify({ state: 'end' });
  const p = new URLSearchParams(q.body); let v = {}; try { v = JSON.parse(p.get('variables') || '{}'); } catch (e) {}
  v.cursor = pi.end_cursor; if (window.__cnt79 && typeof v.count === 'number') v.count = window.__cnt79; p.set('variables', JSON.stringify(v));
  const hd = Object.assign({}, q.hd || {}); hd['Content-Type'] = 'application/x-www-form-urlencoded';
  let txt = '';
  try { const r = await fetch(q.url, { method: 'POST', body: p.toString(), headers: hd, credentials: 'include' }); txt = await r.text(); if (!r.ok) return JSON.stringify({ state: 'err', err: 'HTTP ' + r.status }); }
  catch (e) { return JSON.stringify({ state: 'err', err: String((e && e.message) || e) }); }
  const r = window.__parse79(txt);
  if (!r.n) return JSON.stringify({ state: 'err', err: r.err || ('không có dữ liệu' + (/checkpoint|login/i.test(txt.slice(0, 3000)) ? ' (Facebook đòi xác minh / đăng nhập)' : '')) });
  if (r.pi) window.__pi79 = r.pi; return JSON.stringify({ state: 'ok', add: r.add, n: r.n, next: !!(r.pi && r.pi.has_next_page && r.pi.end_cursor) }); })()${'`'};
const UID79_WARN = /rate limit|rate_limit|tạm thời|bị chặn|blocked|too many|quá nhiều|spam/i;
async function tabNoImg79(acct, tab) { try { const r = await tabApi71(acct, '/api/cdp/tabnoimg79', tab); return !!(r && r.ok); } catch (e) { return false; } }
`;
cut("const UID78_JS = `", "const uid78Progs = {};", JS);

const GROUP = String.raw`async function uid78Group(acct, g, K) {   // bản 5.90 fix79: nhanh hơn (chờ thông minh, trang nhẹ, đọc dữ liệu trả về, gọi thẳng trang kế tiếp)
  const c = ti32().uid, cap = Math.max(0, +c.max || 0), all = [], seenAll = new Set();
  let file = '', path = '', name = g, total = 0, saved = 0, mode = 'scroll', apiOff = false, apiFail = 0, pages = 0, said = false;
  const take = list => { let nw = 0; for (const u of list || []) if (!seenAll.has(u)) { seenAll.add(u); all.push(u); nw++; } return nw; };
  const show = () => uid78P(acct, { n: all.length, total: cap ? Math.min(cap, total || cap) : total, msg: (mode === 'api' ? '⚡ ' : '') + String(name).slice(0, 40) + ': ' + all.length + (total ? '/' + total : '') + ' UID' });
  const guard = async tab => { const gd = await tabEval71(acct, tab, BUMP_GUARD_JS).catch(() => ''); if (gd === 'checkpoint') throw new Error('Facebook yêu cầu xác minh tài khoản — tool dừng, anh tự xử lý'); if (gd === 'login') throw new Error('Chrome của tài khoản đã mất đăng nhập Facebook'); };
  await ti32Tab(acct, 'https://www.facebook.com/groups/' + g + '/members', async tab => {
    const noimg = await tabNoImg79(acct, tab);
    await tabEval71(acct, tab, UID79_HOOK_JS).catch(() => '');
    let idle = 0;
    for (let i = 0; i < 40000 && idle < 10; i++) {
      await ti50Hold(K); if (ti49S(K)) break;
      if (i && i % 25 === 0) { await guard(tab); await tabEval71(acct, tab, UID79_HOOK_JS).catch(() => ''); }
      if (!file && name !== g || (!file && i > 2)) file = 'UID_' + String(name).replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 60) + '_' + g + '_' + uid78Stamp() + '.txt';
      if (mode === 'api') {
        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, UID79_API_JS) || 'null'); } catch (e) { r = { state: 'err', err: e.message }; }
        if (r && r.state === 'ok') {
          apiFail = 0; pages++; take(r.add); show();
          if (!r.next) { addLog('tienich', 'Quét UID (' + accName(acct) + '): nhóm ' + name + ' — Facebook báo đã hết danh sách.'); break; }
          await ti32Sleep(500, 1100); if (pages % 40 === 0) await ti32Sleep(4000, 8000);
        } else if (r && r.state === 'end') break;
        else if (r && r.state === 'noq') mode = 'scroll';
        else {
          const err = String((r && r.err) || 'lỗi');
          if (/xác minh|đăng nhập/.test(err)) await guard(tab);
          if (pages === 0 && (await tabEval71(acct, tab, 'String(window.__cnt79 || "")').catch(() => ''))) { await tabEval71(acct, tab, 'window.__cnt79 = 0; "ok"').catch(() => {}); continue; }   // không nhận lấy nhiều 1 lần -> lấy như trang
          if (UID79_WARN.test(err)) { const m = 'Quét UID: Facebook cảnh báo "' + err.slice(0, 140) + '" — tài khoản ' + accName(acct) + ' DỪNG quét UID để giữ an toàn.'; addLog('loi', m); try { tgNotify('alert', m); } catch (e) {} if (file && all.length) { await uid78Save(file, all).catch(() => {}); addLog('tienich', 'Quét UID: đã ghi ' + all.length + ' UID lấy được của nhóm ' + name + ' vào ' + file + '.'); } throw new Error('Facebook cảnh báo: ' + err.slice(0, 140)); }
          if (++apiFail >= 3) { apiOff = true; mode = 'scroll'; addLog('tienich', 'Quét UID (' + accName(acct) + '): nhóm ' + name + ' — gọi thẳng không được (' + err.slice(0, 100) + '), chuyển sang cuộn trang.'); }
          await ti32Sleep(2000, 4000);
        }
      } else {
        let r = null; try { r = JSON.parse(await tabEval71(acct, tab, UID79_SCAN_JS(true)) || 'null'); } catch (e) { r = null; }
        if (!r) { idle++; await ti32Sleep(1500, 2500); continue; }
        if (r.name && name === g) name = r.name; if (r.total) total = r.total;
        let nw = take(r.add);
        // (1) chờ thông minh: kiểm tra mỗi ~0,4 giây, thấy người mới là đi tiếp; chờ tối đa ~4 giây (đang không thấy ai thì ~6 giây)
        const until = Date.now() + (idle ? 6000 : 4000);
        while (!nw && Date.now() < until && !ti49S(K)) { await sleep(350 + Math.random() * 150); let r2 = null; try { r2 = JSON.parse(await tabEval71(acct, tab, UID79_SCAN_JS(false)) || 'null'); } catch (e) { r2 = null; } if (r2) { nw += take(r2.add); r.q = r.q || r2.q; } }
        idle = nw ? 0 : idle + 1; show();
        if (!apiOff && r.q) { mode = 'api'; if (!said) { said = true; addLog('tienich', 'Quét UID (' + accName(acct) + '): nhóm ' + name + ' — đọc thẳng danh sách (nhanh)' + (noimg ? ', không tải ảnh' : '') + '.'); } await tabEval71(acct, tab, 'window.__cnt79 = 50; "ok"').catch(() => {}); }
        else if (nw) await ti32Sleep(300, 700);
      }
      if (cap && all.length >= cap) break;
      if (file && all.length - saved >= 300) { path = await uid78Save(file, all); saved = all.length; }
    }
    if (!all.length) { const d = await tabDiag72(acct, tab); throw new Error('không thấy thành viên nào (tài khoản chưa vào nhóm, hoặc nhóm ẩn danh sách thành viên)' + (d ? '. Mẫu trang: ' + d : '')); }
  }, { park: true });
  if (!file) file = 'UID_' + String(name).replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 60) + '_' + g + '_' + uid78Stamp() + '.txt';
  const list = cap ? all.slice(0, cap) : all;
  path = await uid78Save(file, list);
  c.last[g] = { name, n: list.length, total, path, file, at: Date.now(), by: acct }; save();
  return { name, n: list.length, total, path };
}
`;
cut("async function uid78Group(acct, g, K) {", "async function uid78Acct(", GROUP);
rep("        if (/xác minh|mất đăng nhập/.test(e.message)) throw e;", "        if (/xác minh|mất đăng nhập|Facebook cảnh báo/.test(e.message)) throw e;");
rep("Tool vào trang <b>Thành viên</b> của từng nhóm (chạy lặng ngoài màn hình), cuộn tới khi Facebook không tải thêm ai, lấy UID số của từng thành viên.",
  "Tool vào trang <b>Thành viên</b> của từng nhóm (chạy lặng ngoài màn hình, không tải ảnh), cuộn 1 lần để bắt được yêu cầu tải danh sách rồi <b>gọi thẳng các trang kế tiếp</b> (nhanh, thanh tiến trình có ⚡); gọi thẳng không được thì tự quay về cuộn trang (chờ thông minh, ẩn hàng đã đọc cho trang nhẹ). Facebook cảnh báo giới hạn thì tài khoản đó dừng quét UID.");
fs.writeFileSync(f, s);
console.log('ok');
