using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Management;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

// Bản 5.90 fix4: cửa sổ Chrome đăng bài đậu ngoài màn hình (-32000) để đăng lặng mà trang vẫn được vẽ.
// Anh bấm biểu tượng Chrome của tool trên taskbar -> cửa sổ đó thành cửa sổ đang dùng -> tool kéo nó về giữa màn hình.
// Chỉ đụng cửa sổ Chrome/Edge của tool (dòng lệnh có thư mục hồ sơ fb-browser của tool), không đụng Chrome riêng của anh.
// Bản 5.90 fix6: chỉ kéo về khi anh vừa bấm thật (Chrome tự nhảy lên lúc tool đăng thì để yên ở taskbar); lượt đăng dời cửa sổ đang hiện ra ngoài.
internal static class WindowGuard590
{
	// bản 5.90 fix94: hộp chọn file / lưu file của tool luôn bung lên LỚP TRÊN CÙNG màn hình (Windows hay chặn cửa sổ mới giành quyền đứng trước)
	[DllImport("user32.dll")]
	private static extern bool SetForegroundWindow(IntPtr hWnd);

	[DllImport("user32.dll")]
	private static extern bool BringWindowToTop(IntPtr hWnd);

	[DllImport("user32.dll")]
	private static extern bool AttachThreadInput(uint idAttach, uint idAttachTo, bool fAttach);

	[DllImport("kernel32.dll")]
	private static extern uint GetCurrentThreadId();

	[DllImport("user32.dll")]
	private static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

	public static void ForceTop94(IntPtr h)
	{
		try
		{
			IntPtr fg = GetForegroundWindow();
			uint pid;
			uint ft = fg == IntPtr.Zero ? 0u : GetWindowThreadProcessId(fg, out pid);
			uint me = GetCurrentThreadId();
			keybd_event(0x12, 0, 0, UIntPtr.Zero);   // chạm phím Alt: Windows cho phép đổi cửa sổ đứng trước
			keybd_event(0x12, 0, 2, UIntPtr.Zero);
			bool att = ft != 0 && ft != me && AttachThreadInput(me, ft, true);
			ShowWindow(h, 5);
			SetWindowPos(h, new IntPtr(-1), 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0040);   // HWND_TOPMOST
			BringWindowToTop(h);
			SetForegroundWindow(h);
			if (att)
			{
				AttachThreadInput(me, ft, false);
			}
		}
		catch
		{
		}
	}

	[DllImport("user32.dll")]
	private static extern IntPtr GetForegroundWindow();

