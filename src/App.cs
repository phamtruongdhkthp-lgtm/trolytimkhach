using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Management;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

internal static class App
{
	private const string Name = "Trợ lý Tìm Khách";

	private static readonly int Port = EnvPort("TROLYTIMKHACH_PORT", 47831);

	private const string Signature = "TroLyTimKhach/1";

	private static readonly string DataOverride = Environment.GetEnvironmentVariable("TROLYTIMKHACH_DATA");

	private static readonly string DataDir = (string.IsNullOrEmpty(DataOverride) ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "TroLyTimKhach") : DataOverride);

	private static readonly string StateFile = Path.Combine(DataDir, "data.json");

	private static readonly string LegacyKeyFile = Path.Combine(DataDir, "apikey.bin");

	private static readonly string[] Providers = new string[3] { "openai", "gemini", "custom" };

	private static readonly Regex KeyIdRe = new Regex("^(openai|gemini|custom|telegram)(@[a-z0-9]{1,16})?$");

	private static readonly string LogFile = Path.Combine(DataDir, "logs", "app.log");

	private static readonly string BrowserDir = (string.IsNullOrEmpty(DataOverride) ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TroLyTimKhach\\browser") : Path.Combine(DataOverride, "browser"));

	private static readonly object fileLock = new object();

	private static readonly JavaScriptSerializer json = new JavaScriptSerializer
	{
		MaxJsonLength = int.MaxValue
	};

	private static string token;

	private static byte[] page;

	private static readonly Dictionary<string, Assembly> embedded = new Dictionary<string, Assembly>(StringComparer.OrdinalIgnoreCase);

	private static DateTime lastSeen = DateTime.UtcNow;

	private static DateTime byeAt = DateTime.MinValue;
	private static volatile string reopen116 = null;   // bản 5.90 fix116: lý do vừa tự mở lại cửa sổ (trang đọc 1 lần để ghi nhật ký + báo Telegram)
	private static string edgeVer116 = "";

	private static DateTime awakeUntil = DateTime.MinValue;

	private static string KeyFile(string provider)
	{
		if (provider == null || !KeyIdRe.IsMatch(provider))
		{
			return LegacyKeyFile;
		}
		return Path.Combine(DataDir, "apikey-" + provider + ".bin");
	}

	private static string BaseProvider(string id)
	{
		int num = (id ?? "").IndexOf('@');
		if (num >= 0)
		{
			return id.Substring(0, num);
		}
		return id;
	}

	private static Assembly ResolveEmbedded(object sender, ResolveEventArgs args)
	{
		string name = new AssemblyName(args.Name).Name;
		lock (embedded)
		{
			if (embedded.TryGetValue(name, out var value))
			{
				return value;
			}
			Assembly[] assemblies = AppDomain.CurrentDomain.GetAssemblies();
			foreach (Assembly assembly in assemblies)
			{
				if (string.Equals(assembly.GetName().Name, name, StringComparison.OrdinalIgnoreCase))
				{
					return embedded[name] = assembly;
				}
			}
			using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("lib." + name + ".dll"))
			{
				if (stream == null)
				{
					return null;
				}
				MemoryStream memoryStream = new MemoryStream();
				stream.CopyTo(memoryStream);
				value = Assembly.Load(memoryStream.ToArray());
			}
			Log("Nạp thư viện nhúng sẵn: " + name);
			return embedded[name] = value;
		}
	}

	[STAThread]
	private static void Main()
	{
		//IL_02d9: Unknown result type (might be due to invalid IL or missing references)
		AppDomain.CurrentDomain.UnhandledException += delegate(object s, UnhandledExceptionEventArgs e)
		{
			Log("LỖI NGHIÊM TRỌNG: " + e.ExceptionObject);
			Fatal("Phần mềm gặp lỗi và phải dừng.\n\n" + ((Exception)e.ExceptionObject).Message + "\n\nChi tiết lưu ở:\n" + LogFile);
		};
		AppDomain.CurrentDomain.AssemblyResolve += ResolveEmbedded;
		int port = Port;
		string text = "http://127.0.0.1:" + port + "/";
		try
		{
			Directory.CreateDirectory(Path.Combine(DataDir, "logs"));
		}
		catch (Exception ex)
		{
			Fatal("Không tạo được thư mục dữ liệu:\n" + DataDir + "\n\n" + ex.Message);
			return;
		}
		TcpListener listener;
		try
		{
			listener = new TcpListener(IPAddress.Loopback, Port);
			listener.Start();
			SetHandleInformation(listener.Server.Handle, 1u, 0u);
		}
		catch (SocketException)
		{
			if (IsOurServer(text))
			{
				OpenWindow(text);
				return;
			}
			port = Port;
			Fatal("Cổng " + port + " trên máy đang bị một chương trình khác sử dụng, nên Trợ lý Tìm Khách không khởi động được.\n\nHãy khởi động lại máy tính rồi mở lại phần mềm.");
			return;
		}
		Log("Khởi động, dữ liệu tại " + DataDir);
		token = Guid.NewGuid().ToString("N");
		Cdp.ProfileDir = (string.IsNullOrEmpty(DataOverride) ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TroLyTimKhach\\fb-browser") : Path.Combine(DataOverride, "fb-browser"));
		string text2;
		using (Stream stream = Assembly.GetExecutingAssembly().GetManifestResourceStream("app.html"))
		{
			using StreamReader streamReader = new StreamReader(stream, Encoding.UTF8);
			text2 = streamReader.ReadToEnd();
		}
		text2 = text2.Replace("</head>", "<script>window.__TLK_TOKEN='" + token + "';</script>\n</head>");
		page = Encoding.UTF8.GetBytes(text2);
		ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
		Telegram.Token = () => ReadKey("telegram");
		Telegram.Log = Log;
		Cdp.Log = Log;
		new Thread((ThreadStart)delegate { try { Thread.Sleep(60000); Cleanup111(); } catch { } }) { IsBackground = true }.Start();
		Cdp.StartSleeper158();   // bản 5.90 fix158: Chrome tài khoản ngủ khi rảnh   // bản 5.90 fix111
		License173.Init(DataDir);   // bản 5.90 fix173: bản quyền
		WindowGuard590.StartFocus180();   // bản 5.90 fix180: Chrome chạy ẩn không giành chuột / bàn phím
		WindowGuard590.Start();   // bản 5.90 fix4: bấm Chrome của tool trên taskbar mà cửa sổ đang ngoài màn hình -> kéo về giữa màn hình
		Telegram.Restart();
		Thread thread = new Thread((ThreadStart)delegate
		{
			while (true)
			{
				TcpClient c;
				try
				{
					c = listener.AcceptTcpClient();
				}
				catch
				{
					break;
				}
				ThreadPool.QueueUserWorkItem(delegate
				{
					Handle(c);
				});
			}
		});
		thread.IsBackground = true;
		thread.Start();
		Thread thread2 = new Thread(AwakeLoop);
		thread2.IsBackground = true;
		thread2.Start();
		edgeVer116 = EdgeVer116();
		if (OpenWindow(text) != null && WaitForBrowserWindow())
		{
			// bản 5.90 fix116 (mục 1): đóng bất thường (không có tín hiệu tắt từ trang, hoặc Edge đang cập nhật) -> mở lại, tối đa 3 lần liền
			int n116 = 0; DateTime up116 = DateTime.UtcNow; Random rnd116 = new Random();
			while (true)
			{
				string why116 = Abnormal116();
				if (why116 == null) break;
				if ((DateTime.UtcNow - up116).TotalMinutes > 10) n116 = 0;
				if (n116 >= 3) { Log("Cửa sổ giao diện bị đóng ngoài ý muốn lần thứ 4 liên tiếp (" + why116 + "): thôi không mở lại."); break; }
				n116++;
				Log("Cửa sổ giao diện bị đóng ngoài ý muốn (" + why116 + "): mở lại lần " + n116 + "/3.");
				Thread.Sleep(5000 + rnd116.Next(5000));
				reopen116 = why116; byeAt = DateTime.MinValue; lastSeen = DateTime.UtcNow; edgeVer116 = EdgeVer116();
				if (OpenWindow(text) == null) { Log("Không mở lại được cửa sổ giao diện."); break; }
				up116 = DateTime.UtcNow;
				if (!WaitForBrowserWindow()) break;
			}
			Log("Cửa sổ đã đóng, thoát." + (byeAt > DateTime.UtcNow.AddSeconds(-60.0) ? " (anh bấm tắt)" : ""));
			Cdp.CloseAll();
			listener.Stop();
		}
		else
		{
			MessageBox.Show("Trợ lý Tìm Khách đang chạy trong trình duyệt tại:\n" + text + "\n\nBấm OK để tắt phần mềm.", "Trợ lý Tìm Khách", (MessageBoxButtons)0, (MessageBoxIcon)64);
			listener.Stop();
			Cdp.CloseAll();
			Log("Người dùng tắt phần mềm.");
		}
	}

	[DllImport("kernel32.dll", SetLastError = true)]
	private static extern bool SetHandleInformation(IntPtr hObject, uint dwMask, uint dwFlags);

	private static int EnvPort(string name, int def)
	{
		if (!int.TryParse(Environment.GetEnvironmentVariable(name), out var result))
		{
			return def;
		}
		return result;
	}

	private static void Fatal(string msg)
	{
		//IL_0009: Unknown result type (might be due to invalid IL or missing references)
		MessageBox.Show(msg, "Trợ lý Tìm Khách", (MessageBoxButtons)0, (MessageBoxIcon)16);
	}

	private static bool IsOurServer(string url)
	{
		try
		{
			HttpWebRequest obj = (HttpWebRequest)WebRequest.Create(url + "api/ping");
			obj.Timeout = 2000;
			using WebResponse webResponse = obj.GetResponse();
			return Encoding.UTF8.GetString(ReadAll(webResponse.GetResponseStream())) == "TroLyTimKhach/1";
		}
		catch
		{
			return false;
		}
	}

	// bản 5.90 fix116: phiên bản msedge.exe (Edge cập nhật xong thì đổi) + có new_msedge.exe = Edge đang cập nhật
	private static string EdgeVer116()
	{
		try
		{
			foreach (string b116 in new string[] { Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles) })
			{
				string e116 = Path.Combine(b116, "Microsoft\\Edge\\Application\\msedge.exe");
				if (File.Exists(e116)) return FileVersionInfo.GetVersionInfo(e116).FileVersion + (File.Exists(Path.Combine(b116, "Microsoft\\Edge\\Application\\new_msedge.exe")) ? "+new" : "");
			}
		}
		catch { }
		return "";
	}

	private static string Abnormal116()
	{
		string v116 = EdgeVer116();
		if (v116 != edgeVer116 || v116.EndsWith("+new")) return "Edge đang cập nhật nên Windows đóng mọi cửa sổ Edge";
		if (byeAt > DateTime.UtcNow.AddSeconds(-60.0)) return null;   // trang gửi tín hiệu tắt = anh bấm X
		return "cửa sổ mất mà trang không gửi tín hiệu tắt (Windows đóng / Edge văng)";
	}

	private static bool WaitForBrowserWindow()
	{
		DateTime dateTime = DateTime.Now.AddSeconds(20.0);
		while (!BrowserAlive())
		{
			if (DateTime.Now > dateTime)
			{
				Log("Không thấy cửa sổ trình duyệt sau 20 giây.");
				return false;
			}
			Thread.Sleep(500);
		}
		int num = 0;
		DateTime dateTime2 = DateTime.UtcNow;
		while (true)
		{
			Thread.Sleep(1500);
			DateTime utcNow = DateTime.UtcNow;
			if ((utcNow - dateTime2).TotalSeconds > 10.0)
			{
				num = 0;
				Log("Máy vừa ngủ dậy / bị treo " + (int)(utcNow - dateTime2).TotalSeconds + " giây: tiếp tục theo dõi cửa sổ.");
			}
			dateTime2 = utcNow;
			num = ((!BrowserAlive()) ? (num + 1) : 0);
			if (num >= 4)
			{
				double totalSeconds = (utcNow - lastSeen).TotalSeconds;
				if (byeAt > utcNow.AddSeconds(-30.0) || totalSeconds > 45.0)
				{
					break;
				}
			}
		}
		return true;
	}

	[DllImport("kernel32.dll")]
	private static extern uint SetThreadExecutionState(uint esFlags);

	private static void AwakeLoop()
	{
		bool flag = false;
		while (true)
		{
			bool flag2 = DateTime.UtcNow < awakeUntil;
			if (flag2 != flag)
			{
				SetThreadExecutionState(flag2 ? 2147483649u : 2147483648u);
				flag = flag2;
				Log(flag2 ? "Đang quét / gửi tin: giữ máy không tự ngủ." : "Hết việc: cho máy ngủ bình thường.");
			}
			else if (flag2)
			{
				SetThreadExecutionState(2147483649u);
			}
			Thread.Sleep(5000);
		}
	}

	private static bool BrowserAlive()
	{
		//IL_0005: Unknown result type (might be due to invalid IL or missing references)
		//IL_000b: Expected O, but got Unknown
		//IL_0021: Unknown result type (might be due to invalid IL or missing references)
		//IL_0027: Expected O, but got Unknown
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
								if (((ManagementBaseObject)val3)["CommandLine"] is string text && text.IndexOf(BrowserDir, StringComparison.OrdinalIgnoreCase) >= 0)
								{
									return true;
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
			return false;
		}
		catch (Exception ex)
		{
			Log("Không kiểm tra được cửa sổ: " + ex.Message);
			return true;
		}
	}

	private static Dictionary<string, object> ScanStatus(Cdp B, int win = 0)
	{
		Dictionary<string, object> dictionary = Ok();
		dictionary["profile"] = B.Profile;
		if (!B.Running())
		{
			dictionary["state"] = "off";
			return dictionary;
		}
		dictionary["headless"] = B.IsHeadless();
		dictionary["second"] = B.HasSecond;
		dictionary["port"] = B.Port;
		dictionary["extras"] = B.Extras();
		try
		{
			Dictionary<string, object> dictionary2 = B.CurrentPage(win);
			if (dictionary2 == null && win > 0)
			{
				dictionary["state"] = "off";
				return dictionary;
			}
			string text = (string)(dictionary["url"] = ((dictionary2 == null) ? "" : ((dictionary2["url"] as string) ?? "")));
			dictionary["title"] = ((dictionary2 == null) ? "" : dictionary2["title"]);
			string text2 = text.ToLowerInvariant();
			dictionary["state"] = (text2.Contains("checkpoint") ? "checkpoint" : ((text2.Contains("two_step_verification") || text2.Contains("two-factor")) ? "twofactor" : ((text2.Contains("/login") || text2.Contains("login.php") || text2.Contains("/recover")) ? "login" : (AllowedScanUrl(text) ? "ready" : "other"))));
		}
		catch (Exception ex)
		{
			dictionary["state"] = "off";
			dictionary["error"] = ex.Message;
		}
		return dictionary;
	}

	// bản 5.90 fix115: Chrome riêng "gemini" (tạo ảnh + tìm Google + đọc bài báo) mở được mọi trang https; Chrome Facebook thì không
	private static bool Web115(Cdp c, string url)
	{
		if (c == null || c.Profile != "gemini" || string.IsNullOrEmpty(url) || url.Length > 3000) return false;
		Uri u115;
		return Uri.TryCreate(url, UriKind.Absolute, out u115) && u115.Scheme == "https";
	}

	private static bool AllowedScanUrl(string url)
	{
		if (!Uri.TryCreate(url, UriKind.Absolute, out Uri result) || (result.Scheme != "https" && result.Scheme != "http"))
		{
			return false;
		}
		string text = result.Host.ToLowerInvariant();
		if (text == "facebook.com" || text.EndsWith(".facebook.com"))
		{
			return true;
		}
		if (text == "platform.openai.com")
		{
			return result.Scheme == "https";
		}
		if (!string.IsNullOrEmpty(DataOverride))
		{
			if (!(text == "127.0.0.1"))
			{
				return text == "localhost";
			}
			return true;
		}
		return false;
	}

	private static void DisablePasswordSaving(string profileDir)
	{
		try
		{
			string text = Path.Combine(profileDir, "Default");
			Directory.CreateDirectory(text);
			string path = Path.Combine(text, "Preferences");
			Dictionary<string, object> dictionary = (File.Exists(path) ? (json.DeserializeObject(File.ReadAllText(path, Encoding.UTF8)) as Dictionary<string, object>) : null);
			if (dictionary == null)
			{
				dictionary = new Dictionary<string, object>();
			}
			dictionary["credentials_enable_service"] = false;
			dictionary["credentials_enable_autosignin"] = false;
			object value;
			Dictionary<string, object> dictionary2 = (dictionary.TryGetValue("profile", out value) ? (value as Dictionary<string, object>) : null);
			if (dictionary2 == null)
			{
				dictionary2 = (Dictionary<string, object>)(dictionary["profile"] = new Dictionary<string, object>());
			}
			dictionary2["password_manager_enabled"] = false;
			object value2;
			Dictionary<string, object> dictionary4 = (dictionary.TryGetValue("autofill", out value2) ? (value2 as Dictionary<string, object>) : null);
			if (dictionary4 == null)
			{
				dictionary4 = (Dictionary<string, object>)(dictionary["autofill"] = new Dictionary<string, object>());
			}
			dictionary4["profile_enabled"] = false;
			File.WriteAllText(path, json.Serialize((object)dictionary), new UTF8Encoding(encoderShouldEmitUTF8Identifier: false));
		}
		catch (Exception ex)
		{
			Log("Không chỉnh được cài đặt mật khẩu của cửa sổ: " + ex.Message);
		}
	}

	private static Process OpenWindow(string url)
	{
		if (!BrowserAlive())
		{
			DisablePasswordSaving(BrowserDir);
		}
		string folderPath = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
		string folderPath2 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
		string folderPath3 = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
		string[] array = new string[5]
		{
			Path.Combine(folderPath, "Microsoft\\Edge\\Application\\msedge.exe"),
			Path.Combine(folderPath2, "Microsoft\\Edge\\Application\\msedge.exe"),
			Path.Combine(folderPath2, "Google\\Chrome\\Application\\chrome.exe"),
			Path.Combine(folderPath, "Google\\Chrome\\Application\\chrome.exe"),
			Path.Combine(folderPath3, "Google\\Chrome\\Application\\chrome.exe")
		};
		foreach (string text in array)
		{
			if (File.Exists(text))
			{
				try
				{
					return Process.Start(new ProcessStartInfo(text, "--app=" + url + " --user-data-dir=\"" + BrowserDir + "\" --no-first-run --no-default-browser-check --disable-sync --disable-background-mode --window-size=1240,880 --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows --disable-features=IntensiveWakeUpThrottling,CalculateNativeWinOcclusion,Translate,TranslateUI --disable-translate --lang=vi" + ((Environment.GetEnvironmentVariable("TROLYTIMKHACH_HEADLESS") == "1") ? " --headless=new" : ""))
					{
						UseShellExecute = true
					});
				}
				catch (Exception ex)
				{
					Log("Không mở được " + text + ": " + ex.Message);
				}
			}
		}
		Log("Không tìm thấy Edge/Chrome, mở bằng trình duyệt mặc định.");
		try
		{
			Process.Start(url);
		}
		catch (Exception ex2)
		{
			Log("Không mở được trình duyệt: " + ex2.Message);
		}
		return null;
	}

	private static void Handle(TcpClient client)
	{
		using (client)
		{
			Stream stream = null;
			try
			{
				client.ReceiveTimeout = 15000;
				stream = client.GetStream();
				MemoryStream memoryStream = new MemoryStream();
				byte[] array = new byte[8192];
				int num = -1;
				while (num < 0)
				{
					int num2 = stream.Read(array, 0, array.Length);
					if (num2 <= 0)
					{
						return;
					}
					memoryStream.Write(array, 0, num2);
					num = IndexOf(memoryStream.GetBuffer(), (int)memoryStream.Length, new byte[4] { 13, 10, 13, 10 });
					if (memoryStream.Length > 65536 && num < 0)
					{
						return;
					}
				}
				byte[] array2 = memoryStream.ToArray();
				string[] array3 = Encoding.ASCII.GetString(array2, 0, num).Split(new string[1] { "\r\n" }, StringSplitOptions.None);
				string[] array4 = array3[0].Split(new char[1] { ' ' });
				if (array4.Length < 2)
				{
					return;
				}
				string text = array4[0];
				string text2 = array4[1];
				Dictionary<string, string> dictionary = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
				for (int i = 1; i < array3.Length; i++)
				{
					int num3 = array3[i].IndexOf(':');
					if (num3 > 0)
					{
						dictionary[array3[i].Substring(0, num3).Trim()] = array3[i].Substring(num3 + 1).Trim();
					}
				}
				int result = 0;
				if (dictionary.TryGetValue("Content-Length", out var value))
				{
					int.TryParse(value, out result);
				}
				if (result < 0 || result > 100000000)
				{
					Send(stream, 413, "text/plain", Utf8("too large"));
					return;
				}
				byte[] array5 = new byte[result];
				int j = Math.Min(result, array2.Length - num - 4);
				Array.Copy(array2, num + 4, array5, 0, j);
				client.ReceiveTimeout = 60000;
				int num4;
				for (; j < result; j += num4)
				{
					num4 = stream.Read(array5, j, result - j);
					if (num4 <= 0)
					{
						return;
					}
				}
				dictionary.TryGetValue("Host", out var value2);
				string text3 = value2;
				int port = Port;
				if (text3 != "127.0.0.1:" + port)
				{
					string text4 = value2;
					port = Port;
					if (text4 != "localhost:" + port)
					{
						Send(stream, 403, "text/plain", Utf8("forbidden"));
						return;
					}
				}
				lastSeen = DateTime.UtcNow;
				if (text == "GET" && (text2 == "/" || text2.StartsWith("/?")))
				{
					string r116 = reopen116;
					if (r116 != null && text2 == "/")   // bản 5.90 fix116: cửa sổ vừa được tự mở lại -> báo cho trang (giữ công tắc chạy bài như trước khi bị đóng)
					{
						reopen116 = null;
						Send(stream, 200, "text/html; charset=utf-8", Encoding.UTF8.GetBytes(Encoding.UTF8.GetString(page).Replace("</head>", "<script>window.__REOPEN116=" + json.Serialize(r116) + ";</script>\n</head>")));
						return;
					}
					Send(stream, 200, "text/html; charset=utf-8", page);
					return;
				}
				if (text == "GET" && text2 == "/api/ping")
				{
					Send(stream, 200, "text/plain", Utf8("TroLyTimKhach/1"));
					return;
				}
				if (text == "GET" && text2.Split('?')[0] == "/api/files/media")
				{
					// Bản 5.67: ảnh thật trong thẻ Kho — chỉ resolve đường dẫn từ data.json, KHÔNG nhận path trực tiếp từ query
					string q567 = (text2.IndexOf('?') >= 0) ? text2.Substring(text2.IndexOf('?') + 1) : "";
					Dictionary<string, string> query567 = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
					foreach (string pair567 in q567.Split('&'))
					{
						int eq567 = pair567.IndexOf('=');
						if (eq567 > 0) { try { query567[Uri.UnescapeDataString(pair567.Substring(0, eq567))] = Uri.UnescapeDataString(pair567.Substring(eq567 + 1)); } catch { } }
					}
					string tok567, post567, idx567;
					if (!query567.TryGetValue("token", out tok567) || tok567 != token || !query567.TryGetValue("post", out post567) || string.IsNullOrEmpty(post567) || !query567.TryGetValue("i", out idx567))
					{
						Send(stream, 404, "text/plain", Utf8("not found"));
						return;
					}
					int fileIdx567 = 0;
					if (!int.TryParse(idx567, out fileIdx567) || fileIdx567 < 0)
					{
						Send(stream, 404, "text/plain", Utf8("not found"));
						return;
					}
					string path567 = null;
					lock (fileLock)
					{
						foreach (string state567 in new string[2] { StateFile, StateFile + ".bak" })
						{
							if (!File.Exists(state567)) continue;
							try
							{
								Dictionary<string, object> db567 = json.DeserializeObject(File.ReadAllText(state567, Encoding.UTF8)) as Dictionary<string, object>;
								if (db567 == null || !db567.ContainsKey("posts")) continue;
								foreach (object postObj567 in (db567["posts"] as object[]) ?? new object[0])
								{
									Dictionary<string, object> postDict567 = postObj567 as Dictionary<string, object>;
									if (postDict567 == null || !postDict567.ContainsKey("id") || Convert.ToString(postDict567["id"]) != post567) continue;
									object[] files567 = (postDict567.ContainsKey("files") ? postDict567["files"] as object[] : null) ?? new object[0];
									if (fileIdx567 >= files567.Length) break;
									Dictionary<string, object> file567 = files567[fileIdx567] as Dictionary<string, object>;
									if (file567 != null && file567.ContainsKey("path")) path567 = Convert.ToString(file567["path"]);
									break;
								}
								if (path567 != null) break;
							}
							catch { continue; }
						}
					}
					string ext567 = string.IsNullOrEmpty(path567) ? "" : Path.GetExtension(path567).ToLowerInvariant();
					string ct567 = null;
					if (ext567 == ".jpg" || ext567 == ".jpeg") ct567 = "image/jpeg";
					else if (ext567 == ".png") ct567 = "image/png";
					else if (ext567 == ".gif") ct567 = "image/gif";
					else if (ext567 == ".webp") ct567 = "image/webp";
					else if (ext567 == ".bmp") ct567 = "image/bmp";
					if (ct567 == null || !File.Exists(path567))
					{
						Send(stream, 404, "text/plain", Utf8("not found"));
						return;
					}
					try { Send(stream, 200, ct567, File.ReadAllBytes(path567)); } catch { Send(stream, 404, "text/plain", Utf8("not found")); }
					return;
				}
				if (text == "GET" && text2.Split('?')[0] == "/api/avatar")
				{
					// Bản 5.81: ảnh đại diện tài khoản đã lưu từ phiên đăng nhập — chỉ phục vụ file trong avatars/, phải có token
					string q581 = (text2.IndexOf('?') >= 0) ? text2.Substring(text2.IndexOf('?') + 1) : "";
					Dictionary<string, string> query581 = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
					foreach (string pair581 in q581.Split('&'))
					{
						int eq581 = pair581.IndexOf('=');
						if (eq581 > 0) { try { query581[Uri.UnescapeDataString(pair581.Substring(0, eq581))] = Uri.UnescapeDataString(pair581.Substring(eq581 + 1)); } catch { } }
					}
					string tok581, id581;
					if (!query581.TryGetValue("token", out tok581) || tok581 != token || !query581.TryGetValue("id", out id581) || string.IsNullOrEmpty(id581))
					{
						Send(stream, 404, "text/plain", Utf8("not found"));
						return;
					}
					string safe581 = SafeAvatarId581(id581);
					if (safe581 == null)
					{
						Send(stream, 404, "text/plain", Utf8("not found"));
						return;
					}
					string dir581 = Path.Combine(DataDir, "avatars");
					string[] exts581 = new string[4] { ".jpg", ".png", ".webp", ".gif" };
					string[] cts581 = new string[4] { "image/jpeg", "image/png", "image/webp", "image/gif" };
					for (int k581 = 0; k581 < exts581.Length; k581++)
					{
						string p581 = Path.Combine(dir581, safe581 + exts581[k581]);
						if (File.Exists(p581))
						{
							try { Send(stream, 200, cts581[k581], File.ReadAllBytes(p581)); } catch { Send(stream, 404, "text/plain", Utf8("not found")); }
						return;
						}
					}
					Send(stream, 404, "text/plain", Utf8("not found"));
					return;
				}
				if (text != "POST" || !dictionary.TryGetValue("X-TLK-Token", out var value3) || value3 != token)
				{
					Send(stream, 404, "text/plain", Utf8("not found"));
					return;
				}
				int result2 = 0;
				if (dictionary.TryGetValue("X-Win", out var value4))
				{
					int.TryParse(value4.Trim(), out result2);
				}
				if (result2 < 0 || result2 > 4)   // bản 5.90 fix28: 4 = cửa sổ đăng bài riêng
				{
					result2 = 0;
				}
				string value5;
				bool flag = dictionary.TryGetValue("X-Profile", out value5) && Cdp.SafeProfile(value5) != null;
				Cdp cdp = Cdp.For(value5);
				if ((text2.StartsWith("/api/cdp/") || text2 == "/api/pin37/type") && text2 != "/api/cdp/status" && text2 != "/api/cdp/grid60" && text2 != "/api/cdp/shot" && text2 != "/api/cdp/tabs" && text2 != "/api/cdp/closetab" && text2 != "/api/cdp/closewin" && text2 != "/api/cdp/tabclose71" && text2 != "/api/cdp/resetwin")
				{
					cdp.Touch158();   // bản 5.90 fix158: có việc -> tính lại thời gian rảnh; Chrome đang ngủ thì mở lại
					if (text2 != "/api/cdp/start")
					{
						try { cdp.Wake158(); } catch { }
					}
				}
				if (License173.Blocked(text2))   // bản 5.90 fix173: chưa được duyệt / hết hạn / bị khóa -> không chạy Facebook, AI, Telegram
				{
					Dictionary<string, object> b173 = Fail("Tool chưa được kích hoạt (chờ duyệt / hết hạn / bị khóa).");
					b173["lic173"] = true;
					SendJson(stream, b173);
					return;
				}
				switch (text2)
				{
				case "/api/lic173":
				{
					dictionary.TryGetValue("X-Op", out var op173);
					SendJson(stream, License173.Handle(op173, array5));
					break;
				}
				case "/api/cloud166":   // bản 5.90 fix159: đăng nhập Google + đồng bộ (phiên DPAPI, tải ảnh bài lên / về)
				{
					dictionary.TryGetValue("X-Op", out var op166);
					SendJson(stream, Cloud166.Handle(op166, dictionary, array5, DataDir, StateFile, fileLock));
					break;
				}
				case "/api/side158":   // bản 5.90 fix158: file dữ liệu phụ (Tra SĐT) — đọc / ghi riêng, không nằm trong data.json
				{
					dictionary.TryGetValue("X-Name", out var n158);
					dictionary.TryGetValue("X-Op", out var op158);
					SendJson(stream, Side158(n158, op158, array5));
					break;
				}
				case "/api/state/get":
					SendJson(stream, GetState());
					break;
				case "/api/bye":
					byeAt = DateTime.UtcNow;   // bản 5.90 fix116: dùng để phân biệt anh bấm X với cửa sổ bị đóng ngoài ý muốn
					SendJson(stream, Ok());
					break;
				case "/api/awake":
					awakeUntil = ((Encoding.UTF8.GetString(array5).Trim() == "1") ? DateTime.UtcNow.AddSeconds(90.0) : DateTime.MinValue);
					SendJson(stream, Ok());
					break;
				case "/api/state/save":
					SendJson(stream, SaveState(array5));
					break;
				case "/api/key":
				{
					dictionary.TryGetValue("X-Provider", out var value11);
					SendJson(stream, SetKey(value11, Encoding.UTF8.GetString(array5).Trim()));
					break;
				}
				case "/api/ai":
				{
					dictionary.TryGetValue("X-Target-Url", out var value8);
					dictionary.TryGetValue("X-Method", out var value9);
					dictionary.TryGetValue("X-Provider", out var value10);
					SendJson(stream, CallAI(value10, value8, array5, (value9 == "GET") ? "GET" : "POST"));
					break;
				}
				case "/api/codex/status":
					SendJson(stream, Codex.Status(Encoding.UTF8.GetString(array5).Trim()));
					break;
				case "/api/codex/limits":
					SendJson(stream, Codex.Limits(Encoding.UTF8.GetString(array5).Trim()));
					break;
				case "/api/codex/emails":   // bản 5.90 fix90: email từng tài khoản ChatGPT từ thông tin đăng nhập trên máy (chỉ email)
				{
					Dictionary<string, object> em90 = new Dictionary<string, object>();
					foreach (string id90 in Encoding.UTF8.GetString(array5).Split(new char[1] { ',' }, StringSplitOptions.RemoveEmptyEntries))
					{
						string c90 = id90.Trim();
						if (c90.Length > 0 && c90.Length <= 64 && !em90.ContainsKey(c90))
						{
							em90[c90] = Codex.EmailOf(c90);
						}
					}
					Dictionary<string, object> r90 = Ok();
					r90["emails"] = em90;
					SendJson(stream, r90);
					break;
				}
				case "/api/codex/login":
				{
					string[] array8 = Encoding.UTF8.GetString(array5).Trim().Split(new char[1] { '|' });
					bool deviceCode = array8[0] == "device" || (array8.Length > 1 && array8[1] == "device");
					string text11 = ((array8[0] == "device") ? "default" : array8[0]);
					Log("Codex: bắt đầu đăng nhập ChatGPT (tài khoản " + Codex.CleanAcct(text11) + ").");
					SendJson(stream, Codex.Login(deviceCode, text11));
					break;
				}
				case "/api/codex/logout":
					Log("Codex: đăng xuất.");
					SendJson(stream, Codex.Logout(Encoding.UTF8.GetString(array5).Trim()));
					break;
				case "/api/codex":
				{
					Dictionary<string, object> cd = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
					if (cd == null)
					{
						SendJson(stream, Fail("Yêu cầu không hợp lệ."));
						break;
					}
					if (!NetworkInterface.GetIsNetworkAvailable())
					{
						SendJson(stream, Fail("Máy tính đang mất mạng. Kiểm tra Wi-Fi/dây mạng rồi thử lại."));
						break;
					}
					Func<string, string> func = (string key) => (!cd.ContainsKey(key) || cd[key] == null) ? "" : cd[key].ToString();
						List<string> im125 = null; string ie125 = null;   // bản 5.90 fix125: ảnh cho AI xem — chỉ nhận file trong DataDir\dang-lai
						try
						{
							System.Collections.IList il125 = cd.ContainsKey("images") ? cd["images"] as System.Collections.IList : null;
							if (il125 != null && il125.Count > 0)
							{
								im125 = new List<string>(); string rt125 = Path.GetFullPath(Path.Combine(DataDir, "dang-lai")) + "\\";
								foreach (object oi125 in il125) { string pi125 = Path.GetFullPath(Convert.ToString(oi125)); if (!pi125.StartsWith(rt125, StringComparison.OrdinalIgnoreCase) || !File.Exists(pi125)) { ie125 = "Ảnh gửi AI không hợp lệ (chỉ nhận ảnh tool đã tải về)."; break; } im125.Add(pi125); }
								if (im125.Count > 20) ie125 = "Quá nhiều ảnh gửi AI một lần (tối đa 20).";
							}
						}
						catch { ie125 = "Ảnh gửi AI không hợp lệ."; }
						if (ie125 != null) { SendJson(stream, Fail(ie125)); break; }
						Dictionary<string, object> dictionary6 = Codex.Ask2(func("model"), func("effort"), func("json") == "True" || func("json") == "true" || func("json") == "1", func("system"), func("user"), cd.ContainsKey("acct") ? func("acct") : "default", im125);
					if (!(bool)dictionary6["ok"])
					{
						string ce111 = Convert.ToString(dictionary6["error"]) + "|" + func("acct");
						if (ce111 != codexErr111 || (DateTime.Now - codexErrAt111).TotalMinutes > 60) { codexErr111 = ce111; codexErrAt111 = DateTime.Now; Log("Codex lỗi (" + func("acct") + "): " + dictionary6["error"]); }   // bản 5.90 fix111: không ghi lặp
					}
					SendJson(stream, dictionary6);
					break;
				}
				case "/api/open":
				{
					string text12 = Encoding.UTF8.GetString(array5).Trim();
					if (!text12.StartsWith("https://") && !text12.StartsWith("http://"))
					{
						SendJson(stream, Fail("Link không hợp lệ."));
						break;
					}
					Process.Start(text12);
					SendJson(stream, Ok());
					break;
				}
				case "/api/open-data-dir":
					Process.Start("explorer.exe", "\"" + DataDir + "\"");
					SendJson(stream, Ok());
					break;
				case "/api/uid78/read":   // bản 5.90 fix140: đọc lại file UID đang quét dở để quét tiếp
					try
					{
						Dictionary<string, object> r140 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string n140 = Uid78Name((r140 != null && r140.ContainsKey("name") && r140["name"] != null) ? r140["name"].ToString() : "");
						if (n140 == null) { SendJson(stream, Fail("Tên file không hợp lệ.")); break; }
						string p140 = Path.Combine(Uid78Dir(), n140);
						if (!File.Exists(p140)) { SendJson(stream, Fail("Không thấy file.")); break; }
						if (new FileInfo(p140).Length > 60L * 1024 * 1024) { SendJson(stream, Fail("File quá lớn.")); break; }
						Dictionary<string, object> o140 = Ok(); o140["text"] = File.ReadAllText(p140, Encoding.UTF8); SendJson(stream, o140);
					}
					catch (Exception ex140) { SendJson(stream, Fail(ex140.Message)); }
					break;
				case "/api/uid78/save":   // bản 5.90 fix78: ghi file UID (mỗi dòng 1 UID) vào Downloads\UID nhom
				{
					try
					{
						Dictionary<string, object> u78 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string n78 = (u78 != null && u78.ContainsKey("name") && u78["name"] != null) ? u78["name"].ToString() : "";
						string t78 = (u78 != null && u78.ContainsKey("text") && u78["text"] != null) ? u78["text"].ToString() : "";
						n78 = Uid78Name(n78);
						if (n78 == null)
						{
							SendJson(stream, Fail("Tên file không hợp lệ."));
							break;
						}
						string d78 = Uid78Dir();
						Directory.CreateDirectory(d78);
						string p78 = Path.Combine(d78, n78);
						File.WriteAllText(p78, t78, new UTF8Encoding(false));
						Dictionary<string, object> r78 = Ok();
						r78["path"] = p78;
						SendJson(stream, r78);
					}
					catch (Exception ex78)
					{
						SendJson(stream, Fail("Không ghi được file UID: " + ex78.Message));
					}
					break;
				}
				case "/api/backup112/list":   // bản 5.90 fix112: danh sách bản sao lưu (mới nhất trước)
				{
					try
					{
						string bd112 = Path.Combine(DataDir, "backups");
						List<object> L112 = new List<object>();
						if (Directory.Exists(bd112))
						{
							List<FileInfo> fi112 = new List<FileInfo>();
							foreach (string f in Directory.GetFiles(bd112, "data-*.json")) fi112.Add(new FileInfo(f));
							fi112.Sort((x, y) => y.LastWriteTime.CompareTo(x.LastWriteTime));
							foreach (FileInfo x in fi112) L112.Add(new Dictionary<string, object> { { "name", x.Name }, { "size", x.Length }, { "t", (long)(x.LastWriteTimeUtc - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds } });
						}
						Dictionary<string, object> r112 = Ok();
						r112["files"] = L112;
						SendJson(stream, r112);
					}
					catch (Exception ex112)
					{
						SendJson(stream, Fail(ex112.Message));
					}
					break;
				}
				case "/api/restore112":   // bản 5.90 fix112: khôi phục data.json từ 1 bản sao lưu (sao lưu dữ liệu hiện tại trước)
				{
					try
					{
						Dictionary<string, object> q112 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string fn112 = (q112 != null && q112.ContainsKey("file")) ? Convert.ToString(q112["file"]) : "";
						if (!Regex.IsMatch(fn112, "^data-[0-9A-Za-z-]+\\.json$")) { SendJson(stream, Fail("Tên bản sao lưu không hợp lệ.")); break; }
						string bd112 = Path.Combine(DataDir, "backups");
						string src112 = Path.Combine(bd112, fn112);
						if (!File.Exists(src112)) { SendJson(stream, Fail("Không thấy file " + fn112)); break; }
						string head112;
						using (StreamReader sr112 = new StreamReader(src112, Encoding.UTF8)) { char[] buf = new char[64]; int n = sr112.Read(buf, 0, 64); head112 = new string(buf, 0, n).TrimStart(); }
						if (!head112.StartsWith("{")) { SendJson(stream, Fail("File sao lưu hỏng (không phải dữ liệu tool).")); break; }
						lock (fileLock)
						{
							if (File.Exists(StateFile)) File.Copy(StateFile, Path.Combine(bd112, "data-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-truoc-khoi-phuc.json"), true);
							File.Copy(src112, StateFile, true);
						}
						Log("Khôi phục dữ liệu từ bản sao lưu " + fn112 + ".");
						SendJson(stream, Ok());
					}
					catch (Exception ex112)
					{
						SendJson(stream, Fail("Không khôi phục được: " + ex112.Message));
					}
					break;
				}
				case "/api/media126":   // bản 5.90 fix122: tải ảnh / video bài trang cá nhân (fbcdn) để đăng lại nguyên bản
				{
					try
					{
						Dictionary<string, object> q126 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string u126 = (q126 != null && q126.ContainsKey("url")) ? Convert.ToString(q126["url"]) : "";
						string k126 = (q126 != null && q126.ContainsKey("kind")) ? Convert.ToString(q126["kind"]) : "img";
						Uri uu126;
						if (!Uri.TryCreate(u126, UriKind.Absolute, out uu126) || uu126.Scheme != "https") { SendJson(stream, Fail("Link ảnh / video không hợp lệ.")); break; }
						string h126 = uu126.Host.ToLowerInvariant();
						if (!(h126.EndsWith(".fbcdn.net") || h126 == "fbcdn.net" || h126.EndsWith(".facebook.com"))) { SendJson(stream, Fail("Chỉ tải ảnh / video từ máy chủ của Facebook.")); break; }
						string d126 = Path.Combine(DataDir, "dang-lai");
						Directory.CreateDirectory(d126);
						try { foreach (string old126 in Directory.GetFiles(d126)) { if ((DateTime.Now - File.GetLastWriteTime(old126)).TotalDays > 14) File.Delete(old126); } } catch { }
						string ext126 = k126 == "video" ? ".mp4" : ".jpg";
						string lp126 = uu126.AbsolutePath.ToLowerInvariant();
						if (k126 != "video") { if (lp126.EndsWith(".png")) ext126 = ".png"; else if (lp126.EndsWith(".webp")) ext126 = ".webp"; else if (lp126.EndsWith(".gif")) ext126 = ".gif"; }
						string f126 = Path.Combine(d126, (k126 == "video" ? "video-" : "anh-") + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N").Substring(0, 6) + ext126);
						using (WebClient wc126 = new WebClient()) { wc126.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"); wc126.DownloadFile(uu126, f126); }
						long n126 = new FileInfo(f126).Length;
						if (n126 < (k126 == "video" ? 50000 : 3000) || n126 > 400L * 1024 * 1024) { try { File.Delete(f126); } catch { } SendJson(stream, Fail("File tải về không hợp lệ (" + n126 + " byte).")); break; }
						Dictionary<string, object> r126 = Ok();
						r126["path"] = f126;
						r126["size"] = n126;
						SendJson(stream, r126);
					}
					catch (Exception ex126)
					{
						SendJson(stream, Fail("Không tải được: " + ex126.Message));
					}
					break;
				}
				case "/api/media125del":   // bản 5.90 fix125: xóa ngay ảnh / video của bài bị bỏ (ảnh có thông tin cá nhân) — chỉ file trong DataDir\dang-lai
				{
					int nd125 = 0;
					try
					{
						System.Collections.IList ad125 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as System.Collections.IList;
						string rd125 = Path.GetFullPath(Path.Combine(DataDir, "dang-lai")) + "\\";
						if (ad125 != null) foreach (object od125 in ad125) { try { string pd125 = Path.GetFullPath(Convert.ToString(od125)); if (pd125.StartsWith(rd125, StringComparison.OrdinalIgnoreCase) && File.Exists(pd125)) { File.Delete(pd125); nd125++; } } catch { } }
					}
					catch { }
					Dictionary<string, object> rr125 = Ok(); rr125["n"] = nd125; SendJson(stream, rr125);
					break;
				}
				case "/api/img115":   // bản 5.90 fix115: lưu ảnh Gemini tạo để đăng bài
				{
					try
					{
						Dictionary<string, object> q115 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string dat115 = (q115 != null && q115.ContainsKey("data")) ? Convert.ToString(q115["data"]) : "";
						string url115 = (q115 != null && q115.ContainsKey("url")) ? Convert.ToString(q115["url"]) : "";
						byte[] b115 = null; string ext115 = ".png";
						if (dat115.StartsWith("data:image/"))
						{
							int c115 = dat115.IndexOf(",");
							if (c115 > 0) { if (dat115.Substring(0, c115).Contains("jpeg") || dat115.Substring(0, c115).Contains("jpg")) ext115 = ".jpg"; else if (dat115.Substring(0, c115).Contains("webp")) ext115 = ".webp"; b115 = Convert.FromBase64String(dat115.Substring(c115 + 1)); }
						}
						else if (url115.StartsWith("https://"))
						{
							Uri uu115 = new Uri(url115); string h115 = uu115.Host.ToLowerInvariant();
							if (!(h115.EndsWith(".googleusercontent.com") || h115.EndsWith(".gstatic.com") || h115.EndsWith(".google.com"))) { SendJson(stream, Fail("Link ảnh không thuộc Google.")); break; }
							using (WebClient wc115 = new WebClient()) { wc115.Headers.Add("User-Agent", "Mozilla/5.0"); b115 = wc115.DownloadData(url115); }
						}
						if (b115 == null || b115.Length < 5000) { SendJson(stream, Fail("Không lấy được ảnh (dữ liệu ảnh trống).")); break; }
						if (b115.Length > 3 && b115[0] == 0xFF && b115[1] == 0xD8) ext115 = ".jpg"; else if (b115.Length > 3 && b115[0] == 0x89 && b115[1] == 0x50) ext115 = ".png";
						string d115 = Path.Combine(DataDir, "anh-gemini");
						Directory.CreateDirectory(d115);
						try { foreach (string old115 in Directory.GetFiles(d115)) { if ((DateTime.Now - File.GetLastWriteTime(old115)).TotalDays > 30) File.Delete(old115); } } catch { }
						string f115 = Path.Combine(d115, "anh-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + "-" + Guid.NewGuid().ToString("N").Substring(0, 4) + ext115);
						File.WriteAllBytes(f115, b115);
						Dictionary<string, object> r115 = Ok();
						r115["path"] = f115;
						r115["size"] = b115.Length;
						SendJson(stream, r115);
					}
					catch (Exception ex115)
					{
						SendJson(stream, Fail("Không lưu được ảnh: " + ex115.Message));
					}
					break;
				}
				case "/api/archids178":   // bản 5.90 fix178: id khách đã chuyển sang file lưu trữ
				{
					try
					{
						HashSet<string> ids178 = new HashSet<string>();
						string d178 = Path.Combine(DataDir, "archive");
						if (Directory.Exists(d178)) foreach (string f178 in Directory.GetFiles(d178, "leads-x*.jsonl")) foreach (string ln178 in File.ReadLines(f178, Encoding.UTF8))
						{
							if (ln178.Length < 2) continue;
							try { Dictionary<string, object> o178 = json.DeserializeObject(ln178) as Dictionary<string, object>; if (o178 != null && o178.ContainsKey("id") && o178["id"] != null) ids178.Add(Convert.ToString(o178["id"], System.Globalization.CultureInfo.InvariantCulture)); } catch { }
						}
						Dictionary<string, object> r178 = Ok();
						r178["ids"] = new List<string>(ids178).ToArray();
						SendJson(stream, r178);
					}
					catch (Exception ex178) { SendJson(stream, Fail("Không đọc được file lưu trữ: " + ex178.Message)); }
					break;
				}
				case "/api/arch111":   // bản 5.90 fix111: lưu trữ người hạng X cũ (mỗi dòng 1 JSON), file theo tháng trong thư mục archive
				{
					try
					{
						Dictionary<string, object> q111 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						object[] rows111 = (q111 != null && q111.ContainsKey("rows")) ? (q111["rows"] as object[] ?? (q111["rows"] as System.Collections.ArrayList)?.ToArray()) : null;
						string nm111 = (q111 != null && q111.ContainsKey("name")) ? Regex.Replace(Convert.ToString(q111["name"]), "[^a-z0-9-]", "") : "";
						if (rows111 == null || nm111.Length == 0) { SendJson(stream, Fail("Thiếu dữ liệu lưu trữ.")); break; }
						string d111 = Path.Combine(DataDir, "archive");
						Directory.CreateDirectory(d111);
						string f111 = Path.Combine(d111, nm111 + "-" + DateTime.Now.ToString("yyyy-MM") + ".jsonl");
						StringBuilder sb111 = new StringBuilder();
						foreach (object row in rows111) sb111.Append(json.Serialize(row)).Append('\n');
						File.AppendAllText(f111, sb111.ToString(), new UTF8Encoding(false));
						Log("Lưu trữ " + rows111.Length + " mục vào " + f111);
						Dictionary<string, object> r111 = Ok();
						r111["n"] = rows111.Length;
						r111["file"] = f111;
						SendJson(stream, r111);
					}
					catch (Exception ex111)
					{
						SendJson(stream, Fail("Không ghi được file lưu trữ: " + ex111.Message));
					}
					break;
				}
				case "/api/sheet96":   // bản 5.90 fix96: gửi các hàng UID khách S/A lên Google Sheet qua ứng dụng web Apps Script của anh
				{
					try
					{
						Dictionary<string, object> q96 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						string u96 = (q96 != null && q96.ContainsKey("url") && q96["url"] != null) ? q96["url"].ToString().Trim() : "";
						if (!Regex.IsMatch(u96, "^https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]+/exec$"))
						{
							SendJson(stream, Fail("Đường dẫn chưa đúng: cần đường dẫn ứng dụng web Apps Script dạng https://script.google.com/macros/s/…/exec"));
							break;
						}
						object rows96 = (q96 != null && q96.ContainsKey("rows")) ? q96["rows"] : null;
						byte[] body96 = Encoding.UTF8.GetBytes(json.Serialize(new Dictionary<string, object> { { "rows", rows96 ?? new object[0] } }));
						HttpWebRequest rq96 = (HttpWebRequest)WebRequest.Create(u96);
						rq96.Method = "POST";
						rq96.ContentType = "application/json";
						rq96.Timeout = 60000;
						rq96.ReadWriteTimeout = 60000;
						rq96.AllowAutoRedirect = true;
						rq96.UserAgent = "TroLyTimKhach";
						using (Stream w96 = rq96.GetRequestStream())
						{
							w96.Write(body96, 0, body96.Length);
						}
						string t96;
						using (HttpWebResponse rs96 = (HttpWebResponse)rq96.GetResponse())
						using (StreamReader sr96 = new StreamReader(rs96.GetResponseStream(), Encoding.UTF8))
						{
							t96 = sr96.ReadToEnd();
						}
						Dictionary<string, object> a96 = null;
						try { a96 = json.DeserializeObject(t96) as Dictionary<string, object>; } catch { a96 = null; }
						if (a96 == null || !a96.ContainsKey("ok"))
						{
							SendJson(stream, Fail("Google trả về không đúng mẫu (kiểm tra lại: đã Triển khai ứng dụng web, quyền truy cập \"Bất kỳ ai\"?). " + (t96.Length > 160 ? t96.Substring(0, 160) : t96)));
							break;
						}
						Dictionary<string, object> r96 = Ok();
						r96["n"] = a96.ContainsKey("n") ? a96["n"] : 0;
						SendJson(stream, r96);
					}
					catch (Exception ex96)
					{
						SendJson(stream, Fail("Không gửi được lên Google Sheet: " + ex96.Message));
					}
					break;
				}
				case "/api/savefile94":   // bản 5.90 fix94: hộp "Lưu thành" (bung lên trên cùng) — anh chọn nơi lưu file .txt UID
				{
					Dictionary<string, object> q94 = null;
					try { q94 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>; } catch { q94 = null; }
					string nm94 = (q94 != null && q94.ContainsKey("name") && q94["name"] != null) ? q94["name"].ToString() : "UID.txt";
					string tx94 = (q94 != null && q94.ContainsKey("text") && q94["text"] != null) ? q94["text"].ToString() : null;
					string cp94 = (q94 != null && q94.ContainsKey("copyUid78") && q94["copyUid78"] != null) ? Uid78Name(q94["copyUid78"].ToString()) : null;
					foreach (char ch94 in Path.GetInvalidFileNameChars())
					{
						nm94 = nm94.Replace(ch94, ' ');
					}
					if (!nm94.EndsWith(".txt", StringComparison.OrdinalIgnoreCase))
					{
						nm94 += ".txt";
					}
					string src94 = cp94 != null ? Path.Combine(Uid78Dir(), cp94) : null;
					if (tx94 == null && (src94 == null || !File.Exists(src94)))
					{
						SendJson(stream, Fail("Không có dữ liệu để xuất."));
						break;
					}
					string dest94 = null, err94 = null;
					Thread th94 = new Thread((ThreadStart)delegate
					{
						try
						{
							using (Form own94 = new Form { TopMost = true, ShowInTaskbar = false, Width = 1, Height = 1, StartPosition = FormStartPosition.CenterScreen })
							using (SaveFileDialog sd94 = new SaveFileDialog { Title = "Lưu danh sách UID", FileName = nm94, Filter = "Tệp văn bản (*.txt)|*.txt|Tất cả file|*.*", OverwritePrompt = true, InitialDirectory = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads") })
							{
								own94.Show();
								WindowGuard590.ForceTop94(own94.Handle);
								own94.Activate();
								if (sd94.ShowDialog(own94) == DialogResult.OK)
								{
									dest94 = sd94.FileName;
								}
							}
						}
						catch (Exception ex94)
						{
							err94 = ex94.Message;
						}
					});
					th94.SetApartmentState(ApartmentState.STA);
					th94.Start();
					th94.Join();
					if (err94 != null)
					{
						SendJson(stream, Fail("Không mở được hộp lưu file: " + err94));
						break;
					}
					if (dest94 == null)
					{
						Dictionary<string, object> c94 = Ok();
						c94["cancelled"] = true;
						SendJson(stream, c94);
						break;
					}
					try
					{
						if (tx94 != null)
						{
							File.WriteAllText(dest94, tx94, new UTF8Encoding(false));
						}
						else
						{
							File.Copy(src94, dest94, true);
						}
						Dictionary<string, object> r94 = Ok();
						r94["path"] = dest94;
						SendJson(stream, r94);
					}
					catch (Exception ex94b)
					{
						SendJson(stream, Fail("Không ghi được file: " + ex94b.Message));
					}
					break;
				}
				case "/api/uid78/open":
				{
					try
					{
						string d78 = Uid78Dir();
						Directory.CreateDirectory(d78);
						string n78 = Uid78Name(Encoding.UTF8.GetString(array5).Trim());
						string p78 = (n78 != null) ? Path.Combine(d78, n78) : null;
						if (p78 != null && File.Exists(p78))
						{
							Process.Start("notepad.exe", "\"" + p78 + "\"");
						}
						else
						{
							Process.Start("explorer.exe", "\"" + d78 + "\"");
						}
						SendJson(stream, Ok());
					}
					catch (Exception ex78)
					{
						SendJson(stream, Fail("Không mở được: " + ex78.Message));
					}
					break;
				}
				case "/api/cdp/start":
				{
					string text13 = Encoding.UTF8.GetString(array5).Trim();
					int num8 = text13.IndexOf(' ');
					string text14 = ((num8 < 0) ? text13 : text13.Substring(0, num8));
					string text15 = ((num8 < 0) ? "" : text13.Substring(num8 + 1).Trim());
					bool big81 = text14 == "windowbig";   // bản 5.90 fix81: nút "Mở cửa sổ" ở trang Tài khoản — hiện to giữa màn hình, tool không tự ẩn đi
					if (big81)
					{
						text14 = "window";
					}
					if (text15 != "" && !AllowedScanUrl(text15) && !Web115(cdp, text15))   // bản 5.90 fix115
					{
						text15 = "";
					}
					string startUrl = ((text15 != "") ? text15 : (string.IsNullOrEmpty(DataOverride) ? "https://www.facebook.com/" : "about:blank"));
					bool quiet525 = text14 == "windowq";   // bản 5.25: cửa sổ THẬT nhưng chạy lặng (thu xuống taskbar, không bật lên trước) — cho đăng bài
					bool flag3 = text14 == "headless" || (text14 != "window" && !quiet525 && cdp.Running() && cdp.IsHeadless());
					dictionary.TryGetValue("X-Proxy", out var value7);
					if (Cdp.SafeProxy(value7) == null)
					{
						SendJson(stream, Fail("Proxy không hợp lệ: chỉ nhập dạng host:cổng (VD 1.2.3.4:8080 hoặc socks5://1.2.3.4:1080), không kèm tên đăng nhập / mật khẩu."));
						break;
					}
					bool flag4 = cdp.Running() && cdp.IsHeadless() == flag3;
					string text16 = cdp.Start(startUrl, flag3, value7, quiet525);   // bản 5.66: đường lặng windowq truyền cờ thu nhỏ sớm xuống Cdp.Start
					if (text16 != null)
					{
						Log("Quét: " + text16);
						SendJson(stream, Fail(text16));
						break;
					}
					if (!flag4)
					{
						Log("Quét: đã mở trình duyệt tài khoản " + cdp.Profile + (flag3 ? " (chạy ẩn)." : "."));
					}
					// bản 5.90 fix31: Chrome QUÉT riêng (headless) của tài khoản -> chép phiên đăng nhập Facebook từ Chrome chính của tài khoản đó
					if (dictionary.TryGetValue("X-Src31", out var src31) && Cdp.SafeProfile(src31) != null && cdp.Profile == Cdp.SafeProfile(src31) + "zscan")
					{
						string e31 = Cdp.SyncLogin31(Cdp.For(src31), cdp, value7, !flag4);
						if (e31 != null)
						{
							Log("Quét: " + e31);
						}
					}
					if (flag4 && text15 != "")
					{
						try
						{
							cdp.Navigate(text15);
							if (quiet525)
							{
								try
								{
									cdp.Park();   // bản 5.90 fix4: đậu ngoài màn hình thay vì thu nhỏ (xem Cdp.Park)
								}
								catch
								{
								}
							}
						}
						catch (Exception ex8)
						{
							Log("Quét: không mở được " + text15 + ": " + ex8.Message);
						}
					}
					if (!flag3 && text14 == "window")
					{
						try
						{
							cdp.Unminimize();
							if (big81)
							{
								try { cdp.ShowBig81(); } catch { }   // bản 5.90 fix81: to giữa màn hình, giữ hiện
							}
							else
							{
								try { cdp.GridPlace60(); } catch { }   // bản 5.90 fix60: xếp vào ô lưới 5×3 của tài khoản
							}
							cdp.Call("Page.bringToFront", null, 5000);
						}
						catch
						{
						}
					}
					if (!flag3 && quiet525)
					{
						try
						{
							cdp.Park();   // bản 5.90 fix4: đậu ngoài màn hình thay vì thu nhỏ (xem Cdp.Park)
						}
						catch
						{
						}
						cdp.ParkExtras30();   // bản 5.90 fix30: cả cửa sổ cuộn feed / đọc bài / gửi tin / đăng bài đang hiện trên màn hình cũng dời ra ngoài
					}
					SendJson(stream, ScanStatus(cdp));
					break;
				}
				case "/api/cdp/grid60":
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
				case "/api/cdp/resetwin":
				{
					// Bản 5.27: JS tự khôi phục cửa sổ phụ (đóng target cũ, lần dùng sau mở target mới)
					try
					{
						cdp.ResetWindow(result2);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex527)
					{
						SendJson(stream, Fail(ex527.Message));
						break;
					}
				}
				case "/api/cdp/unhide":
					try
					{
						Dictionary<string, object> dictionary7 = Ok();
						dictionary7["restored"] = cdp.Running() && cdp.Unminimize(result2);
						SendJson(stream, dictionary7);
						break;
					}
					catch (Exception ex9)
					{
						SendJson(stream, Fail(ex9.Message));
						break;
					}
				case "/api/cdp/shot":
					try
					{
						if (!cdp.Running())
						{
							SendJson(stream, Fail("Cửa sổ quét chưa mở."));
							break;
						}
						if (result2 > 0 && Array.IndexOf(cdp.Extras(), result2) < 0)
						{
							SendJson(stream, Fail("Cửa sổ này chưa mở: chỉ mở khi đang quét."));
							break;
						}
						Dictionary<string, object> dictionary8 = ScanStatus(cdp, result2);
						dictionary8["data"] = cdp.Screenshot(result2);
						SendJson(stream, dictionary8);
						break;
					}
					catch (Exception ex10)
					{
						SendJson(stream, Fail(ex10.Message));
						break;
					}
				case "/api/cdp/status":
					SendJson(stream, ScanStatus(cdp, result2));
					break;
				case "/api/pickfiles":
				{
					List<object> picked = new List<object>();
					string perr = null;
					Thread thread = new Thread((ThreadStart)delegate
					{
						//IL_0000: Unknown result type (might be due to invalid IL or missing references)
						//IL_0005: Unknown result type (might be due to invalid IL or missing references)
						//IL_000c: Unknown result type (might be due to invalid IL or missing references)
						//IL_0013: Unknown result type (might be due to invalid IL or missing references)
						//IL_001a: Unknown result type (might be due to invalid IL or missing references)
						//IL_0021: Unknown result type (might be due to invalid IL or missing references)
						//IL_0029: Expected O, but got Unknown
						//IL_0029: Unknown result type (might be due to invalid IL or missing references)
						//IL_002e: Unknown result type (might be due to invalid IL or missing references)
						//IL_0035: Unknown result type (might be due to invalid IL or missing references)
						//IL_0040: Unknown result type (might be due to invalid IL or missing references)
						//IL_004c: Expected O, but got Unknown
						//IL_005a: Unknown result type (might be due to invalid IL or missing references)
						//IL_0060: Invalid comparison between Unknown and I4
						try
						{
							Form val = new Form
							{
								TopMost = true,
								ShowInTaskbar = false,
								Width = 1,
								Height = 1,
								StartPosition = (FormStartPosition)1
							};
							try
							{
								OpenFileDialog val2 = new OpenFileDialog
								{
									Multiselect = true,
									Title = "Chọn ảnh / video cho bài đăng",
									Filter = "Ảnh / video|*.jpg;*.jpeg;*.png;*.gif;*.webp;*.mp4;*.mov;*.avi;*.mkv|Tất cả file|*.*"
								};
								try
								{
									((Control)val).Show();
									WindowGuard590.ForceTop94(val.Handle);   // bản 5.90 fix94: bung lên lớp trên cùng màn hình
									val.Activate();
									if ((int)((CommonDialog)val2).ShowDialog((IWin32Window)(object)val) == 1)
									{
										string[] fileNames = ((FileDialog)val2).FileNames;
										foreach (string text19 in fileNames)
										{
											picked.Add(new Dictionary<string, object>
											{
												{ "path", text19 },
												{
													"name",
													Path.GetFileName(text19)
												},
												{
													"size",
													new FileInfo(text19).Length
												}
											});
										}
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
						catch (Exception ex16)
						{
							perr = ex16.Message;
						}
					});
					thread.SetApartmentState(ApartmentState.STA);
					thread.Start();
					thread.Join();
					if (perr != null)
					{
						SendJson(stream, Fail("Không mở được hộp chọn file: " + perr));
						break;
					}
					Dictionary<string, object> dictionary5 = Ok();
					dictionary5["files"] = picked.ToArray();
					SendJson(stream, dictionary5);
					break;
				}
				case "/api/avatar/save":
				{
					// Bản 5.85: chốt uid phía lưu — uid phiên khác uid đã lưu của thẻ thì từ chối, không ghi đè; lý do lỗi chỉ dạng danh mục, không ghi URL/uid vào log
					Dictionary<string, object> req581 = null;
					try { req581 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>; } catch { req581 = null; }
					string id581b = (req581 != null && req581.ContainsKey("id")) ? Convert.ToString(req581["id"]) : "";
					string url581 = (req581 != null && req581.ContainsKey("url")) ? Convert.ToString(req581["url"]) : "";
					string uid581 = (req581 != null && req581.ContainsKey("uid")) ? Convert.ToString(req581["uid"]) : "";
					string safe581b = SafeAvatarId581(id581b);
					bool ok581 = false;
					string err581 = null;
					if (safe581b == null || string.IsNullOrEmpty(url581) || url581.Length > 2000 || !(url581.StartsWith("https://") || url581.StartsWith("http://"))) err581 = "du-lieu-sai";
					else if (string.IsNullOrEmpty(uid581)) err581 = "thieu-uid";
					else
					{
						// Đọc uid đã lưu trong data.json; khác thì từ chối. Không đọc được state hoặc chưa có thẻ thì cho qua — lớp JS đã chốt trước, state có thể chậm hơn bộ nhớ do save debounce 300ms.
						string stored581 = null;
						try
						{
							if (File.Exists(StateFile))
							{
								Dictionary<string, object> st581 = json.DeserializeObject(File.ReadAllText(StateFile, Encoding.UTF8)) as Dictionary<string, object>;
								object[] accs581 = (st581 != null && st581.ContainsKey("accounts")) ? st581["accounts"] as object[] : null;
								if (accs581 != null)
								{
									foreach (object o581 in accs581)
									{
										Dictionary<string, object> d581 = o581 as Dictionary<string, object>;
										if (d581 != null && d581.ContainsKey("id") && Convert.ToString(d581["id"]) == id581b)
										{
											stored581 = d581.ContainsKey("uid") ? Convert.ToString(d581["uid"]) : "";
											break;
										}
									}
								}
							}
						}
						catch { stored581 = null; }
						if (!string.IsNullOrEmpty(stored581) && stored581 != uid581) err581 = "phien-khong-khop";
					}
					if (err581 == null)
					{
						try
						{
							Uri uri581 = new Uri(url581);
							string host581 = uri581.Host.ToLowerInvariant();
							if (host581.EndsWith(".fbcdn.net") || host581.EndsWith(".facebook.com") || host581 == "fbcdn.net" || host581 == "facebook.com")
							{
								HttpWebRequest req581w = (HttpWebRequest)WebRequest.Create(uri581);
								req581w.Method = "GET";
								req581w.Timeout = 15000;
								req581w.ReadWriteTimeout = 15000;
								req581w.UserAgent = "Mozilla/5.0";
								using (HttpWebResponse resp581 = (HttpWebResponse)req581w.GetResponse())
								{
									string ct581 = (resp581.ContentType ?? "").Split(';')[0].Trim().ToLowerInvariant();
									if (ct581.StartsWith("image/"))
									{
										using (MemoryStream ms581 = new MemoryStream())
										{
											using (Stream rs581 = resp581.GetResponseStream())
											{
												byte[] buf581 = new byte[8192];
												int n581, total581 = 0;
												while ((n581 = rs581.Read(buf581, 0, buf581.Length)) > 0)
												{
													total581 += n581;
													if (total581 > 2097153) break;
													ms581.Write(buf581, 0, n581);
												}
												if (total581 <= 2097152)
												{
													string ext581 = ".jpg";
													if (ct581 == "image/png") ext581 = ".png";
													else if (ct581 == "image/webp") ext581 = ".webp";
													else if (ct581 == "image/gif") ext581 = ".gif";
													string dir581b = Path.Combine(DataDir, "avatars");
													Directory.CreateDirectory(dir581b);
													foreach (string old581 in new string[4] { ".jpg", ".png", ".webp", ".gif" })
													{
														try { string op581 = Path.Combine(dir581b, safe581b + old581); if (File.Exists(op581) && old581 != ext581) File.Delete(op581); } catch { }
													}
													File.WriteAllBytes(Path.Combine(dir581b, safe581b + ext581), ms581.ToArray());
													ok581 = true;
												}
											}
										}
									}
								}
							}
						}
						catch { ok581 = false; }
					}
					if (!ok581 && err581 == null) err581 = "tai-anh-that-bai";
					Dictionary<string, object> res581 = Ok();
					res581["ok"] = ok581;
					if (err581 != null) res581["error"] = err581;
					SendJson(stream, res581);
					break;
				}
				case "/api/files/check":
				{
					object[] obj3 = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as object[]) ?? new object[0];
					List<object> list2 = new List<object>();
					object[] array9 = obj3;
					for (port = 0; port < array9.Length; port++)
					{
						string text18 = Convert.ToString(array9[port]);
						bool flag5 = !string.IsNullOrEmpty(text18) && File.Exists(text18);
						list2.Add(new Dictionary<string, object>
						{
							{ "path", text18 },
							{ "exists", flag5 },
							{
								"size",
								flag5 ? new FileInfo(text18).Length : 0
							}
						});
					}
					Dictionary<string, object> dictionary14 = Ok();
					dictionary14["files"] = list2.ToArray();
					SendJson(stream, dictionary14);
					break;
				}
				case "/api/files/find":
				{
					// Bản 5.24: tìm file theo TÊN trong các thư mục hay chứa ảnh (Desktop, Tài liệu, thư mục người dùng, các ổ đĩa khác) — chữa trường hợp anh di chuyển / đổi tên thư mục chứa ảnh
					object[] wantArr = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as object[]) ?? new object[0];
					List<string> wantNames = new List<string>();
					foreach (object wObj in wantArr) { string wName = Convert.ToString(wObj); if (!string.IsNullOrEmpty(wName) && !wantNames.Contains(wName)) wantNames.Add(wName); }
					List<string> findRoots = new List<string>();
					foreach (Environment.SpecialFolder sf in new Environment.SpecialFolder[3] { Environment.SpecialFolder.Desktop, Environment.SpecialFolder.MyDocuments, Environment.SpecialFolder.UserProfile })
					{
						string sfPath = Environment.GetFolderPath(sf);
						if (!string.IsNullOrEmpty(sfPath) && Directory.Exists(sfPath) && !findRoots.Contains(sfPath)) findRoots.Add(sfPath);
					}
					try { foreach (DriveInfo drv in DriveInfo.GetDrives()) { if (drv.DriveType == DriveType.Fixed && drv.IsReady && !findRoots.Contains(drv.RootDirectory.FullName)) findRoots.Add(drv.RootDirectory.FullName); } } catch { }
					Dictionary<string, object> foundMap = new Dictionary<string, object>();
					int scannedCount = 0;
					DateTime findDeadline = DateTime.UtcNow.AddSeconds(25.0);
					foreach (string findRoot in findRoots)
					{
						Stack<string> dirStack = new Stack<string>();
						dirStack.Push(findRoot);
						while (dirStack.Count > 0 && scannedCount < 400000 && DateTime.UtcNow < findDeadline)
						{
							string curDir = dirStack.Pop();
							string[] dirFiles = null;
							try { dirFiles = Directory.GetFiles(curDir); } catch { }
							if (dirFiles != null)
							{
								foreach (string filePath in dirFiles)
								{
									scannedCount++;
									string fileName = Path.GetFileName(filePath);
									bool nameHit = false;
									foreach (string wName in wantNames) { if (string.Equals(wName, fileName, StringComparison.OrdinalIgnoreCase)) { nameHit = true; break; } }
									if (nameHit)
									{
										object candObj;
										List<string> candList;
										if (foundMap.TryGetValue(fileName, out candObj)) candList = (List<string>)candObj; else { candList = new List<string>(); foundMap[fileName] = candList; }
										if (!candList.Contains(filePath)) candList.Add(filePath);
									}
								}
							}
							string[] subDirs = null;
							try { subDirs = Directory.GetDirectories(curDir); } catch { }
							if (subDirs != null)
							{
								foreach (string subDir in subDirs)
								{
									try { if ((File.GetAttributes(subDir) & FileAttributes.ReparsePoint) == 0) dirStack.Push(subDir); } catch { }
								}
							}
						}
						if (foundMap.Count >= wantNames.Count && wantNames.Count > 0) break;
					}
					Dictionary<string, object> foundOut = new Dictionary<string, object>();
					foreach (KeyValuePair<string, object> kv in foundMap) foundOut[kv.Key] = ((List<string>)kv.Value).ToArray();
					Dictionary<string, object> findResp = Ok();
					findResp["found"] = foundOut;
					findResp["scanned"] = scannedCount;
					SendJson(stream, findResp);
					break;
				}
				case "/api/cdp/setfiles":
					try
					{
						Dictionary<string, object> dictionary13 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						List<string> list = new List<string>();
						object[] array9 = ((dictionary13 != null && dictionary13.ContainsKey("files")) ? (dictionary13["files"] as object[]) : null) ?? new object[0];
						for (port = 0; port < array9.Length; port++)
						{
							string text17 = Convert.ToString(array9[port]);
							if (!File.Exists(text17))
							{
								SendJson(stream, Fail("MEDIA_FILE_NOT_FOUND: không thấy file " + text17));
								return;
							}
							list.Add(Path.GetFullPath(text17));
						}
						cdp.SetFiles(dictionary13["js"] as string, list.ToArray(), result2);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex13)
					{
						SendJson(stream, Fail(ex13.Message));
						break;
					}
				case "/api/cdp/selfprofile":
					try
					{
						cdp.Call("Network.deleteCookies", new Dictionary<string, object>
						{
							{ "name", "i_user" },
							{ "domain", ".facebook.com" }
						}, 8000, result2);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex12)
					{
						SendJson(stream, Fail(ex12.Message));
						break;
					}
				case "/api/tg/status":
				{
					Dictionary<string, object> dictionary12 = Ok();
					dictionary12["hasToken"] = !string.IsNullOrEmpty(ReadKey("telegram"));
					dictionary12["running"] = Telegram.Running;
					dictionary12["bot"] = Telegram.BotName;
					dictionary12["error"] = Telegram.LastError;
					SendJson(stream, dictionary12);
					break;
				}
				case "/api/tg/restart":
					Telegram.Restart();
					SendJson(stream, Ok());
					break;
				case "/api/tg/photo133":   // bản 5.90 fix133: tải ảnh anh gửi qua Telegram (vào DataDir\dang-lai\tg133 — chỗ /api/codex cho gửi ảnh cho AI)
					try
					{
						Dictionary<string, object> d133 = Ok();
						d133["file"] = Telegram.Download133(Encoding.UTF8.GetString(array5).Trim(), Path.Combine(DataDir, "dang-lai", "tg133"));
						SendJson(stream, d133);
					}
					catch (Exception ex133) { SendJson(stream, Fail(ex133.Message)); }
					break;
				case "/api/tg/shot185":   // bản 5.90 fix185: chụp ảnh bill trong tab tự trả lời của tài khoản rồi gửi Telegram cho người xác nhận
					try
					{
						Dictionary<string, object> d185 = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>) ?? new Dictionary<string, object>();
						Func<string, double> nv185 = k => d185.ContainsKey(k) ? Convert.ToDouble(d185[k]) : 0;
						string tab185 = d185.ContainsKey("id") ? Convert.ToString(d185["id"]) : "";
						double w185 = Math.Min(1600, nv185("w")), h185 = Math.Min(2400, nv185("h"));
						if (tab185.Length == 0 || w185 < 40 || h185 < 40) { SendJson(stream, Fail("Không có vùng ảnh để chụp.")); break; }
						string b64185 = cdp.TabShotClip185(tab185, Math.Max(0, nv185("x")), Math.Max(0, nv185("y")), w185, h185);
						if (string.IsNullOrEmpty(b64185)) { SendJson(stream, Fail("Không chụp được ảnh bill.")); break; }
						byte[] jpg185 = Convert.FromBase64String(b64185);
						string ds185 = Path.Combine(DataDir, "dang-lai", "bill185");
						Directory.CreateDirectory(ds185);
						string[] old185 = Directory.GetFiles(ds185, "bill-*.jpg"); Array.Sort(old185);
						for (int k185 = 0; k185 < old185.Length - 59; k185++) { try { File.Delete(old185[k185]); } catch { } }
						string fs185 = Path.Combine(ds185, "bill-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ".jpg");
						File.WriteAllBytes(fs185, jpg185);
						string chat185 = d185.ContainsKey("chat") ? Convert.ToString(d185["chat"]) : "";
						Dictionary<string, object> r185 = Ok(); r185["file"] = fs185;
						if (chat185.Length > 0) { Dictionary<string, object> t185 = Telegram.SendPhoto185(chat185, jpg185, d185.ContainsKey("caption") ? Convert.ToString(d185["caption"]) : "", d185.ContainsKey("markup") ? Convert.ToString(d185["markup"]) : ""); r185["result"] = t185.ContainsKey("result") ? t185["result"] : null; }
						SendJson(stream, r185);
					}
					catch (Exception ex185) { SendJson(stream, Fail("Không gửi được ảnh bill: " + ex185.Message)); }
					break;
				case "/api/cdp/tabshot133":   // bản 5.90 fix133: chụp ảnh tab lúc lỗi (giữ 12 ảnh mới nhất)
					try
					{
						string b64 = cdp.TabShot133(Encoding.UTF8.GetString(array5).Trim());
						if (string.IsNullOrEmpty(b64)) { SendJson(stream, Fail("Không chụp được tab.")); break; }
						string ds133 = Path.Combine(DataDir, "dang-lai", "shot133");
						Directory.CreateDirectory(ds133);
						string[] olds133 = Directory.GetFiles(ds133, "shot-*.jpg"); Array.Sort(olds133);
						for (int k133 = 0; k133 < olds133.Length - 11; k133++) { try { File.Delete(olds133[k133]); } catch { } }
						string fs133 = Path.Combine(ds133, "shot-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ".jpg");
						File.WriteAllBytes(fs133, Convert.FromBase64String(b64));
						Dictionary<string, object> r133 = Ok(); r133["file"] = fs133; SendJson(stream, r133);
					}
					catch (Exception ex133b) { SendJson(stream, Fail(ex133b.Message)); }
					break;
				case "/api/tg/poll":
				{
					Dictionary<string, object> dictionary11 = Ok();
					dictionary11["items"] = Telegram.Drain();
					SendJson(stream, dictionary11);
					break;
				}
				case "/api/tg/call":
					try
					{
						Dictionary<string, object> dictionary9 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						Dictionary<string, object> dictionary10 = Ok();
						dictionary10["result"] = Telegram.Call(dictionary9["method"] as string, dictionary9.ContainsKey("args") ? (dictionary9["args"] as Dictionary<string, object>) : null);
						SendJson(stream, dictionary10);
						break;
					}
					catch (Exception ex11)
					{
						SendJson(stream, Fail(ex11.Message));
						break;
					}
				case "/api/cdp/closewin":
					cdp.CloseSecond();
					SendJson(stream, Ok());
					break;
				case "/api/stop":
				{
					dictionary.TryGetValue("X-Kill-AI", out var value6);
					if (flag)
					{
						cdp.RequestStop();
					}
					else
					{
						Cdp.RequestStopAll();
					}
					int num7 = ((!flag || value6 == "1") ? AiProcs.KillAll() : 0);
					Log("Dừng theo yêu cầu" + (flag ? (" (tài khoản " + cdp.Profile + ")") : "") + ((num7 > 0) ? (", tắt " + num7 + " lượt hỏi AI đang chạy.") : "."));
					SendJson(stream, Ok());
					break;
				}
				case "/api/cdp/navigate":
				{
					string url = Encoding.UTF8.GetString(array5).Trim();
					if (!AllowedScanUrl(url))
					{
						SendJson(stream, Fail("Chỉ mở được trang Facebook."));
						break;
					}
					try
					{
						cdp.Navigate(url, result2);
						SendJson(stream, ScanStatus(cdp, result2));
						break;
					}
					catch (Exception ex7)
					{
						Log("CDP navigate lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex7.Message);   // bản 5.90 fix111
						SendJson(stream, Fail(ex7.Message));
						break;
					}
				}
				case "/api/cdp/type":
					try
					{
						cdp.Call("Input.insertText", new Dictionary<string, object> { 
						{
							"text",
							Encoding.UTF8.GetString(array5)
						} }, 15000, result2);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex6)
					{
						SendJson(stream, Fail(ex6.Message));
						break;
					}
				case "/api/cdp/typehuman":
					try
					{
						string textHuman = Encoding.UTF8.GetString(array5);
						Random rndHuman = new Random();
						TextElementEnumerator enumHuman = StringInfo.GetTextElementEnumerator(textHuman);
						while (enumHuman.MoveNext())
						{
							string sHuman = enumHuman.GetTextElement();
							cdp.Call("Input.dispatchKeyEvent", new Dictionary<string, object>
							{
								{ "type", "keyDown" },
								{ "key", sHuman },
								{ "text", sHuman }
							}, 10000, result2);
							cdp.Call("Input.dispatchKeyEvent", new Dictionary<string, object>
							{
								{ "type", "keyUp" },
								{ "key", sHuman },
								{ "text", sHuman }
							}, 10000, result2);
							int delayHuman = rndHuman.Next(50, 130);
							if (sHuman == " " && rndHuman.NextDouble() < 0.12)
							{
								delayHuman += rndHuman.Next(150, 450);
							}
							if (rndHuman.NextDouble() < 0.03)
							{
								delayHuman += rndHuman.Next(300, 800);
							}
							Thread.Sleep(delayHuman);
						}
						SendJson(stream, Ok());
						break;
					}
					catch (Exception exHuman)
					{
						SendJson(stream, Fail(exHuman.Message));
						break;
					}
				case "/api/cdp/mouse":
					try
					{
						string[] array7 = Encoding.UTF8.GetString(array5).Split(new char[1] { ',' });
						double num5 = double.Parse(array7[0], CultureInfo.InvariantCulture);
						double num6 = double.Parse(array7[1], CultureInfo.InvariantCulture);
						cdp.Call("Input.dispatchMouseEvent", new Dictionary<string, object>
						{
							{ "type", "mouseMoved" },
							{ "x", num5 },
							{ "y", num6 }
						}, 10000, result2);
						if (array7.Length > 2 && (array7[2].Trim() == "click" || array7[2].Trim() == "ctrlclick"))
						{
							bool ctrl532 = array7[2].Trim() == "ctrlclick";
							string[] array6 = new string[2] { "mousePressed", "mouseReleased" };
							foreach (string text10 in array6)
							{
								cdp.Call("Input.dispatchMouseEvent", new Dictionary<string, object>
								{
									{ "type", text10 },
									{ "x", num5 },
									{ "y", num6 },
									{ "button", "left" },
									{
										"buttons",
										(text10 == "mousePressed") ? 1 : 0
									},
									{ "clickCount", 1 },
									{ "modifiers", ctrl532 ? 2 : 0 }
								}, 10000, result2);
							}
						}
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex5)
					{
						SendJson(stream, Fail(ex5.Message));
						break;
					}
				case "/api/cdp/tabs":
					try
					{
						Dictionary<string, object> tabs532 = cdp.Tabs532(result2);
						Dictionary<string, object> dictionaryTabs = Ok();
						dictionaryTabs["self"] = tabs532["self"];
						dictionaryTabs["tabs"] = tabs532["tabs"];
						SendJson(stream, dictionaryTabs);
						break;
					}
					catch (Exception exTabs)
					{
						SendJson(stream, Fail(exTabs.Message));
						break;
					}
				case "/api/cdp/closetab":
					try
					{
						string tabId532 = Encoding.UTF8.GetString(array5).Trim();
						if (cdp.CloseTab532(tabId532))
						{
							SendJson(stream, Ok());
						}
						else
						{
							SendJson(stream, Fail("Không đóng được tab phụ (id rỗng, là cửa sổ làm việc, hoặc lỗi CDP)."));
						}
						break;
					}
					catch (Exception exClose)
					{
						SendJson(stream, Fail(exClose.Message));
						break;
					}
				case "/api/cdp/tabopen71":
					try
					{
						string url71 = Encoding.UTF8.GetString(array5).Trim(); bool show41 = url71.StartsWith("show|"); if (show41) { url71 = url71.Substring(5); } bool park45 = url71.StartsWith("park|"); if (park45) { url71 = url71.Substring(5); }   // bản 5.90 fix45: Kết bạn / Tham gia nhóm luôn chạy lặng ngoài màn hình   // bản 5.90 fix41: Kết bạn — cửa sổ hiện giữa màn hình để anh xem
						if (!url71.StartsWith("https://www.facebook.com/") && !Web115(cdp, url71))   // bản 5.90 fix115
						{
							SendJson(stream, Fail("Chỉ mở tab Facebook."));
							break;
						}
						Dictionary<string, object> dictionary71 = Ok();
						dictionary71["targetId"] = cdp.TabOpen71(url71, show41, park45);
						SendJson(stream, dictionary71);
						break;
					}
					catch (Exception ex71)
					{
						SendJson(stream, Fail(ex71.Message));
						break;
					}
				case "/api/cdp/tabnoimg79":   // bản 5.90 fix79: tab Quét UID không tải ảnh
					try
					{
						cdp.TabNoImg79(Encoding.UTF8.GetString(array5).Trim());
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex79)
					{
						SendJson(stream, Fail(ex79.Message));
						break;
					}
				case "/api/cdp/tabeval71":
					try
					{
						Dictionary<string, object> dictionary71 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionary71 == null || !dictionary71.ContainsKey("id") || !dictionary71.ContainsKey("js"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						object obj71 = cdp.TabEval71(dictionary71["id"].ToString(), dictionary71["js"].ToString());
						Dictionary<string, object> dictionary71b = Ok();
						dictionary71b["value"] = ((obj71 is string) ? ((string)obj71) : json.Serialize(obj71));
						SendJson(stream, dictionary71b);
						break;
					}
					catch (Exception ex71)
					{
						SendJson(stream, Fail(ex71.Message));
						break;
					}
				case "/api/cdp/tabtype71":
					try
					{
						Dictionary<string, object> dictionary71 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionary71 == null || !dictionary71.ContainsKey("id") || !dictionary71.ContainsKey("text"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						cdp.TabType71(dictionary71["id"].ToString(), dictionary71["text"].ToString());
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex71)
					{
						SendJson(stream, Fail(ex71.Message));
						break;
					}
				case "/api/cdp/tabtypehuman71":   // bản 5.90 fix5: gõ từng chữ như người trong tab (bình luận Up bài AI)
					try
					{
						Dictionary<string, object> dictionaryH71 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionaryH71 == null || !dictionaryH71.ContainsKey("id") || !dictionaryH71.ContainsKey("text"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						cdp.TabTypeHuman71(dictionaryH71["id"].ToString(), dictionaryH71["text"].ToString());
						SendJson(stream, Ok());
						break;
					}
					catch (Exception exH71)
					{
						SendJson(stream, Fail(exH71.Message));
						break;
					}
				case "/api/cdp/tabclose71":
					try
					{
						string tabId71 = Encoding.UTF8.GetString(array5).Trim();
						cdp.TabClose71(tabId71);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex71)
					{
						SendJson(stream, Fail(ex71.Message));
						break;
					}
				case "/api/cdp/tabnav72":
					try
					{
						Dictionary<string, object> dictionary72 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionary72 == null || !dictionary72.ContainsKey("id") || !dictionary72.ContainsKey("url"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						string url72 = dictionary72["url"].ToString();
						if (!url72.StartsWith("https://www.facebook.com/") && !Web115(cdp, url72))   // bản 5.90 fix115
						{
							SendJson(stream, Fail("Chỉ mở tab Facebook."));
							break;
						}
						cdp.TabNav72(dictionary72["id"].ToString(), url72);
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex72)
					{
						SendJson(stream, Fail(ex72.Message));
						break;
					}
				case "/api/cdp/tabmouse72":
					try
					{
						Dictionary<string, object> dictionary72 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionary72 == null || !dictionary72.ContainsKey("id") || !dictionary72.ContainsKey("x") || !dictionary72.ContainsKey("y"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						cdp.TabMouse72(dictionary72["id"].ToString(), Convert.ToDouble(dictionary72["x"], CultureInfo.InvariantCulture), Convert.ToDouble(dictionary72["y"], CultureInfo.InvariantCulture), dictionary72.ContainsKey("hover") && Convert.ToBoolean(dictionary72["hover"]));
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex72)
					{
						SendJson(stream, Fail(ex72.Message));
						break;
					}
				case "/api/cdp/tabkey72":
					try
					{
						Dictionary<string, object> dictionary72 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						if (dictionary72 == null || !dictionary72.ContainsKey("id"))
						{
							SendJson(stream, Fail("Yêu cầu tab không hợp lệ."));
							break;
						}
						bool shift72 = dictionary72.ContainsKey("shift") && Convert.ToBoolean(dictionary72["shift"]);
						cdp.TabKey72(dictionary72["id"].ToString(), shift72, dictionary72.ContainsKey("escape") && Convert.ToBoolean(dictionary72["escape"]));
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex72)
					{
						SendJson(stream, Fail(ex72.Message));
						break;
					}
				case "/api/cdp/tabsetfiles72":
					try
					{
						Dictionary<string, object> dictionary72 = json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>;
						List<string> list72 = new List<string>();
						object[] array72 = ((dictionary72 != null && dictionary72.ContainsKey("files")) ? (dictionary72["files"] as object[]) : null) ?? new object[0];
						for (int i72 = 0; i72 < array72.Length; i72++)
						{
							string text72 = Convert.ToString(array72[i72]);
							if (!File.Exists(text72))
							{
								SendJson(stream, Fail("MEDIA_FILE_NOT_FOUND: không thấy file " + text72));
								return;
							}
							list72.Add(Path.GetFullPath(text72));
						}
						cdp.TabSetFiles72(dictionary72["id"].ToString(), dictionary72["js"] as string, list72.ToArray());
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex72)
					{
						SendJson(stream, Fail(ex72.Message));
						break;
					}
				case "/api/backup":
					try
					{
						string text8 = Path.Combine(DataDir, "backups");
						Directory.CreateDirectory(text8);
						string[] files2 = Directory.GetFiles(text8, "data-*.json");
						Array.Sort(files2);
						for (int l = 0; l < files2.Length - 9; l++)
						{
							File.Delete(files2[l]);
						}
						string text9 = Path.Combine(text8, "data-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".json");
						File.WriteAllBytes(text9, array5);
						Dictionary<string, object> dictionary4 = Ok();
						dictionary4["file"] = text9;
						SendJson(stream, dictionary4);
						break;
					}
					catch (Exception ex4)
					{
						SendJson(stream, Fail("Không sao lưu được: " + ex4.Message));
						break;
					}
				case "/api/diag":
					try
					{
						string text6 = Path.Combine(DataDir, "logs");
						string[] files = Directory.GetFiles(text6, "diag-*.html");
						Array.Sort(files);
						for (int k = 0; k < files.Length - 4; k++)
						{
							File.Delete(files[k]);
						}
						string text7 = Path.Combine(text6, "diag-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".html");
						File.WriteAllBytes(text7, (array5.Length > 2000000) ? new byte[0] : array5);
						Dictionary<string, object> dictionary3 = Ok();
						dictionary3["file"] = text7;
						SendJson(stream, dictionary3);
						break;
					}
					catch (Exception ex3)
					{
						SendJson(stream, Fail(ex3.Message));
						break;
					}
				case "/api/cdp/enter":
					try
					{
						bool flag2 = Encoding.UTF8.GetString(array5).Trim() == "shift";
						string[] array6 = new string[2] { "keyDown", "keyUp" };
						foreach (string text5 in array6)
						{
							cdp.Call("Input.dispatchKeyEvent", new Dictionary<string, object>
							{
								{ "type", text5 },
								{ "key", "Enter" },
								{ "code", "Enter" },
								{ "windowsVirtualKeyCode", 13 },
								{ "nativeVirtualKeyCode", 13 },
								{
									"modifiers",
									flag2 ? 8 : 0
								},
								{
									"text",
									(text5 == "keyDown") ? "\r" : ""
								}
							}, 10000, result2);
						}
						SendJson(stream, Ok());
						break;
					}
					catch (Exception ex2)
					{
						SendJson(stream, Fail(ex2.Message));
						break;
					}
				case "/api/cdp/cuser590":   // bản 5.90 fix6: uid phiên từ cookie c_user (Facebook đã ẩn c_user khỏi document.cookie nên JS trang không đọc được)
					try
					{
						Dictionary<string, object> ck590 = cdp.Call("Network.getCookies", new Dictionary<string, object> { { "urls", new object[] { "https://www.facebook.com/" } } }, 10000, result2);
						string uid590 = "";
						if (ck590 != null && ck590.ContainsKey("cookies") && ck590["cookies"] is object[] arr590)
						{
							foreach (object o590 in arr590)
							{
								if (o590 is Dictionary<string, object> c590 && c590.ContainsKey("name") && Convert.ToString(c590["name"]) == "c_user" && c590.ContainsKey("value"))
								{
									uid590 = Convert.ToString(c590["value"]);
									break;
								}
							}
						}
						Dictionary<string, object> dictionaryU590 = Ok();
						dictionaryU590["uid"] = System.Text.RegularExpressions.Regex.IsMatch(uid590, "^[0-9]{5,20}$") ? uid590 : "";
						SendJson(stream, dictionaryU590);
						break;
					}
					catch (Exception exU590)
					{
						SendJson(stream, Fail(exU590.Message));
						break;
					}
				// bản 5.90 fix37: mã PIN Messenger của từng tài khoản — mã hoá Windows (DPAPI, chỉ người dùng Windows này trên máy này mở được).
				// Giao diện KHÔNG bao giờ đọc lại mã PIN: chỉ lưu / xoá / hỏi có hay không / nhờ C# gõ thẳng vào Chrome của tài khoản.
				case "/api/sheet184":   // bản 5.90 fix184: tự trả lời tin nhắn — đọc sheet chuẩn lịch phòng (Apps Script) + Google Sheet số liệu (CSV); mật khẩu ghi mã hoá DPAPI, giao diện không đọc lại
					try
					{
						Dictionary<string, object> q184 = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>) ?? new Dictionary<string, object>();
						string op184 = q184.ContainsKey("op") ? Convert.ToString(q184["op"]) : "";
						string u184 = q184.ContainsKey("url") && q184["url"] != null ? Convert.ToString(q184["url"]).Trim() : "";
						string f184 = Path.Combine(DataDir, "sheet184.bin");
						byte[] salt184 = Encoding.UTF8.GetBytes("tlk-sheet184");
						Dictionary<string, object> r184 = Ok();
						if (op184 == "tok-set")
						{
							string t184 = q184.ContainsKey("tok") ? Convert.ToString(q184["tok"]).Trim() : "";
							if (t184.Length == 0) { if (File.Exists(f184)) File.Delete(f184); }
							else if (t184.Length > 200) { SendJson(stream, Fail("Mật khẩu ghi quá dài.")); break; }
							else File.WriteAllBytes(f184, ProtectedData.Protect(Encoding.UTF8.GetBytes(t184), salt184, (DataProtectionScope)0));
							Log("Sheet chuẩn lịch phòng: " + (t184.Length == 0 ? "xoá" : "lưu (mã hoá)") + " mật khẩu ghi.");
						}
							else if (op184 == "mark" || op184 == "cancel")   // bản 5.90 fix185: ghi sổ đơn cọc / hủy đơn trên sheet chuẩn
							{
								if (!Regex.IsMatch(u184, "^https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]+/exec$")) { SendJson(stream, Fail("Đường dẫn sheet chuẩn chưa đúng.")); break; }
								if (!File.Exists(f184)) { SendJson(stream, Fail("Chưa lưu mật khẩu ghi của sheet chuẩn.")); break; }
								string tk185 = Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(f184), salt184, (DataProtectionScope)0));
								Dictionary<string, object> p185 = (q184.ContainsKey("p") ? q184["p"] as Dictionary<string, object> : null) ?? new Dictionary<string, object>();
								StringBuilder qs185 = new StringBuilder(u184 + "?action=" + (op184 == "mark" ? "markBooked" : "cancelBooked") + "&token=" + Uri.EscapeDataString(tk185));
								foreach (string k185 in new[] { "ref", "building", "code", "checkin", "checkout", "nights", "guest", "totalK", "depositK", "account", "note" })
									if (p185.ContainsKey(k185) && p185[k185] != null) { string v185 = Convert.ToString(p185[k185]); if (v185.Length > 300) v185 = v185.Substring(0, 300); qs185.Append("&" + k185 + "=" + Uri.EscapeDataString(v185)); }
								HttpWebRequest rq185 = (HttpWebRequest)WebRequest.Create(qs185.ToString());
								rq185.Method = "GET"; rq185.Timeout = 60000; rq185.ReadWriteTimeout = 60000; rq185.AllowAutoRedirect = true; rq185.UserAgent = "TroLyTimKhach";
								string tx185;
								using (HttpWebResponse rs185 = (HttpWebResponse)rq185.GetResponse())
								using (StreamReader sr185 = new StreamReader(rs185.GetResponseStream(), Encoding.UTF8)) tx185 = sr185.ReadToEnd();
								if (tx185.TrimStart().StartsWith("<")) { SendJson(stream, Fail("Google trả về trang web thay vì dữ liệu (kiểm tra ứng dụng web sheet chuẩn).")); break; }
								Log("Sheet chuẩn: " + (op184 == "mark" ? "ghi sổ đơn cọc " : "hủy đơn ") + (p185.ContainsKey("ref") ? Convert.ToString(p185["ref"]) : "") + ".");
								r184["text"] = tx185;
							}
						else if (op184 == "snap" || op184 == "ping" || op184 == "csv")
						{
							string get184;
							if (op184 == "csv")
							{
								if (!Regex.IsMatch(u184, "^https://docs\\.google\\.com/spreadsheets/d/[A-Za-z0-9_-]+/export\\?format=csv(&gid=[0-9]+)?$")) { SendJson(stream, Fail("Link Google Sheet chưa đúng (cần link docs.google.com/spreadsheets/d/…).")); break; }
								get184 = u184;
							}
							else
							{
								if (!Regex.IsMatch(u184, "^https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]+/exec$")) { SendJson(stream, Fail("Đường dẫn sheet chuẩn chưa đúng: cần đường dẫn ứng dụng web Apps Script dạng https://script.google.com/macros/s/…/exec")); break; }
								if (!File.Exists(f184)) { SendJson(stream, Fail("Chưa lưu mật khẩu ghi của sheet chuẩn.")); break; }
								string tk184 = Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(f184), salt184, (DataProtectionScope)0));
								get184 = u184 + "?action=" + (op184 == "snap" ? "snapshot" : op184) + "&token=" + Uri.EscapeDataString(tk184) + "&t=" + DateTime.UtcNow.Ticks;
							}
							HttpWebRequest rq184 = (HttpWebRequest)WebRequest.Create(get184);
							rq184.Method = "GET";
							rq184.Timeout = 40000;
							rq184.ReadWriteTimeout = 40000;
							rq184.AllowAutoRedirect = true;
							rq184.UserAgent = "TroLyTimKhach";
							string txt184;
							using (HttpWebResponse rs184 = (HttpWebResponse)rq184.GetResponse())
							using (StreamReader sr184 = new StreamReader(rs184.GetResponseStream(), Encoding.UTF8))
							{
								char[] buf184 = new char[4 * 1024 * 1024];
								int n184 = sr184.ReadBlock(buf184, 0, buf184.Length);
								txt184 = new string(buf184, 0, n184);
							}
							if (op184 != "csv" && txt184.TrimStart().StartsWith("<")) { SendJson(stream, Fail("Google trả về trang web thay vì dữ liệu (kiểm tra: đã Triển khai ứng dụng web, quyền truy cập \"Bất kỳ ai\"?).")); break; }
							if (op184 == "csv" && txt184.TrimStart().StartsWith("<")) { SendJson(stream, Fail("Google Sheet chưa mở quyền xem: bấm Chia sẻ → \"Bất kỳ ai có đường liên kết\" → Người xem.")); break; }
							r184["text"] = txt184;
						}
						r184["has"] = File.Exists(f184);
						SendJson(stream, r184);
					}
					catch (Exception ex184)
					{
						SendJson(stream, Fail("Không đọc được Google Sheet: " + ex184.Message));
					}
					break;
				case "/api/pin37/tabtype":   // bản 5.90 fix184: gõ mã PIN Messenger đã lưu vào TAB tự trả lời (không đọc mã ra giao diện, không ghi log mã)
					try
					{
						Dictionary<string, object> d184 = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>) ?? new Dictionary<string, object>();
						string acc184 = PinAcct37(d184.ContainsKey("acct") ? Convert.ToString(d184["acct"]) : "");
						string tab184 = d184.ContainsKey("id") ? Convert.ToString(d184["id"]) : "";
						if (acc184 == null || tab184.Length == 0) { SendJson(stream, Fail("Yêu cầu không hợp lệ.")); break; }
						string pf184 = Path.Combine(DataDir, "pin37-" + acc184 + ".bin");
						if (!File.Exists(pf184)) { SendJson(stream, Fail("Chưa lưu mã PIN cho tài khoản này.")); break; }
						string pin184 = Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(pf184), Encoding.UTF8.GetBytes("tlk-pin37"), (DataProtectionScope)0));
						Random rnd184 = new Random();
						foreach (char ch184 in pin184)
						{
							cdp.TabType71(tab184, ch184.ToString());
							Thread.Sleep(180 + rnd184.Next(220));
						}
						Log("Đã gõ mã PIN Messenger vào tab tự trả lời của tài khoản " + acc184 + ".");
						SendJson(stream, Ok());
					}
					catch (Exception exp184)
					{
						SendJson(stream, Fail("Không gõ được mã PIN: " + exp184.Message));
					}
					break;
				case "/api/pin37/list":
					try
					{
						List<string> list37 = new List<string>();
						foreach (string f37 in Directory.GetFiles(DataDir, "pin37-*.bin")) list37.Add(Path.GetFileNameWithoutExtension(f37).Substring(6));
						Dictionary<string, object> rl37 = Ok();
						rl37["accts"] = list37.ToArray();
						SendJson(stream, rl37);
						break;
					}
					catch (Exception exl37)
					{
						SendJson(stream, Fail(exl37.Message));
						break;
					}
				case "/api/pin37/set":
				case "/api/pin37/has":
				case "/api/pin37/type":
					try
					{
						Dictionary<string, object> d37 = (json.DeserializeObject(Encoding.UTF8.GetString(array5)) as Dictionary<string, object>) ?? new Dictionary<string, object>();
						string acc37 = PinAcct37(d37.ContainsKey("acct") ? Convert.ToString(d37["acct"]) : "");
						if (acc37 == null)
						{
							SendJson(stream, Fail("Tài khoản không hợp lệ."));
							break;
						}
						string file37 = Path.Combine(DataDir, "pin37-" + acc37 + ".bin");
						byte[] salt37 = Encoding.UTF8.GetBytes("tlk-pin37");
						if (text2 == "/api/pin37/set")
						{
							string pinNew37 = d37.ContainsKey("pin") ? Convert.ToString(d37["pin"]).Trim() : "";
							if (pinNew37.Length == 0)
							{
								if (File.Exists(file37)) File.Delete(file37);
								Log("Xoá mã PIN Messenger của tài khoản " + acc37 + ".");
							}
							else if (!Regex.IsMatch(pinNew37, "^[0-9]{4,8}$"))
							{
								SendJson(stream, Fail("Mã PIN phải là 4–8 chữ số."));
								break;
							}
							else
							{
								File.WriteAllBytes(file37, ProtectedData.Protect(Encoding.UTF8.GetBytes(pinNew37), salt37, (DataProtectionScope)0));
								Log("Lưu mã PIN Messenger (mã hoá) cho tài khoản " + acc37 + ".");
							}
						}
						else if (text2 == "/api/pin37/type")
						{
							if (!File.Exists(file37))
							{
								SendJson(stream, Fail("Chưa lưu mã PIN cho tài khoản này."));
								break;
							}
							string pinRead37 = Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(file37), salt37, (DataProtectionScope)0));
							Random rnd37 = new Random();
							foreach (char ch37 in pinRead37)
							{
								cdp.Call("Input.insertText", new Dictionary<string, object> { { "text", ch37.ToString() } }, 15000, result2);
								Thread.Sleep(180 + rnd37.Next(220));
							}
							Log("Đã gõ mã PIN Messenger cho tài khoản " + acc37 + " (" + cdp.Profile + ").");   // không ghi mã PIN vào log
						}
						Dictionary<string, object> r37 = Ok();
						r37["has"] = File.Exists(file37);
						SendJson(stream, r37);
						break;
					}
					catch (Exception ex37)
					{
						Log("Mã PIN Messenger lỗi: " + ex37.Message);
						SendJson(stream, Fail("Không xử lý được mã PIN: " + ex37.Message));
						break;
					}
				case "/api/cdp/eval":
					try
					{
						object obj = cdp.Eval(Encoding.UTF8.GetString(array5), 30000, result2);
						Dictionary<string, object> dictionary2 = Ok();
						dictionary2["value"] = ((obj is string) ? ((string)obj) : json.Serialize(obj));
						SendJson(stream, dictionary2);
						break;
					}
					catch (Exception ex)
					{
						Log("CDP eval lỗi (" + cdp.Profile + ", win " + result2 + "): " + ex.Message);   // bản 5.90 fix111
						SendJson(stream, Fail(ex.Message));
						break;
					}
				default:
					Send(stream, 404, "text/plain", Utf8("not found"));
					break;
				}
			}
			catch (IOException)
			{
			}
			catch (Exception ex15)
			{
				Log("Lỗi xử lý yêu cầu: " + ex15);
				try
				{
					if (stream != null)
					{
						SendJson(stream, Fail("Lỗi hệ thống: " + ex15.Message + ". Chi tiết trong " + LogFile));
					}
				}
				catch
				{
				}
			}
		}
	}

	private static Dictionary<string, object> GetState()
	{
		Dictionary<string, object> dictionary = Ok();
		dictionary["dataDir"] = DataDir;
		List<object> list = new List<object>();
		string[] files = Directory.GetFiles(DataDir, "apikey-*.bin");
		for (int i = 0; i < files.Length; i++)
		{
			string text = Path.GetFileNameWithoutExtension(files[i]).Substring(7);
			if (KeyIdRe.IsMatch(text))
			{
				list.Add(text);
			}
		}
		dictionary["keys"] = list;
		dictionary["keyTypes"] = new Dictionary<string, object>();
		dictionary["legacyKey"] = File.Exists(LegacyKeyFile);
		lock (fileLock)
		{
			string text2 = null;
			string text3 = StateFile + ".bak";
			files = new string[2] { StateFile, text3 };
			foreach (string text4 in files)
			{
				if (!File.Exists(text4))
				{
					continue;
				}
				try
				{
					string text5 = File.ReadAllText(text4, Encoding.UTF8);
					json.DeserializeObject(text5);
					text2 = text5;
					if (text4 == text3)
					{
						dictionary["warning"] = "File dữ liệu chính bị hỏng, đã khôi phục từ bản sao lưu gần nhất.";
						Log(dictionary["warning"].ToString());
					}
				}
				catch (Exception ex)
				{
					Log("Không đọc được " + text4 + ": " + ex.Message);
					continue;
				}
				break;
			}
			dictionary["state"] = text2;
			if (text2 == null && File.Exists(StateFile))
			{
				dictionary["warning"] = "Không đọc được file dữ liệu " + StateFile + ". Phần mềm sẽ bắt đầu với dữ liệu trống; file cũ được giữ nguyên.";
			}
		}
		return dictionary;
	}

	// bản 5.90 fix144: kiểm tra nhanh 1 chuỗi JSON đối tượng còn nguyên (đầu '{', cuối '}') — không phân tích cả file 10MB
	private static bool JsonLooksWhole144(string t)
	{
		if (string.IsNullOrEmpty(t)) return false;
		int i = 0, j = t.Length - 1;
		while (i <= j && char.IsWhiteSpace(t[i])) i++;
		while (j >= i && char.IsWhiteSpace(t[j])) j--;
		return i < j && t[i] == '{' && t[j] == '}';
	}
	private static Dictionary<string, object> SaveState(byte[] body)
	{
		string text = Encoding.UTF8.GetString(body);
		if (!JsonLooksWhole144(text)) return Fail("Dữ liệu gửi lên không hợp lệ.");
		if (text.IndexOf("\"aiKey\"", StringComparison.Ordinal) >= 0)   // bản 5.90 fix144: chỉ phân tích lại khi có khóa cũ cần gỡ
		{
		object obj;
		try
		{
			obj = json.DeserializeObject(text);
		}
		catch
		{
			return Fail("Dữ liệu gửi lên không hợp lệ.");
		}
		if (obj is Dictionary<string, object> dictionary && dictionary.TryGetValue("settings", out var value) && value is Dictionary<string, object>)
		{
			((Dictionary<string, object>)value).Remove("aiKey");
		}
		text = json.Serialize(obj);
		}
		lock (fileLock)
		{
			try
			{
				if (File.Exists(StateFile))
				{
					try
					{
						if (!JsonLooksWhole144(File.ReadAllText(StateFile, Encoding.UTF8))) throw new Exception("data.json hỏng");   // bản 5.90 fix144
					}
					catch
					{
						File.Copy(StateFile, StateFile + ".corrupt-" + DateTime.Now.ToString("yyyyMMdd-HHmmss"), overwrite: true);
						File.Delete(StateFile);
					}
				}
				try   // bản 5.90 fix174: file mới nhỏ hơn 30% file cũ (đọc lỗi -> dữ liệu trống?) -> giữ bản cũ trong backups\truoc-khi-nho (10 bản)
				{
					FileInfo fi174 = new FileInfo(StateFile);
					int nb174 = Encoding.UTF8.GetByteCount(text);
					if (fi174.Exists && fi174.Length > 300000 && nb174 < fi174.Length * 0.3)
					{
						string bd174 = Path.Combine(DataDir, "backups", "truoc-khi-nho"); Directory.CreateDirectory(bd174);
						File.Copy(StateFile, Path.Combine(bd174, "data-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".json"), true);
						Log("Dữ liệu sắp lưu nhỏ hơn nhiều so với data.json cũ (" + nb174 + " / " + fi174.Length + ") — đã chép bản cũ vào " + bd174);
						List<string> o174 = new List<string>(Directory.GetFiles(bd174)); o174.Sort();
						for (int i174 = 0; i174 < o174.Count - 10; i174++) { try { File.Delete(o174[i174]); } catch { } }
					}
				}
				catch (Exception e174) { Log("Không chép được bản cũ trước khi lưu: " + e174.Message); }
				string text2 = StateFile + ".tmp";
				File.WriteAllText(text2, text, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false));
				if (File.Exists(StateFile))
				{
					File.Replace(text2, StateFile, StateFile + ".bak");
				}
				else
				{
					File.Move(text2, StateFile);
				}
			}
			catch (Exception ex)
			{
				Log("Lỗi ghi dữ liệu: " + ex);
				return Fail("Không lưu được dữ liệu vào " + StateFile + ": " + ex.Message + ((ex is IOException) ? " (ổ đĩa đầy hoặc file đang bị chương trình khác mở?)" : ""));
			}
		}
		return Ok();
	}

	private static Dictionary<string, object> SetKey(string provider, string key)
	{
		try
		{
			string path = KeyFile(provider);
			if (key.Length == 0)
			{
				if (File.Exists(path))
				{
					File.Delete(path);
				}
			}
			else
			{
				File.WriteAllBytes(path, ProtectedData.Protect(Encoding.UTF8.GetBytes(key), (byte[])null, (DataProtectionScope)0));
			}
			Dictionary<string, object> dictionary = Ok();
			dictionary["hasKey"] = key.Length > 0;
			return dictionary;
		}
		catch (Exception ex)
		{
			Log("Lỗi lưu key: " + ex);
			return Fail("Không lưu được khóa API: " + ex.Message);
		}
	}

	// bản 5.90 fix37: mã tài khoản dùng làm tên file mã PIN — chỉ chữ, số, gạch (không cho đường dẫn lạ)
	private static string PinAcct37(string a)
	{
		a = (a ?? "").Trim();
		return Regex.IsMatch(a, "^[A-Za-z0-9_-]{1,40}$") ? a : null;
	}

	private static string ReadKey(string provider)
	{
		string path = KeyFile(provider);
		if (!File.Exists(path) && provider.IndexOf('@') < 0)
		{
			path = LegacyKeyFile;
		}
		if (!File.Exists(path))
		{
			return null;
		}
		try
		{
			return Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(path), (byte[])null, (DataProtectionScope)0));
		}
		catch (Exception ex)
		{
			Log("Không giải mã được key: " + ex.Message);
			return null;
		}
	}

	private static string NoKeyMessage(string provider)
	{
		if (!File.Exists(KeyFile(provider)) && !File.Exists(LegacyKeyFile))
		{
			return "Chưa có khóa API. Hãy nhập khóa ở mục Kết nối AI.";
		}
		return "Không đọc được khóa API đã lưu (có thể do đổi tài khoản Windows). Hãy nhập lại khóa ở mục Kết nối AI.";
	}

	private static Dictionary<string, object> CallAI(string provider, string target, byte[] body, string method)
	{
		if (string.IsNullOrEmpty(target) || !Uri.TryCreate(target, UriKind.Absolute, out Uri result) || (result.Scheme != "http" && result.Scheme != "https"))
		{
			return Fail("Địa chỉ API không hợp lệ. Ví dụ đúng: https://api.openai.com/v1");
		}
		string text = ReadKey(provider);
		if (text == null)
		{
			return Fail(NoKeyMessage(provider));
		}
		bool isLoopback = result.IsLoopback;
		if (!isLoopback && !NetworkInterface.GetIsNetworkAvailable())
		{
			return Fail("Máy tính đang mất mạng. Kiểm tra Wi-Fi/dây mạng rồi thử lại.");
		}
		try
		{
			HttpWebRequest httpWebRequest = (HttpWebRequest)WebRequest.Create(result);
			httpWebRequest.Method = method;
			if (method == "POST")
			{
				httpWebRequest.ContentType = "application/json";
			}
			httpWebRequest.Timeout = 120000;
			httpWebRequest.ReadWriteTimeout = 120000;
			httpWebRequest.Headers["Authorization"] = "Bearer " + text;
			if (method == "POST")
			{
				using Stream stream = httpWebRequest.GetRequestStream();
				stream.Write(body, 0, body.Length);
			}
			using HttpWebResponse httpWebResponse = (HttpWebResponse)httpWebRequest.GetResponse();
			Dictionary<string, object> dictionary = Ok();
			dictionary["body"] = Encoding.UTF8.GetString(ReadAll(httpWebResponse.GetResponseStream()));
			Dictionary<string, object> dictionary2 = new Dictionary<string, object>();
			string[] array = new string[6] { "x-ratelimit-remaining-requests", "x-ratelimit-remaining-tokens", "x-ratelimit-limit-requests", "x-ratelimit-limit-tokens", "x-ratelimit-reset-requests", "x-ratelimit-reset-tokens" };
			foreach (string text2 in array)
			{
				if (!string.IsNullOrEmpty(httpWebResponse.Headers[text2]))
				{
					dictionary2[text2.Substring(12)] = httpWebResponse.Headers[text2];
				}
			}
			if (dictionary2.Count > 0)
			{
				dictionary["ratelimit"] = dictionary2;
			}
			return dictionary;
		}
		catch (WebException ex)
		{
			if (ex.Response is HttpWebResponse httpWebResponse2)
			{
				int statusCode = (int)httpWebResponse2.StatusCode;
				string text3;
				using (httpWebResponse2)
				{
					text3 = Encoding.UTF8.GetString(ReadAll(httpWebResponse2.GetResponseStream()));
				}
				if (text3.Length > 400)
				{
					text3 = text3.Substring(0, 400) + "...";
				}
				bool flag = text3.IndexOf("API_KEY_INVALID", StringComparison.OrdinalIgnoreCase) >= 0 || text3.IndexOf("api key", StringComparison.OrdinalIgnoreCase) >= 0 || text3.IndexOf("invalid_api_key", StringComparison.OrdinalIgnoreCase) >= 0;
				string msg = ((statusCode == 401 || statusCode == 403 || flag) ? "Khóa API sai, hết hạn hoặc không có quyền dùng mô hình này." : ((statusCode == 404) ? "Sai địa chỉ API hoặc mô hình AI không tồn tại. Kiểm tra lại ô Địa chỉ API và Mô hình AI." : ((statusCode == 400) ? "Dịch vụ AI từ chối yêu cầu (thường do sai tên mô hình AI)." : ((statusCode == 429 && Regex.IsMatch(text3, "insufficient_quota|exceeded your current quota|billing|credit", RegexOptions.IgnoreCase)) ? "Tài khoản AI của khóa này đã hết tiền (hết hạn mức, insufficient_quota). Nạp thêm tại trang quản lý của hãng." : ((statusCode == 429) ? "Đang bị giới hạn tốc độ (gọi AI quá nhanh, lỗi 429). Đợi một lúc rồi thử lại." : ((statusCode >= 500) ? ("Dịch vụ AI đang gặp sự cố (lỗi " + statusCode + "). Thử lại sau ít phút.") : ("Dịch vụ AI trả lỗi " + statusCode + ".")))))));
				Log("AI lỗi " + statusCode + ": " + text3);
				Dictionary<string, object> dictionary3 = Fail(msg);
				dictionary3["detail"] = text3;
				return dictionary3;
			}
			Log("AI không kết nối được (" + ex.Status.ToString() + "): " + ex.Message);
			switch (ex.Status)
			{
			case WebExceptionStatus.NameResolutionFailure:
				return Fail("Không tìm thấy máy chủ " + result.Host + ". Máy đang mất mạng hoặc địa chỉ API bị gõ sai.");
			case WebExceptionStatus.ConnectFailure:
				return Fail(isLoopback ? ("Không kết nối được tới " + result.GetLeftPart(UriPartial.Authority) + ". Dịch vụ AI trên máy chưa được bật.") : ("Không kết nối được tới máy chủ AI " + result.Host + ". Kiểm tra mạng hoặc dịch vụ đang tạm ngừng."));
			case WebExceptionStatus.Timeout:
				return Fail("AI phản hồi quá lâu (quá 2 phút). Thử lại sau.");
			case WebExceptionStatus.TrustFailure:
			case WebExceptionStatus.SecureChannelFailure:
				return Fail("Không thiết lập được kết nối bảo mật tới " + result.Host + ". Kiểm tra ngày giờ trên máy hoặc địa chỉ API.");
			default:
				return Fail("Lỗi kết nối tới AI: " + ex.Message);
			}
		}
		catch (Exception ex2)
		{
			Log("AI lỗi hệ thống: " + ex2);
			return Fail("Lỗi hệ thống khi gọi AI: " + ex2.Message);
		}
	}

	// bản 5.90 fix78: thư mục + tên file UID (chỉ tên file .txt, không cho đường dẫn / ".." để không ghi ra ngoài thư mục)
	private static string Uid78Dir()
	{
		return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads", "UID nhom");
	}

	private static string Uid78Name(string n)
	{
		if (string.IsNullOrEmpty(n))
		{
			return null;
		}
		foreach (char c in Path.GetInvalidFileNameChars())
		{
			n = n.Replace(c, ' ');
		}
		n = n.Trim();
		if (n.Length == 0 || n.Contains("..") || !n.EndsWith(".txt", StringComparison.OrdinalIgnoreCase) || n.Length > 180)
		{
			return null;
		}
		return n;
	}

	private static Dictionary<string, object> Ok()
	{
		return new Dictionary<string, object> { { "ok", true } };
	}

	private static Dictionary<string, object> Fail(string msg)
	{
		return new Dictionary<string, object>
		{
			{ "ok", false },
			{ "error", msg }
		};
	}

	private static byte[] Utf8(string s)
	{
		return Encoding.UTF8.GetBytes(s);
	}
	private static string SafeAvatarId581(string id)
	{
		if (string.IsNullOrEmpty(id) || id.Length > 64) return null;
		foreach (char c581 in id) { if (!(char.IsLetterOrDigit(c581) || c581 == '-' || c581 == '_')) return null; }
		return id;
	}

	private static void SendJson(Stream ns, object o)
	{
		Send(ns, 200, "application/json; charset=utf-8", Utf8(json.Serialize(o)));
	}

	private static string codexErr111 = "";
	private static DateTime codexErrAt111 = DateTime.MinValue;
	// bản 5.90 fix111: tự dọn mẫu trang chẩn đoán (diag-*.html) và bản sao lưu cũ hơn 30 ngày (luôn giữ 5 bản sao lưu mới nhất)
	private static Dictionary<string, object> Side158(string name, string op, byte[] body)
	{
		if (name != "sdt" && name != "cloud") return Fail("Tên file không hợp lệ.");   // fix159: cloud158.json = trạng thái đồng bộ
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
	private static void Cleanup111()
	{
		int n = 0;
		DateTime old = DateTime.Now.AddDays(-30);
		try
		{
			string ld = Path.Combine(DataDir, "logs");
			if (Directory.Exists(ld)) foreach (string f in Directory.GetFiles(ld, "diag-*")) { try { if (File.GetLastWriteTime(f) < old) { File.Delete(f); n++; } } catch { } }
		}
		catch { }
		try
		{
			string bd = Path.Combine(DataDir, "backups");
			if (Directory.Exists(bd))
			{
				List<string> fs = new List<string>(Directory.GetFiles(bd));
				fs.Sort((a, b) => File.GetLastWriteTime(b).CompareTo(File.GetLastWriteTime(a)));
				for (int i = 5; i < fs.Count; i++) { try { File.Delete(fs[i]); n++; } catch { } }   // bản 5.90 fix158: chỉ giữ 5 bản sao lưu mới nhất
			}
		}
		catch { }
		if (n > 0) Log("Dọn tự động: xoá " + n + " file mẫu trang cũ hơn 30 ngày / bản sao lưu ngoài 5 bản mới nhất.");
	}
	private static void Log(string msg)
	{
		try
		{
			lock (LogFile)
			{
				if (File.Exists(LogFile) && new FileInfo(LogFile).Length > 1000000)
				{
					File.Copy(LogFile, LogFile + ".old", overwrite: true);
					File.Delete(LogFile);
				}
				File.AppendAllText(LogFile, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + "  " + msg + Environment.NewLine, Encoding.UTF8);
			}
		}
		catch
		{
		}
	}

	private static byte[] ReadAll(Stream s)
	{
		using MemoryStream memoryStream = new MemoryStream();
		s.CopyTo(memoryStream);
		return memoryStream.ToArray();
	}

	private static int IndexOf(byte[] hay, int len, byte[] needle)
	{
		for (int i = 0; i + needle.Length <= len; i++)
		{
			int j;
			for (j = 0; j < needle.Length && hay[i + j] == needle[j]; j++)
			{
			}
			if (j == needle.Length)
			{
				return i;
			}
		}
		return -1;
	}

	private static void Send(Stream ns, int code, string type, byte[] data)
	{
		string s = "HTTP/1.1 " + code + " " + ((code == 200) ? "OK" : "Error") + "\r\nContent-Type: " + type + "\r\nContent-Length: " + data.Length + "\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n";
		byte[] bytes = Encoding.ASCII.GetBytes(s);
		ns.Write(bytes, 0, bytes.Length);
		ns.Write(data, 0, data.Length);
		ns.Flush();
	}
}
