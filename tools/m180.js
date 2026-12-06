// ===== bản 5.90 fix180 (anh chốt 06/12): MỌI cài đặt tự lưu ngay khi đổi, kể cả đang gõ dở; nút 💾 Lưu cùng cỡ + cùng màu, bấm chỉ để thêm yên tâm =====
(() => { const st = document.createElement('style'); st.id = 'sv180css'; st.textContent =
  '.btn.sv180{height:36px!important;min-width:96px;padding:0 16px!important;font-size:13px!important;font-weight:600!important;border-radius:10px!important;background:var(--brand)!important;border-color:var(--brand)!important;color:var(--brand-ink)!important;justify-content:center;flex:0 0 auto!important;width:auto!important}' +
  '.sv180row{display:flex;align-items:center;gap:10px;margin-top:12px;flex-wrap:wrap}' +
  '.sv180st{font-size:12px;color:var(--muted)}.sv180st.ok{color:#14b8a6}.sv180st.dirty{color:#f59e0b}';
  document.head.appendChild(st); })();
// nút lưu sẵn có: đổi về một kiểu chung
const SV180_BTN = '#pnSave,#btnSaveSettings,#btnSaveAI,#tgSave41,#pin37Save,[data-postsave72],[data-bump71save],[data-bump72save],#khoSave542,#ti41Save,#ren73Ok,#btnSave,[data-clsave545],[data-sv180]';
// khung cài đặt chưa có nút lưu: thêm hàng "💾 Lưu + trạng thái"
const SV180_ADD = '#ti74Panel,#cmt39>div,#dm80>div,#rp126card,#tab-nhom .ws76card';
// khung có dòng trạng thái (tìm từ ô đang gõ ra ngoài)
const SV180_BOX = '[data-ed72wrap],[data-bump71panel],[data-bump72panel],#ti74Panel,#cmt39,#dm80,#rp126card,#up169card,#tab-nhom .ws76card,#tab-caidat,#tab-ai,#pin37Card';
const SV180_SKIP = new Set(['fSearch', 'cl73Q', 'cd170q', 'ov98q', 'compFind50', 'kwNew', 'chatInput', 'logTextArea', 'qaText', 'ag539Txt', 'w115kw']);
const SV180_SCAN = new Set(Object.keys(SCAN_FIELDS).concat(['sendGap', 'dmCap166', 'autoDaily', 'scanSchedTime']));
const SV180_DR = ['khoText542', 'pnNewGroups'].concat(Object.values(PN));   // ô soạn mới: giữ bản nháp
const sv180T = new Map();
let sv180Busy = false, sv180NoDr = 0;
const sv180Hm = () => { const d = new Date(); return [d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join(':'); };
function sv180St(el, txt, cls) {
  const box = el && el.closest && el.closest(SV180_BOX); if (!box) return;
  for (const s of box.querySelectorAll('.sv180st')) { if (s.closest(SV180_BOX) !== box) continue; s.textContent = txt; s.className = 'sv180st' + (cls ? ' ' + cls : ''); }
  box.dataset.sv180at = cls === 'ok' ? txt : '';
}
const sv180Ok = el => sv180St(el, '✓ Đã tự lưu lúc ' + sv180Hm(), 'ok');
// ô này có phải ô cài đặt cần tự lưu khi gõ không
function sv180Kind(el) {
  if (!el || !el.tagName) return '';
  const tx = el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|number|url|tel|email|time|)$/.test(el.type || ''));
  if (!tx) return '';
  const id = el.id || '';
  if (id && SV180_SKIP.has(id)) return '';
  if (SV180_DR.includes(id)) return 'draft';
  if (id && Object.prototype.hasOwnProperty.call(SET_FIELDS, id)) return 'set';
  if (el.closest('[data-ed72wrap]')) return 'post';
  if (el.closest('[data-bump71panel],[data-bump72panel]')) return 'bump';
  if (el.closest('#cmt39,#dm80') || id === 'rp126links') return 'self';   // đã tự lưu khi gõ từ trước
  if (el.closest('#ti32Body') && el.dataset.ti32f) return 'fire';
  if (el.closest('#rp126card') || el.closest('#up169card')) return 'fire';
  if (SV180_SCAN.has(id)) return 'fire';
  if (el.closest('#sheet96')) return 'fire';
  return '';
}
function sv180Key(el) {
  if (el.id) return '#' + CSS.escape(el.id);
  for (const a of el.attributes) if (a.name.startsWith('data-') && !/^data-(keep590|dr180)$/.test(a.name)) return '[' + a.name + '="' + CSS.escape(a.value) + '"]';
  return null;
}
// báo "đã đổi" cho trình lưu sẵn có của ô (giữ con trỏ nếu khung vẽ lại)
function sv180Fire(el) {
  const key = sv180Key(el), had = document.activeElement === el; let pos = null;
  try { pos = [el.selectionStart, el.selectionEnd]; } catch (e) { /* ô số */ }
  el.dispatchEvent(new Event('change', { bubbles: true }));
  if (had && key) setTimeout(() => { if (el.isConnected) return; const n = document.querySelector(key); if (!n || document.activeElement === n) return; n.focus(); try { if (pos && pos[0] != null) n.setSelectionRange(pos[0], pos[1]); } catch (e) { /* ô số */ } }, 0);
}
let sv180ReT = 0, sv180PostT = 0, sv180DrT = 0;
function sv180Post(now) {
  clearTimeout(sv180PostT);
  const go = () => { if (!editPost72) return; savePostCfg72(true).catch(e => console.error(e)); };
  if (now) { sv180PostT = 0; go(); } else sv180PostT = setTimeout(() => { sv180PostT = 0; go(); }, 2500);
}
function sv180Bump(p) {
  const is71 = p.matches('[data-bump71panel]'), id = is71 ? p.dataset.bump71panel : p.dataset.bump72panel, cfg = is71 ? bumpCfg71(id) : bumpCfg72(id);
  const get = f => { const el = p.querySelector('[data-bump7' + (is71 ? '1' : '2') + 'f="' + f + '"]'); return el ? String(el.value || '') : ''; };
  const h = parseInt(get('hours'), 10), m = parseInt(get('maxPerDay'), 10); if (h >= 1) cfg.hours = h; if (m >= 1) cfg.maxPerDay = m;
  const f = normT590(get('from')), t = normT590(get('to')); if (f) cfg.from = f; if (t) cfg.to = t;
  const c = get('texts').split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (c.length) cfg.comments = c;
  save();
}
function sv180Commit(el, flush) {
  if (!el || !el.isConnected) return;
  const k = sv180Kind(el), id = el.id || '';
  if (k === 'set') { const f = SET_FIELDS[id]; fieldObj(f)[f] = el.value.trim(); save(); clearTimeout(sv180ReT); sv180ReT = setTimeout(() => { try { rescoreAll(); save(); updateCount(); } catch (e) { console.error(e); } }, flush ? 0 : 3000); return sv180Ok(el); }
  if (k === 'draft') { if (id === 'khoText542' && editKho542) return; const u = keep590(); u.dr180 = u.dr180 || {}; u.dr180[id] = el.value; clearTimeout(sv180DrT); sv180DrT = setTimeout(save, flush ? 0 : 600); return; }
  if (k === 'post') return sv180Post(flush);
  if (k === 'bump') { const p = el.closest('[data-bump71panel],[data-bump72panel]'); sv180Bump(p); return sv180Ok(el); }
  if (k === 'self') return sv180Ok(el);
  if (k === 'fire') { if (el.classList.contains('t590') && normT590(el.value) === null) { if (flush) toast('Ô giờ chưa đúng dạng (vd 8, 830, 21:30) — giữ giờ cũ.'); return; } sv180Fire(el); return sv180Ok(el); }
}
function sv180Flush(box, noPost) {
  for (const [el, t] of [...sv180T]) { if (box && !box.contains(el)) continue; clearTimeout(t); sv180T.delete(el); sv180Commit(el, true); }
  if (noPost) { clearTimeout(sv180PostT); sv180PostT = 0; } else if (sv180PostT && (!box || box.closest('[data-ed72wrap]') || box.querySelector('[data-ed72wrap]'))) { sv180Post(true); }
}
document.addEventListener('input', e => {
  const el = e.target, k = sv180Kind(el); if (!k) return;
  if (k !== 'draft') sv180St(el, '● Đang lưu…', 'dirty');
  clearTimeout(sv180T.get(el)); sv180T.set(el, setTimeout(() => { sv180T.delete(el); sv180Commit(el); }, k === 'draft' ? 400 : 700));
}, true);
// khung sửa cài đặt đăng: tick / chọn cũng tự lưu
document.addEventListener('change', e => {
  const el = e.target; if (!el || !el.closest || !el.closest('[data-ed72wrap]')) return;
  if (el.tagName === 'SELECT' || (el.tagName === 'INPUT' && /^(checkbox|radio)$/.test(el.type))) { sv180St(el, '● Đang lưu…', 'dirty'); sv180Post(); }
}, true);
// bấm bất kỳ nút lưu nào: ghi ngay mọi ô đang gõ dở trước
document.addEventListener('click', e => {
  const b = e.target && e.target.closest && e.target.closest('.sv180'); if (!b) return;
  sv180Flush(b.closest(SV180_BOX) || null, b.matches('[data-postsave72]'));
  if (b.dataset.sv180 !== undefined) { e.preventDefault(); save(); sv180St(b, '✓ Đã lưu lúc ' + sv180Hm(), 'ok'); toast('Đã lưu. (Cài đặt ở đây vẫn tự lưu ngay khi anh đổi.)'); }
  if (b.id === 'khoSave542' || b.id === 'pnSave') sv180NoDr = Date.now();
  if (b.id === 'khoSave542' || b.id === 'pnSave') setTimeout(() => { const u = keep590(); u.dr180 = u.dr180 || {}; let ch = false;
    for (const id of SV180_DR) { const el = $(id); const gone = !el || !el.isConnected || el.offsetParent === null || !el.value; if (gone && u.dr180[id]) { delete u.dr180[id]; ch = true; } }
    if (ch) save(); }, 900);
}, true);
// mã bot / mã PIN: tự lưu khi đã gõ đủ đúng dạng
let sv180SecT = 0;
document.addEventListener('input', e => {
  const el = e.target; if (!el || (el.id !== 'tgToken41' && el.id !== 'pin37Val')) return; clearTimeout(sv180SecT);
  const v = String(el.value || '').trim();
  if (el.id === 'tgToken41') { if (!/^\d{5,}:[\w-]{30,}$/.test(v)) { sv180St(el, '● Đang gõ — đủ mã là tự lưu', 'dirty'); return; } sv180SecT = setTimeout(() => { const b = $('tgSave41'); if (b && $('tgToken41') && $('tgToken41').value.trim() === v) b.click(); }, 900); return; }
  if (!/^\d{4,8}$/.test(v)) { sv180St(el, '● Đang gõ — đủ 4–8 số là tự lưu', 'dirty'); return; }
  sv180St(el, '● Sắp tự lưu…', 'dirty');
  sv180SecT = setTimeout(() => { const b = $('pin37Save'), x = $('pin37Val'); if (b && x && x.value.trim() === v) { b.click(); sv180St(b, '✓ Đã tự lưu mã PIN lúc ' + sv180Hm(), 'ok'); } }, v.length === 6 ? 1500 : 5000);
}, true);
// vẽ nút / dòng trạng thái / bản nháp khi khung hiện ra
function sv180Paint() {
  sv180Busy = false;
  for (const b of document.querySelectorAll(SV180_BTN)) {
    if (!b.classList.contains('sv180')) { b.classList.add('btn', 'pri', 'sv180'); b.classList.remove('sm', 'del'); }
    if (!b.disabled && !/^💾/.test(b.textContent.trim()) && /Lưu/.test(b.textContent)) b.textContent = '💾 ' + b.textContent.trim();
    if ((b.matches('[data-postsave72],[data-bump71save],[data-bump72save],#btnSaveSettings')) && !(b.nextElementSibling && b.nextElementSibling.classList.contains('sv180st')) && !(b.parentElement && b.parentElement.querySelector('.sv180st'))) b.insertAdjacentHTML('afterend', '<span class="sv180st">Tự lưu khi anh đổi</span>');
  }
  for (const box of document.querySelectorAll(SV180_ADD)) {
    if (box.querySelector('.sv180') || !box.querySelector('input,textarea,select')) continue;
    const bx = box.closest(SV180_BOX), at = bx && bx.dataset.sv180at;
    box.insertAdjacentHTML('beforeend', '<div class="sv180row"><button type="button" class="btn pri sv180" data-sv180>💾 Lưu</button><span class="sv180st' + (at ? ' ok' : '') + '">' + (at || 'Tự lưu khi anh đổi') + '</span></div>');
  }
  const dr = keep590().dr180 || {};
  for (const id of SV180_DR) { const el = $(id); if (!el || el.dataset.dr180 || Date.now() - sv180NoDr < 2500) continue; el.dataset.dr180 = '1'; if (id === 'khoText542' && editKho542) continue; if (dr[id] && !el.value) { el.value = dr[id]; el.dispatchEvent(new Event('input', { bubbles: true })); } }
}
function sv180Init() { sv180Paint(); if (typeof MutationObserver === 'function') new MutationObserver(() => { if (sv180Busy) return; sv180Busy = true; requestAnimationFrame(sv180Paint); }).observe(document.body, { childList: true, subtree: true }); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sv180Init); else setTimeout(sv180Init, 0);
