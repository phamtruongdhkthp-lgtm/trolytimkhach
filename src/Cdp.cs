using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Management;
using System.Net;
using System.Net.Sockets;
using System.Net.WebSockets;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

internal class Cdp
{
	private class Conn
	{
		public ClientWebSocket ws;

		public int nextId;

		public string targetId;

		public int timeouts;

		public readonly object gate = new object();
	}

	public static readonly int BasePort = (int.TryParse(Environment.GetEnvironmentVariable("TROLYTIMKHACH_CDP_PORT"), out cdpPort) ? cdpPort : 47832);

	private static int cdpPort;

	private static readonly JavaScriptSerializer json = new JavaScriptSerializer
	{
		MaxJsonLength = int.MaxValue
	};

	public static string ProfileDir;

	public static Action<string> Log = delegate
	{
	};

	private static readonly Dictionary<string, Cdp> all = new Dictionary<string, Cdp>();

	private static readonly object reg = new object();

	public readonly string Profile;

	public int Port;

	private bool? curHeadless;

	private string curProxy;

	private readonly object startGate = new object();

	// bản 5.90 fix28: thêm cửa sổ 4 = cửa sổ ĐĂNG BÀI riêng — quét (0–3), đăng bài (4), đẩy bài (tab riêng) chạy cùng lúc trên 1 Chrome, không giành trang của nhau
	private readonly Conn[] conns = new Conn[5]
	{
		new Conn(),
		new Conn(),
		new Conn(),
		new Conn(),
		new Conn()
	};

	private static readonly string[] winNames = new string[5] { "cửa sổ gửi tin", "cửa sổ cuộn feed", "cửa sổ đọc bài 1", "cửa sổ đọc bài 2", "cửa sổ đăng bài" };

	public const int PostWin28 = 4;

	// bản 5.90 fix28: Chrome đang chạy kiểu cửa sổ thật đậu ngoài màn hình -> mọi cửa sổ / tab mở thêm cũng đậu ngoài màn hình
	private volatile bool curQuiet28;

	// bản 5.90 fix63 (anh chốt "ẩn hẳn"): Chrome đăng bài / Up của tài khoản (chạy lặng) LUÔN ẩn — không nằm trên màn hình, không có biểu tượng
	// taskbar, không có trong Alt+Tab (kiểu cửa sổ "công cụ" của fix47, trang vẫn được vẽ, bấm chuột vẫn ăn). everQuiet63: Chrome này đang dùng
	// chạy lặng; shown63: tool / anh vừa chủ động cho hiện (Hiện cửa sổ đăng, Mở cửa sổ, Facebook cần đăng nhập / xác minh, Kết bạn hiện) —
	// lúc đó trả cửa sổ về bình thường, tới lượt đăng / up sau (Park) thì ẩn lại.
	private volatile bool everQuiet63, shown63;

	private void Show63()
	{
		shown63 = true;
		try { lock (hidden48) { WindowGuard590.UnhideProfile48(hidden48); } } catch { }
	}

	private void Quiet63()
	{
		everQuiet63 = true;
		Keep46();
	}

	// bản 5.90 fix60: Chrome này được mở HIỆN trên màn hình -> vẽ tỉ lệ 0,5 (--force-device-scale-factor=0.5): đơn vị cửa sổ của Chrome = 2 × điểm ảnh thật
	private volatile bool half60;

	public volatile bool StopRequested;

	private string Base => "http://127.0.0.1:" + Port;

	private string Dir => ProfileDirOf(Profile);

	private static bool ForceHeadless => Environment.GetEnvironmentVariable("TROLYTIMKHACH_HEADLESS") == "1";

	private string Who
	{
		get
		{
			if (!(Profile == "main"))
			{
				return " (tài khoản " + Profile + ")";
			}
			return "";
		}
	}

	public bool HasSecond
	{
		get
		{
			for (int i = 1; i < PostWin28; i++)   // bản 5.90 fix28: chỉ tính cửa sổ phụ của quét
			{
				if (conns[i].targetId != null)
				{
					return true;
				}
			}
			return false;
		}
	}

	public static string SafeProfile(string id)
	{
		id = (id ?? "").Trim().ToLowerInvariant();
		if (!Regex.IsMatch(id, "^[a-z0-9]{1,20}$"))
		{
			return null;
		}
		return id;
	}

	public static string ProfileDirOf(string id)
	{
		id = SafeProfile(id) ?? "main";
		if (!(id == "main"))
		{
			return ProfileDir + "-" + id;
		}
		return ProfileDir;
	}

	public static string SafeProxy(string p)
	{
		p = (p ?? "").Trim();
		if (p == "")
		{
			return "";
		}
		if (!Regex.IsMatch(p, "^((https?|socks5?)://)?[A-Za-z0-9.\\-]{1,100}:\\d{2,5}$"))
		{
			return null;
		}
		return p;
	}

	public static Cdp For(string profile)
	{
		profile = SafeProfile(profile) ?? "main";
		lock (reg)
		{
			if (!all.TryGetValue(profile, out var value))
			{
				value = new Cdp(profile);
				all[profile] = value;
			}
			return value;
		}
	}

	public static Cdp[] All()
	{
		lock (reg)
		{
			return new List<Cdp>(all.Values).ToArray();
		}
	}

	public static void CloseAll()
	{
		Cdp[] array = All();
		for (int i = 0; i < array.Length; i++)
		{
			array[i].Close();
		}
	}

	public static void RequestStopAll()
	{
		Cdp[] array = All();
		for (int i = 0; i < array.Length; i++)
		{
			array[i].RequestStop();
		}
	}

	private static List<string> ChromeCmdLines()
	{
		//IL_000b: Unknown result type (might be due to invalid IL or missing references)
		//IL_0011: Expected O, but got Unknown
		//IL_0027: Unknown result type (might be due to invalid IL or missing references)
		//IL_002e: Expected O, but got Unknown
		List<string> list = new List<string>();
		try
		{
			ManagementObjectSearcher val = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE Name='msedge.exe' OR Name='chrome.exe'");
			try
			{
				ManagementObjectCollection val2 = val.Get();
				try
				{
					ManagementObjectCollection.ManagementObjectEnumerator enumerator = val2.GetEnumerator();
					try
					{
						while (enumerator.MoveNext())
						{
							ManagementObject val3 = (ManagementObject)enumerator.Current;
							ManagementObject val4 = val3;
							try
							{
								if (((ManagementBaseObject)val3)["CommandLine"] is string item)
								{
									list.Add(item);
								}
							}
							finally
							{
								((IDisposable)val4)?.Dispose();
							}
						}
					}
					finally
					{
						((IDisposable)enumerator)?.Dispose();
					}
				}
				finally
				{
					((IDisposable)val2)?.Dispose();
				}
			}
			finally
			{
				((IDisposable)val)?.Dispose();
			}
		}
		catch
		{
		}
		return list;
	}

	private static bool PortFree(int port)
	{
		try
		{
			TcpListener tcpListener = new TcpListener(IPAddress.Loopback, port);
			tcpListener.Start();
			tcpListener.Stop();
			return true;
		}
		catch
		{
			return false;
		}
	}

	private Cdp(string profile)
	{
		Profile = profile;
		Port = ((profile == "main") ? BasePort : FindRunningPort().GetValueOrDefault());
	}

	private int? FindRunningPort()
	{
		foreach (string item in ChromeCmdLines())
		{
			if (item.IndexOf("--user-data-dir=\"" + Dir + "\"", StringComparison.OrdinalIgnoreCase) >= 0)
			{
				Match match = Regex.Match(item, "--remote-debugging-port=(\\d+)");
				if (match.Success)
				{
					return int.Parse(match.Groups[1].Value);
				}
			}
		}
		return null;
	}

	private int PickPort()
	{
		HashSet<int> hashSet = new HashSet<int>();
		Cdp[] array = All();
		foreach (Cdp cdp in array)
		{
			if (cdp != this && cdp.Port > 0)
			{
				hashSet.Add(cdp.Port);
			}
		}
		for (int j = BasePort + 1; j <= BasePort + 60; j++)
		{
			if (!hashSet.Contains(j) && PortFree(j))
			{
				return j;
			}
		}
		throw new Exception("Không còn cổng trống để mở thêm trình duyệt cho tài khoản.");
	}

	private string HttpGet(string path, int timeoutMs)
	{
		HttpWebRequest obj = (HttpWebRequest)WebRequest.Create(Base + path);
		obj.Timeout = timeoutMs;
		obj.Proxy = null;
		using WebResponse webResponse = obj.GetResponse();
		using StreamReader streamReader = new StreamReader(webResponse.GetResponseStream(), Encoding.UTF8);
		return streamReader.ReadToEnd();
	}

	public bool Running()
	{
		if (Port <= 0)
		{
			return false;
		}
		try
		{
			HttpGet("/json/version", 1500);
			return true;
		}
		catch
		{
			return false;
		}
	}

	public bool IsHeadless()
	{
		if (curHeadless.HasValue)
		{
			return curHeadless.Value;
		}
		try
		{
			return HttpGet("/json/version", 1500).Contains("HeadlessChrome");
		}
		catch
		{
			return false;
		}
	}

	private bool ProfileInUse()
	{
		foreach (string item in ChromeCmdLines())
		{
			if (item.IndexOf("--user-data-dir=\"" + Dir + "\"", StringComparison.OrdinalIgnoreCase) >= 0)
			{
				return true;
			}
		}
		return false;
	}

	private bool PortHeldByOther()
	{
		foreach (string item in ChromeCmdLines())
		{
			if (item.Contains("--remote-debugging-port=" + Port + " ") && item.IndexOf("--user-data-dir=\"" + Dir + "\"", StringComparison.OrdinalIgnoreCase) < 0)
			{
				return true;
			}
		}
		return false;
	}

