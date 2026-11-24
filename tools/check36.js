// Kiểm tra bản fix36: trợ lý nói chuyện như người — hội thoại nhiều lượt mô phỏng (não giả trả lời theo kịch bản)
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// ---- tĩnh ----
ck('não vẫn là Sol 6.1 (callBrain)', /await callBrain\(\[\{ role: 'system', content: sys \}/.test(blk('agentBrain35')));
ck('lời dặn: nói như người thật, không nhắc lệnh / dấu "/"', /MỘT NGƯỜI TRỢ LÝ THẬT/.test(blk('agentBrain35')) && /KHÔNG BAO GIỜ nhắc tên lệnh/.test(blk('agentBrain35')));
ck('lời chào /help và lúc ghép nối không liệt kê lệnh', !/\/trangthai|\/khach|\/quet/.test(lines.find(l => l.includes("if (/^\\/(start|help|trogiup)/.test(q))")) || 'x') && !/\/trangthai/.test(blk('tgPoll41')));
ck('thông báo tự động đi qua giọng trợ lý + vào lịch sử', /chatPush\('sol', voice36\(kind, text\), 'tg'\)/.test(html));
ck('bản đồ tool không còn "chờ anh bấm Đồng ý" cho mọi việc', !/Mọi việc làm thay anh đều chờ anh bấm Đồng ý/.test(blk('TOOL_GUIDE42')));

// ---- mô phỏng ----
const start = lines.findIndex(l => l.includes('Bản 5.90 fix35 (anh chốt 2026-11-02): AGENT HIỂU TOÀN BỘ TOOL'));
let end = start; while (end < lines.length && !lines[end].includes('</script>') && !lines[end].includes('Bản 5.90 fix37 (anh chốt')) end++;
const block = blk('runPlan41') + '\n' + lines.slice(start, end).join('\n');
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const normT590 = s => { const m = String(s || '').trim().match(/^(\d{1,2})(?::?(\d{2}))?$/); if (!m || +m[1] > 23) return null; return String(+m[1]).padStart(2, '0') + ':' + (m[2] || '00'); };
const chat = [], scans = [], toggles = [];
let script = [], brainCalls = 0, lastSys = '';
const db = { settings: { sendGap: '7' }, groups: [{ id: 'g1', name: 'Thuê VPS', slug: 'thuevps', url: 'https://www.facebook.com/groups/thuevps' }, { id: 'g2', name: 'Rao vặt', slug: 'raovat', url: 'https://www.facebook.com/groups/raovat' }],
  clusters: [{ id: 'c1', name: 'Cloud/VPS', prof: 'p1', gids: ['g1', 'g2'] }], posts: [{ id: 'P1', text: 'Hosting giá rẻ' }], postCfg72: {}, upCfg73: {}, postRuns72: [], chat };
const accts = [{ id: 'main', name: 'Phạm Trường' }, { id: 'a2', name: 'Lê Hạnh' }];
const profs = [{ id: 'p1', name: 'Cloud Server / VPS' }];
const ti = { acct: 'main', nuoi: {}, reply: {}, harvest: {}, grp: { found: [] }, friend: { day: {} } };
const CMD41 = { trang_thai: { mo_ta: 'Báo tình trạng', run: async () => 'Tool rảnh' }, tao_chien_dich: { mo_ta: 'cũ', run: async () => 'cũ' } };
const env = {
  db, CMD41, norm, normT590, uid: () => 'u' + Math.random().toString(36).slice(2), uidShort: () => Math.random().toString(36).slice(2, 8), plans41: {},
  accounts41: () => accts, accName: id => (accts.find(a => a.id === id) || {}).name || id, profiles: () => profs, pfShort: p => (p.name || '').split('/')[0].trim(), pfById: () => profs[0], accProf44: () => 'p1',
  clusters44: () => db.clusters, grp44: id => db.groups.find(g => g.id === id), findGroups41: n => db.groups.filter(g => n.some(x => norm(g.name).includes(norm(String(x))))), addGroupsFromText() {},
  posts41: () => db.posts, postCfg72: id => db.postCfg72[id], postCfgs72: () => db.postCfg72, postRuns72: () => db.postRuns72, postTitle72: p => p.text, P41: () => ({ from: '08:00', to: '20:00', gap: 30, gapTo: 30, daily: 10 }),
  postToggle72: async (id, on) => { toggles.push([id, on]); if (db.postCfg72[id]) db.postCfg72[id].on = on; if (on) db.postRuns72.push({ postId: id, status: 'pending' }); },
  upCfg73: id => (db.upCfg73[id] = db.upCfg73[id] || { windows: [] }), upWinNew73: (f, t, m) => ({ from: f, to: t, max: m }), UP73_MAX: 5, upWinOk73: w => !!w.from, upWinMax73: w => w.max, upToggle73: async () => {},
  schedPick28: () => ({ groups: [db.groups[0]], pids: [] }), schedAt28: (t, d) => Date.now() + 3600e3 * (d + 1), updSchedInfo560() {}, hhmm: () => '09:00', save() {}, addLog() {}, renderClusters44() {}, renderGroups() {}, renderTi32() {},
  scanning: false, sending: false, laneInfoOf44: () => null, accBusy44: () => false, startScan44: async (acc, g) => { scans.push(acc + ':' + g.map(x => x.id).join(',')); },
  activeAccts590: new Map(), upAccts590: new Map(), ti32Busy: new Set(), ti32: () => ti, ti32Stop: false, ti32Run() {}, ti32GroupSlugs: () => [],
  ti32Nuoi() {}, ti32Reply() {}, ti32Harvest() {}, ti32FindJoin() {}, ti32JoinLinks() {}, ti32Friend() {},
  autoFlag: () => false, $: () => null, lastSrc41: 'tg', agentCtxSlim563: () => ({}), agentCtx41: () => ({ khach_cho_duyet: { S: 2, A: 3, B: 0 } }),
  chat41: () => chat, TOOL_GUIDE42: 'HƯỚNG DẪN', pf: () => ({ name: 'x' }), callEasy: async () => 'câu viết',
  callBrain: async msgs => { brainCalls++; lastSys = msgs[0].content; const r = script.shift(); return typeof r === 'string' ? r : JSON.stringify(r || {}); },
  parseJ41: t => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)),
  chatPush: (who, text, src, btns) => { const m = { who, text, btns }; chat.push(m); return m; }
};
const api = new Function(...Object.keys(env), block + '\nreturn { agentBrain35, isYes36, isNo36, voice36, note36, get pend() { return pend36; } };')(...Object.values(env));
const me = async (text, ...brain) => { script = brain; chat.push({ who: 'me', text }); await api.agentBrain35(text, 'tg'); return chat[chat.length - 1]; };
const DANG = { lenh: 'dang_bai', tham_so: { bai: 1, cum: ['Cloud/VPS'], tai_khoan: 'Lê Hạnh', gio_tu: '08:00', gio_den: '21:00' }, mo_ta: 'Đăng bài Hosting lên cụm Cloud/VPS bằng Lê Hạnh, 8h–21h' };