	[DllImport("user32.dll")]
	private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);

	[DllImport("user32.dll")]
	private static extern bool GetWindowRect(IntPtr hWnd, out RECT rect);

	[DllImport("user32.dll")]
	private static extern bool SetWindowPos(IntPtr hWnd, IntPtr after, int x, int y, int cx, int cy, uint flags);

	[DllImport("user32.dll")]
	private static extern bool IsIconic(IntPtr hWnd);

	[DllImport("user32.dll")]
	private static extern bool EnumWindows(EnumProc f, IntPtr l);

	[DllImport("user32.dll")]
	private static extern bool IsWindowVisible(IntPtr hWnd);

	[DllImport("user32.dll")]
	private static extern bool GetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT wp);

	[DllImport("user32.dll")]
	private static extern bool SetWindowPlacement(IntPtr hWnd, ref WINDOWPLACEMENT wp);

	private delegate bool EnumProc(IntPtr h, IntPtr l);

	private struct RECT { public int Left, Top, Right, Bottom; }

	private struct POINT { public int X, Y; }

	private struct WINDOWPLACEMENT { public int length, flags, showCmd; public POINT ptMin, ptMax; public RECT rcNormal; }

	[DllImport("dwmapi.dll")]
	private static extern int DwmSetWindowAttribute(IntPtr hWnd, int attr, ref int value, int size);

	private const int SW_SHOWNOACTIVATE = 4, DWMWA_TRANSITIONS_FORCEDISABLED = 3;
	private const uint SWP_NOSIZE = 0x0001;

	// bản 5.90 fix48: đúng THƯ MỤC hồ sơ (thư mục "fb-browser" của tài khoản chính là phần đầu của "fb-browser-ar916p7" -> trước đây khớp nhầm cả tài khoản khác)
	private static bool SameDir48(string cl, string dir)
	{
		int i = cl.IndexOf(dir, StringComparison.OrdinalIgnoreCase);
		while (i >= 0)
		{
			int e = i + dir.Length;
			if (e >= cl.Length || cl[e] == '"' || cl[e] == ' ' || cl[e] == '\\')
			{
				return true;
			}
			i = cl.IndexOf(dir, e, StringComparison.OrdinalIgnoreCase);
		}
		return false;
	}

	// Đậu cửa sổ Chrome ĐANG THU NHỎ của hồ sơ userDataDir ra ngoài màn hình ở trạng thái thường, không kích hoạt, không lóe lên màn hình
	// (Chrome bỏ qua toạ độ khi khôi phục từ thu nhỏ qua CDP nên phải đặt "vị trí khôi phục" bằng Windows). Trả số cửa sổ đã đậu.
	public static int ParkMinimized(string userDataDir)
	{
		HashSet<uint> pids = new HashSet<uint>();
		try
		{
			using ManagementObjectSearcher s = new ManagementObjectSearcher("SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name = 'chrome.exe' OR Name = 'msedge.exe'");
			foreach (ManagementObject o in s.Get())
			{
				string cl = (o["CommandLine"] as string) ?? "";
				if (cl.IndexOf("--type=", StringComparison.OrdinalIgnoreCase) < 0 && SameDir48(cl, userDataDir))
				{
					pids.Add(Convert.ToUInt32(o["ProcessId"]));
				}
			}
		}
		catch { }
		if (pids.Count == 0)
		{
			return 0;
		}
		int n = 0;
		Quiet(3000);
		EnumWindows(delegate (IntPtr h, IntPtr l)
		{
			GetWindowThreadProcessId(h, out uint p);
			if (pids.Contains(p) && IsWindowVisible(h) && IsIconic(h))
			{
				WINDOWPLACEMENT wp = default;
				wp.length = Marshal.SizeOf(typeof(WINDOWPLACEMENT));
				if (GetWindowPlacement(h, ref wp))
				{
					int w = wp.rcNormal.Right - wp.rcNormal.Left, hh = wp.rcNormal.Bottom - wp.rcNormal.Top;
					if (w >= 500 && hh >= 400)
					{
						// Windows tự kéo về màn hình mọi "vị trí khôi phục" nằm HẲN ngoài màn hình, nên: tắt hiệu ứng thu/phóng,
						// khôi phục (không kích hoạt) vào chỗ chỉ lộ 1 điểm ảnh ở mép trái, rồi SetWindowPos đẩy hẳn ra -32000
						int on = 1;
						try { DwmSetWindowAttribute(h, DWMWA_TRANSITIONS_FORCEDISABLED, ref on, sizeof(int)); } catch { }
						wp.rcNormal = new RECT { Left = 1 - w, Top = 0, Right = 1, Bottom = hh };
						wp.showCmd = SW_SHOWNOACTIVATE;
						wp.flags = 0;
						if (SetWindowPlacement(h, ref wp) && SetWindowPos(h, IntPtr.Zero, -32000, -32000, 0, 0, SWP_NOSIZE | SWP_NOZORDER | SWP_NOACTIVATE))
						{
							n++;
						}
						int off = 0;
						try { DwmSetWindowAttribute(h, DWMWA_TRANSITIONS_FORCEDISABLED, ref off, sizeof(int)); } catch { }
					}
				}
			}
			return true;
		}, IntPtr.Zero);
		return n;
	}

	private const uint SWP_NOZORDER = 0x0004, SWP_NOACTIVATE = 0x0010, SWP_SHOWWINDOW = 0x0040;

	// bản 5.90 fix47 (anh chốt): cửa sổ chạy lặng của Kết bạn / Tham gia nhóm KHÔNG hiện cả trên taskbar lẫn Alt+Tab.
	// Đánh dấu cửa sổ "công cụ" (WS_EX_TOOLWINDOW, bỏ WS_EX_APPWINDOW): cửa sổ vẫn mở bình thường ngoài màn hình nên trang vẫn được vẽ, bấm chuột vẫn ăn
	// (đã thử trên Chrome thật), chỉ là Windows không đưa nó lên taskbar. Tìm cửa sổ theo tiêu đề đánh dấu tạm của trang mới mở.
	[DllImport("user32.dll", CharSet = CharSet.Unicode)]
	private static extern int GetWindowText(IntPtr hWnd, System.Text.StringBuilder s, int n);

	[DllImport("user32.dll")]
	private static extern int GetWindowLong(IntPtr hWnd, int index);

	[DllImport("user32.dll")]
	private static extern int SetWindowLong(IntPtr hWnd, int index, int value);

	[DllImport("user32.dll")]
	private static extern bool ShowWindow(IntPtr hWnd, int cmd);

	[DllImport("user32.dll")]
	public static extern bool IsWindow(IntPtr hWnd);

	private const int GWL_EXSTYLE = -20, WS_EX_TOOLWINDOW = 0x80, WS_EX_APPWINDOW = 0x40000, SW_HIDE = 0;

	public static IntPtr FindByTitle47(string marker, int waitMs)
	{
		IntPtr found = IntPtr.Zero;
		for (int t = 0; t <= waitMs && found == IntPtr.Zero; t += 100)
		{
			EnumWindows(delegate (IntPtr h, IntPtr l)
			{
				System.Text.StringBuilder sb = new System.Text.StringBuilder(512);
				GetWindowText(h, sb, 512);
				if (IsWindowVisible(h) && sb.ToString().IndexOf(marker, StringComparison.Ordinal) >= 0)
				{
					found = h;
					return false;
				}
				return true;
			}, IntPtr.Zero);
			if (found == IntPtr.Zero)
			{
				Thread.Sleep(100);
			}
		}
		return found;
	}

	// bản 5.90 fix48 (anh chốt): trong lúc Kết bạn / Tham gia nhóm chạy lặng, MỌI cửa sổ Chrome lớn của hồ sơ đó (kể cả cửa sổ chính / quét)
	// nằm ngoài màn hình + ẩn khỏi taskbar; xong việc thì cửa sổ chính hiện lại trên taskbar (vẫn ngoài màn hình như chạy lặng thường).
	private static readonly Dictionary<string, KeyValuePair<long, HashSet<uint>>> pids48 = new Dictionary<string, KeyValuePair<long, HashSet<uint>>>();

	private static HashSet<uint> ProfilePids48(string userDataDir)
	{
		lock (pids48)
		{
			if (pids48.TryGetValue(userDataDir, out var c) && DateTime.UtcNow.Ticks - c.Key < 30 * TimeSpan.TicksPerSecond && c.Value.Count > 0)
			{
				return c.Value;
			}
		}
		HashSet<uint> pids = new HashSet<uint>();
		try
		{
			using ManagementObjectSearcher s = new ManagementObjectSearcher("SELECT ProcessId, CommandLine FROM Win32_Process WHERE Name = 'chrome.exe' OR Name = 'msedge.exe'");
			foreach (ManagementObject o in s.Get())
			{
				string cl = (o["CommandLine"] as string) ?? "";
				if (cl.IndexOf("--type=", StringComparison.OrdinalIgnoreCase) < 0 && SameDir48(cl, userDataDir))
				{
					pids.Add(Convert.ToUInt32(o["ProcessId"]));
				}
			}
		}
		catch { }
		lock (pids48)
		{
			pids48[userDataDir] = new KeyValuePair<long, HashSet<uint>>(DateTime.UtcNow.Ticks, pids);
		}
		return pids;
	}

	// ẩn mọi cửa sổ lớn của hồ sơ, ghi lại cửa sổ đã ẩn vào hidden để sau trả lại taskbar
	public static void HideProfile48(string userDataDir, HashSet<IntPtr> hidden)
	{
		HashSet<uint> pids = ProfilePids48(userDataDir);
		if (pids.Count == 0)
		{
			return;
		}
		bool iconic = false;
		List<IntPtr> wins = new List<IntPtr>();
		EnumWindows(delegate (IntPtr h, IntPtr l)
		{
			GetWindowThreadProcessId(h, out uint p);
			if (pids.Contains(p) && IsWindowVisible(h) && GetWindowRect(h, out RECT r))
			{
				if (IsIconic(h))
				{
					iconic = true;
				}
				else if (r.Right - r.Left >= 500 && r.Bottom - r.Top >= 300)   // bản 5.90 fix63: cả cửa sổ cỡ ô lưới (cao ~346) — trước đây bỏ sót vì đòi cao ≥ 400
				{
					wins.Add(h);
				}
			}
			return true;
		}, IntPtr.Zero);
		if (iconic)
		{
			ParkMinimized(userDataDir);   // thu nhỏ thì đưa ra ngoài màn hình ở trạng thái thường (thu nhỏ + ẩn taskbar sẽ thành thanh tiêu đề nhỏ trên màn hình)
		}
		foreach (IntPtr h in wins)
		{
			if (GetWindowRect(h, out RECT r) && !OffScreen(r.Left, r.Top))
			{
				Quiet(2000);
				bool small63 = r.Right - r.Left < 1000 || r.Bottom - r.Top < 700;   // bản 5.90 fix63: cửa sổ cỡ ô lưới -> trả cỡ làm việc 1280x900 khi ẩn
				SetWindowPos(h, IntPtr.Zero, -32000, -32000, small63 ? 1280 : 0, small63 ? 900 : 0, (small63 ? 0u : SWP_NOSIZE) | SWP_NOZORDER | SWP_NOACTIVATE);
			}
			if (HideFromTaskbar47(h))
			{
				hidden.Add(h);
			}
		}
	}

	// xong việc: cửa sổ đã ẩn ở HideProfile48 hiện lại trên taskbar (vẫn ngoài màn hình)
	public static void UnhideProfile48(HashSet<IntPtr> hidden)
	{
		foreach (IntPtr h in hidden)
		{
			if (!IsWindow(h))
			{
				continue;
			}
			int ex = GetWindowLong(h, GWL_EXSTYLE);
			Quiet(2000);
			ShowWindow(h, SW_HIDE);
			SetWindowLong(h, GWL_EXSTYLE, ex & ~WS_EX_TOOLWINDOW);
			ShowWindow(h, SW_SHOWNOACTIVATE);
		}
		hidden.Clear();
	}

	// đã ẩn thì để yên (trả false); chưa thì ẩn khỏi taskbar (trả true)
	public static bool HideFromTaskbar47(IntPtr h)
	{
		if (h == IntPtr.Zero || !IsWindow(h))
		{
			return false;
		}
		int ex = GetWindowLong(h, GWL_EXSTYLE);
		if ((ex & WS_EX_TOOLWINDOW) != 0 && (ex & WS_EX_APPWINDOW) == 0)
		{
			return false;
		}
		Quiet(2000);
		ShowWindow(h, SW_HIDE);
		SetWindowLong(h, GWL_EXSTYLE, (ex | WS_EX_TOOLWINDOW) & ~WS_EX_APPWINDOW);
		ShowWindow(h, SW_SHOWNOACTIVATE);
		return true;
	}

	// pid -> có phải Chrome của tool không (hỏi WMI 1 lần mỗi pid)
	private static readonly Dictionary<uint, bool> ours = new Dictionary<uint, bool>();

	// Chrome tự giành làm cửa sổ đang dùng lúc tool mở Chrome / mở tab đăng — không phải anh bấm. Mấy giây đó bộ canh đứng yên.
	private static long quietUntil;
	private static IntPtr lastFg = IntPtr.Zero;

	public static void Quiet(int ms)
	{
		long until = DateTime.UtcNow.Ticks + ms * TimeSpan.TicksPerMillisecond;
		if (until > Interlocked.Read(ref quietUntil))
		{
			Interlocked.Exchange(ref quietUntil, until);
		}
	}

	public static void Start()
	{
		Thread t = new Thread(Loop) { IsBackground = true, Name = "WindowGuard590" };
		t.Start();
	}

	private static void Loop()
	{
		while (true)
		{
			try { SeeAlt(); Check(); } catch { }
			Thread.Sleep(100);   // bản 5.90 fix7: 100ms để kịp thấy con trỏ còn trên taskbar / phím Alt lúc anh bấm
		}
	}

	public static bool OffScreen(int left, int top) => left <= -10000 || top <= -10000;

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
		n = (n ?? "").Replace("\"", "").Replace("\\", "").Replace("\r", " ").Replace("\n", " ").Trim();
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
				System.Text.RegularExpressions.Match m = System.Text.RegularExpressions.Regex.Match(cl, "--user-data-dir=\"?([^\"]+?)\"?(\\s--|\"|$)");
				if (!m.Success || string.IsNullOrEmpty(Cdp.ProfileDir)) { continue; }
				string d = m.Groups[1].Value.TrimEnd('\\');
				if (string.Equals(d, Cdp.ProfileDir.TrimEnd('\\'), StringComparison.OrdinalIgnoreCase)) { return "main"; }
				string pre = Cdp.ProfileDir.TrimEnd('\\') + "-";
				if (d.StartsWith(pre, StringComparison.OrdinalIgnoreCase)) { return d.Substring(pre.Length); }
			}
		}
		catch { }
		return null;
	}

	// bản 5.90 fix81: cửa sổ to giữa màn hình chính = 85% vùng làm việc (trừ taskbar)
	public static void BigRect81(out int x, out int y, out int cw, out int ch)
	{
		System.Drawing.Rectangle wa = Screen.PrimaryScreen.WorkingArea;
		cw = Math.Max(800, wa.Width * 85 / 100);
		ch = Math.Max(600, wa.Height * 85 / 100);
		cw = Math.Min(cw, wa.Width);
		ch = Math.Min(ch, wa.Height);
		x = wa.X + (wa.Width - cw) / 2;
		y = wa.Y + (wa.Height - ch) / 2;
	}

	// Vị trí giữa vùng làm việc của màn hình chính (trừ taskbar), giữ cỡ cửa sổ nếu vừa màn hình
	public static void CenterRect(int w, int h, out int x, out int y, out int cw, out int ch)
	{
		System.Drawing.Rectangle wa = Screen.PrimaryScreen.WorkingArea;
		cw = Math.Min(w, wa.Width);
		ch = Math.Min(h, wa.Height);
		x = wa.X + (wa.Width - cw) / 2;
		y = wa.Y + (wa.Height - ch) / 2;
	}

	[DllImport("user32.dll")]
	private static extern bool GetLastInputInfo(ref LASTINPUTINFO plii);

	private struct LASTINPUTINFO { public uint cbSize, dwTime; }

	// bản 5.90 fix6: anh vừa bấm chuột / phím trong ms mili-giây qua (Chrome tự giành làm cửa sổ đang dùng thì KHÔNG kéo lên màn hình)
	private static bool UserJustActed(int ms = 1500)
	{
		LASTINPUTINFO li = new LASTINPUTINFO { cbSize = (uint)Marshal.SizeOf(typeof(LASTINPUTINFO)) };
		if (!GetLastInputInfo(ref li))
		{
			return true;
		}
		return unchecked((uint)Environment.TickCount - li.dwTime) <= ms;
	}

	[DllImport("user32.dll")]
	private static extern bool GetCursorPos(out POINT p);

	[DllImport("user32.dll")]
	private static extern short GetAsyncKeyState(int vk);

	// bản 5.90 fix7: con trỏ chuột nằm ngoài vùng làm việc của màn hình chứa nó = đang ở trên thanh taskbar
	private static bool CursorOnTaskbar()
	{
		if (!GetCursorPos(out POINT p))
		{
			return false;
		}
		Screen s = Screen.FromPoint(new System.Drawing.Point(p.X, p.Y));
		return s.Bounds.Contains(p.X, p.Y) && !s.WorkingArea.Contains(p.X, p.Y);
	}

	// Alt+Tab: cửa sổ đổi lúc anh NHẢ Alt, nên nhớ lần cuối thấy Alt được bấm (vòng canh 100ms) và nhận trong 1,5 giây
	private static long altAt;

	private static void SeeAlt()
	{
		if ((GetAsyncKeyState(0x12) & 0x8001) != 0)
		{
			altAt = DateTime.UtcNow.Ticks;
		}
	}

	private static bool AltDown() => DateTime.UtcNow.Ticks - altAt <= 1500 * TimeSpan.TicksPerMillisecond;

	// bản 5.90 fix6: anh đang dùng Chrome của đúng hồ sơ userDataDir thì tool không dời đi.
	// bản 5.90 fix7: "đang dùng" = là cửa sổ đang dùng + nằm trên màn hình + con trỏ chuột đang ở trong cửa sổ + anh có thao tác trong 20 giây qua
	// (Chrome tự giành làm cửa sổ đang dùng khi anh đang làm việc khác thì vẫn dời ra ngoài)
	public static bool ForegroundIsProfile(string userDataDir)
	{
		if (!UserJustActed(20000))
		{
			return false;
		}
		try
		{
			IntPtr h = GetForegroundWindow();
			if (h == IntPtr.Zero || !GetWindowRect(h, out RECT wr) || !GetCursorPos(out POINT cp) || cp.X < wr.Left || cp.X >= wr.Right || cp.Y < wr.Top || cp.Y >= wr.Bottom)
			{
				return false;
			}
			GetWindowThreadProcessId(h, out uint pid);
			if (pid == 0)
			{
				return false;
			}
			using ManagementObjectSearcher s = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE ProcessId = " + pid);
			foreach (ManagementObject o in s.Get())
			{
				string cl = (o["CommandLine"] as string) ?? "";
				if (cl.IndexOf(userDataDir, StringComparison.OrdinalIgnoreCase) >= 0)
				{
					return true;
				}
			}
		}
		catch { }
		return false;
	}

	private static void Check()
	{
		IntPtr hwnd = GetForegroundWindow();
		try { Seen180(hwnd); } catch { }   // bản 5.90 fix180
		// chỉ xét lúc cửa sổ đang dùng VỪA ĐỔI sang cửa sổ khác (anh bấm taskbar / Alt+Tab), và ngoài mấy giây tool tự mở Chrome / tab
		bool changed = hwnd != lastFg;
		lastFg = hwnd;
		if (!changed || DateTime.UtcNow.Ticks < Interlocked.Read(ref quietUntil))
		{
			return;
		}
		// bản 5.90 fix6: chỉ khi anh vừa bấm (taskbar / Alt+Tab) — Chrome tự nhảy lên lúc tool đăng bài thì để yên ngoài màn hình
		// bản 5.90 fix7: rê chuột cũng tính là "vừa thao tác" nên fix6 vẫn kéo Chrome lên khi anh đang dùng máy -> nay phải là
		// con trỏ đang nằm TRÊN THANH TASKBAR (ngoài vùng làm việc của màn hình) hoặc anh đang giữ Alt (Alt+Tab)
		if (!UserJustActed() || !(CursorOnTaskbar() || AltDown()))
		{
			return;
		}
		if (hwnd == IntPtr.Zero || IsIconic(hwnd) || !GetWindowRect(hwnd, out RECT r) || !OffScreen(r.Left, r.Top))
		{
			return;
		}
		// chỉ cửa sổ trình duyệt chính (cửa sổ đăng 1280x900) — bỏ qua cửa sổ nhỏ phụ của Chrome (bong bóng, hộp nhỏ)
		if (r.Right - r.Left < 500 || r.Bottom - r.Top < 400)
		{
			return;
		}
		// bản 5.90 fix63: cửa sổ đang ẩn hẳn (kiểu "công cụ", không có trên taskbar) thì anh không thể bấm vào nó — Chrome tự giành lên thì để yên
		if ((GetWindowLong(hwnd, GWL_EXSTYLE) & WS_EX_TOOLWINDOW) != 0)
		{
			return;
		}
		GetWindowThreadProcessId(hwnd, out uint pid);
		if (pid == 0 || !IsOurs(pid))
		{
			return;
		}
		string prof60 = ProfileOfPid60(pid);   // bản 5.90 fix60: về đúng ô lưới của tài khoản (không còn ra giữa màn hình)
		int x, y, cw, ch;
		if (prof60 != null) { GridRect60(prof60, out x, out y, out cw, out ch); } else { CenterRect(r.Right - r.Left, r.Bottom - r.Top, out x, out y, out cw, out ch); }
		SetWindowPos(hwnd, IntPtr.Zero, x, y, cw, ch, SWP_NOZORDER | SWP_NOACTIVATE | SWP_SHOWWINDOW);
		Cdp.Log?.Invoke("Cửa sổ Chrome của tool đang nằm ngoài màn hình, anh vừa bấm vào: đã đưa về " + (prof60 != null ? "ô lưới của tài khoản." : "giữa màn hình."));
	}

	// ===== bản 5.90 fix180 (anh chốt 06/12): Chrome CHẠY ẨN của tool không được giành chuột / bàn phím =====
	// Đang xem phim / gõ việc khác mà Chrome ẩn (ngoài màn hình, thu nhỏ hoặc ẩn khỏi taskbar) tự nhảy lên làm cửa sổ đang dùng
	// -> trả ngay về cửa sổ anh đang dùng trước đó. Chrome đang HIỆN trên màn hình, hoặc anh tự bấm taskbar / Alt+Tab, thì để yên.
	private delegate void WinEvent180(IntPtr hook, uint ev, IntPtr hwnd, int obj, int child, uint thread, uint time);

	[DllImport("user32.dll")]
	private static extern IntPtr SetWinEventHook(uint evMin, uint evMax, IntPtr hmod, WinEvent180 proc, uint pid, uint tid, uint flags);

	[DllImport("user32.dll")]
	private static extern bool RegisterHotKey(IntPtr h, int id, uint mods, uint vk);

	[DllImport("user32.dll")]
	private static extern bool UnregisterHotKey(IntPtr h, int id);

	private static WinEvent180 fgProc180;
	private static IntPtr userFg180 = IntPtr.Zero;
	private static long logAt180;
	private static readonly uint me180 = (uint)Process.GetCurrentProcess().Id;
	private static Hot180 hot180;

	// tiến trình Chrome tool vừa mở: đánh dấu "của tool" ngay (khỏi hỏi WMI lúc cần trả nhanh)
	public static void Mine180(int pid)
	{
		if (pid <= 0)
		{
			return;
		}
		lock (ours)
		{
			ours[(uint)pid] = true;
		}
	}

	public static void StartFocus180()
	{
		Thread t = new Thread((ThreadStart)delegate
		{
			try
			{
				IntPtr h0 = GetForegroundWindow();
				if (h0 != IntPtr.Zero)
				{
					GetWindowThreadProcessId(h0, out uint p0);
					if (p0 != 0 && !IsOurs(p0))
					{
						userFg180 = h0;
					}
				}
				hot180 = new Hot180();
				fgProc180 = OnFg180;
				SetWinEventHook(3, 3, IntPtr.Zero, fgProc180, 0, 0, 0);   // EVENT_SYSTEM_FOREGROUND, WINEVENT_OUTOFCONTEXT
				Application.Run();
			}
			catch { }
		}) { IsBackground = true, Name = "Focus180" };
		t.SetApartmentState(ApartmentState.STA);
		t.Start();
	}

	// vòng canh 100 ms cũng ghi lại cửa sổ anh đang dùng (phòng khi Windows không báo lần đổi cửa sổ)
	private static void Seen180(IntPtr h)
	{
		if (h == IntPtr.Zero || h == userFg180)
		{
			return;
		}
		GetWindowThreadProcessId(h, out uint p);
		if (p != 0 && (p == me180 || !IsOurs(p)))
		{
			userFg180 = h;
		}
	}

	private static void OnFg180(IntPtr hook, uint ev, IntPtr h, int obj, int child, uint thread, uint time)
	{
		try { Fg180(h); } catch { }
	}

	private static bool Hidden180(IntPtr h)
	{
		if (IsIconic(h) || (GetWindowLong(h, GWL_EXSTYLE) & WS_EX_TOOLWINDOW) != 0)
		{
			return true;
		}
		return GetWindowRect(h, out RECT r) && OffScreen(r.Left, r.Top);
	}

	private static void Fg180(IntPtr h)
	{
		if (h == IntPtr.Zero)
		{
			return;
		}
		GetWindowThreadProcessId(h, out uint pid);
		if (pid == 0)
		{
			return;
		}
		if (pid == me180 || !IsOurs(pid))
		{
			userFg180 = h;   // cửa sổ anh đang dùng (phim, Word, giao diện tool…)
			return;
		}
		if (!Hidden180(h))
		{
			return;   // Chrome đang hiện trên màn hình (lưới / Mở cửa sổ): để yên
		}
		if (UserJustActed() && (CursorOnTaskbar() || AltDown()))
		{
			return;   // anh tự bấm Chrome trên taskbar / Alt+Tab: bộ canh cũ đưa về màn hình
		}
		IntPtr back = userFg180;
		if (back == IntPtr.Zero || back == h || !IsWindow(back) || !IsWindowVisible(back))
		{
			return;
		}
		if (TryBack180(h, back))
		{
			Log180(true);
			return;
		}
		// Windows chặn đổi cửa sổ: tự bấm phím nóng F22 (không ai dùng) gửi cho chính tool -> nhận được phím nóng thì Windows cho phép đưa cửa sổ cũ lên
		if (hot180 != null && GetForegroundWindow() == h && hot180.Arm(h, back))
		{
			return;
		}
		if (GetForegroundWindow() == h)
		{
			keybd_event(0x12, 0, 0, UIntPtr.Zero);   // dự phòng: chạm phím Alt (lúc này đang ở Chrome ẩn, không ảnh hưởng gì)
			keybd_event(0x12, 0, 2, UIntPtr.Zero);
		}
		Log180(TryBack180(h, back));
	}

	private static bool TryBack180(IntPtr h, IntPtr back)
	{
		uint me = GetCurrentThreadId();
		uint ft = GetWindowThreadProcessId(h, out uint _);
		bool att = ft != 0 && ft != me && AttachThreadInput(me, ft, true);
		try
		{
			SetForegroundWindow(back);
		}
		finally
		{
			if (att)
			{
				AttachThreadInput(me, ft, false);
			}
		}
		return GetForegroundWindow() == back;
	}

	private static void Log180(bool ok)
	{
		long now = DateTime.UtcNow.Ticks;
		if (now - logAt180 > 60 * TimeSpan.TicksPerSecond)
		{
			logAt180 = now;
			Cdp.Log?.Invoke("Chrome chạy ẩn của tool vừa tự nhảy lên trước: " + (ok ? "đã trả chuột / bàn phím về cửa sổ anh đang dùng." : "Windows chưa cho trả chuột / bàn phím lần này."));
		}
	}

	private sealed class Hot180 : NativeWindow
	{
		private IntPtr back = IntPtr.Zero, from = IntPtr.Zero;

		public Hot180()
		{
			CreateHandle(new CreateParams());
		}

		public bool Arm(IntPtr from0, IntPtr back0)
		{
			UnregisterHotKey(Handle, 180);
			if (!RegisterHotKey(Handle, 180, 0x4000, 0x85))   // F22, không phím phụ
			{
				return false;
			}
			back = back0;
			from = from0;
			keybd_event(0x85, 0, 0, UIntPtr.Zero);
			keybd_event(0x85, 0, 2, UIntPtr.Zero);
			return true;
		}

		protected override void WndProc(ref Message m)
		{
			if (m.Msg == 0x0312 && m.WParam.ToInt32() == 180)
			{
				UnregisterHotKey(Handle, 180);
				IntPtr b = back;
				back = IntPtr.Zero;
				if (b != IntPtr.Zero && IsWindow(b) && GetForegroundWindow() == from)
				{
					SetForegroundWindow(b);
				}
				Log180(b != IntPtr.Zero && GetForegroundWindow() == b);
				return;
			}
			base.WndProc(ref m);
		}
	}

	private static bool IsOurs(uint pid)
	{
		lock (ours)
		{
			if (ours.TryGetValue(pid, out bool v))
			{
				return v;
			}
		}
		bool res = false;
		try
		{
			string name = Process.GetProcessById((int)pid).ProcessName.ToLowerInvariant();
			if (name == "chrome" || name == "msedge")
			{
				using ManagementObjectSearcher s = new ManagementObjectSearcher("SELECT CommandLine FROM Win32_Process WHERE ProcessId = " + pid);
				foreach (ManagementObject o in s.Get())
				{
					string cl = (o["CommandLine"] as string) ?? "";
					if (!string.IsNullOrEmpty(Cdp.ProfileDir) && cl.IndexOf(Cdp.ProfileDir, StringComparison.OrdinalIgnoreCase) >= 0)
					{
						res = true;
					}
				}
			}
		}
		catch { }
		lock (ours)
		{
			ours[pid] = res;
		}
		return res;
	}
}
