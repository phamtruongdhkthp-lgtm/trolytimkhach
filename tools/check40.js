// Kiểm tra bản fix40: nhắn tin — chờ khi Messenger "Đang tải tin nhắn", cách 3 mở /messages/e2ee/t/<id>, biệt danh nhóm & khách không có nút Nhắn tin thì không thử lại
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), lines = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix40', html.includes('(bản 5.90 fix40)'));
ck('khách biệt danh: không tự nhắn tin (dmNeed45)', html.includes("!(typeof isNick40 === 'function' && isNick40(l.author)) && !l.dmAt"));
ck('lỗi chắc chắn -> không thử lại', html.includes('if (r.final) l.dmTries = 3;'));

// ---- mô phỏng postDMRaw ----
const s = lines.findIndex(l => l.startsWith('const DM_BOX_JS = ')), e = lines.findIndex((l, i) => i > s && l.startsWith('// Người này đã được nhắn tin'));
const code = lines.slice(s, e).join('\n');
const isNick40 = new Function(code.match(/const isNick40 = [^\n]+/)[0] + '; return isNick40;')();
ck('nhận ra biệt danh nhóm', isNick40('ExcellentParrot8989') && isNick40('WonderfulOlive3986') && isNick40('ZanyWallaby8823'));
ck('tên thật không bị coi là biệt danh', !isNick40('Quốc Duy') && !isNick40('Mỹ Hạnh') && !isNick40('Lê Bảo') && !isNick40('JohnSmith') && !isNick40('Tuan Anh 1990'));

function run(sc) {
  const navs = []; let page = '', diags = 0;
  const api = async (p, body) => {
    if (p === '/api/cdp/navigate') { navs.push(body); page = /e2ee/.test(body) ? 'e2ee' : /messages\/t\//.test(body) ? 'msg' : 'profile'; return { ok: true, state: '' }; }
    if (p === '/api/cdp/eval') {
      if (body.includes('Đóng đoạn chat')) return { ok: true, value: 0 };
      if (body.includes('Báo cáo biệt danh')) return { ok: true, value: sc.profileBtn };
      if (body.includes('data-tlk-dm') && body.includes('contenteditable')) return { ok: true, value: sc[page] };
      if (body.includes("document.querySelector('[data-tlk-dm]')")) return { ok: true, value: 'yes' };   // DM_TYPED_JS: chữ đã vào ô
      return { ok: true, value: 'no' };
    }
    return { ok: true };
  };
  const env = {
    PAGE_NORM: '', PICK_ROOT: '', api, sleep: async () => {}, sendStop: false, STOP_STATES: {}, loginFormVisible: async () => false,
    saveDiag: async () => 'C:\\diag' + (++diags) + '.html', profOf: () => ({ phone: '0935480817' }), dmText: () => 'Chào bạn', withPostLink: (t, u) => u + '\n\n' + t,
    msgUrl: l => 'https://www.facebook.com/messages/t/' + (l.profileUrl.match(/\/user\/(\d+)/) || [])[1], leadPostInfo549: () => ({}), lookupLink549: () => '', setPostUrl() {},
    leadLinkReason549: () => '', linkReasonText549: () => '', pinFill37: undefined, scanning: true, needWindow: async () => {}, addLog() {}, submitTyped: async () => 'ok', DM_SENT48_JS: () => ''
  };
  const fn = new Function(...Object.keys(env), code + '\nreturn postDMRaw;')(...Object.values(env));
  return fn({ author: sc.name, postUrl: 'https://www.facebook.com/groups/1/posts/2/', profileUrl: 'https://www.facebook.com/groups/1/user/61592628710149/' }, 'Chào bạn').then(r => ({ r, navs, diags }));
}
(async () => {
  let x = await run({ name: 'ExcellentParrot8989', msg: 'nobox', profileBtn: 'nick', profile: 'nobox', e2ee: 'nobox' });
  ck('biệt danh: báo rõ, không mở trang nào, không thử lại', x.r.final && /biệt danh/.test(x.r.err) && x.navs.length === 0, JSON.stringify(x.r));
  x = await run({ name: 'Mỹ Hạnh', msg: 'nobox', profileBtn: 'none', profile: 'nobox', e2ee: 'nobox' });
  ck('không có nút Nhắn tin + không mở được chat: báo khách không nhận tin, không thử lại', x.r.final && /không có nút "Nhắn tin"/.test(x.r.err), JSON.stringify(x.r));
  x = await run({ name: 'Quốc Duy', msg: 'loading', profileBtn: 'clicked', profile: 'loading', e2ee: 'ok' });
  ck('Messenger đang tải mãi: thử cách 3 mở /messages/e2ee/t/<id> và gửi được', x.r.ok && x.navs.some(u => u === 'https://www.facebook.com/messages/e2ee/t/61592628710149'), JSON.stringify(x));
  x = await run({ name: 'Quốc Duy', msg: 'loading', profileBtn: 'clicked', profile: 'loading', e2ee: 'loading' });
  ck('cả 3 cách đều đang tải: lỗi nói rõ từng bước, còn thử lại lượt sau, có 2 mẫu trang', !x.r.final && /trang tin nhắn: Messenger đang tải mãi/.test(x.r.err) && /đã bấm "Nhắn tin" nhưng Messenger đang tải mãi/.test(x.r.err) && /đoạn chat mã hóa/.test(x.r.err) && /diag1\.html và .*diag2\.html/.test(x.r.err), x.r.err);
  x = await run({ name: 'Lê Bảo', msg: 'ok', profileBtn: 'clicked', profile: 'nobox', e2ee: 'nobox' });
  ck('trang tin nhắn mở được ngay: gửi luôn, không đi cách khác', x.r.ok && x.navs.length === 1);
  x = await run({ name: 'Lê Bảo', msg: 'nobox', profileBtn: 'clicked', profile: 'ok', e2ee: 'nobox' });
  ck('cách 2 (trang cá nhân) vẫn chạy như cũ', x.r.ok && x.navs.length === 2);
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