	// Bản 5.66 (lồng từ FB post v1.9.10): thu cửa sổ Chrome xuống taskbar ngay khi vừa tạo process (đường lặng windowq),
	// trước khi nối CDP — SW_SHOWMINNOACTIVE = hiện thu nhỏ mà KHÔNG cướp foreground. Tool chỉ chạy Windows nên không cần guard hệ điều hành.
	[System.Runtime.InteropServices.DllImport("user32.dll", SetLastError = true)]
	private static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
	private const int SW_SHOWMINNOACTIVE = 7;

	public string Start(string startUrl, bool headless, string proxy = null, bool startMinimized = false)
	{
		lock (startGate)
		{
			lastHeadless158 = headless; lastProxy158 = SafeProxy(proxy) ?? ""; asleep158 = false; Touch158();   // bản 5.90 fix158
			bool flag = headless || ForceHeadless;
			proxy = SafeProxy(proxy) ?? "";
			if (Running() && PortHeldByOther())
			{
				Log("Trình duyệt: cổng " + Port + " đang do hồ sơ khác giữ (bản cũ), tắt để mở đúng tài khoản " + Profile + ".");
				Close();
				for (int i = 0; i < 60; i++)
				{
					if (!Running())
					{
						break;
					}
					Thread.Sleep(250);
				}
			}
			if (Running())
			{
				if (IsHeadless() == headless && (curProxy == null || curProxy == proxy))
				{
					curProxy = proxy;
					return null;
				}
				Log("Trình duyệt " + Profile + ": đổi sang " + (headless ? "chạy ẩn (headless)" : "có giao diện") + ((curProxy != proxy) ? (", proxy " + ((proxy == "") ? "(mạng của máy)" : proxy)) : "") + ".");
				Close();
				bool flag2 = false;
				for (int j = 0; j < 60; j++)
				{
					if (!Running() && !ProfileInUse())
					{
						flag2 = true;
						break;
					}
					Thread.Sleep(250);
				}
				if (!flag2)
				{
					return "Không tắt được trình duyệt cũ của tài khoản để đổi chế độ. Đóng cửa sổ đó rồi thử lại.";
				}
			}
			if (ProfileInUse())
			{
				for (int k = 0; k < 40; k++)
				{
					if (!ProfileInUse())
					{
						break;
					}
					Thread.Sleep(250);
				}
			}
			if (ProfileInUse())
			{
				int? num = FindRunningPort();
				if (num.HasValue && num.Value != Port)
				{
					Port = num.Value;
					if (Running())
					{
						return null;
					}
				}
				return "Hồ sơ Chrome của tài khoản này đang mở ở cửa sổ khác. Đóng cửa sổ Chrome đó rồi thử lại.";
			}
			if (Profile != "main")
			{
				try
				{
					Port = PickPort();
				}
				catch (Exception ex)
				{
					return ex.Message;
				}
			}
			string folderPath = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
			string folderPath2 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
			string folderPath3 = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
			string[] obj = new string[5]
			{
				Path.Combine(folderPath2, "Google\\Chrome\\Application\\chrome.exe"),
				Path.Combine(folderPath, "Google\\Chrome\\Application\\chrome.exe"),
				Path.Combine(folderPath3, "Google\\Chrome\\Application\\chrome.exe"),
				Path.Combine(folderPath, "Microsoft\\Edge\\Application\\msedge.exe"),
				Path.Combine(folderPath2, "Microsoft\\Edge\\Application\\msedge.exe")
			};
			string text = null;
			string[] array = obj;
			foreach (string text2 in array)
			{
				if (File.Exists(text2))
				{
					text = text2;
					break;
				}
			}
			if (text == null)
			{
				return "Không tìm thấy Chrome hoặc Edge trên máy.";
			}
			Directory.CreateDirectory(Dir);
			TranslateOff141(Dir);   // bản 5.90 fix141: tắt bảng Google Translate trong hồ sơ Chrome
			try
			{
				WindowGuard590.Quiet(10000);   // bản 5.90 fix4: Chrome mới mở tự giành làm cửa sổ đang dùng — không phải anh bấm
				// bản 5.90 fix60 (anh chốt): mở HIỆN (không chạy ẩn, không đậu ngoài màn hình) -> đặt sẵn đúng ô lưới 5×3 của tài khoản, nội dung thu 50%; tiêu đề cửa sổ = tên tài khoản
				bool show60 = !flag && !startMinimized;
				half60 = false;   // bản 5.90 fix61 (anh chốt): bỏ tỉ lệ 50% cố định — mọi cửa sổ hiện là Chrome 100% bình thường như cửa sổ Up bài (phóng to là cỡ thường)
				string size60 = " --window-size=1280,900";
				if (show60) { WindowGuard590.GridRect60(Profile, out int gx60, out int gy60, out int gw60, out int gh60); size60 = " --window-size=" + gw60 + "," + gh60 + " --window-position=" + gx60 + "," + gy60; }   // fix61: đúng ô lưới, tỉ lệ 100% (Chrome tự nới tới ~516 điểm ảnh)
				string nm60 = WindowGuard590.WinName60(Profile);
				if (!flag && nm60 != "") { size60 += " --window-name=\"" + nm60 + "\""; }
				Process proc566 = Process.Start(new ProcessStartInfo(text, "--remote-debugging-port=" + Port + " --user-data-dir=\"" + Dir + "\" --no-first-run --no-default-browser-check --disable-sync" + size60 + " --disable-backgrounding-occluded-windows --disable-renderer-backgrounding --disable-background-timer-throttling --disable-features=CalculateNativeWinOcclusion,Translate,TranslateUI --disable-translate" + ((proxy != "") ? (" --proxy-server=\"" + proxy + "\"") : "") + (flag ? " --headless=new" : "") + ((startMinimized && !flag) ? " --window-position=-32000,-32000" : "") + " \"" + startUrl + "\"")  // bản 5.67: cửa sổ đăng lặng được tạo ngoài màn hình ngay từ đầu, không bung 0,5 giây nữa · bản 5.90 fix4: anh bấm taskbar thì WindowGuard590 kéo về giữa màn hình
				{
					UseShellExecute = true,
					WindowStyle = (startMinimized && !flag) ? ProcessWindowStyle.Minimized : ProcessWindowStyle.Normal
				});
				if (proc566 != null) { try { WindowGuard590.Mine180(proc566.Id); } catch { } }   // bản 5.90 fix180
				if (startMinimized && !flag && proc566 != null)
				{
					try
						{
							for (int i = 0; i < 100 && !proc566.HasExited; i++)
							{
								proc566.Refresh();
								if (proc566.MainWindowHandle != IntPtr.Zero)
								{
									ShowWindow(proc566.MainWindowHandle, SW_SHOWMINNOACTIVE);
									break;
								}
								Thread.Sleep(100);
							}
						}
						catch
						{
							// Thu nhỏ sớm thất bại thì lớp chặn CDP Minimize vẫn lo phần còn lại.
						}
					}
			}
			catch (Exception ex2)
			{
				return "Không mở được trình duyệt: " + ex2.Message;
			}
			for (int m = 0; m < 40; m++)
			{
				if (Running())
				{
					curHeadless = headless;
					curProxy = proxy;
					curQuiet28 = startMinimized && !flag;
					pin81 = false;   // bản 5.90 fix81: Chrome mở lại từ đầu -> bỏ giữ hiện
					if (curQuiet28) { shown63 = false; Quiet63(); } else if (!flag) { shown63 = true; }   // bản 5.90 fix63
					Log("Trình duyệt " + Profile + ": mở trên cổng " + Port + (headless ? " (chạy ẩn)." : (curQuiet28 ? " (cửa sổ thật đậu ngoài màn hình)." : ".")));
					return null;
				}
				Thread.Sleep(250);
			}
			return "Đã mở trình duyệt nhưng không kết nối được (cổng " + Port + "). Đóng cửa sổ đó rồi thử lại.";
		}
	}

	private static int W(int w)
	{
		if (w < 1 || w > 4)
		{
			return 0;
		}
		return w;
	}

	private List<Dictionary<string, object>> Pages()
	{
		List<Dictionary<string, object>> list = new List<Dictionary<string, object>>();
		if (!(json.DeserializeObject(HttpGet("/json/list", 3000)) is object[] array))
		{
			return list;
		}
		object[] array2 = array;
		for (int i = 0; i < array2.Length; i++)
		{
			if (array2[i] is Dictionary<string, object> dictionary && !(dictionary["type"] as string != "page"))
			{
				string text = (dictionary["url"] as string) ?? "";
				if (!text.StartsWith("devtools://") && !text.StartsWith("chrome-extension://"))
				{
					list.Add(dictionary);
				}
			}
		}
		return list;
	}

	public Dictionary<string, object> CurrentPage(int w = 0)
	{
		List<Dictionary<string, object>> list = Pages();
		if (W(w) > 0)
		{
			string tid = conns[W(w)].targetId;
			if (tid == null)
			{
				return null;
			}
			return list.Find((Dictionary<string, object> p) => p["id"] as string == tid);
		}
		HashSet<string> others = new HashSet<string>();
		for (int num = 1; num < conns.Length; num++)
		{
			if (conns[num].targetId != null)
			{
				others.Add(conns[num].targetId);
			}
		}
		Dictionary<string, object> dictionary = ((conns[0].targetId == null) ? null : list.Find((Dictionary<string, object> p) => p["id"] as string == conns[0].targetId));
		if (dictionary != null)
		{
			return dictionary;
		}
		Dictionary<string, object> dictionary2 = list.Find((Dictionary<string, object> p) => !others.Contains(p["id"] as string));
		if (dictionary2 != null)
		{
			conns[0].targetId = dictionary2["id"] as string;
		}
		return dictionary2;
	}

