// fix60: cửa sổ Chrome HIỆN trên màn hình xếp lưới 5×3 theo thứ tự mục Tài khoản, vẽ tỉ lệ 0,5, tiêu đề = tên tài khoản
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
function patch(file, fn) { const f = path.join(dir, file); let h = fs.readFileSync(f, 'utf8'); const bom = h.charCodeAt(0) === 0xFEFF; if (bom) h = h.slice(1); const crlf = h.includes('\r\n'); if (crlf) h = h.replace(/\r\n/g, '\n');
  const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error(file + ' match ' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); };
  fn(rep); if (crlf) h = h.replace(/\n/g, '\r\n'); fs.writeFileSync(f, (bom ? '﻿' : '') + h, 'utf8'); }

// ---------- WindowGuard590.cs: tính ô lưới ----------
patch('WindowGuard590.cs', rep => {
  rep("\tpublic static bool OffScreen(int left, int top) => left <= -10000 || top <= -10000;", `\tpublic static bool OffScreen(int left, int top) => left <= -10000 || top <= -10000;

	// ===== bản 5.90 fix60 (anh chốt 2026-11-05): cửa sổ Chrome HIỆN trên màn hình xếp LƯỚI 5 cột × 3 hàng =====
	// Thứ tự ô = thứ tự mục Tài khoản (trái -> phải, trên -> xuống). Chrome quét riêng "<mã>zscan" dùng ô của tài khoản đó.
	// Quá 15 tài khoản: lớp lưới thứ 2 bắt đầu lại từ ô đầu, lệch 28 điểm ảnh để vẫn thấy tiêu đề lớp dưới.
	// Cửa sổ chạy ẩn / đậu ngoài màn hình (quét, đăng bài, Up) không đụng tới.
	public static string[] GridOrder60 = new string[0];
	public static Dictionary<string, string> GridNames60 = new Dictionary<string, string>();
	private static readonly List<string> extra60 = new List<string>();
	public static string BaseProf60(string p)
	{
		p = string.IsNullOrEmpty(p) ? "main" : p;
		return (p.Length > 5 && p.EndsWith("zscan")) ? p.Substring(0, p.Length - 5) : p;
	}
	public static int GridSlot60(string profile)
	{
		string b = BaseProf60(profile);
		string[] o = GridOrder60;
		int i = Array.IndexOf(o, b);
		if (i >= 0)
		{
			return i;
		}
		lock (extra60)
		{
			int j = extra60.IndexOf(b);
			if (j < 0) { extra60.Add(b); j = extra60.Count - 1; }
			return o.Length + j;
		}
	}
	// ô lưới theo điểm ảnh thật của màn hình chính (trừ taskbar)
	public static void GridRect60(string profile, out int x, out int y, out int w, out int h)
	{
		System.Drawing.Rectangle wa = Screen.PrimaryScreen.WorkingArea;
		int cw = wa.Width / 5, ch = wa.Height / 3, s = GridSlot60(profile), layer = s / 15, cell = s % 15;
		x = wa.X + (cell % 5) * cw + layer * 28;
		y = wa.Y + (cell / 5) * ch + layer * 28;
		w = cw;
		h = ch;
	}
	// tên tài khoản để làm tiêu đề cửa sổ Chrome (bỏ ký tự làm hỏng dòng lệnh)
	public static string WinName60(string profile)
	{
		string b = BaseProf60(profile), n;
		lock (GridNames60) { if (!GridNames60.TryGetValue(b, out n)) { n = ""; } }
		n = (n ?? "").Replace("\\"", "").Replace("\\\\", "").Replace("\\r", " ").Replace("\\n", " ").Trim();
		return n.Length > 60 ? n.Substring(0, 60) : n;
	}
	// hồ sơ (tài khoản) của 1 tiến trình Chrome: đọc --user-data-dir trong dòng lệnh
	private static string ProfileOfPid60(uint pid)
	{
		try
		{
			using ManagementObjectSearcher s = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE ProcessId = " + pid);
			foreach (ManagementObject o in s.Get())
			{
				string cl = (o["CommandLine"] as string) ?? "";
				System.Text.RegularExpressions.Match m = System.Text.RegularExpressions.Regex.Match(cl, "--user-data-dir=\\"?([^\\"]+?)\\"?(\\\\s--|\\"|$)");
				if (!m.Success || string.IsNullOrEmpty(Cdp.ProfileDir)) { continue; }
				string d = m.Groups[1].Value.TrimEnd('\\\\');
				if (string.Equals(d, Cdp.ProfileDir.TrimEnd('\\\\'), StringComparison.OrdinalIgnoreCase)) { return "main"; }
				string pre = Cdp.ProfileDir.TrimEnd('\\\\') + "-";
				if (d.StartsWith(pre, StringComparison.OrdinalIgnoreCase)) { return d.Substring(pre.Length); }
			}
		}
		catch { }
		return null;
	}`);
  rep("\t\tCenterRect(r.Right - r.Left, r.Bottom - r.Top, out int x, out int y, out int cw, out int ch);\n\t\tSetWindowPos(hwnd, IntPtr.Zero, x, y, cw, ch, SWP_NOZORDER | SWP_NOACTIVATE | SWP_SHOWWINDOW);\n\t\tCdp.Log?.Invoke(\"Cửa sổ Chrome của tool đang nằm ngoài màn hình, anh vừa bấm vào: đã đưa về giữa màn hình.\");",
    "\t\tstring prof60 = ProfileOfPid60(pid);   // bản 5.90 fix60: về đúng ô lưới của tài khoản (không còn ra giữa màn hình)\n\t\tint x, y, cw, ch;\n\t\tif (prof60 != null) { GridRect60(prof60, out x, out y, out cw, out ch); } else { CenterRect(r.Right - r.Left, r.Bottom - r.Top, out x, out y, out cw, out ch); }\n\t\tSetWindowPos(hwnd, IntPtr.Zero, x, y, cw, ch, SWP_NOZORDER | SWP_NOACTIVATE | SWP_SHOWWINDOW);\n\t\tCdp.Log?.Invoke(\"Cửa sổ Chrome của tool đang nằm ngoài màn hình, anh vừa bấm vào: đã đưa về \" + (prof60 != null ? \"ô lưới của tài khoản.\" : \"giữa màn hình.\"));");
});