(async () => {
  // nhận diện "ok" / "thôi"
  ck('hiểu đồng ý: ừ, ok em, làm đi, dạ được, oke luôn, đồng ý', ['ừ', 'ok em', 'làm đi', 'dạ được', 'oke luôn', 'đồng ý'].every(api.isYes36));
  ck('hiểu từ chối: thôi, thôi để mai, không cần đâu, hủy đi, khỏi', ['thôi', 'thôi để mai', 'không cần đâu', 'hủy đi', 'khỏi'].every(api.isNo36));
  ck('"ok nhưng 9h", "đổi sang 9h" không bị coi là đồng ý / từ chối', !api.isYes36('ok nhưng 9h') && !api.isNo36('ok nhưng 9h') && !api.isYes36('đổi sang 9h'));
  ck('"không làm" là từ chối, không phải đồng ý', api.isNo36('không làm') && !api.isYes36('không làm'));

  let m = await me('chào em, hôm nay thế nào', { tra_loi: 'Dạ em chào anh, hôm nay mọi thứ vẫn chạy ổn ạ.', ke_hoach: [] });
  ck('tán gẫu: đáp như người, không nút, không lập việc', m.text.startsWith('Dạ em chào anh') && !m.btns);

  m = await me('hanh quet cum vps di', { tra_loi: 'Dạ, em cho Hạnh quét cụm VPS luôn ạ.', ke_hoach: [{ lenh: 'quet_nhom', tham_so: { tai_khoan: 'Lê Hạnh', cum: ['Cloud/VPS'] }, mo_ta: 'Quét cụm Cloud/VPS bằng Lê Hạnh' }] });
  ck('việc an toàn (quét): làm luôn, không hỏi, không nút', scans[0] === 'a2:g1,g2' && !chat.slice(-3).some(x => x.btns), JSON.stringify(chat.slice(-2).map(x => x.text)));
  ck('việc an toàn: câu báo tự nhiên trước, kết quả sau', chat[chat.length - 2].text === 'Dạ, em cho Hạnh quét cụm VPS luôn ạ.' && /Đã bắt đầu quét/.test(chat[chat.length - 1].text));

  m = await me('dang bai hosting len cum vps nhe', { xac_nhan: 'Em đăng bài Hosting lên 2 nhóm cụm Cloud/VPS bằng Hạnh, 8h–21h nhé anh?', ke_hoach: [DANG] });
  ck('việc lộ ra Facebook (đăng bài): hỏi 1 câu tự nhiên, chưa đăng', m.text === 'Em đăng bài Hosting lên 2 nhóm cụm Cloud/VPS bằng Hạnh, 8h–21h nhé anh?' && m.btns && toggles.length === 0 && api.pend);
  const calls = brainCalls;
  m = await me('ok em');
  ck('anh đáp "ok em": làm luôn, không cần bấm nút, không tốn lượt AI', toggles.some(t => t[0] === 'P1' && t[1]) && brainCalls === calls && !api.pend, m.text);

  await me('tắt bài đó đi', { tra_loi: 'Dạ em tắt luôn ạ.', ke_hoach: [{ lenh: 'tat_dang_bai', tham_so: { bai: 1 }, mo_ta: 'Tắt đăng bài Hosting' }] });
  ck('tắt đăng (an toàn): làm luôn', toggles[toggles.length - 1].join() === 'P1,false');

  await me('đăng lại bài hosting', { xac_nhan: 'Em đăng lại bài Hosting bằng Hạnh 8h–21h nhé anh?', ke_hoach: [DANG] });
  const before = toggles.length;
  m = await me('ok nhưng 9h tối mới dừng', { tra_loi: 'Dạ, em đăng tới 21h luôn ạ.', anh_da_dong_y: true, ke_hoach: [{ ...DANG, tham_so: { ...DANG.tham_so, gio_den: '21:00' } }] });
  ck('"ok nhưng ...": não sửa rồi làm luôn, không hỏi lại', toggles.length > before && toggles[toggles.length - 1][1] === true && !api.pend && !chat.slice(-3).some(x => x.btns));
  ck('não được biết việc đang hỏi anh (viec_dang_hoi_anh)', /"viec_dang_hoi_anh":\{"cau_hoi":"Em đăng lại bài Hosting/.test(lastSys));

  await me('up bài hosting 8h-11h', { xac_nhan: 'Em bật up bài Hosting khung 8h–11h nhé anh?', ke_hoach: [{ lenh: 'up_bai', tham_so: { bai: 1, khung: [{ tu: '08:00', den: '11:00' }] }, mo_ta: 'Bật up bài Hosting 8h–11h' }] });
  m = await me('đổi sang 9h-12h đi', { xac_nhan: 'Dạ vậy em bật up khung 9h–12h nhé anh?', anh_da_dong_y: false, ke_hoach: [{ lenh: 'up_bai', tham_so: { bai: 1, khung: [{ tu: '09:00', den: '12:00' }] }, mo_ta: 'Bật up 9h–12h' }] });
  ck('anh chỉ sửa, chưa đồng ý: hỏi lại câu mới, chưa làm', m.text === 'Dạ vậy em bật up khung 9h–12h nhé anh?' && !(db.upCfg73.P1 && db.upCfg73.P1.windows.length) && api.pend);
  ck('câu hỏi cũ bị thay, nút cũ vô hiệu', Object.keys(env.plans41).length === 1);
  m = await me('thôi để mai');
  ck('anh "thôi để mai": không làm, đáp nhẹ nhàng', m.text === 'Dạ vâng, em không làm nữa ạ.' && !api.pend && !(db.upCfg73.P1 && db.upCfg73.P1.windows.length));

  m = await me('ok', { tra_loi: 'Dạ anh muốn em làm gì ạ?', ke_hoach: [] });
  ck('"ok" khi không có việc đang hỏi: không tự làm gì, đi qua não', m.text === 'Dạ anh muốn em làm gì ạ?');

  await me('gui tin cho khach S', { tra_loi: '', anh_da_dong_y: true, xac_nhan: 'Em gửi tin cho 2 khách S nhé anh?', ke_hoach: [DANG] });
  ck('não tự nhận "anh đã đồng ý" khi em chưa hỏi gì: vẫn hỏi lại (an toàn)', chat[chat.length - 1].btns && api.pend);
  await me('thôi');

  ck('sổ tay ghi tài khoản hay dùng', api.note36().tai_khoan_hay_dung === 'Lê Hạnh' && api.note36().dang_bai && api.note36().dang_bai.gio_den === '21:00');
  await me('quét tiếp nhé', { tra_loi: 'Dạ em quét tiếp bằng Hạnh như mọi khi ạ.', ke_hoach: [] });
  ck('não được xem sổ tay để tự điền khi anh nói thiếu', /"so_tay":\{"tai_khoan_hay_dung":"Lê Hạnh"/.test(lastSys));

  m = await me('abc', 'không phải json');
  ck('AI trả sai dạng: xin lỗi tự nhiên, không làm gì', /^Dạ em đang hơi trục trặc/.test(m.text));

  // thông báo tự động
  const v1 = api.voice36('scan', '✅ Quét xong. 3 nhóm, 40 bài, 5 khách tiềm năng mới.');
  ck('thông báo quét xong: giọng trợ lý + gợi ý khách chờ duyệt', v1.startsWith('Anh ơi, em quét xong rồi: 3 nhóm') && /2 khách S và 3 khách A đang chờ anh duyệt/.test(v1), v1);
  const v2 = api.voice36('post', '📣 Đã đăng lên Thuê VPS bằng Lê Hạnh\nhttps://fb.com/x');
  ck('thông báo đăng xong: giọng trợ lý', v2 === 'Em vừa đăng xong lên Thuê VPS bằng Lê Hạnh rồi anh. Link đây ạ: https://fb.com/x', v2);
  ck('thông báo hẹn giờ quét: giọng trợ lý', api.voice36('scan', '🕒 Hẹn giờ quét: bắt đầu quét 3 nhóm bằng Lê Hạnh.').startsWith('Tới giờ hẹn rồi anh, em bắt đầu quét 3 nhóm'));
  ck('nhật ký ghi bản fix36', html.includes('(bản 5.90 fix36)'));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
