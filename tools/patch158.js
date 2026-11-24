// fix158 (anh 19/11, duyệt đề xuất 1, 2, 3 cho tool nhẹ hơn):
// 1) Chrome tài khoản NGỦ khi rảnh: 10 phút không có việc -> trang chính về trang nhẹ (facebook.com/robots.txt, không chạy bảng tin/video);
//    30 phút -> tạm đóng Chrome; có việc (bất kỳ lệnh /api/cdp/...) -> tự mở lại, đậu ngoài màn hình. Không đụng Chrome đang hiện trên màn hình,
//    Chrome đang ở trang checkpoint / đăng nhập (anh phải tự xử lý).
// 2) Chặn ảnh / video ở các tab làm việc: Up bài, Đẩy bài, lấy link bài, Kết bạn, Tham gia nhóm, Tìm nhóm, Quét tương tác, Lời mời kết bạn,
//    đọc hồ sơ tài khoản. GIỮ ảnh: đăng bài, Nuôi tài khoản (bảng tin / reel / video), Bình luận nhóm, Đăng lại từ trang cá nhân.
// 3) Gọn dữ liệu: Tra SĐT (danh sách UID + kết quả) lưu file riêng sdt158.json (data.json không phải ghi lại mỗi lần lưu);
//    mỗi ngày dọn: chỉ mục chống trùng link giữ 3000 mới nhất (+ link của khách / nhật ký đọc), bản ghi Up của bài đã tắt quá 14 ngày;
//    thư mục sao lưu giữ 5 bản mới nhất.
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const mk = file => { const f = path.join(D, file); let s = fs.readFileSync(f, 'utf8');
  return { rep(a, b, n = 1) { const c = s.split(a).length - 1; if (c !== n) throw new Error(file + ' khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); }, save() { fs.writeFileSync(f, s); } }; };

// ================= C#: Cdp.cs =================
{ const C = mk('Cdp.cs');
  C.rep("\tprivate volatile bool pin81;",
`	private volatile bool pin81;
	// ===== bản 5.90 fix158: Chrome tài khoản ngủ khi rảnh =====
	public long lastUse158 = DateTime.UtcNow.Ticks;
	private volatile bool idle158, asleep158;
	private bool lastHeadless158;
	private string lastProxy158 = "";
	private static int sleeper158;
	public const string Idle158Url = "https://www.facebook.com/robots.txt";
	public void Touch158()
	{
		lastUse158 = DateTime.UtcNow.Ticks;
		idle158 = false;
	}
	public void Wake158()
	{
		if (!asleep158) return;
		lock (startGate)
		{
			if (!asleep158) return;
			asleep158 = false;
		}
		if (Running()) return;
		Log("Chrome " + Profile + ": có việc — mở lại (đã tạm đóng vì rảnh lâu).");
		string e = Start(Idle158Url, lastHeadless158, lastProxy158, !lastHeadless158);
		if (e != null)
		{
			Log("Chrome " + Profile + ": mở lại lỗi: " + e);
			return;
		}
		if (!lastHeadless158)
		{
			try { Park(); } catch { }
			try { ParkExtras30(); } catch { }
		}
	}
	public static void StartSleeper158()
	{
		if (Interlocked.Exchange(ref sleeper158, 1) == 1) return;
		new Thread((ThreadStart)delegate
		{
			while (true)
			{
				try
				{
					Thread.Sleep(60000);
					foreach (Cdp c in All())
					{
						try { c.Sleep158Tick(); } catch { }
					}
				}
				catch { }
			}
		}) { IsBackground = true }.Start();
	}
	private static bool Hold158(string u)
	{
		u = (u ?? "").ToLowerInvariant();
		return u.Contains("checkpoint") || u.Contains("/login") || u.Contains("two_step") || u.Contains("two-factor") || u.Contains("/recover") || u.Contains("/confirmemail") || u.Contains("/authentication");
	}
	private void Sleep158Tick()
	{
		if (asleep158 || Port <= 0 || pin81 || shown63) return;   // đang hiện trên màn hình (anh đang xem / tự xử lý): không đụng
		double idle = TimeSpan.FromTicks(DateTime.UtcNow.Ticks - lastUse158).TotalMinutes;
		if (idle < 10) return;
		if (!Running()) return;
		List<Dictionary<string, object>> pages = Pages();
		foreach (Dictionary<string, object> p in pages)
		{
			if (p.ContainsKey("url") && Hold158(p["url"] as string)) return;   // Facebook cần anh xác minh / đăng nhập: giữ nguyên trang
		}
		if (idle >= 30)
		{
			asleep158 = true;
			Log("Chrome " + Profile + ": rảnh " + (int)idle + " phút — tạm đóng cho nhẹ máy, có việc tool tự mở lại.");
			Close();
			return;
		}
		if (idle158) return;
		string url0 = "";
		try
		{
			Dictionary<string, object> p0 = CurrentPage(0);
			if (p0 != null && p0.ContainsKey("url")) url0 = (p0["url"] as string) ?? "";
		}
		catch { }
		idle158 = true;
		if (url0.StartsWith("https://www.facebook.com", StringComparison.OrdinalIgnoreCase) && url0.IndexOf("robots.txt", StringComparison.OrdinalIgnoreCase) < 0)
		{
			try
			{
				Call("Page.navigate", new Dictionary<string, object> { { "url", Idle158Url } }, 15000, 0);
				Log("Chrome " + Profile + ": rảnh " + (int)idle + " phút — trang chính về trang nhẹ (không chạy bảng tin / video).");
			}
			catch { }
		}
	}`);
  C.rep("\t\t\tbool flag = headless || ForceHeadless;",
    "\t\t\tlastHeadless158 = headless; lastProxy158 = SafeProxy(proxy) ?? \"\"; asleep158 = false; Touch158();   // bản 5.90 fix158\n\t\t\tbool flag = headless || ForceHeadless;");
  C.save(); }

// ================= C#: App.cs =================
{ const A = mk('App.cs');
  A.rep("\t\t\t\tCdp cdp = Cdp.For(value5);",
`				Cdp cdp = Cdp.For(value5);
				if ((text2.StartsWith("/api/cdp/") || text2 == "/api/pin37/type") && text2 != "/api/cdp/status" && text2 != "/api/cdp/grid60" && text2 != "/api/cdp/shot" && text2 != "/api/cdp/tabs" && text2 != "/api/cdp/closetab" && text2 != "/api/cdp/closewin" && text2 != "/api/cdp/tabclose71" && text2 != "/api/cdp/resetwin")
				{
					cdp.Touch158();   // bản 5.90 fix158: có việc -> tính lại thời gian rảnh; Chrome đang ngủ thì mở lại
					if (text2 != "/api/cdp/start")
					{
						try { cdp.Wake158(); } catch { }
					}
				}`);
  A.rep('\t\t\t\tcase "/api/state/get":', `				case "/api/side158":   // bản 5.90 fix158: file dữ liệu phụ (Tra SĐT) — đọc / ghi riêng, không nằm trong data.json
				{
					dictionary.TryGetValue("X-Name", out var n158);
					dictionary.TryGetValue("X-Op", out var op158);
					SendJson(stream, Side158(n158, op158, array5));
					break;
				}
				case "/api/state/get":`);
  A.rep("\tprivate static void Cleanup111()",
`	private static Dictionary<string, object> Side158(string name, string op, byte[] body)
	{
		if (name != "sdt") return Fail("Tên file không hợp lệ.");
		string f = Path.Combine(DataDir, name + "158.json");
		try
		{
			lock (fileLock)
			{
				if (op == "get")
				{
					Dictionary<string, object> r = Ok();
					r["exists"] = File.Exists(f);
					r["text"] = File.Exists(f) ? File.ReadAllText(f, Encoding.UTF8) : "";
					return r;
				}
				string t = Encoding.UTF8.GetString(body);
				if (!JsonLooksWhole144(t)) return Fail("Dữ liệu gửi lên không hợp lệ.");
				string tmp = f + ".tmp";
				File.WriteAllText(tmp, t, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false));
				if (File.Exists(f)) File.Replace(tmp, f, f + ".bak"); else File.Move(tmp, f);
				return Ok();
			}
		}
		catch (Exception ex)
		{
			return Fail("Không lưu / đọc được " + name + "158.json: " + ex.Message);
		}
	}
	private static void Cleanup111()`);
  A.rep("for (int i = 5; i < fs.Count; i++) { try { if (File.GetLastWriteTime(fs[i]) < old) { File.Delete(fs[i]); n++; } } catch { } }",
    "for (int i = 5; i < fs.Count; i++) { try { File.Delete(fs[i]); n++; } catch { } }   // bản 5.90 fix158: chỉ giữ 5 bản sao lưu mới nhất");
  A.rep("Log(\"Dọn tự động: xoá \" + n + \" file mẫu trang / sao lưu cũ hơn 30 ngày.\");",
    "Log(\"Dọn tự động: xoá \" + n + \" file mẫu trang cũ hơn 30 ngày / bản sao lưu ngoài 5 bản mới nhất.\");");
  A.rep("\t\tnew Thread((ThreadStart)delegate { try { Thread.Sleep(60000); Cleanup111(); } catch { } }) { IsBackground = true }.Start();",
    "\t\tnew Thread((ThreadStart)delegate { try { Thread.Sleep(60000); Cleanup111(); } catch { } }) { IsBackground = true }.Start();\n\t\tCdp.StartSleeper158();   // bản 5.90 fix158: Chrome tài khoản ngủ khi rảnh");
  A.save(); }

// ================= app.html =================
{ const H = mk('app.html');
  // ---- 3a: Tra SĐT ra file riêng
  H.rep("  if (r.state) { db = fromRaw(JSON.parse(r.state)); hasKey = keyFor(db.settings.aiProvider); return; }",
    "  if (r.state) { db = fromRaw(JSON.parse(r.state)); hasKey = keyFor(db.settings.aiProvider); await side158Load(); return; }   // bản 5.90 fix158");
  H.rep("let saveTimer = null;\nasync function saveNow() {",
`// ===== bản 5.90 fix158: Tra SĐT (danh sách UID + kết quả, ~2,3 MB) lưu file riêng sdt158.json — data.json nhẹ hơn, lưu nhanh hơn =====
let side158Last = '';
function sdt158Obj() { return db && db.ti32 && db.ti32.sdt && typeof db.ti32.sdt === 'object' ? db.ti32.sdt : null; }
async function side158Load() {
  const sd = sdt158Obj();
  if (db.settings && db.settings.sdt158 === 1) {
    const r = await api('/api/side158', '', { 'X-Name': 'sdt', 'X-Op': 'get' }).catch(e => ({ ok: false, error: e.message }));
    if (!r.ok) { window.__sdt158bad = true; showBanner('Không đọc được file Tra SĐT (sdt158.json): ' + (r.error || 'lỗi') + ' — tool không ghi đè file này.', 'save'); return; }
    if (!r.text) return;   // chưa có file: danh sách trống
    try { const o = JSON.parse(r.text); const t = (db.ti32 = db.ti32 || {}); t.sdt = t.sdt || {}; t.sdt.list = o.list; t.sdt.res = o.res; side158Last = r.text; }
    catch (e) { window.__sdt158bad = true; showBanner('File Tra SĐT (sdt158.json) bị hỏng — tool không ghi đè, anh báo em kiểm tra.', 'save'); }
    return;
  }
  if (!sd || (sd.list === undefined && sd.res === undefined)) return;
  // lần đầu: chép danh sách + kết quả sang file riêng, ghi xong mới bỏ khỏi data.json
  const t = JSON.stringify({ list: sd.list, res: sd.res });
  const w = await api('/api/side158', t, { 'X-Name': 'sdt', 'X-Op': 'save', 'Content-Type': 'application/json' }).catch(() => null);
  if (w && w.ok) { side158Last = t; db.settings.sdt158 = 1; save(); }
}
function dbJson158() {
  const sd = sdt158Obj();
  if (!sd || !db.settings || db.settings.sdt158 !== 1 || window.__sdt158bad) return JSON.stringify(db);
  const L = sd.list, R = sd.res, hl = 'list' in sd, hr = 'res' in sd;
  try { delete sd.list; delete sd.res; return JSON.stringify(db); }
  finally { if (hl) sd.list = L; if (hr) sd.res = R; }
}
async function side158Save() {
  const sd = sdt158Obj();
  if (!sd || !db.settings || db.settings.sdt158 !== 1 || window.__sdt158bad) return true;
  const t = JSON.stringify({ list: sd.list, res: sd.res });
  if (t === side158Last) return true;
  const w = await api('/api/side158', t, { 'X-Name': 'sdt', 'X-Op': 'save', 'Content-Type': 'application/json' }).catch(() => null);
  if (w && w.ok) { side158Last = t; return true; }
  return false;
}
let saveTimer = null;
async function saveNow() {`);
  H.rep("    const r = await api('/api/state/save', JSON.stringify(db), { 'Content-Type': 'application/json' });",
    "    await side158Save().catch(() => false);   // bản 5.90 fix158\n    const r = await api('/api/state/save', dbJson158(), { 'Content-Type': 'application/json' });");
  H.rep("'Content-Type': 'application/json' }, body: JSON.stringify(db) });",
    "'Content-Type': 'application/json' }, body: dbJson158() });");

  // ---- 3b: dọn chỉ mục link + Up đã tắt lâu (mỗi ngày 1 lần)
  H.rep("setTimeout(() => { try { comp103Compact(); renderCompetitors(); } catch (e) {} }, 8000);",
`setTimeout(() => { try { comp103Compact(); renderCompetitors(); } catch (e) {} }, 8000);
// bản 5.90 fix158: mỗi ngày dọn chỉ mục chống trùng link (giữ 3000 mới nhất + link của khách / nhật ký đọc) và bản ghi Up của bài đã tắt quá 14 ngày
function prune158(force) {
  const today = new Date().toDateString(); if (!force && db.settings.prune158 === today) return; db.settings.prune158 = today;
  let msg = [];
  try {
    const li = db.linkIndex && typeof db.linkIndex === 'object' ? db.linkIndex : null, E = li ? Object.entries(li) : [];
    if (E.length > 3500) {
      const n = {}; for (const [k, v] of E.slice(-3000)) n[k] = v;
      for (const l of db.leads || []) if (l.postUrl) { const a = l.type === 'post' ? l.author : (l.postAuthor || ''), t = l.type === 'post' ? l.text : (l.postText || ''); const k = linkKey549(l.group, a, t); if (li[k]) n[k] = li[k]; }
      for (const r of db.readLog || []) if (r.url) { const k = linkKey549(r.group, r.author, r.text); if (li[k]) n[k] = li[k]; }
      db.linkIndex = n; msg.push('chỉ mục link ' + E.length + ' → ' + Object.keys(n).length);
    }
  } catch (e) { /* bỏ qua */ }
  try {
    const U = db.up73 || {}, cut = Date.now() - 14 * 864e5; let k0 = 0;
    for (const k of Object.keys(U)) { const v = U[k]; if (v && !v.on && (v.lastUpAt || 0) < cut && (v.nextUpAt || 0) < cut) { delete U[k]; k0++; } }
    if (k0) msg.push('bỏ ' + k0 + ' bản ghi Up của bài đã tắt quá 14 ngày');
  } catch (e) { /* bỏ qua */ }
  save(); if (msg.length) addLog('dulieu', 'Gọn dữ liệu: ' + msg.join('; ') + '.');
}
setTimeout(() => { try { prune158(); } catch (e) {} }, 20000);
setInterval(() => { try { prune158(); } catch (e) {} }, 3 * 3600e3);`);

  // ---- 2: chặn ảnh / video ở tab làm việc
  H.rep("async function ti32Tab(acct, url, fn, opts) {\n  const tab = await tabOpen71(acct, url, opts && opts.park ? 'park' : !!(opts && opts.show));",
    "async function ti32Tab(acct, url, fn, opts) {\n  const tab = await tabOpen71(acct, url, opts && opts.park ? 'park' : !!(opts && opts.show));\n  if (!(opts && opts.img) && !/^https:\\/\\/www\\.facebook\\.com\\/(reel\\/|watch\\/)?$/.test(url)) await tabNoImg79(acct, tab);   // bản 5.90 fix158: tab làm việc không tải ảnh / video (Nuôi bảng tin / reel / video và Bình luận nhóm giữ ảnh)");
  { // Bình luận nhóm (gcmt) giữ ảnh
    const H2 = H; // dùng chuỗi đầu hàm để định vị
  }
  H.save(); }

// gcmt: thêm img:true cho đúng lời gọi ti32Tab của gc68One (cắt chuỗi để chỉ thay 1 chỗ sau nó)
{ const f = path.join(D, 'app.html'); let s = fs.readFileSync(f, 'utf8');
  const a = s.indexOf('return await ti32Tab(acct, gc68GUrl(g), async tab => {'); if (a < 0) throw new Error('gc68');
  const b = s.indexOf('  }, { park: true });', a); if (b < 0 || b - a > 8000) throw new Error('gc68 end');
  s = s.slice(0, b) + '  }, { park: true, img: true });   // bản 5.90 fix158: Bình luận nhóm giữ ảnh' + s.slice(b + '  }, { park: true });'.length);
  // Up / Đẩy bài / lấy link: tab không tải ảnh
  const add = (needle, n) => { const c = s.split(needle).length - 1; if (c !== n) throw new Error('noimg ' + needle + ' ' + c); s = s.split(needle).join(needle + ' await tabNoImg79(acct, tab);   /* bản 5.90 fix158 */'); };
  add('    tab = await tabOpen71(acct, groupUrl);', 1);
  add('    tab = await tabOpen71(acct, st.link);', 3);
  add("    tab = await tabOpen71(acct, gb + '/my_posted_content');", 1);
  const g = "  '- Mã PIN Messenger (mục";
  if (s.split(g).length !== 2) throw new Error('guide');
  s = s.replace(g, "  '- (bản fix158) Tool nhẹ hơn: Chrome của tài khoản rảnh 10 phút thì trang chính về trang nhẹ, rảnh 30 phút thì tạm đóng, có việc tool tự mở lại (không đụng Chrome đang hiện trên màn hình hoặc đang ở trang xác minh); tab Up / Đẩy bài / Kết bạn / Tham gia nhóm / Tìm nhóm / Quét tương tác không tải ảnh, video (đăng bài, Nuôi tài khoản, Bình luận nhóm vẫn tải); Tra SĐT lưu file riêng sdt158.json; mỗi ngày dọn chỉ mục link cũ và Up của bài tắt quá 14 ngày; sao lưu giữ 5 bản mới nhất.\\n' +\n" + g);
  const a2 = '(bản 5.90 fix157)' + '\\' + 'n', b2 = '(bản 5.90 fix158)' + '\\' + 'n'; if (s.split(a2).length !== 3) throw new Error('ver'); s = s.split(a2).join(b2);
  fs.writeFileSync(f, s); }
{ const p = path.join(D, 'Properties', 'AssemblyInfo.cs'); let t = fs.readFileSync(p, 'utf8'); if (!t.includes('5.90.157.0')) throw new Error('version'); fs.writeFileSync(p, t.split('5.90.157.0').join('5.90.158.0')); }
console.log('patch158 OK');
