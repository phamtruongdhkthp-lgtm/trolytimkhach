// Kiểm tra bản fix35: Agent hiểu toàn bộ tool, câu tự nhiên đi thẳng vào não, lệnh mới làm đúng việc (mô phỏng trên dữ liệu giả)
'use strict';
const fs = require('fs');
const html = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, bad = 0; const ck = (n, c, x) => { if (c) ok++; else bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')); };
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
blocks.forEach((b, i) => { try { new Function(b); ck('cú pháp khối script ' + i, true); } catch (e) { ck('cú pháp khối script ' + i, false, e.message); } });
const lines = html.split('\n');
const blk = name => { const i = lines.findIndex(l => new RegExp('^(?:async\\s+)?function\\s+' + name + '\\b|^(?:const|let)\\s+' + name + '\\s*=').test(l)); if (i < 0) throw new Error('không thấy ' + name);
  let j = i + 1; while (j < lines.length && !/^(?:async\s+)?function\s+[\w$]+|^(?:const|let|var)\s+[\w$]+\s*=|^\/\/ |^setInterval|^document\.|^try|^window\./.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };

// ---- kiểm tra tĩnh ----
const guide = blk('TOOL_GUIDE42');
ck('bản đồ tool: có Kho bài, Up bài, Tiện ích, Nhóm/cụm, hẹn giờ quét, câu chào hàng', ['Kho bài viết', 'Up bài', 'Tiện ích', 'CỤM', 'Hẹn giờ quét', 'Câu chào hàng'].every(k => guide.includes(k)));
ck('bản đồ tool: bỏ nút 💬 đã gỡ, nói rõ không còn chiến dịch', !guide.includes('💬') && /KHÔNG còn "chiến dịch"/.test(guide));
ck('agentAsk: câu tự nhiên đi thẳng vào não agentBrain35', /await agentBrain35\(text, src\); return;/.test(blk('agentAsk')));
ck('wizard: câu tự nhiên giữa chừng -> bỏ wizard, chuyển cho não', blk('wizAnswer551').includes("return 'free'") && blk('agentAsk').includes("!== 'free'"));
ck('kế hoạch hiện mô tả dễ hiểu từng bước (mo_ta)', blk('proposePlan41').includes('s.mo_ta'));
ck('hẹn giờ quét dùng nhóm Agent chọn (schedPickOf35) cả lúc chạy và lúc hiện', blk('checkScanSched560').includes('schedPickOf35(o)') && blk('updSchedInfo560').includes('schedPickOf35(o)'));

// ---- mô phỏng ----
const start = lines.findIndex(l => l.includes('Bản 5.90 fix35 (anh chốt 2026-11-02): AGENT HIỂU TOÀN BỘ TOOL'));
let end = start; while (end < lines.length && !lines[end].includes('</script>') && !lines[end].includes('Bản 5.90 fix37 (anh chốt')) end++;
const block = lines.slice(start, end).join('\n');
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
const normT590 = s => { const m = String(s || '').trim().match(/^(\d{1,2})(?::?(\d{2}))?$/); if (!m || +m[1] > 23 || +(m[2] || 0) > 59) return null; return String(+m[1]).padStart(2, '0') + ':' + (m[2] || '00'); };
const log = [], pushed = [], plans = [], toggles = [], upTog = [], scans = [], tiRuns = [];
let brainReply = '{}', brainSys = '';
const db = {
  settings: { sendGap: '7', autoComment: '1', autoDM: '0', lastPostCfg590: { cfg: { from: '08:00', to: '20:00', gap: 30, gapTo: 30, daily: 10, dailyFrom: 10, dailyTo: 10 } } },
  groups: [{ id: 'g1', name: 'Thuê VPS giá rẻ', slug: 'thuevps', url: 'https://www.facebook.com/groups/thuevps' }, { id: 'g2', name: 'Cộng đồng Hosting VN', slug: 'hostingvn', url: 'https://www.facebook.com/groups/hostingvn' }, { id: 'g3', name: 'Rao vặt Hà Nội', slug: 'raovat', url: 'https://www.facebook.com/groups/raovat' }],
  clusters: [{ id: 'c1', name: 'Cloud/VPS', prof: 'p1', gids: ['g1', 'g2'] }, { id: 'c2', name: 'Rao vặt', prof: 'p2', gids: ['g3'] }],
  posts: [{ id: 'P1', text: 'Bài VPS khuyến mãi tháng 11' }, { id: 'P2', text: 'Hosting giá rẻ cho shop' }],
  postCfg72: {}, upCfg73: {}, postRuns72: []
};
const accts = [{ id: 'main', name: 'Phạm Trường' }, { id: 'a2', name: 'Lê Hạnh' }];
const profs = [{ id: 'p1', name: 'Cloud Server / VPS', offer27: '' }, { id: 'p2', name: 'Bất động sản' }];
const ti = { acct: 'main', nuoi: { scroll: 12, likePct: 30, accept: 3 }, reply: { days: 3, max: 10, text: '' }, harvest: { urls: '' }, grp: { kw: '', minMem: 1000, onlyPublic: true, max: 10, gap: 30, links: '', answer: '', found: [] }, friend: { urls: '', minMut: 1, max: 10, gap: 60, day: {} } };
const CMD41 = { trang_thai: { mo_ta: 'Báo tình trạng', run: async () => 'Tool: rảnh' }, tao_chien_dich: { mo_ta: 'cũ', run: async () => 'cũ' }, bat_dau_quet: { mo_ta: 'cũ', run: async () => 'cũ' } };
const env = {
  db, CMD41, norm, normT590, uid: () => 'u' + Math.random().toString(36).slice(2, 7),
  accounts41: () => accts, accName: id => (accts.find(a => a.id === id) || {}).name || id,
  profiles: () => profs, pfShort: p => (p.name || '').split(/[\/,(]/)[0].trim(), pfById: id => profs.find(p => p.id === id) || profs[0], accProf44: id => id === 'a2' ? 'p1' : 'p2',
  clusters44: () => db.clusters, grp44: id => db.groups.find(g => g.id === id),
  findGroups41: names => db.groups.filter(g => names.some(n => norm(g.name).includes(norm(String(n))) || g.url.includes(String(n)))),
  addGroupsFromText: (t, pids) => { for (const l of t.split('\n')) { const m = l.match(/groups\/([^/?#\s]+)/); if (m && !db.groups.some(g => g.slug === m[1])) db.groups.push({ id: 'n' + m[1], name: m[1], slug: m[1], url: 'https://www.facebook.com/groups/' + m[1], profs: pids }); } },
  posts41: () => db.posts, postCfg72: id => db.postCfg72[id], postCfgs72: () => db.postCfg72, postRuns72: () => db.postRuns72, postTitle72: p => p.text.slice(0, 30), P41: () => ({ from: '08:00', to: '20:00', gap: 30, gapTo: 30, daily: 10 }),
  postToggle72: async (id, on) => { toggles.push([id, on]); const pc = db.postCfg72[id]; if (pc) pc.on = on; if (on) db.postRuns72.push({ postId: id, status: 'pending' }); },
  upCfg73: id => (db.upCfg73[id] = db.upCfg73[id] || { on: false, windows: [], texts: [] }), upWinNew73: (f, t, m) => ({ id: 'w', from: f, to: t, max: m }), UP73_MAX: 5,
  upWinOk73: w => !!(w.from && w.to), upWinMax73: w => w.max || 5, upToggle73: async (id, on) => { upTog.push([id, on]); db.upCfg73[id].on = on; },
  schedPick28: acc => ({ groups: acc === 'a2' ? [db.groups[0]] : [], pids: ['p1'] }), schedAt28: (t, day) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + day); const [h, m] = t.split(':'); return d.getTime() + (+h * 60 + +m) * 60000; },
  updSchedInfo560() {}, hhmm: t => new Date(t).toTimeString().slice(0, 5), save() {}, addLog: (k, m) => log.push(m), renderClusters44() {}, renderGroups() {}, renderTi32() {}, renderCmt39() {}, cmtProf39: () => profs[0],
  scanning: false, sending: false, laneInfoOf44: () => null, accBusy44: () => false, startScan44: async (acc, groups, pids) => { scans.push({ acc, groups: groups.map(g => g.id), pids }); },
  activeAccts590: new Map([['r1', 'a2']]), upAccts590: new Map(), ti32Busy: new Set(), ti32: () => ti, ti32Stop: false, ti51K: (k, a) => k + '|' + a, ti51Acc: k => String(k).split('|').slice(1).join('|'), TI51_NAME: { friend: 'Kết bạn', join: 'Tham gia nhóm' },
  ti32Run: (name, acct, fn) => { tiRuns.push({ name, acct }); }, ti32GroupSlugs: t => [...String(t).matchAll(/groups\/([^/?#\s]+)/g)].map(m => m[1]),
  ti32Nuoi: async () => '', ti32Reply: async () => '', ti32Harvest: async () => '', ti32FindJoin: async () => '', ti32JoinLinks: async () => '', ti32Friend: async () => '',
  autoFlag: k => db.settings[k] === '1', $: id => id === 'autoDM' || id === 'autoComment' ? { checked: false, set _c(v) {}, dispatchEvent() { } } : null, lastSrc41: 'tg',
  agentCtxSlim563: () => ({ hom_nay: { binh_luan: 3 } }), chat41: () => [{ who: 'me', text: 'x' }], TOOL_GUIDE42: guide.match(/'([^']*)'/)[1],
  callBrain: async msgs => { brainSys = msgs[0].content; return brainReply; }, parseJ41: t => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)),
  chatPush: (who, text, src, btns) => { pushed.push(text); if (btns) plans.push(text); }, proposePlan41: async (j) => plans.push(j),
  uidShort: () => Math.random().toString(36).slice(2, 8), plans41: {}, callEasy: async () => '', pf: () => ({ name: 'x' })
};
// $('autoDM').checked = v phải đổi db.settings như checkbox thật
env.$ = id => (id === 'autoDM' || id === 'autoComment') ? { set checked(v) { db.settings[id] = v ? '1' : '0'; }, get checked() { return db.settings[id] === '1'; }, dispatchEvent() {} } : (id === 'sendGap' ? { value: '' } : null);
const api = new Function(...Object.keys(env), (html.includes('function runSteps36') ? blk('runPlan41') + '\n' : '') + block + '\nreturn { ag35Acc, ag35Groups, schedPickOf35, agentBrain35, ag35Ctx };')(...Object.values(env));

(async () => {
  ck('tài khoản: "hạnh" (không dấu, 1 phần tên) -> Lê Hạnh', api.ag35Acc('hanh').id === 'a2');
  ck('tài khoản: bỏ trống khi có 2 tài khoản -> hỏi lại, không đoán', !!api.ag35Acc('').err);
  const g = api.ag35Groups({ cum: ['cloud vps'], nhom: ['https://www.facebook.com/groups/raovat/'] });
  ck('nhóm: cụm "cloud vps" (gần đúng) + link nhóm -> 3 nhóm', JSON.stringify(g.groups.map(x => x.id)) === '["g1","g2","g3"]', JSON.stringify(g.groups.map(x => x.id)));
  ck('nhóm: tên không có -> báo không thấy', api.ag35Groups({ cum: ['xyz'] }).miss.length === 1);

  let r = await CMD41.quet_nhom.run({ tai_khoan: 'Lê Hạnh', cum: 'Cloud/VPS' });
  ck('quet_nhom: quét đúng tài khoản + đúng nhóm của cụm', scans[0] && scans[0].acc === 'a2' && scans[0].groups.join() === 'g1,g2', r);
  r = await CMD41.hen_gio_quet.run({ tai_khoan: 'hạnh', gio: '0:01', cum: ['rao vat'] });
  const o = db.settings.scanOnce28;
  ck('hen_gio_quet: giờ đã qua -> tự sang ngày mai, lưu nhóm Agent chọn', o && o.acc === 'a2' && o.at > Date.now() && JSON.stringify(o.gids) === '["g3"]' && /ngày mai/.test(r), r);
  ck('hen_gio_quet: lúc chạy dùng đúng nhóm đã chọn', api.schedPickOf35(o).groups.map(x => x.id).join() === 'g3');
  r = await CMD41.hen_gio_quet.run({ huy: true });
  ck('hen_gio_quet: hủy hẹn', !db.settings.scanOnce28 && /hủy/.test(r));

  r = await CMD41.dang_bai.run({ bai: 2, cum: 'Cloud/VPS', tai_khoan: ['Lê Hạnh'], gio_tu: '8', gio_den: '21h'.replace('h', ''), gian_cach_phut: 40, so_bai_ngay: 5 });
  const pc = db.postCfg72.P2;
  ck('dang_bai: lưu cài đặt bài 2 (2 nhóm, Lê Hạnh, 08:00–21:00, 40 phút, 5 bài/ngày) và BẬT', pc && pc.on && pc.targets.length === 2 && pc.accts.join() === 'a2' && pc.cfg.from === '08:00' && pc.cfg.to === '21:00' && pc.cfg.gap === 40 && pc.cfg.dailyFrom === 5, r);
  r = await CMD41.dang_bai.run({ bai: 2, gian_cach_phut: 60 });
  ck('dang_bai: bài đang chạy đổi giãn cách -> tắt rồi bật lại, giữ nhóm + tài khoản cũ', JSON.stringify(toggles.slice(-2)) === '[["P2",false],["P2",true]]' && db.postCfg72.P2.cfg.gap === 60 && db.postCfg72.P2.targets.length === 2, r);
  r = await CMD41.dang_bai.run({ bai: 1 });
  ck('dang_bai: bài chưa cài đặt mà không nói nhóm -> hỏi lại, không bật', /chưa có nhóm đăng/.test(r) && !db.postCfg72.P1, r);
  r = await CMD41.dang_bai.run({ bai: 2, gio_tu: '21:00', gio_den: '08:00' });
  ck('dang_bai: khung giờ ngược -> báo lỗi', /ngược/.test(r), r);
  r = await CMD41.up_bai.run({ bai: 2, khung: [{ tu: '8', den: '11', toi_da: 2 }, { tu: '19:00', den: '22:00' }] });
  ck('up_bai: đặt 2 khung giờ up và bật', db.upCfg73.P2.on && db.upCfg73.P2.windows.length === 2 && db.upCfg73.P2.windows[0].max === 2 && db.upCfg73.P2.windows[1].max === 5, r);
  r = await CMD41.tat_dang_bai.run({ bai: 'tat_ca' });
  ck('tat_dang_bai tất cả', /tắt đăng 1 bài/.test(r) && !db.postCfg72.P2.on, r);

  r = await CMD41.tien_ich.run({ viec: 'tim_tham_gia_nhom', tai_khoan: 'Lê Hạnh', tu_khoa: ['thuê vps', 'hosting'], tu_thanh_vien: 5000, toi_da: 5 });
  ck('tien_ich tìm + tham gia nhóm: đặt từ khóa, 5000 thành viên, chạy bằng Lê Hạnh', ti.grp.kw === 'thuê vps; hosting' && ti.grp.minMem === 5000 && ti.grp.max === 5 && tiRuns[0] && tiRuns[0].acct === 'a2', r);
  r = await CMD41.tien_ich.run({ viec: 'ket_ban_nhom', tai_khoan: 'hạnh', links: ['https://www.facebook.com/groups/thuevps'], ban_chung_toi_thieu: 2 });
  ck('tien_ich kết bạn nhóm: link (fix41: kết bạn cả mục điểm chung, bỏ số bạn chung)', ti.friend.urls.includes('thuevps') && tiRuns.length === 2, r);
  r = await CMD41.tien_ich.run({ viec: 'tham_gia_nhom_link', tai_khoan: 'hạnh', links: ['abc'] });
  ck('tien_ich tham gia theo link: link sai -> báo lỗi, không chạy', /chưa có link nhóm hợp lệ/i.test(r) && tiRuns.length === 2, r);

  r = await CMD41.cai_dat_gui.run({ gian_cach_phut: 10, tu_nhan_tin: true });
  ck('cai_dat_gui: báo trước -> sau', db.settings.sendGap === '10' && db.settings.autoDM === '1' && /7 phút.*→.*10 phút/.test(r), r);
  r = await CMD41.cau_chao_hang.run({ nganh: 'cloud', noi_dung: '1. MIỄN PHÍ 1 năm VPS\n2. MIỄN PHÍ Hosting' });
  ck('cau_chao_hang (fix39): nội dung Codex viết vào ô Bình luận tự động', profs[0].cmt39 === '1. MIỄN PHÍ 1 năm VPS\n2. MIỄN PHÍ Hosting', r);
  r = await CMD41.them_nhom_vao_cum.run({ cum: 'Cloud/VPS', nhom: ['https://www.facebook.com/groups/vpsmoi'] });
  ck('them_nhom_vao_cum: thêm link mới vào cụm có sẵn', db.clusters[0].gids.includes('nvpsmoi'), r);
  r = await CMD41.trang_thai_tai_khoan.run({});
  ck('trang_thai_tai_khoan: Lê Hạnh đang đăng bài', /Lê Hạnh.*đang đăng bài/.test(r), r);

  // não
  brainReply = 'Dạ: {"tra_loi":"","xac_nhan":"Em đăng bài 2 lên cụm Cloud/VPS nhé anh?","ke_hoach":[{"lenh":"dang_bai","tham_so":{"bai":2,"cum":["Cloud/VPS"]},"mo_ta":"Đăng bài 2","giao_cho":"tool"},{"lenh":"tao_chien_dich","tham_so":{}}],"hoi_lai":""}';
  await api.agentBrain35('dang bai 2 len cum vps', 'tg');
  const pl = Object.values(env.plans41)[0];
  ck('não: việc đăng bài đưa anh duyệt, bỏ lệnh chiến dịch đã chết', plans.length === 1 && pl && pl.steps.length === 1 && pl.steps[0].lenh === 'dang_bai');
  ck('não: được thấy đủ lệnh mới, KHÔNG thấy lệnh chiến dịch', ['quet_nhom', 'hen_gio_quet', 'dang_bai', 'up_bai', 'tien_ich', 'cai_dat_gui', 'cau_chao_hang', 'them_nhom_vao_cum', 'trang_thai_tai_khoan'].every(k => brainSys.includes('"' + k + '"')) && !brainSys.includes('"tao_chien_dich"') && !brainSys.includes('"bat_dau_quet"'));
  ck('não: số liệu có tài khoản, cụm, kho bài, tiện ích, giờ hiện tại', ['"tai_khoan"', '"cum_nhom"', '"kho_bai"', '"tien_ich"', '"gio_hien_tai"', '"cai_dat_gui"'].every(k => brainSys.includes(k)));
  ck('não: được dặn hiểu câu tự nhiên + đổi giờ "9h tối" = 21:00 + hỏi lại khi thiếu', /nói TỰ NHIÊN/.test(brainSys) && brainSys.includes('"9h tối" = 21:00') && /hoi_lai/.test(brainSys));
  brainReply = '{"tra_loi":"","ke_hoach":[],"hoi_lai":"Anh muốn quét bằng tài khoản nào: Phạm Trường hay Lê Hạnh?"}';
  await api.agentBrain35('quet di', 'tg');
  ck('não: thiếu tài khoản -> hỏi lại, không lập kế hoạch', pushed[pushed.length - 1].includes('tài khoản nào') && plans.length === 1);
  brainReply = '{"tra_loi":"","ke_hoach":[{"lenh":"trang_thai_tai_khoan","tham_so":{},"mo_ta":"Xem tài khoản"}],"hoi_lai":""}';
  await api.agentBrain35('ai dang lam gi', 'tg');
  ck('não: lệnh chỉ đọc chạy luôn, không bắt bấm Đồng ý', plans.length === 1 && /Lê Hạnh/.test(pushed[pushed.length - 1]));
  brainReply = 'xin lỗi không có json';
  await api.agentBrain35('abc', 'tg');
  ck('não: AI trả sai dạng -> báo lỗi lịch sự, không làm gì', /chưa hiểu được/.test(pushed[pushed.length - 1]) && plans.length === 1);
  ck('nhật ký ghi bản fix35', html.includes('(bản 5.90 fix35)'));
  console.log('\nTỔNG: ' + ok + ' đạt, ' + bad + ' lỗi'); process.exit(bad ? 1 : 0);
})().catch(e => { ck('chạy mô phỏng', false, e.stack); process.exit(1); });
