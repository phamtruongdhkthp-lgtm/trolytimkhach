// fix126: các đoạn JS trang mới cho "Đăng lại từ trang cá nhân" (dùng chung cho patch126 + thử thật)
'use strict';
const OWNER = String.raw`(() => { const NL = String.fromCharCode(10);
  const t0 = (document.title || '').split(' | ')[0].replace(/^[(][0-9+]+[)]/, '').trim();
  const owner = ((document.querySelector('[role="main"] h1') || document.querySelector('h1') || {}).innerText || '').split(NL)[0].trim() || (t0 && !/^facebook$/i.test(t0) ? t0 : '');
  return JSON.stringify({ owner, n: document.querySelectorAll('[role="main"] div[aria-posinset]').length }); })()`;
// tìm bài thứ __K__ (cuộn tới khi Facebook nạp), đưa chữ giờ đăng vào giữa màn hình, trả tọa độ để rê chuột thật
const SEEK = String.raw`(async () => { const NL = String.fromCharCode(10), wait = ms => new Promise(r => setTimeout(r, ms));
  const k = '__K__'; let p = null;
  for (let i = 0; i < 12; i++) { p = document.querySelector('[role="main"] div[aria-posinset="' + k + '"]'); if (p && p.querySelector('h2, h3, h4, strong, a[href]')) break; p = null; window.scrollBy(0, Math.round(innerHeight * 0.8)); await wait(1300); }
  if (!p) return JSON.stringify({ end: 1 });
  const LINK = /[/]posts[/]|[/]permalink[/]|story_fbid=|[/]videos[/]|pfbid|[/]reel[/]/;
  const hEl = p.querySelector('h2, h3, h4') || p.querySelector('strong');
  const head = ((hEl && hEl.innerText) || '').split(NL).join(' ').replace(/[ ]+/g, ' ').trim();
  const L = [...p.querySelectorAll('a[href]')].find(a => LINK.test(a.href) && !/comment_id=/.test(a.href));
  const tl = [...p.querySelectorAll('a[href]')].find(a => /^[?]__cft__|^#$/.test(a.getAttribute('href') || ''));
  let x = null, y = null;
  if (tl) { tl.scrollIntoView({ block: 'center' }); await wait(800); const r = tl.getBoundingClientRect(); if (r.width > 0 && r.height > 0) { x = Math.round(r.x + r.width / 2); y = Math.round(r.y + r.height / 2); } }
  return JSON.stringify({ head: head.slice(0, 200), url: L ? L.href : '', x, y, shared: /đã chia sẻ|shared a |shared an |shared this|đã chia sẻ một/i.test(head) }); })()`;
// sau khi rê chuột: Facebook điền link bài vào chữ giờ + hiện ô ngày giờ đầy đủ
const HOVER = String.raw`(() => { const p = document.querySelector('[role="main"] div[aria-posinset="__K__"]'); if (!p) return '{}';
  const LINK = /[/]posts[/]|[/]permalink[/]|story_fbid=|[/]videos[/]|pfbid|[/]reel[/]/;
  const L = [...p.querySelectorAll('a[href]')].find(a => LINK.test(a.href) && !/comment_id=/.test(a.href));
  const tip = [...document.querySelectorAll('[role="tooltip"]')].map(x => x.innerText || '').join(' ').replace(/[ ]+/g, ' ').trim();
  return JSON.stringify({ url: L ? L.href : '', tip: tip.slice(0, 120) }); })()`;
// link sạch: bỏ đuôi theo dõi __cft__ / __tn__ (giữ story_fbid / id của permalink.php)
const CLEAN = u => { u = String(u || ''); if (!u) return ''; try { const x = new URL(u); [...x.searchParams.keys()].filter(k => /^__/.test(k)).forEach(k => x.searchParams.delete(k)); return x.toString().replace(/[?]$/, ''); } catch (e) { return u; } };
module.exports = { OWNER, SEEK, HOVER, CLEAN };
