// Kiểm tra bản fix55: nút "＋ Thêm ngành" duy nhất + quét nhiều tài khoản (tick list, chia đều nhóm, nhóm chưa tham gia, không tự gửi)
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2], html = fs.readFileSync(path.join(dir, 'app.html'), 'utf8'), L = html.split('\n');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((m, i) => { try { new Function(m[1]); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
ck('nhật ký ghi bản fix55', html.includes('(bản 5.90 fix55)\\nXuất') && html.includes('(bản 5.90 fix55)\\nNgày'));
const fn = name => { const i = L.findIndex(l => l.startsWith('function ' + name + '(') || l.startsWith('async function ' + name + '(')); if (i < 0) return ''; let j = i + 1; while (j < L.length && !/^\}/.test(L[j])) j++; return L.slice(i, j + 1).join('\n'); };
// ---- 1) Thêm ngành
ck('Cài đặt: đã bỏ nút "Hồ sơ ngành mới", "Nhân bản", "Nhập từ file .txt" (không còn id cũ)', !/id="btnProfNew"|id="btnProfDup"|id="profImport"/.test(html) && !/\$\('btnProfNew'\)|\$\('btnProfDup'\)|\$\('profImport'\)/.test(html));
ck('Cài đặt: vẫn giữ Lưu ra file / Tải file mẫu / Xóa hồ sơ', /id="btnProfExport"/.test(html) && /id="btnProfTemplate"/.test(html) && /id="btnProfDel"/.test(html));
ck('Quét nhóm & khách: có nút "＋ Thêm ngành" (data-addprof55) ở cổng chọn ngành', fn('renderProfGate529').includes('data-addprof55="1">＋ Thêm ngành</button>'));
ck('chỉ có ĐÚNG 1 nút tạo ngành trong giao diện', (html.match(/data-addprof55="1"/g) || []).length === 1 && !/Hồ sơ ngành mới<\/button>/.test(html));
ck('bấm nút mở biểu mẫu đầy đủ (openProfNew)', html.includes("closest('[data-addprof55]'); if (b) openProfNew();"));
ck('biểu mẫu vẫn có "Nhập từ file .txt" bên trong', /id="pnImport"/.test(html) && html.includes("$('pnImport').onchange"));
ck('lưu xong vào luôn ngành mới', /setViewProfile\(id\);\n[^\n]*\n  try \{ showTab\('nhom'\); enterWs529\(id\); \}/.test(html));
// ---- 2) chia nhóm
const split = new Function(fn('splitGroups55') + '\nreturn splitGroups55;')();
const G = n => Array.from({ length: n }, (_, i) => ({ id: 'g' + i, name: 'N' + i }));
let o = split(G(24), ['A', 'B', 'C']);
ck('24 nhóm, 3 tài khoản: mỗi tài khoản 8 nhóm, không trùng', ['A', 'B', 'C'].every(a => o[a].length === 8) && new Set([...o.A, ...o.B, ...o.C].map(g => g.id)).size === 24);
o = split(G(7), ['A', 'B']);
ck('7 nhóm, 2 tài khoản: 4 + 3', [o.A.length, o.B.length].sort().join() === '3,4');
const g2 = G(6); g2[0].mem55 = { A: false }; g2[2].mem55 = { A: false }; g2[4].mem55 = { A: false, B: true };
o = split(g2, ['A', 'B']);
ck('nhóm A chưa tham gia -> giao cho B', ['g0', 'g2', 'g4'].every(id => o.B.some(g => g.id === id)) && !o.A.some(g => ['g0', 'g2', 'g4'].includes(g.id)), 'A=' + o.A.map(g => g.id) + ' B=' + o.B.map(g => g.id));
const g3 = G(2); g3[0].mem55 = { A: false, B: false };
o = split(g3, ['A', 'B']);
ck('không ai tham gia: vẫn giao (quét nhóm công khai)', o.A.length + o.B.length === 2);
o = split(G(5), ['A']);
ck('1 tài khoản: nhận hết, giữ thứ tự', o.A.map(g => g.id).join() === 'g0,g1,g2,g3,g4');
// ---- 3) không tự gửi ở nhóm chưa tham gia
const db = { groups: [{ name: 'Nhóm X', mem55: { main: false, B: true } }, { name: 'Nhóm Y' }] };
const nm = new Function('db', 'leadAcc', fn('notMember55') + '\nreturn notMember55;')(db, l => l.acc || 'main');
ck('khách ở nhóm tài khoản chưa tham gia: không tự gửi', nm({ group: 'Nhóm X', acc: 'main' }) === true);
ck('cùng nhóm, tài khoản đã tham gia: tự gửi bình thường', nm({ group: 'Nhóm X', acc: 'B' }) === false);
ck('chưa rõ thành viên: tự gửi bình thường (như cũ)', nm({ group: 'Nhóm Y' }) === false && nm({ group: 'Nhóm Z' }) === false);
ck('autoBase45 có chặn notMember55', fn('autoBase45').includes('!notMember55(l)'));
// ---- 4) đọc trạng thái thành viên trên trang nhóm
ck('quét nhóm: đọc "Đã tham gia" / "Tham gia nhóm" rồi ghi g.mem55[ACC]', html.includes("apiW(w, '/api/cdp/eval', MEM55_JS)") && html.includes('g.mem55[ACC] = now55'));
// ---- 5) chạy nhiều tài khoản
const sm = fn('startScanMulti55');
ck('startScanMulti55: bỏ tài khoản đang bận, chia cho tài khoản rảnh, khởi động lệch nhau', sm.includes('accs.filter(a => !busy(a))') && sm.includes('splitGroups55(groups, free)') && sm.includes('sleep(10000 + Math.random() * 10000)') && sm.includes('startScan44(used[k], parts[used[k]], pids, true)'));
ck('nút Quét trong ngành dùng danh sách tài khoản đã tick', html.includes('openPick44Scan({ acc: as55[0], prof: wsProf529, multi55: as55 })'));
ck('hộp Quét: nhiều tài khoản -> startScanMulti55', html.includes('startScanMulti55(cp44Multi55, gs,'));
ck('Telegram quet_nhom nhận danh sách tài khoản', html.includes("Array.isArray(a.tai_khoan) && a.tai_khoan.length > 1") && html.includes("(bản fix55) Quét nhóm & khách"));
// ---- 6) danh sách tick lưu theo ngành
const st = { settings: {} }; let saved = 0;
const env = { db: st, accounts41: () => [{ id: 'main' }, { id: 'A' }, { id: 'B' }], save: () => saved++, renderProfGate529: () => {}, addLog: () => {}, pfById: () => ({ name: 'Cloud' }), accName: x => x, scanAccOfProf535: () => 'main' };
const k = Object.keys(env);
const fns = new Function(...k, fn('scanAccs55') + '\n' + fn('setScanAccs55') + '\nreturn { scanAccs55, setScanAccs55 };')(...k.map(x => env[x]));
ck('chưa tick lần nào: lấy tài khoản quét cũ của ngành', fns.scanAccs55('p1').join() === 'main');
fns.setScanAccs55('p1', ['B', 'main']);
ck('tick B + main: lưu theo thứ tự danh mục, tài khoản đầu ghi vào đường cũ', fns.scanAccs55('p1').join() === 'main,B' && st.settings.scanAccByProf.p1 === 'main' && saved === 1);
env.accounts41 = () => [{ id: 'main' }, { id: 'A' }];
console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