// ---------- Cdp.cs ----------
patch('Cdp.cs', rep => {
  rep("\tprivate volatile bool curQuiet28;", "\tprivate volatile bool curQuiet28;\n\n\t// bản 5.90 fix60: Chrome này được mở HIỆN trên màn hình -> vẽ tỉ lệ 0,5 (--force-device-scale-factor=0.5): đơn vị cửa sổ của Chrome = 2 × điểm ảnh thật\n\tprivate volatile bool half60;");
  rep("\t\t\t\tProcess proc566 = Process.Start(new ProcessStartInfo(text, \"--remote-debugging-port=\" + Port + \" --user-data-dir=\\\"\" + Dir + \"\\\" --no-first-run --no-default-browser-check --disable-sync --window-size=1280,900 --disable-backgrounding-occluded-windows",
    "\t\t\t\t// bản 5.90 fix60 (anh chốt): mở HIỆN (không chạy ẩn, không đậu ngoài màn hình) -> đặt sẵn đúng ô lưới 5×3 của tài khoản, nội dung thu 50%; tiêu đề cửa sổ = tên tài khoản\n\t\t\t\tbool show60 = !flag && !startMinimized;\n\t\t\t\thalf60 = show60;\n\t\t\t\tstring size60 = \" --window-size=1280,900\";\n\t\t\t\tif (show60) { WindowGuard590.GridRect60(Profile, out int gx60, out int gy60, out int gw60, out int gh60); size60 = \" --force-device-scale-factor=0.5 --window-size=\" + (gw60 * 2) + \",\" + (gh60 * 2) + \" --window-position=\" + (gx60 * 2) + \",\" + (gy60 * 2); }\n\t\t\t\tstring nm60 = WindowGuard590.WinName60(Profile);\n\t\t\t\tif (!flag && nm60 != \"\") { size60 += \" --window-name=\\\"\" + nm60 + \"\\\"\"; }\n\t\t\t\tProcess proc566 = Process.Start(new ProcessStartInfo(text, \"--remote-debugging-port=\" + Port + \" --user-data-dir=\\\"\" + Dir + \"\\\" --no-first-run --no-default-browser-check --disable-sync\" + size60 + \" --disable-backgrounding-occluded-windows");
  rep("\t\tif (off567) { WindowGuard590.CenterRect(1280, 900, out int cx590, out int cy590, out int cw590, out int ch590); bounds567[\"left\"] = cx590;",
    "\t\tif (off567) { GridChrome60(out int cx590, out int cy590, out int cw590, out int ch590); bounds567[\"left\"] = cx590;   // bản 5.90 fix60: về ô lưới của tài khoản\n\t\t\t");
  rep("\t\t\tWindowGuard590.CenterRect(1280, 900, out int x41, out int y41, out int w41, out int h41);", "\t\t\tGridChrome60(out int x41, out int y41, out int w41, out int h41);   // bản 5.90 fix60: ô lưới của tài khoản (trước: giữa màn hình)");
  rep("\t// Bản 5.25: thu cửa sổ xuống taskbar", `\t// bản 5.90 fix60: ô lưới của tài khoản theo đơn vị cửa sổ của Chrome
	private void GridChrome60(out int x, out int y, out int w, out int h)
	{
		WindowGuard590.GridRect60(Profile, out x, out y, out w, out h);
		if (half60) { x *= 2; y *= 2; w *= 2; h *= 2; }
	}

	// bản 5.90 fix60: bấm "Mở cửa sổ quét" (chế độ có giao diện) -> đặt cửa sổ đúng ô lưới của tài khoản (kể cả khi đang hiện chỗ khác)
	public void GridPlace60(int w = 0)
	{
		if (IsHeadless() || ForceHeadless)
		{
			return;
		}
		Dictionary<string, object> d = Call("Browser.getWindowForTarget", null, 5000, w);
		if (d == null || !d.ContainsKey("windowId"))
		{
			return;
		}
		WindowGuard590.Quiet(3000);
		Call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", d["windowId"] }, { "bounds", new Dictionary<string, object> { { "windowState", "normal" } } } }, 5000, w);
		GridChrome60(out int x, out int y, out int cw, out int ch);
		Call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", d["windowId"] }, { "bounds", new Dictionary<string, object> { { "left", x }, { "top", y }, { "width", cw }, { "height", ch } } } }, 5000, w);
	}

	// Bản 5.25: thu cửa sổ xuống taskbar`);
});