	// bản 5.90 fix65 (anh chốt): MỌI trang tool điều khiển (quét, đọc bài, bình luận, đăng bài, Up, Kết bạn, Tham gia nhóm…) — khung chat Messenger
	// nổi (có sẵn hoặc bật đột xuất khi có người nhắn tin) bị ẩn ngay trên trang đó: không đóng đoạn chat, không đánh dấu đã đọc, tài khoản không đổi gì.
	// Không ẩn khi: đang ở trang tin nhắn (/messages, messenger.com) hoặc tool đang tự nhắn tin cho khách (trang có dấu data-tlk-chatok).
	// Gắn bằng Page.addScriptToEvaluateOnNewDocument (chạy lại sau mỗi lần chuyển trang) + chạy ngay trên trang hiện tại; canh 0,7 giây/lần.
	internal const string ChatGuardJs65 = @"(() => { if (window.__tlkChat65) return 'had'; window.__tlkChat65 = 1;
  const LAB = /^(Đóng đoạn chat|Close chat|Thu nhỏ đoạn chat|Minimize chat|Cài đặt đoạn chat|Chat settings)$/i;
  const fx = e => { let c = e; while (c && c !== document.body && c !== document.documentElement) { if (getComputedStyle(c).position === 'fixed') return c; c = c.parentElement; } return null; };
  const small = c => { const r = c.getBoundingClientRect(); return r.width <= 560 && r.height <= innerHeight; };
  const hide = (c, how) => { if (!c || c.hasAttribute('data-tlk-chatg')) return; c.setAttribute('data-tlk-chatg', '1'); c.setAttribute('data-tlk-hid63', '1');
    c.style.setProperty(how, how === 'display' ? 'none' : 'hidden', 'important'); c.style.setProperty('pointer-events', 'none', 'important'); };
  const run = () => { try { const de = document.documentElement; if (!de || !document.body) return;
    const ok = /^\/(messages|e2ee)(\/|$)/.test(location.pathname) || /(^|\.)messenger\.com$/.test(location.hostname) || de.hasAttribute('data-tlk-chatok');
    if (ok) { document.querySelectorAll('[data-tlk-chatg]').forEach(c => { c.removeAttribute('data-tlk-chatg'); c.removeAttribute('data-tlk-hid63'); c.style.removeProperty('visibility'); c.style.removeProperty('display'); c.style.removeProperty('pointer-events'); }); return; }
    document.querySelectorAll('[aria-label]').forEach(b => { if (!LAB.test((b.getAttribute('aria-label') || '').trim())) return; const c = fx(b); if (c && small(c)) hide(c, 'visibility'); });
    document.querySelectorAll('[role=""menu""]').forEach(m => { if (/Mở trong Messenger|Open in Messenger/i.test(m.innerText || '')) { const c = fx(m); hide(c && small(c) ? c : m, 'display'); } });
  } catch (e) {} };
  run(); setInterval(run, 700); return 'ok'; })()";

	private static void ChatGuard65(Func<string, Dictionary<string, object>, Dictionary<string, object>> call)
	{
		try { call("Page.enable", null); } catch { }   // không bật Page thì Chrome không chạy script gắn sẵn ở trang mới (đã thử)
		try { call("Page.addScriptToEvaluateOnNewDocument", new Dictionary<string, object> { { "source", ChatGuardJs65 } }); } catch { }
		try { call("Runtime.evaluate", new Dictionary<string, object> { { "expression", ChatGuardJs65 }, { "returnByValue", true } }); } catch { }
	}

	private void EnsureSocket(int w)
	{
		Conn conn = conns[w];
		bool made30 = false;   // bản 5.90 fix30: vừa tạo cửa sổ mới cho slot này
		// Bản 5.27: dựng socket tối đa 2 lần. Lệnh Emulation ở cuối có thể tự reset socket
		// (trang đã chết -> lệnh đó timeout, Call bên trong gọi ResetSocket) — bản cũ nuốt lỗi
		// đó rồi trả về với ws = null, khiến Call ở ngoài dính NullReferenceException khi
		// gọi conn.ws.SendAsync. Nay kiểm lại socket sau Emulation, chết thì dựng lại 1 lần;
		// khi đó Call đã xóa targetId (2 timeout liên tiếp) nên lần dựng lại mở target mới.
		for (int attempt = 0; attempt < 2; attempt++)
		{
			if (conn.ws != null && conn.ws.State == WebSocketState.Open)
			{
				return;
			}
			if (conn.ws != null)
			{
				try
				{
					conn.ws.Dispose();
				}
				catch
				{
				}
				conn.ws = null;
			}
			Dictionary<string, object> dictionary = CurrentPage(w);
			if (dictionary == null && w > 0)
			{
				Dictionary<string, object> dictionary2 = Call("Target.createTarget", new Dictionary<string, object>
				{
					{ "url", "about:blank" },
					{ "newWindow", true },
					{ "background", true }
				}, 15000);
				conn.targetId = (dictionary2.ContainsKey("targetId") ? (dictionary2["targetId"] as string) : null);
				made30 = true;
				for (int i = 0; i < 20; i++)
				{
					if (dictionary != null)
					{
						break;
					}
					dictionary = CurrentPage(w);
					if (dictionary == null)
					{
						Thread.Sleep(250);
					}
				}
				Log("Quét" + Who + ": mở " + winNames[w] + " chạy song song.");
			}
			if (dictionary == null)
			{
				throw new Exception((w > 0) ? ("Không mở được " + winNames[w] + ".") : "Cửa sổ quét không có tab nào đang mở.");
			}
			ClientWebSocket clientWebSocket = new ClientWebSocket();
			clientWebSocket.Options.KeepAliveInterval = TimeSpan.FromSeconds(20.0);
			clientWebSocket.ConnectAsync(new Uri((string)dictionary["webSocketDebuggerUrl"]), CancellationToken.None).GetAwaiter().GetResult();
			conn.ws = clientWebSocket;
			try
			{
				Call("Emulation.setFocusEmulationEnabled", new Dictionary<string, object> { { "enabled", true } }, 5000, w);
			}
			catch
			{
			}
			ChatGuard65((m, a) => Call(m, a, 5000, w));   // bản 5.90 fix65: khung chat Messenger nổi không được che trang tool đang làm
			// bản 5.90 fix30: cửa sổ vừa mở thêm -> đẩy ra ngoài màn hình qua CHÍNH phiên của cửa sổ đó (fix28 gọi qua phiên cửa sổ 0 nên Chrome
			// không nhận, cửa sổ cuộn feed / đọc bài / đăng bài vẫn hiện trên màn hình)
			if (made30 && conn.ws != null && conn.ws.State == WebSocketState.Open)
			{
				made30 = false;
				ParkAt30((m, a) => Call(m, a, 5000, w));
			}
			if (conn.ws != null && conn.ws.State == WebSocketState.Open)
			{
				return;
			}
		}
		throw new Exception("Không nối lại được " + winNames[w] + " (phiên trang đã chết).");
	}

	public Dictionary<string, object> Call(string method, Dictionary<string, object> args, int timeoutMs, int w = 0)
	{
		w = W(w);
		Conn conn = conns[w];
		lock (conn.gate)
		{
			for (int i = 0; i < 2; i++)
			{
				try
				{
					EnsureSocket(w);
					int num = ++conn.nextId;
					byte[] bytes = Encoding.UTF8.GetBytes(json.Serialize((object)new Dictionary<string, object>
					{
						{ "id", num },
						{ "method", method },
						{
							"params",
							args ?? new Dictionary<string, object>()
						}
					}));
					using CancellationTokenSource cancellationTokenSource = new CancellationTokenSource(timeoutMs);
					conn.ws.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, endOfMessage: true, cancellationTokenSource.Token).GetAwaiter().GetResult();
					byte[] array = new byte[65536];
					Dictionary<string, object> dictionary;
					object value;
					do
					{
						MemoryStream memoryStream = new MemoryStream();
						WebSocketReceiveResult result;
						do
						{
							result = conn.ws.ReceiveAsync(new ArraySegment<byte>(array), cancellationTokenSource.Token).GetAwaiter().GetResult();
							if (result.MessageType == WebSocketMessageType.Close)
							{
								throw new WebSocketException("Trình duyệt đã đóng kết nối.");
							}
							memoryStream.Write(array, 0, result.Count);
						}
						while (!result.EndOfMessage);
						dictionary = json.DeserializeObject(Encoding.UTF8.GetString(memoryStream.ToArray())) as Dictionary<string, object>;
					}
					while (dictionary == null || !dictionary.TryGetValue("id", out value) || Convert.ToInt32(value) != num);
					if (dictionary.TryGetValue("error", out var value2))
					{
						Dictionary<string, object> dictionary2 = value2 as Dictionary<string, object>;
						throw new Exception("Trình duyệt báo lỗi: " + ((dictionary2 != null && dictionary2.ContainsKey("message")) ? dictionary2["message"] : value2));
					}
					conn.timeouts = 0;
					object value3;
					return dictionary.TryGetValue("result", out value3) ? (value3 as Dictionary<string, object>) : new Dictionary<string, object>();
				}
				catch (OperationCanceledException)
				{
					// Bản 5.27: timeout 2 lần liên tiếp trên cùng một target của cửa sổ phụ thì bỏ
					// target đó — lần gọi sau tự mở target mới thay vì dùng lại target đã chết
					// (bản cũ giữ targetId nên lỗi lặp vô hạn tới hết lượt quét).
					conn.timeouts++;
					ResetSocket(w);
					if (w > 0 && conn.timeouts >= 2)
					{
						conn.targetId = null;
						conn.timeouts = 0;
					}
					throw new Exception("Trình duyệt phản hồi quá lâu.");
				}
				catch (WebSocketException)
				{
					ResetSocket(w);
					if (w > 0)
					{
						conn.targetId = null;
					}
					if (i == 1)
					{
						throw new Exception("Mất kết nối với cửa sổ quét" + Who + ". Có thể anh đã đóng nó.");
					}
				}
				catch (Exception ex527) when (ex527 is NullReferenceException || ex527 is ObjectDisposedException)
				{
					// Bản 5.27: socket bị reset giữa chừng cũng xử lý như mất kết nối — dọn socket,
					// bỏ target của cửa sổ phụ rồi thử lại 1 lần (lần thử lại tự mở target mới).
					// Bản cũ không bắt 2 loại này nên lỗi thoát thẳng ra ngoài và trạng thái hỏng
					// giữ nguyên, khiến mọi nhóm sau trong lượt quét đều lỗi giống hệt.
					ResetSocket(w);
					if (w > 0)
					{
						conn.targetId = null;
					}
					if (i == 1)
					{
						throw new Exception("Mất kết nối với cửa sổ quét" + Who + ". Có thể anh đã đóng nó.");
					}
				}
				catch (WebException)
				{
					ResetSocket(w);
					throw new Exception("Cửa sổ quét" + Who + " chưa mở hoặc đã bị đóng.");
				}
			}
			throw new Exception("Không gửi được lệnh tới trình duyệt.");
		}
	}

	private void ResetSocket(int w)
	{
		Conn conn = conns[W(w)];
		try
		{
			if (conn.ws != null)
			{
				conn.ws.Dispose();
			}
		}
		catch
		{
		}
		conn.ws = null;
	}

	public object Eval(string expression, int timeoutMs, int w = 0)
	{
		Dictionary<string, object> dictionary = Call("Runtime.evaluate", new Dictionary<string, object>
		{
			{ "expression", expression },
			{ "returnByValue", true },
			{ "awaitPromise", true }
		}, timeoutMs, w);
		if (dictionary == null || (!dictionary.ContainsKey("result") && !dictionary.ContainsKey("exceptionDetails")))
		{
			throw new Exception("Trang đang tải lại, chưa đọc được (thử lại).");
		}
		if (dictionary.TryGetValue("exceptionDetails", out var value))
		{
			Dictionary<string, object> dictionary2 = value as Dictionary<string, object>;
			throw new Exception("Lỗi khi đọc trang: " + ExDesc111(dictionary2, expression));   // bản 5.90 fix111
		}
		if (!(dictionary["result"] is Dictionary<string, object> dictionary3) || !dictionary3.TryGetValue("value", out var value2))
		{
			return null;
		}
		return value2;
	}

	public void RequestStop()
	{
		StopRequested = true;
		try
		{
			if (Running())
			{
				Call("Page.stopLoading", null, 3000);
			}
		}
		catch
		{
		}
		for (int i = 1; i < conns.Length; i++)
		{
			try
			{
				if (Running() && conns[i].targetId != null)
				{
					Call("Page.stopLoading", null, 3000, i);
				}
			}
			catch
			{
			}
		}
	}

	public void Navigate(string url, int w = 0)
	{
		StopRequested = false;
		Call("Page.navigate", new Dictionary<string, object> { { "url", url } }, 30000, w);
		for (int i = 0; i < 15; i++)
		{
			if (StopRequested)
			{
				break;
			}
			Thread.Sleep(100);
		}
		for (int j = 0; j < 46; j++)
		{
			if (StopRequested)
			{
				break;
			}
			try
			{
				if (Eval("document.readyState", 5000, w) as string == "complete")
				{
					return;
				}
			}
			catch
			{
			}
			for (int k = 0; k < 5; k++)
			{
				if (StopRequested)
				{
					break;
				}
				Thread.Sleep(100);
			}
		}
		if (StopRequested)
		{
			throw new Exception("Đã dừng theo yêu cầu.");
		}
	}

	public bool Unminimize(int w = 0)
	{
		if (IsHeadless() || ForceHeadless)
		{
			return false;
		}
		if (W(w) > 0 && conns[W(w)].targetId == null)
		{
			return false;
		}
		Dictionary<string, object> dictionary = Call("Browser.getWindowForTarget", null, 5000, w);
		Dictionary<string, object> dictionary2 = (dictionary.ContainsKey("bounds") ? (dictionary["bounds"] as Dictionary<string, object>) : null);
		if (dictionary2 == null)
		{
			return false;
		}
		string state567 = dictionary2.ContainsKey("windowState") ? (dictionary2["windowState"] as string) : "";
		double left567 = 0, top567 = 0;
		bool hasPos567 = false;
		try { if (dictionary2.ContainsKey("left")) { left567 = Convert.ToDouble(dictionary2["left"]); hasPos567 = true; } } catch { }
		try { if (dictionary2.ContainsKey("top")) { top567 = Convert.ToDouble(dictionary2["top"]); hasPos567 = true; } } catch { }
		bool off567 = hasPos567 && (left567 <= -10000 || top567 <= -10000);  // bản 5.67: cửa sổ đăng lặng tạo ở -32000,-32000 phải được đưa về màn hình khi cần hiện
		if (state567 != "minimized" && !off567)
		{
			return false;
		}
		Show63();   // bản 5.90 fix63: chủ động đưa cửa sổ lên -> bỏ ẩn taskbar, bộ ẩn đứng yên tới lượt đăng / up sau
		Dictionary<string, object> bounds567 = new Dictionary<string, object> { { "windowState", "normal" } };
		if (off567) { GridChrome60(out int cx590, out int cy590, out int cw590, out int ch590); bounds567["left"] = cx590;   // bản 5.90 fix60: về ô lưới của tài khoản
			 bounds567["top"] = cy590; bounds567["width"] = cw590; bounds567["height"] = ch590; }   // bản 5.90 fix4: về giữa màn hình (trước đây 100,100)
		Call("Browser.setWindowBounds", new Dictionary<string, object>
		{
			{
				"windowId",
				dictionary["windowId"]
			},
			{
				"bounds",
				bounds567
			}
		}, 5000, w);
		return true;
	}

	// Bản 5.90 fix4: đường đăng lặng (windowq) không thu nhỏ cửa sổ nữa mà ĐẬU ngoài màn hình ở trạng thái thường:
	// cửa sổ thu nhỏ thì lúc tool mở tab đăng bài Chrome tự bung cửa sổ ra (sẽ bật lên giữa màn hình anh), còn đậu ngoài màn hình thì
	// trang vẫn được vẽ (nút Đăng ăn chuột) mà không hiện gì. Cửa sổ anh đang mở xem trên màn hình thì để nguyên, không giật đi.
	public bool Park(int w = 0)
	{
		if (pin81 && W(w) == 0)
		{
			return false;   // bản 5.90 fix81: anh vừa bấm "Mở cửa sổ" -> cửa sổ chính giữ hiện, tool không dời ra ngoài
		}
		if (IsHeadless() || ForceHeadless)
		{
			return false;
		}
		if (W(w) > 0 && conns[W(w)].targetId == null)
		{
			return false;
		}
		Dictionary<string, object> dictionary = Call("Browser.getWindowForTarget", null, 5000, w);
		Dictionary<string, object> dictionary2 = (dictionary.ContainsKey("bounds") ? (dictionary["bounds"] as Dictionary<string, object>) : null);
		if (dictionary2 == null)
		{
			return false;
		}
		string state = dictionary2.ContainsKey("windowState") ? (dictionary2["windowState"] as string) : "";
		if (state != "minimized")
		{
			// bản 5.90 fix6 (anh chốt): Chrome đăng bài chỉ nằm ở taskbar. Cửa sổ đang hiện trên màn hình (mở từ Kiểm tra / Mở cửa sổ / lần bấm taskbar trước)
			// cũng được dời ra ngoài — trừ khi anh đang dùng chính cửa sổ đó (là cửa sổ đang dùng trên màn hình)
			double l590 = 0, t590 = 0;
			try { l590 = Convert.ToDouble(dictionary2["left"]); t590 = Convert.ToDouble(dictionary2["top"]); } catch { }
			Quiet63();   // bản 5.90 fix63: Chrome này dùng chạy lặng -> luôn ẩn khỏi màn hình + taskbar
			if (WindowGuard590.OffScreen((int)l590, (int)t590))
			{
				shown63 = false;
				return false;
			}
			if (WindowGuard590.ForegroundIsProfile(Dir))
			{
				return false;
			}
			shown63 = false;
			WindowGuard590.Quiet(3000);
			if (state != "normal")
			{
				Call("Browser.setWindowBounds", new Dictionary<string, object>
				{
					{ "windowId", dictionary["windowId"] },
					{ "bounds", new Dictionary<string, object> { { "windowState", "normal" } } }
				}, 5000, w);
			}
			Call("Browser.setWindowBounds", new Dictionary<string, object>
			{
				{ "windowId", dictionary["windowId"] },
				{ "bounds", new Dictionary<string, object> { { "left", -32000 }, { "top", -32000 }, { "width", 1280 }, { "height", 900 } } }
			}, 5000, w);
			Log?.Invoke("Chrome tài khoản " + Profile + " đang hiện trên màn hình: đã ẩn đi (không hiện trên màn hình, không ở taskbar — muốn xem bấm \"Hiện cửa sổ đăng\" trong tool).");
			return true;
		}
		Quiet63();
		shown63 = false;
		WindowGuard590.Quiet(3000);
		if (WindowGuard590.ParkMinimized(Dir) > 0)
		{
			return true;
		}
		// dự phòng khi không tìm được cửa sổ bằng Windows: khôi phục rồi dời ra ngoài (có thể lóe lên màn hình một chút)
		Call("Browser.setWindowBounds", new Dictionary<string, object>
		{
			{ "windowId", dictionary["windowId"] },
			{ "bounds", new Dictionary<string, object> { { "windowState", "normal" } } }
		}, 5000, w);
		Call("Browser.setWindowBounds", new Dictionary<string, object>
		{
			{ "windowId", dictionary["windowId"] },
			{ "bounds", new Dictionary<string, object> { { "left", -32000 }, { "top", -32000 }, { "width", 1280 }, { "height", 900 } } }
		}, 5000, w);
		return true;
	}

	// bản 5.90 fix60: ô lưới của tài khoản theo đơn vị cửa sổ của Chrome
	private void GridChrome60(out int x, out int y, out int w, out int h)
	{
		WindowGuard590.GridRect60(Profile, out x, out y, out w, out h);
		if (half60) { x *= 2; y *= 2; w *= 2; h *= 2; }
	}

	// bản 5.90 fix81 (anh chốt): nút "Mở cửa sổ" ở trang Tài khoản -> cửa sổ chính hiện TO giữa màn hình (85% vùng làm việc) và GIỮ hiện:
	// lượt đăng / Up sau không dời ra ngoài, không ẩn khỏi taskbar, cho tới khi Chrome của tài khoản tắt rồi mở lại
	private volatile bool pin81;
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
		if (idle >= 20)   // bản 5.90 fix166: rảnh 20 phút thì tạm đóng (trước 30)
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
	}
	public void ShowBig81()
	{
		if (IsHeadless() || ForceHeadless)
		{
			return;
		}
		pin81 = true;
		Show63();
		Dictionary<string, object> d = Call("Browser.getWindowForTarget", null, 5000, 0);
		if (d == null || !d.ContainsKey("windowId"))
		{
			return;
		}
		WindowGuard590.Quiet(3000);
		Call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", d["windowId"] }, { "bounds", new Dictionary<string, object> { { "windowState", "normal" } } } }, 5000, 0);
		WindowGuard590.BigRect81(out int x, out int y, out int cw, out int ch);
		Call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", d["windowId"] }, { "bounds", new Dictionary<string, object> { { "left", x }, { "top", y }, { "width", cw }, { "height", ch } } } }, 5000, 0);
	}

	// bản 5.90 fix60: bấm "Mở cửa sổ quét" (chế độ có giao diện) -> đặt cửa sổ đúng ô lưới của tài khoản (kể cả khi đang hiện chỗ khác)
	public void GridPlace60(int w = 0)
	{
		if (IsHeadless() || ForceHeadless)
		{
			return;
		}
		Show63();   // bản 5.90 fix63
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

	// Bản 5.25: thu cửa sổ xuống taskbar (đăng bài chạy lặng phía sau, không chiếm màn hình) — bản đối của Unminimize
	public bool Minimize(int w = 0)
	{
		if (IsHeadless() || ForceHeadless)
		{
			return false;
		}
		if (W(w) > 0 && conns[W(w)].targetId == null)
		{
			return false;
		}
		Dictionary<string, object> dictionary = Call("Browser.getWindowForTarget", null, 5000, w);
		Dictionary<string, object> dictionary2 = (dictionary.ContainsKey("bounds") ? (dictionary["bounds"] as Dictionary<string, object>) : null);
		if (dictionary2 == null || (dictionary2.ContainsKey("windowState") ? (dictionary2["windowState"] as string) : "") == "minimized")
		{
			return false;
		}
		Call("Browser.setWindowBounds", new Dictionary<string, object>
		{
			{
				"windowId",
				dictionary["windowId"]
			},
			{
				"bounds",
				new Dictionary<string, object> { { "windowState", "minimized" } }
			}
		}, 5000, w);
		return true;
	}

	public void SetFiles(string js, string[] files, int w = 0)
	{
		Dictionary<string, object> dictionary = Call("Runtime.evaluate", new Dictionary<string, object>
		{
			{ "expression", js },
			{ "returnByValue", false }
		}, 15000, w);
		Dictionary<string, object> dictionary2 = (dictionary.ContainsKey("result") ? (dictionary["result"] as Dictionary<string, object>) : null);
		if (dictionary2 == null || !dictionary2.ContainsKey("objectId"))
		{
			throw new Exception("MEDIA_INPUT_NOT_FOUND: không thấy ô chọn ảnh / video trong khung soạn bài.");
		}
		Call("DOM.setFileInputFiles", new Dictionary<string, object>
		{
			{ "files", files },
			{
				"objectId",
				dictionary2["objectId"]
			}
		}, 30000, w);
	}

	public string Screenshot(int w = 0)
	{
		Dictionary<string, object> dictionary = Call("Page.captureScreenshot", new Dictionary<string, object>
		{
			{ "format", "jpeg" },
			{ "quality", 60 }
		}, 20000, w);
		if (!dictionary.ContainsKey("data"))
		{
			return "";
		}
		return dictionary["data"] as string;
	}

	// bản 5.90 fix28 / fix30: Chrome chạy lặng (cửa sổ thật đậu ngoài màn hình) -> cửa sổ vừa mở thêm cũng đẩy ra ngoài màn hình, trang vẫn được vẽ như cửa sổ thường.
	// fix30: lệnh phải đi qua CHÍNH phiên của cửa sổ mới (call), giống Park() đã chạy đúng từ fix4; lỗi thì ghi nhật ký (fix28 nuốt lỗi im lặng)
	// bản 5.90 fix41: cửa sổ vừa mở đưa về GIỮA MÀN HÌNH và lên trước (Kết bạn ở mục Tiện ích — anh muốn nhìn tool cuộn và bấm)
	private void ShowAt41(Func<string, Dictionary<string, object>, Dictionary<string, object>> call)
	{
		try
		{
			WindowGuard590.Quiet(3000);
			Show63();   // bản 5.90 fix63: Kết bạn chế độ hiện -> không ẩn
			Dictionary<string, object> r = call("Browser.getWindowForTarget", null);
			if (r == null || !r.ContainsKey("windowId"))
			{
				return;
			}
			call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "windowState", "normal" } } } });
			GridChrome60(out int x41, out int y41, out int w41, out int h41);   // bản 5.90 fix60: ô lưới của tài khoản (trước: giữa màn hình)
			call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "left", x41 }, { "top", y41 }, { "width", w41 }, { "height", h41 } } } });
			call("Page.bringToFront", null);
		}
		catch (Exception ex)
		{
			Log?.Invoke("Chrome tài khoản " + Profile + ": chưa đưa được cửa sổ Kết bạn ra giữa màn hình (" + ex.Message + ").");
		}
	}

	private void ParkAt30(Func<string, Dictionary<string, object>, Dictionary<string, object>> call, bool force = false)
	{
		if (!curQuiet28 && !force)
		{
			return;
		}
		try
		{
			WindowGuard590.Quiet(3000);
			Dictionary<string, object> r = call("Browser.getWindowForTarget", null);
			if (r == null || !r.ContainsKey("windowId"))
			{
				return;
			}
			Dictionary<string, object> b = r.ContainsKey("bounds") ? (r["bounds"] as Dictionary<string, object>) : null;
			string state = (b != null && b.ContainsKey("windowState")) ? (b["windowState"] as string) : "";
			if (state != "normal")
			{
				call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "windowState", "normal" } } } });
			}
			call("Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "left", -32000 }, { "top", -32000 }, { "width", 1280 }, { "height", 900 } } } });
		}
		catch (Exception ex)
		{
			Log?.Invoke("Chrome tài khoản " + Profile + ": chưa đẩy được cửa sổ mới ra ngoài màn hình (" + ex.Message + ").");
		}
	}

	// bản 5.90 fix31: Chrome QUÉT riêng (hồ sơ "<tài khoản>zscan", chạy headless) dùng phiên đăng nhập chép từ Chrome chính của tài khoản
	// (đăng bài / up vẫn ở Chrome chính, cửa sổ thật đậu ngoài màn hình). Chép cookie Facebook qua CDP — không chép file vì Chrome đang chạy
	// khóa file cookie. Chrome chính chưa mở thì mở lặng ngoài màn hình để lấy cookie. Trả null = được, chuỗi = lý do lỗi.
	public static string SyncLogin31(Cdp src, Cdp dst, string proxy, bool reload)
	{
		try
		{
			if (!src.Running())
			{
				string e = src.Start("https://www.facebook.com/", false, proxy, true);
				if (e != null)
				{
					return "chưa chép được đăng nhập sang Chrome quét của " + src.Profile + ": " + e;
				}
				try
				{
					src.Park();
				}
				catch
				{
				}
			}
			object[] arr = null;
			try
			{
				Dictionary<string, object> r = src.Call("Network.getAllCookies", null, 10000);
				arr = (r != null && r.ContainsKey("cookies")) ? (r["cookies"] as object[]) : null;
			}
			catch
			{
			}
			if (arr == null)
			{
				Dictionary<string, object> r2 = src.Call("Network.getCookies", new Dictionary<string, object> { { "urls", new object[] { "https://www.facebook.com/", "https://m.facebook.com/", "https://web.facebook.com/", "https://www.messenger.com/", "https://upload.facebook.com/" } } }, 10000);
				arr = (r2 != null && r2.ContainsKey("cookies")) ? (r2["cookies"] as object[]) : null;
			}
			if (arr == null)
			{
				return "chưa chép được đăng nhập sang Chrome quét của " + src.Profile + " (không đọc được cookie).";
			}
			List<object> list = new List<object>();
			bool hasUser = false;
			foreach (object o in arr)
			{
				Dictionary<string, object> c = o as Dictionary<string, object>;
				if (c == null)
				{
					continue;
				}
				string dom = ((c.ContainsKey("domain") ? (c["domain"] as string) : null) ?? "").ToLowerInvariant();
				if (!dom.EndsWith("facebook.com") && !dom.EndsWith("messenger.com") && !dom.EndsWith("fbcdn.net"))
				{
					continue;
				}
				Dictionary<string, object> p = new Dictionary<string, object>();
				foreach (string k in new string[] { "name", "value", "domain", "path", "secure", "httpOnly", "sameSite", "priority", "sourceScheme" })
				{
					if (c.ContainsKey(k) && c[k] != null)
					{
						p[k] = c[k];
					}
				}
				bool session = c.ContainsKey("session") && c["session"] is bool sb && sb;
				if (!session && c.ContainsKey("expires") && c["expires"] != null)
				{
					p["expires"] = c["expires"];
				}
				if ((c.ContainsKey("name") ? (c["name"] as string) : "") == "c_user")
				{
					hasUser = true;
				}
				list.Add(p);
			}
			if (!hasUser)
			{
				return "Chrome chính của tài khoản " + src.Profile + " chưa đăng nhập Facebook nên Chrome quét chưa có phiên đăng nhập.";
			}
			dst.Call("Network.setCookies", new Dictionary<string, object> { { "cookies", list.ToArray() } }, 10000);
			if (reload)
			{
				try
				{
					dst.Navigate("https://www.facebook.com/");
				}
				catch
				{
				}
			}
			return null;
		}
		catch (Exception ex)
		{
			return "chưa chép được đăng nhập sang Chrome quét của " + src.Profile + ": " + ex.Message;
		}
	}

	// bản 5.90 fix30: dời mọi cửa sổ phụ đang mở (1–4) ra ngoài màn hình — Park() bỏ qua cửa sổ anh đang dùng / đã ở ngoài màn hình
	public void ParkExtras30()
	{
		for (int i = 1; i < conns.Length; i++)
		{
			if (conns[i].targetId == null)
			{
				continue;
			}
			try
			{
				Park(i);
			}
			catch
			{
			}
		}
	}

	public int[] Extras()
	{
		List<int> list = new List<int>();
		for (int i = 1; i < conns.Length; i++)
		{
			if (conns[i].targetId != null)
			{
				list.Add(i);
			}
		}
		return list.ToArray();
	}

	// Bản 5.32: liệt kê mọi tab (page target) trong trình duyệt của hồ sơ này, kèm tab gốc
	// (openerId) và id của chính cửa sổ đang hỏi — agent lấy link dùng để nhận diện tab phụ
	// vừa mở bằng Ctrl+click vào giờ đăng (tab phụ có openerId = cửa sổ feed).
	public Dictionary<string, object> Tabs532(int w)
	{
		Dictionary<string, object> result = new Dictionary<string, object>();
		result["self"] = conns[W(w)].targetId ?? "";
		List<object> list = new List<object>();
		try
		{
			Dictionary<string, object> r = Call("Target.getTargets", new Dictionary<string, object>(), 5000);
			object[] infos = ((r != null && r.ContainsKey("targetInfos")) ? (r["targetInfos"] as object[]) : null);
			if (infos != null)
			{
				for (int i = 0; i < infos.Length; i++)
				{
					Dictionary<string, object> d = infos[i] as Dictionary<string, object>;
					if (d == null)
					{
						continue;
					}
					string type = (d.ContainsKey("type") ? (d["type"] as string) : null) ?? "";
					if (type != "page")
					{
						continue;
					}
					Dictionary<string, object> t = new Dictionary<string, object>();
					t["id"] = (d.ContainsKey("targetId") ? (d["targetId"] as string) : null) ?? "";
					t["url"] = (d.ContainsKey("url") ? (d["url"] as string) : null) ?? "";
					t["opener"] = (d.ContainsKey("openerId") ? (d["openerId"] as string) : null) ?? "";
					list.Add(t);
				}
			}
		}
		catch
		{
		}
		result["tabs"] = list.ToArray();
		return result;
	}

	// Bản 5.32: đóng một tab phụ theo targetId. Không bao giờ đóng 1 trong 4 cửa sổ làm việc.
	public bool CloseTab532(string targetId)
	{
		if (string.IsNullOrEmpty(targetId))
		{
			return false;
		}
		for (int i = 0; i < conns.Length; i++)
		{
			if (conns[i] != null && conns[i].targetId == targetId)
			{
				return false;
			}
		}
		try
		{
			Call("Target.closeTarget", new Dictionary<string, object> { { "targetId", targetId } }, 5000);
			return true;
		}
		catch
		{
			return false;
		}
	}

	// Bản 5.71: tab phụ riêng cho đẩy bài — mỗi lượt đẩy chạy trên 1 tab thật trong Chrome của tài khoản đó, không dùng chung tab đăng/quét.
	private sealed class TabConn71
	{
		public ClientWebSocket ws;
		public object gate = new object();
		public int nextId;
		public bool park46;
		public IntPtr hwnd47;   // bản 5.90 fix47: cửa sổ Windows của tab chạy lặng (để giữ ẩn khỏi taskbar) — park46 ở trên: bản5.90 fix46: cửa sổ chạy lặng bắt buộc (Kết bạn / Tham gia nhóm)
	}
	private readonly Dictionary<string, TabConn71> tabs71 = new Dictionary<string, TabConn71>();
	private readonly object tabs71Gate = new object();
	// bản 5.90 fix46 (anh chốt): cửa sổ chạy lặng của Kết bạn / Tham gia nhóm (park) KHÔNG BAO GIỜ nằm trên màn hình —
	// bị kéo vào (bộ canh taskbar tưởng anh bấm, Chrome tự bật lên, thu nhỏ / phóng to) thì trong 1 giây dời ra ngoài lại.
	private Thread keep46;
	private readonly HashSet<string> told46 = new HashSet<string>();
	private readonly HashSet<IntPtr> hidden48 = new HashSet<IntPtr>();   // bản 5.90 fix48: cửa sổ chính đã ẩn tạm khỏi taskbar
	private long last48;
	private void Keep46()
	{
		lock (tabs71Gate)
		{
			if (keep46 != null)
			{
				return;
			}
			keep46 = new Thread(() =>
			{
				while (true)
				{
					Thread.Sleep(1000);
					List<string> ids;
					lock (tabs71Gate)
					{
						ids = new List<string>(); foreach (KeyValuePair<string, TabConn71> kv in tabs71) { if (kv.Value.park46) { ids.Add(kv.Key); } }
					}
					foreach (string id in ids)
					{
						try
						{
							IntPtr h47;
							lock (tabs71Gate)
							{
								h47 = tabs71.TryGetValue(id, out TabConn71 tc47) ? tc47.hwnd47 : IntPtr.Zero;
							}
							WindowGuard590.HideFromTaskbar47(h47);   // bản 5.90 fix47: lỡ hiện lại trên taskbar thì ẩn lại
							Dictionary<string, object> r = TabCall71(id, "Browser.getWindowForTarget", null, 5000);
							if (r == null || !r.ContainsKey("windowId"))
							{
								continue;
							}
							Dictionary<string, object> b = r.ContainsKey("bounds") ? (r["bounds"] as Dictionary<string, object>) : null;
							string state = (b != null && b.ContainsKey("windowState")) ? (b["windowState"] as string) : "normal";
							int left = (b != null && b.ContainsKey("left")) ? Convert.ToInt32(b["left"]) : -32000;
							int top = (b != null && b.ContainsKey("top")) ? Convert.ToInt32(b["top"]) : -32000;
							if (state == "normal" && WindowGuard590.OffScreen(left, top))
							{
								continue;
							}
							WindowGuard590.Quiet(2000);
							if (state != "normal")
							{
								TabCall71(id, "Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "windowState", "normal" } } } }, 5000);
							}
							TabCall71(id, "Browser.setWindowBounds", new Dictionary<string, object> { { "windowId", r["windowId"] }, { "bounds", new Dictionary<string, object> { { "left", -32000 }, { "top", -32000 }, { "width", 1280 }, { "height", 900 } } } }, 5000);
							bool first;
							lock (told46)
							{
								first = told46.Add(id);
							}
							if (first)
							{
								Log?.Invoke("Chrome tài khoản " + Profile + ": cửa sổ chạy lặng (Up / đăng bài / Kết bạn / Tham gia nhóm) bị đưa lên màn hình — đã ẩn lại.");
							}
						}
						catch
						{
						}
					}
					// bản 5.90 fix48: đang có việc chạy lặng -> ẩn luôn mọi cửa sổ của hồ sơ (cả cửa sổ chính / quét) khỏi màn hình + taskbar;
					// hết việc 8 giây (không còn cửa sổ chạy lặng nào, tránh nhấp nháy giữa 2 nhóm) thì trả cửa sổ chính về taskbar
					try
					{
						// bản 5.90 fix63 (anh chốt "ẩn hẳn"): Chrome chạy lặng của tài khoản (đăng bài / Up) ẩn LUÔN, không chỉ lúc có việc chạy lặng;
						// chỉ trả về bình thường khi tool / anh chủ động cho hiện (shown63)
						lock (hidden48)
						{
							bool always63 = everQuiet63 && !shown63 && !IsHeadless() && Running();
							if ((ids.Count > 0 && !shown63) || always63)
							{
								last48 = DateTime.UtcNow.Ticks;
								WindowGuard590.HideProfile48(Dir, hidden48);
							}
							else if (hidden48.Count > 0 && (shown63 || DateTime.UtcNow.Ticks - last48 > 8 * TimeSpan.TicksPerSecond))
							{
								WindowGuard590.UnhideProfile48(hidden48);
							}
						}
					}
					catch
					{
					}
				}
			}) { IsBackground = true, Name = "Keep46 " + Profile };
			keep46.Start();
		}
	}
	public string TabOpen71(string url, bool show = false, bool park = false)
	{
		if (!show && !park && everQuiet63 && !shown63)
		{
			park = true;   // bản 5.90 fix63: Chrome đang ẩn hẳn -> cửa sổ Up / lấy link / đăng mở thêm cũng ẩn ngay từ đầu (không lóe lên taskbar)
		}
		string marker47 = "tlk47-" + Guid.NewGuid().ToString("N").Substring(0, 12);
		WindowGuard590.Quiet(5000);   // bản 5.90 fix4: mở tab chính có thể làm cửa sổ thành cửa sổ đang dùng — không phải anh bấm
		Dictionary<string, object> dictionary = Call("Target.createTarget", new Dictionary<string, object>
		{
			{ "url", park ? ("data:text/html,<title>" + marker47 + "</title>") : url },   // bản 5.90 fix47: trang đánh dấu tạm để tìm đúng cửa sổ, ẩn khỏi taskbar rồi mới vào trang thật
			{ "newWindow", true },   // bản 5.90 fix28: mỗi lượt đẩy bài / lấy link một CỬA SỔ riêng — không che trang quét hay trang đăng bài đang chạy
			{ "background", false }   // bản 5.90 fix4: tab nền không được Chrome vẽ nên bấm chuột vào nút Đăng không ăn (lỗi từ 5.72) — mở thành tab chính của cửa sổ
		}, 15000);
		string text = ((dictionary != null && dictionary.ContainsKey("targetId")) ? (dictionary["targetId"] as string) : null);
		if (string.IsNullOrEmpty(text))
		{
			throw new Exception("Không mở được tab mới.");
		}
		try
		{
			string text2 = null;
			for (int i = 0; i < 20 && text2 == null; i++)
			{
				foreach (Dictionary<string, object> dictionary2 in Pages())
				{
					if (dictionary2.ContainsKey("id") && (dictionary2["id"] as string) == text && dictionary2.ContainsKey("webSocketDebuggerUrl"))
					{
						text2 = dictionary2["webSocketDebuggerUrl"] as string;
						break;
					}
				}
				if (text2 == null)
				{
					Thread.Sleep(250);
				}
			}
			if (text2 == null)
			{
				throw new Exception("Tab mới chưa xuất hiện trong danh sách tab.");
			}
			ClientWebSocket clientWebSocket = new ClientWebSocket();
			clientWebSocket.Options.KeepAliveInterval = TimeSpan.FromSeconds(20.0);
			clientWebSocket.ConnectAsync(new Uri(text2), CancellationToken.None).GetAwaiter().GetResult();
			lock (tabs71Gate)
			{
				tabs71[text] = new TabConn71 { ws = clientWebSocket };
			}
			ChatGuard65((m, a) => TabCall71(text, m, a, 5000));   // bản 5.90 fix65: cửa sổ Up / đăng bài / Kết bạn / Tham gia nhóm cũng ẩn khung chat nổi
			if (show)
			{
				ShowAt41((m, a) => TabCall71(text, m, a, 5000));   // bản 5.90 fix41: Kết bạn — cửa sổ hiện giữa màn hình để anh xem tool làm
			}
			else
			{
				ParkAt30((m, a) => TabCall71(text, m, a, 5000), park);
				if (park)
				{
					lock (tabs71Gate)
					{
						tabs71[text].park46 = true;
					}
					Keep46();
					IntPtr h47 = WindowGuard590.FindByTitle47(marker47, 3000);
					if (h47 != IntPtr.Zero)
					{
						WindowGuard590.HideFromTaskbar47(h47);
						lock (tabs71Gate)
						{
							tabs71[text].hwnd47 = h47;
						}
					}
					else
					{
						Log?.Invoke("Chrome tài khoản " + Profile + ": chưa tìm thấy cửa sổ chạy lặng để ẩn khỏi taskbar (vẫn chạy ngoài màn hình).");
					}
					TabCall71(text, "Page.navigate", new Dictionary<string, object> { { "url", url } }, 15000);
				}
				// (dòng trên)    // bản 5.90 fix45: park = ép ra ngoài màn hình kể cả khi Chrome đang mở hiện · bản 5.90 fix30: cửa sổ up / lấy link đậu ngoài màn hình (qua phiên của chính tab đó)
			}
			return text;
		}
		catch
		{
			try
			{
				Call("Target.closeTarget", new Dictionary<string, object> { { "targetId", text } }, 5000);
			}
			catch
			{
			}
			throw;
		}
	}
	private Dictionary<string, object> TabCall71(string targetId, string method, Dictionary<string, object> args, int timeoutMs)
	{
		TabConn71 tabConn71;
		lock (tabs71Gate)
		{
			if (!tabs71.TryGetValue(targetId, out tabConn71))
			{
				throw new Exception("Tab đã đóng.");
			}
		}
		lock (tabConn71.gate)
		{
			int num = ++tabConn71.nextId;
			byte[] bytes = Encoding.UTF8.GetBytes(json.Serialize((object)new Dictionary<string, object>
			{
				{ "id", num },
				{ "method", method },
				{ "params", args ?? new Dictionary<string, object>() }
			}));
			using CancellationTokenSource cancellationTokenSource = new CancellationTokenSource(timeoutMs);
			tabConn71.ws.SendAsync(new ArraySegment<byte>(bytes), WebSocketMessageType.Text, endOfMessage: true, cancellationTokenSource.Token).GetAwaiter().GetResult();
			byte[] array = new byte[65536];
			Dictionary<string, object> dictionary;
			object value;
			do
			{
				MemoryStream memoryStream = new MemoryStream();
				WebSocketReceiveResult result;
				do
				{
					result = tabConn71.ws.ReceiveAsync(new ArraySegment<byte>(array), cancellationTokenSource.Token).GetAwaiter().GetResult();
					if (result.MessageType == WebSocketMessageType.Close)
					{
						throw new WebSocketException("Tab đã đóng kết nối.");
					}
					memoryStream.Write(array, 0, result.Count);
				}
				while (!result.EndOfMessage);
				dictionary = json.DeserializeObject(Encoding.UTF8.GetString(memoryStream.ToArray())) as Dictionary<string, object>;
			}
			while (dictionary == null || !dictionary.TryGetValue("id", out value) || Convert.ToInt32(value) != num);
			if (dictionary.TryGetValue("error", out var value2))
			{
				Dictionary<string, object> dictionary2 = value2 as Dictionary<string, object>;
				throw new Exception("Trình duyệt báo lỗi: " + ((dictionary2 != null && dictionary2.ContainsKey("message")) ? dictionary2["message"] : value2));
			}
			return dictionary.TryGetValue("result", out var value3) ? (value3 as Dictionary<string, object>) : new Dictionary<string, object>();
		}
	}
	// bản 5.90 fix141: Chrome bản mới bỏ qua --disable-translate -> ghi thẳng vào hồ sơ: không hỏi dịch, chặn dịch tiếng Việt / tiếng Anh
	private static void TranslateOff141(string profileDir)
	{
		try
		{
			string d = Path.Combine(profileDir, "Default");
			Directory.CreateDirectory(d);
			string p = Path.Combine(d, "Preferences");
			Dictionary<string, object> pr = File.Exists(p) ? (json.DeserializeObject(File.ReadAllText(p, Encoding.UTF8)) as Dictionary<string, object>) : null;
			if (pr == null) { if (File.Exists(p)) return; pr = new Dictionary<string, object>(); }
			Dictionary<string, object> tr = pr.ContainsKey("translate") ? (pr["translate"] as Dictionary<string, object>) : null;
			if (tr == null) { tr = new Dictionary<string, object>(); pr["translate"] = tr; }
			bool same = tr.ContainsKey("enabled") && tr["enabled"] is bool && !(bool)tr["enabled"];
			tr["enabled"] = false;
			List<object> bl = new List<object>(); if (pr.ContainsKey("translate_blocked_languages") && pr["translate_blocked_languages"] is object[] arr) bl.AddRange(arr);
			foreach (string lg in new[] { "vi", "en" }) if (!bl.Contains(lg)) { bl.Add(lg); same = false; }
			pr["translate_blocked_languages"] = bl.ToArray();
			if (same) return;
			File.WriteAllText(p, json.Serialize((object)pr), new UTF8Encoding(false));
		}
		catch { }
	}
	public string TabShotClip185(string targetId, double x, double y, double w, double h)   // bản 5.90 fix185: chụp đúng vùng ảnh bill khách gửi
	{
		Dictionary<string, object> clip = new Dictionary<string, object> { { "x", x }, { "y", y }, { "width", w }, { "height", h }, { "scale", 1 } };
		Dictionary<string, object> d = TabCall71(targetId, "Page.captureScreenshot", new Dictionary<string, object> { { "format", "jpeg" }, { "quality", 88 }, { "clip", clip } }, 25000);
		return (d != null && d.ContainsKey("data")) ? ((d["data"] as string) ?? "") : "";
	}
	public string TabShot133(string targetId)   // bản 5.90 fix133: chụp ảnh tab lúc lỗi cho trợ lý xem
	{
		Dictionary<string, object> d = TabCall71(targetId, "Page.captureScreenshot", new Dictionary<string, object> { { "format", "jpeg" }, { "quality", 55 } }, 20000);
		return (d != null && d.ContainsKey("data")) ? ((d["data"] as string) ?? "") : "";
	}
	public object TabEval71(string targetId, string expression)
	{
		Dictionary<string, object> dictionary = TabCall71(targetId, "Runtime.evaluate", new Dictionary<string, object>
		{
			{ "expression", expression },
			{ "returnByValue", true },
			{ "awaitPromise", true }
		}, 30000);
		if (dictionary == null || (!dictionary.ContainsKey("result") && !dictionary.ContainsKey("exceptionDetails")))
		{
			throw new Exception("Trang đang tải lại, chưa đọc được (thử lại).");
		}
		if (dictionary.TryGetValue("exceptionDetails", out var value))
		{
			Dictionary<string, object> dictionary2 = value as Dictionary<string, object>;
			throw new Exception("Lỗi khi đọc tab: " + ExDesc111(dictionary2, expression));   // bản 5.90 fix111
		}
		if (!(dictionary["result"] is Dictionary<string, object> dictionary3) || !dictionary3.TryGetValue("value", out var value2))
		{
			return null;
		}
		return value2;
	}
	// bản 5.90 fix79: Quét UID — không tải ảnh đại diện / ảnh / video trong tab này (trang nhẹ, cuộn nhanh); script + css vẫn tải bình thường
	public void TabNoImg79(string targetId)
	{
		TabCall71(targetId, "Network.enable", new Dictionary<string, object>(), 10000);
		TabCall71(targetId, "Network.setBlockedURLs", new Dictionary<string, object> { { "urls", new object[] { "*://scontent*", "*://video*.fbcdn.net/*", "*://*.fbcdn.net/*.jpg*", "*://*.fbcdn.net/*.webp*", "*://*.fbcdn.net/*.mp4*", "*://*.fbcdn.net/*.gif*" } } }, 10000);
	}
	public void TabType71(string targetId, string text)
	{
		TabCall71(targetId, "Input.insertText", new Dictionary<string, object> { { "text", text } }, 15000);
	}
	// Bản 5.90 fix5: gõ từng chữ như người trong tab (cùng nhịp /api/cdp/typehuman của tool Đăng bài nhóm) — dùng cho bình luận Up bài AI
	public void TabTypeHuman71(string targetId, string text)
	{
		Random random = new Random();
		System.Globalization.TextElementEnumerator en = System.Globalization.StringInfo.GetTextElementEnumerator(text ?? "");
		while (en.MoveNext())
		{
			string ch = en.GetTextElement();
			TabCall71(targetId, "Input.dispatchKeyEvent", new Dictionary<string, object> { { "type", "keyDown" }, { "key", ch }, { "text", ch } }, 10000);
			TabCall71(targetId, "Input.dispatchKeyEvent", new Dictionary<string, object> { { "type", "keyUp" }, { "key", ch }, { "text", ch } }, 10000);
			int delay = random.Next(50, 130);
			if (ch == " " && random.NextDouble() < 0.12)
			{
				delay += random.Next(150, 450);
			}
			if (random.NextDouble() < 0.03)
			{
				delay += random.Next(300, 800);
			}
			Thread.Sleep(delay);
		}
	}
	public bool TabClose71(string targetId)
	{
		if (string.IsNullOrEmpty(targetId))
		{
			return false;
		}
		lock (tabs71Gate)
		{
			if (tabs71.TryGetValue(targetId, out var tabConn71))
			{
				tabs71.Remove(targetId);
				try
				{
					tabConn71.ws.Dispose();
				}
				catch
				{
				}
			}
		}
		try
		{
			Call("Target.closeTarget", new Dictionary<string, object> { { "targetId", targetId } }, 5000);
			return true;
		}
		catch
		{
			return false;
		}
	}
	public void TabNav72(string targetId, string url)
	{
		TabCall71(targetId, "Page.navigate", new Dictionary<string, object> { { "url", url } }, 30000);
	}
	public void TabMouse72(string targetId, double x, double y, bool hoverOnly = false)
	{
		TabCall71(targetId, "Input.dispatchMouseEvent", new Dictionary<string, object> { { "type", "mouseMoved" }, { "x", x }, { "y", y } }, 10000);
		// bản 5.90 fix8: chỉ rê chuột (để Facebook hiện nút "…" của bình luận), không bấm
		if (hoverOnly) return;
		TabCall71(targetId, "Input.dispatchMouseEvent", new Dictionary<string, object> { { "type", "mousePressed" }, { "x", x }, { "y", y }, { "button", "left" }, { "buttons", 1 }, { "clickCount", 1 } }, 10000);
		TabCall71(targetId, "Input.dispatchMouseEvent", new Dictionary<string, object> { { "type", "mouseReleased" }, { "x", x }, { "y", y }, { "button", "left" }, { "buttons", 0 }, { "clickCount", 1 } }, 10000);
	}
	public void TabKey72(string targetId, bool shift, bool escape = false)
	{
		foreach (string text in new string[2] { "keyDown", "keyUp" })
		{
			// bản 5.90 fix9: phím Escape thật để đóng menu "…" của bình luận còn mở
			if (escape) { TabCall71(targetId, "Input.dispatchKeyEvent", new Dictionary<string, object> { { "type", text }, { "key", "Escape" }, { "code", "Escape" }, { "windowsVirtualKeyCode", 27 }, { "nativeVirtualKeyCode", 27 } }, 10000); continue; }
			TabCall71(targetId, "Input.dispatchKeyEvent", new Dictionary<string, object> { { "type", text }, { "key", "Enter" }, { "code", "Enter" }, { "windowsVirtualKeyCode", 13 }, { "nativeVirtualKeyCode", 13 }, { "modifiers", shift ? 8 : 0 }, { "text", (text == "keyDown") ? "\r" : "" } }, 10000);
		}
	}
	public void TabSetFiles72(string targetId, string js, string[] files)
	{
		Dictionary<string, object> dictionary = TabCall71(targetId, "Runtime.evaluate", new Dictionary<string, object> { { "expression", js }, { "returnByValue", false } }, 15000);
		Dictionary<string, object> dictionary2 = (dictionary.ContainsKey("result") ? (dictionary["result"] as Dictionary<string, object>) : null);
		if (dictionary2 == null || !dictionary2.ContainsKey("objectId"))
		{
			throw new Exception("MEDIA_INPUT_NOT_FOUND: không thấy ô chọn ảnh / video trong khung soạn bài.");
		}
		TabCall71(targetId, "DOM.setFileInputFiles", new Dictionary<string, object> { { "files", files }, { "objectId", dictionary2["objectId"] } }, 30000);
	}
	public void CloseSecond()
	{
		for (int i = 1; i < PostWin28; i++)   // bản 5.90 fix28: quét xong chỉ đóng cửa sổ phụ của quét, không đóng cửa sổ đăng bài
		{
			string targetId = conns[i].targetId;
			if (targetId != null)
			{
				try
				{
					Call("Target.closeTarget", new Dictionary<string, object> { { "targetId", targetId } }, 5000);
				}
				catch
				{
				}
				ResetSocket(i);
				conns[i].targetId = null;
			}
		}
	}

	// Bản 5.27: tầng JS tự khôi phục — bỏ hẳn target + socket của một cửa sổ phụ (feed/đọc)
	// khi nhiều nhóm liên tiếp lỗi mở nhóm; lần dùng sau tự mở cửa sổ mới qua EnsureSocket.
	public void ResetWindow(int w)
	{
		w = W(w);
		if (w == 0)
		{
			return;
		}
		string old = conns[w].targetId;
		ResetSocket(w);
		conns[w].targetId = null;
		conns[w].timeouts = 0;
		if (old != null)
		{
			try
			{
				Call("Target.closeTarget", new Dictionary<string, object> { { "targetId", old } }, 5000);
			}
			catch
			{
			}
		}
		Log("Quét" + Who + ": đã đóng " + winNames[w] + " cũ để mở cửa sổ mới (tự khôi phục).");
	}

	public void Close()
	{
		try
		{
			if (Running())
			{
				Call("Browser.close", null, 3000);
			}
		}
		catch
		{
		}
		for (int i = 0; i < conns.Length; i++)
		{
			ResetSocket(i);
			conns[i].targetId = null;
		}
		curHeadless = null;
		curProxy = null;
	}
	// bản 5.90 fix111: nội dung lỗi trang đầy đủ (trước chỉ ghi "Uncaught")
	public static string ExDesc111(Dictionary<string, object> d, string expression)
	{
		try
		{
			if (d == null) return "không rõ";
			string t = d.ContainsKey("text") ? Convert.ToString(d["text"]) : "";
			string desc = "";
			if (d.ContainsKey("exception") && d["exception"] is Dictionary<string, object> ex)
			{
				desc = ex.ContainsKey("description") ? Convert.ToString(ex["description"]) : (ex.ContainsKey("value") ? Convert.ToString(ex["value"]) : "");
			}
			if (desc.Length > 0) { int nl = desc.IndexOf('\n'); if (nl > 0) desc = desc.Substring(0, nl); }
			string pos = (d.ContainsKey("lineNumber") ? " dòng " + d["lineNumber"] : "") + (d.ContainsKey("columnNumber") ? " cột " + d["columnNumber"] : "");
			string head = System.Text.RegularExpressions.Regex.Replace(expression ?? "", "\\s+", " ").Trim();
			if (head.Length > 70) head = head.Substring(0, 70) + "…";
			return (t + (desc.Length > 0 ? " " + desc : "")).Trim() + pos + " — mã: " + head;
		}
		catch
		{
			return "không rõ";
		}
	}
}
