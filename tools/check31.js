// Kiểm tra bản fix31: quét chạy headless ở Chrome quét riêng (<mã>zscan), đăng bài / up giữ Chrome chính
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8');
const cdp = fs.readFileSync(path.join(dir, 'Cdp.cs'), 'utf8'), app = fs.readFileSync(path.join(dir, 'App.cs'), 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ /.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

const run = async (acc, headless) => {
  const calls = [];
  const f = new Function('ACC', 'db', 'calls', `
    const api = async (p, b, h) => { calls.push({ p, b, h: h || {} }); return { ok: true, profile: (h || {})['X-Profile'] }; };
    const showScanStatus = () => {};
    ${blk('scanSep31')}
    ${blk('scanProf31')}
    ${blk('hlMode')}
    ${blk('openBrowser')}
    return { scanProf31, hlMode, openBrowser };`)(acc, { settings: { scanHeadless: headless }, accounts: [{ id: 'ar916p7', proxy: '1.2.3.4:8080' }] }, calls);
  return { f, calls };
};
(async () => {
  {
    const { f, calls } = await run('main', true);
    ck('chạy ẩn: quét dùng Chrome quét riêng "mainzscan", chế độ headless', f.scanProf31() === 'mainzscan' && f.hlMode() === 'headless');
    await f.openBrowser(f.hlMode());
    ck('mở Chrome quét: gửi kèm X-Src31 để chép đăng nhập từ Chrome chính', calls[0].h['X-Profile'] === 'mainzscan' && calls[0].h['X-Src31'] === 'main' && calls[0].b === 'headless');
    await f.openBrowser('windowq', null, 'main');
    ck('đăng bài (mở Chrome chính tường minh): KHÔNG đổi sang Chrome quét', calls[1].h['X-Profile'] === 'main' && !calls[1].h['X-Src31']);
  }
  {
    const { f, calls } = await run('ar916p7', undefined);
    await f.openBrowser(f.hlMode());
    ck('tài khoản phụ: Chrome quét "ar916p7zscan", dùng proxy của tài khoản', calls[0].h['X-Profile'] === 'ar916p7zscan' && calls[0].h['X-Proxy'] === '1.2.3.4:8080' && calls[0].h['X-Src31'] === 'ar916p7');
  }
  {
    const { f, calls } = await run('main', false);
    await f.openBrowser(f.hlMode());
    ck('tắt chạy ẩn: quét dùng Chrome chính có giao diện như cũ', f.scanProf31() === 'main' && calls[0].h['X-Profile'] === 'main' && calls[0].b === 'window' && !calls[0].h['X-Src31']);
  }
  ck('lệnh quét mặc định (không ghi tài khoản) đi vào Chrome quét riêng', html.includes("? { 'X-Profile': scanProf31() } : {}"));
  ck('đăng bài vẫn gửi vào Chrome chính, cửa sổ đăng riêng', blk('postToMain590').includes("{ 'X-Profile': acct, 'X-Win': POST_WIN28 }"));
  ck('Chrome quét chưa đăng nhập: chép lại 1 lần trước khi nhờ anh đăng nhập', html.includes('if (scanSep31() && !resync31)'));
  ck('C#: chép cookie Facebook qua CDP, cần c_user, nạp lại trang', cdp.includes('public static string SyncLogin31') && cdp.includes('Network.setCookies') && cdp.includes('"c_user"'));
  ck('C#: chỉ chép khi đúng cặp <mã> -> <mã>zscan', app.includes('cdp.Profile == Cdp.SafeProfile(src31) + "zscan"'));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})();