// ---------- App.cs ----------
patch('App.cs', rep => {
  rep("\t\t\t\t\t\t\tcdp.Unminimize();\n\t\t\t\t\t\t\tcdp.Call(\"Page.bringToFront\", null, 5000);",
    "\t\t\t\t\t\t\tcdp.Unminimize();\n\t\t\t\t\t\t\ttry { cdp.GridPlace60(); } catch { }   // bản 5.90 fix60: xếp vào ô lưới 5×3 của tài khoản\n\t\t\t\t\t\t\tcdp.Call(\"Page.bringToFront\", null, 5000);");
  rep("\t\t\t\tcase \"/api/cdp/resetwin\":", `\t\t\t\tcase "/api/cdp/grid60":
				{
					// bản 5.90 fix60: JS gửi danh sách tài khoản theo thứ tự mục Tài khoản: [{id, name}, ...] -> thứ tự ô lưới + tiêu đề cửa sổ
					try
					{
						object[] arr60 = new JavaScriptSerializer().DeserializeObject(Encoding.UTF8.GetString(array5)) as object[];
						List<string> ids60 = new List<string>();
						Dictionary<string, string> names60 = new Dictionary<string, string>();
						foreach (object o60 in arr60 ?? new object[0])
						{
							Dictionary<string, object> d60 = o60 as Dictionary<string, object>;
							string id60 = (d60 != null && d60.ContainsKey("id")) ? Cdp.SafeProfile(d60["id"] as string) : null;
							if (id60 == null || ids60.Contains(id60)) { continue; }
							ids60.Add(id60);
							names60[id60] = (d60.ContainsKey("name") ? (d60["name"] as string) : "") ?? "";
						}
						WindowGuard590.GridOrder60 = ids60.ToArray();
						lock (WindowGuard590.GridNames60) { WindowGuard590.GridNames60.Clear(); foreach (KeyValuePair<string, string> kv in names60) { WindowGuard590.GridNames60[kv.Key] = kv.Value; } }
						SendJson(stream, Ok());
					}
					catch (Exception ex60)
					{
						SendJson(stream, Fail(ex60.Message));
					}
					break;
				}
				case "/api/cdp/resetwin":`);
});

// ---------- app.html: gửi thứ tự tài khoản cho phần lõi ----------
{
  const f = path.join(dir, 'app.html'); let h = fs.readFileSync(f, 'utf8');
  const rep = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) throw new Error('html match ' + n + ': ' + a.slice(0, 90)); h = h.replace(a, () => b); };
  rep("function scanAccsNow58() {", `// bản 5.90 fix60: báo phần lõi thứ tự mục Tài khoản + tên (ô lưới 5×3 của cửa sổ Chrome hiện trên màn hình, tiêu đề cửa sổ = tên tài khoản)
let grid60Last = '';
function grid60Sync() {
  if (!DESKTOP || LANE) return;
  try { const v = JSON.stringify(accounts41().map(a => ({ id: a.id, name: a.name || a.id }))); if (v === grid60Last) return; grid60Last = v; api('/api/cdp/grid60', v).catch(() => { grid60Last = ''; }); } catch (e) {}
}
setInterval(grid60Sync, 5000); setTimeout(grid60Sync, 1200);
function scanAccsNow58() {`);
  rep("async function openBrowser(mode, url, profile) {\n", "async function openBrowser(mode, url, profile) {\n  grid60Sync();   // fix60: thứ tự ô lưới mới nhất trước khi mở cửa sổ\n");
  const n0 = (h.match(/\(bản 5\.90 fix59\)\\n/g) || []).length; if (n0 !== 2) throw new Error('version labels ' + n0);
  h = h.replace(/\(bản 5\.90 fix59\)\\n/g, '(bản 5.90 fix60)\\n');
  fs.writeFileSync(f, h, 'utf8');
}
console.log('patched ok');
