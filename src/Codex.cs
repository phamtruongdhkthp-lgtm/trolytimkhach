using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

internal static class Codex
{
	private class Srv
	{
		public Process p;

		public StreamWriter w;

		public int nextId;

		public string acct;

		public readonly Dictionary<int, Dictionary<string, object>> resp = new Dictionary<int, Dictionary<string, object>>();

		public readonly Dictionary<string, List<Dictionary<string, object>>> notes = new Dictionary<string, List<Dictionary<string, object>>>();

		public Dictionary<string, object> lastRl;

		public readonly object gate = new object();

		public readonly StringBuilder err = new StringBuilder();

		public bool Alive
		{
			get
			{
				try
				{
					return p != null && !p.HasExited;
				}
				catch
				{
					return false;
				}
			}
		}
	}

	private static Process loginProc;

	private static readonly StringBuilder loginOut = new StringBuilder();

	private static readonly string OwnDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TroLyTimKhach\\codex");

	private static readonly string OwnExe = Path.Combine(OwnDir, "codex.exe");

	private const string Asset = "codex-x86_64-pc-windows-msvc.exe.zip";

	private static volatile string dlState = "";

	private static volatile string dlError = "";

	private static long dlDone;

	private static long dlTotal;

	private static readonly string AccountsDir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "TroLyTimKhach\\codex-accounts");

	private const string InstallHint = "Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.";

	private static string loginAcct = "default";

	private static string pendingAcct = "default";

	private static readonly Dictionary<string, Srv> srvs = new Dictionary<string, Srv>();

	private static List<string> toolFeatures;

	private static readonly JavaScriptSerializer js2 = new JavaScriptSerializer
	{
		MaxJsonLength = int.MaxValue
	};

	public static string Find()
	{
		List<string> list = new List<string>();
		string baseDirectory = AppDomain.CurrentDomain.BaseDirectory;
		string environmentVariable = Environment.GetEnvironmentVariable("TROLYTIMKHACH_CODEX");
		if (!string.IsNullOrEmpty(environmentVariable))
		{
			if (!File.Exists(environmentVariable))
			{
				return null;
			}
			return environmentVariable;
		}
		if (File.Exists(OwnExe))
		{
			return OwnExe;
		}
		list.Add(baseDirectory);
		list.Add(Path.Combine(baseDirectory, "codex"));
		string[] array = (Environment.GetEnvironmentVariable("PATH") ?? "").Split(new char[1] { ';' });
		foreach (string text in array)
		{
			if (text.Trim().Length > 0)
			{
				list.Add(text.Trim());
			}
		}
		list.Add(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "npm"));
		list.Add(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Programs\\codex"));
		foreach (string item in list)
		{
			array = new string[3] { "codex.exe", "codex.cmd", "codex-x86_64-pc-windows-msvc.exe" };
			foreach (string path in array)
			{
				try
				{
					string text2 = Path.Combine(item, path);
					if (File.Exists(text2))
					{
						return text2;
					}
				}
				catch
				{
				}
			}
		}
		return null;
	}

	public static string CleanAcct(string a)
	{
		a = (a ?? "").Trim().ToLowerInvariant();
		if (!Regex.IsMatch(a, "^[a-z0-9]{1,16}$"))
		{
			return "default";
		}
		return a;
	}

	private static string HomeOf(string acct)
	{
		acct = CleanAcct(acct);
		string environmentVariable = Environment.GetEnvironmentVariable("TROLYTIMKHACH_DATA");
		if (acct == "default" && string.IsNullOrEmpty(environmentVariable))
		{
			return null;
		}
		string text = Path.Combine(string.IsNullOrEmpty(environmentVariable) ? AccountsDir : Path.Combine(environmentVariable, "codex-accounts"), acct);
		Directory.CreateDirectory(text);
		return text;
	}

	private static ProcessStartInfo Info(string exe, string args, string acct = null)
	{
		ProcessStartInfo processStartInfo = (exe.EndsWith(".cmd", StringComparison.OrdinalIgnoreCase) ? new ProcessStartInfo("cmd.exe", "/d /s /c \"\"" + exe + "\" " + args + "\"") : new ProcessStartInfo(exe, args));
		processStartInfo.UseShellExecute = false;
		processStartInfo.CreateNoWindow = true;
		processStartInfo.RedirectStandardOutput = true;
		processStartInfo.RedirectStandardError = true;
		processStartInfo.RedirectStandardInput = true;
		processStartInfo.StandardOutputEncoding = Encoding.UTF8;
		processStartInfo.StandardErrorEncoding = Encoding.UTF8;
		string text = HomeOf(acct);
		if (text != null)
		{
			processStartInfo.EnvironmentVariables["CODEX_HOME"] = text;
		}
		return processStartInfo;
	}

	private static int Run(string exe, string args, string stdin, int timeoutMs, out string output, string cwd = null, string acct = null)
	{
		ProcessStartInfo processStartInfo = Info(exe, args, acct);
		if (cwd != null)
		{
			processStartInfo.WorkingDirectory = cwd;
		}
		StringBuilder sb = new StringBuilder();
		using Process process = new Process
		{
			StartInfo = processStartInfo
		};
		process.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
		{
			if (e.Data != null)
			{
				lock (sb)
				{
					sb.AppendLine(e.Data);
				}
			}
		};
		process.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
		{
			if (e.Data != null)
			{
				lock (sb)
				{
					sb.AppendLine(e.Data);
				}
			}
		};
		process.Start();
		process.BeginOutputReadLine();
		process.BeginErrorReadLine();
		AiProcs.Add(process);
		try
		{
			if (stdin != null)
			{
				byte[] bytes = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false).GetBytes(stdin);
				process.StandardInput.BaseStream.Write(bytes, 0, bytes.Length);
			}
			process.StandardInput.Close();
			if (!process.WaitForExit(timeoutMs))
			{
				try
				{
					process.Kill();
				}
				catch
				{
				}
				output = sb.ToString();
				return -999;
			}
			process.WaitForExit();
			lock (sb)
			{
				output = sb.ToString();
			}
			return process.ExitCode;
		}
		finally
		{
			AiProcs.Remove(process);
		}
	}

	private static void Download(bool thenLogin)
	{
		//IL_008f: Unknown result type (might be due to invalid IL or missing references)
		//IL_0094: Unknown result type (might be due to invalid IL or missing references)
		try
		{
			dlState = "downloading";
			dlError = "";
			dlDone = 0L;
			dlTotal = 0L;
			Directory.CreateDirectory(OwnDir);
			HttpWebRequest obj = (HttpWebRequest)WebRequest.Create("https://api.github.com/repos/openai/codex/releases/latest");
			obj.UserAgent = "TroLyTimKhach";
			obj.Timeout = 30000;
			string text;
			using (WebResponse webResponse = obj.GetResponse())
			{
				using StreamReader streamReader = new StreamReader(webResponse.GetResponseStream());
				text = streamReader.ReadToEnd();
			}
			Dictionary<string, object> obj2 = new JavaScriptSerializer
			{
				MaxJsonLength = int.MaxValue
			}.DeserializeObject(text) as Dictionary<string, object>;
			string text2 = null;
			string text3 = null;
			object[] array = (object[])obj2["assets"];
			for (int i = 0; i < array.Length; i++)
			{
				Dictionary<string, object> dictionary = (Dictionary<string, object>)array[i];
				if (!(dictionary["name"] as string != "codex-x86_64-pc-windows-msvc.exe.zip"))
				{
					text2 = dictionary["browser_download_url"] as string;
					if (dictionary.TryGetValue("digest", out var value))
					{
						text3 = value as string;
					}
					dlTotal = Convert.ToInt64(dictionary["size"]);
				}
			}
			if (text2 == null || !text2.StartsWith("https://github.com/openai/codex/releases/download/"))
			{
				throw new Exception("không tìm thấy bản Codex cho Windows trên trang phát hành của OpenAI");
			}
			string text4 = Path.Combine(OwnDir, "codex.zip.part");
			HttpWebRequest httpWebRequest = (HttpWebRequest)WebRequest.Create(text2);
			httpWebRequest.UserAgent = "TroLyTimKhach";
			httpWebRequest.Timeout = 60000;
			httpWebRequest.ReadWriteTimeout = 120000;
			using (SHA256 sHA = SHA256.Create())
			{
				using (WebResponse webResponse2 = httpWebRequest.GetResponse())
				{
					using Stream stream = webResponse2.GetResponseStream();
					using FileStream fileStream = File.Create(text4);
					byte[] array2 = new byte[65536];
					int num;
					while ((num = stream.Read(array2, 0, array2.Length)) > 0)
					{
						fileStream.Write(array2, 0, num);
						sHA.TransformBlock(array2, 0, num, null, 0);
						dlDone += num;
					}
				}
				sHA.TransformFinalBlock(new byte[0], 0, 0);
				string text5 = BitConverter.ToString(sHA.Hash).Replace("-", "").ToLowerInvariant();
				if (!string.IsNullOrEmpty(text3) && text3.StartsWith("sha256:") && text3.Substring(7).ToLowerInvariant() != text5)
				{
					File.Delete(text4);
					throw new Exception("file tải về bị lỗi (sai mã kiểm tra), hãy thử lại");
				}
			}
			string text6 = OwnExe + ".new";
			using (ZipArchive zipArchive = ZipFile.OpenRead(text4))
			{
				ZipArchiveEntry zipArchiveEntry = null;
				foreach (ZipArchiveEntry entry in zipArchive.Entries)
				{
					if (entry.Name.EndsWith(".exe", StringComparison.OrdinalIgnoreCase) && (zipArchiveEntry == null || entry.Length > zipArchiveEntry.Length))
					{
						zipArchiveEntry = entry;
					}
				}
				if (zipArchiveEntry == null)
				{
					throw new Exception("gói tải về không có file codex");
				}
				zipArchiveEntry.ExtractToFile(text6, overwrite: true);
			}
			if (File.Exists(OwnExe))
			{
				File.Delete(OwnExe);
			}
			File.Move(text6, OwnExe);
			File.Delete(text4);
			dlState = "";
			if (thenLogin && Environment.GetEnvironmentVariable("TROLYTIMKHACH_HEADLESS") != "1")
			{
				Login(deviceCode: false, pendingAcct);
			}
		}
		catch (Exception ex)
		{
			dlState = "error";
			dlError = "Không tải được bộ đăng nhập của OpenAI: " + ex.Message + ". Kiểm tra mạng rồi bấm lại \"Đăng nhập ChatGPT\".";
		}
	}

	public static Dictionary<string, object> Status(string acct = null)
	{
		acct = CleanAcct(acct);
		Dictionary<string, object> dictionary = new Dictionary<string, object>
		{
			{ "ok", true },
			{ "acct", acct }
		};
		string text = Find();
		dictionary["installed"] = text != null;
		dictionary["path"] = text ?? "";
		dictionary["loggingIn"] = (loginProc != null && !loginProc.HasExited && loginAcct == acct) || (dlState == "downloading" && pendingAcct == acct);
		if (dlState == "downloading")
		{
			dictionary["downloading"] = true;
			dictionary["dlPercent"] = (int)((dlTotal > 0) ? (dlDone * 100 / dlTotal) : 0);
		}
		if (text == null)
		{
			dictionary["loggedIn"] = false;
			dictionary["message"] = ((dlState == "error") ? dlError : "Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.");
			return dictionary;
		}
		int num;
		string output;
		try
		{
			num = Run(text, "login status", null, 20000, out output, null, acct);
		}
		catch (Exception ex)
		{
			dictionary["loggedIn"] = false;
			dictionary["message"] = "Không chạy được Codex: " + ex.Message;
			return dictionary;
		}
		dictionary["loggedIn"] = num == 0;
		dictionary["message"] = output.Trim();
		if ((bool)dictionary["loggingIn"])
		{
			string text2 = LoginUrl();
			if (text2 != null)
			{
				dictionary["loginUrl"] = text2;
			}
		}
		return dictionary;
	}

	private static string LoginUrl()
	{
		string input;
		lock (loginOut)
		{
			input = loginOut.ToString();
		}
		Match match = Regex.Match(input, "https://auth\\.openai\\.com/\\S+");
		if (!match.Success)
		{
			return null;
		}
		return match.Value;
	}

	public static Dictionary<string, object> Login(bool deviceCode, string acct = null)
	{
		acct = CleanAcct(acct);
		string text = Find();
		if (text == null)
		{
			pendingAcct = acct;
			if (dlState != "downloading")
			{
				dlState = "downloading";
				Thread thread = new Thread((ThreadStart)delegate
				{
					Download(thenLogin: true);
				});
				thread.IsBackground = true;
				thread.Start();
			}
			return Status(acct);
		}
		if (loginProc != null && !loginProc.HasExited)
		{
			if (loginAcct == acct)
			{
				return Status(acct);
			}
			try
			{
				loginProc.Kill();
			}
			catch
			{
			}
		}
		lock (loginOut)
		{
			loginOut.Clear();
		}
		loginAcct = acct;
		Process process = new Process
		{
			StartInfo = Info(text, deviceCode ? "login --device-auth" : "login", acct)
		};
		process.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
		{
			if (e.Data != null)
			{
				lock (loginOut)
				{
					loginOut.AppendLine(e.Data);
				}
			}
		};
		process.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
		{
			if (e.Data != null)
			{
				lock (loginOut)
				{
					loginOut.AppendLine(e.Data);
				}
			}
		};
		process.Start();
		process.BeginOutputReadLine();
		process.BeginErrorReadLine();
		process.StandardInput.Close();
		loginProc = process;
		Thread.Sleep(2500);
		Dictionary<string, object> dictionary = new Dictionary<string, object>
		{
			{ "ok", true },
			{
				"loggingIn",
				!process.HasExited
			}
		};
		string text2 = LoginUrl();
		if (text2 != null)
		{
			dictionary["loginUrl"] = text2;
		}
		string input;
		lock (loginOut)
		{
			input = loginOut.ToString();
		}
		Match match = Regex.Match(input, "\\b[A-Z0-9]{4}-[A-Z0-9]{4,5}\\b");
		if (deviceCode && match.Success)
		{
			dictionary["deviceCode"] = match.Value;
		}
		return dictionary;
	}

	public static Dictionary<string, object> Logout(string acct = null)
	{
		acct = CleanAcct(acct);
		string text = Find();
		if (text == null)
		{
			return Fail("Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.");
		}
		if (loginProc != null && !loginProc.HasExited && loginAcct == acct)
		{
			try
			{
				loginProc.Kill();
			}
			catch
			{
			}
		}
		Run(text, "logout", null, 20000, out var _, null, acct);
		return new Dictionary<string, object> { { "ok", true } };
	}

	// bản 5.90 fix125: ảnh đính kèm cho AI xem (chỉ file trong DataDir\dang-lai, App.cs đã kiểm)
	static string ExecImg125(List<string> im) { string r = ""; if (im != null) foreach (string f in im) r += " -i \"" + f + "\""; return r; }
	static string RpcImg125(List<string> im) { string r = ""; if (im != null) foreach (string f in im) r += ",{\"type\":\"localImage\",\"path\":" + JStr(f) + "}"; return r; }

	public static Dictionary<string, object> Ask(string model, string system, string user, string acct = null, List<string> images = null)
	{
		string text = Find();
		if (text == null)
		{
			return Fail("Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.");
		}
		string text2 = Path.Combine(Path.GetTempPath(), "TroLyTimKhach-codex");
		Directory.CreateDirectory(text2);
		string text3 = Path.Combine(text2, "tra-loi-" + Guid.NewGuid().ToString("N") + ".txt");
		string stdin = "Bạn chỉ trả lời bằng chữ. KHÔNG chạy lệnh, KHÔNG đọc hay sửa file nào.\n\n" + (string.IsNullOrEmpty(system) ? "" : ("### HƯỚNG DẪN\n" + system + "\n\n### YÊU CẦU\n")) + user;
		string args = "exec" + ExecImg125(images) + " --skip-git-repo-check --sandbox read-only --ephemeral --color never" + (string.IsNullOrEmpty(model) ? "" : (" -m " + Regex.Replace(model, "[^A-Za-z0-9._\\-]", ""))) + " -o \"" + text3 + "\" -";
		int num;
		string output;
		try
		{
			num = Run(text, args, stdin, 360000, out output, text2, acct);
		}
		catch (Exception ex)
		{
			return Fail("Không chạy được Codex: " + ex.Message);
		}
		string text4 = "";
		try
		{
			if (File.Exists(text3))
			{
				text4 = File.ReadAllText(text3, Encoding.UTF8).Trim();
				File.Delete(text3);
			}
		}
		catch
		{
		}
		switch (num)
		{
		case -999:
			return Fail("Codex trả lời quá lâu (hơn 6 phút), đã dừng. Thử lại sau.");
		case 0:
			if (text4.Length > 0)
			{
				return new Dictionary<string, object>
				{
					{ "ok", true },
					{ "text", text4 }
				};
			}
			break;
		}
		return Fail(Explain(output, num));
	}

	private static string Explain(string outp, int code)
	{
		string text = (outp ?? "").ToLowerInvariant();
		string text2 = (outp ?? "").Trim();
		if (text2.Length > 300)
		{
			text2 = text2.Substring(text2.Length - 300);
		}
		if (text.Contains("not logged in") || text.Contains("401") || text.Contains("unauthorized") || text.Contains("missing bearer") || (text.Contains("token") && text.Contains("expired")))
		{
			return "Chưa đăng nhập ChatGPT hoặc phiên đăng nhập đã hết hạn. Vào Kết nối AI, bấm \"Đăng nhập ChatGPT\".";
		}
		if (text.Contains("usage limit") || text.Contains("rate limit") || text.Contains("429") || text.Contains("quota"))
		{
			return "Tài khoản ChatGPT đã hết hạn mức sử dụng. Chờ hạn mức hồi lại hoặc để tool dùng nhà cung cấp dự phòng. (OpenAI báo: " + text2 + ")";
		}
		if (text.Contains("model_not_found") || (text.Contains("model") && (text.Contains("not supported") || text.Contains("does not exist"))))
		{
			return "Tài khoản ChatGPT này không dùng được mô hình đã chọn. Để trống ô Mô hình để Codex tự chọn. (Codex báo: " + text2 + ")";
		}
		if (text.Contains("network") || text.Contains("connection") || text.Contains("dns"))
		{
			return "Codex không kết nối được máy chủ OpenAI (mất mạng?). (Codex báo: " + text2 + ")";
		}
		return "Codex lỗi (mã " + code + "): " + ((text2.Length > 0) ? text2 : "không có thông báo");
	}

	private static List<string> ToolFeatures(string exe)
	{
		if (toolFeatures != null)
		{
			return toolFeatures;
		}
		List<string> list = new List<string>();
		try
		{
			Run(exe, "features list", null, 20000, out var output);
			string[] array = output.Split(new char[1] { '\n' });
			for (int i = 0; i < array.Length; i++)
			{
				Match match = Regex.Match(array[i], "^(\\S+)\\s+(stable|experimental)\\s+true\\s*$");
				if (match.Success && Regex.IsMatch(match.Groups[1].Value, "apps|browser|computer|mcp|image|plugin|memory|skill|multi_agent|shell|unified_exec|view_image|tool|sleep|code_mode"))
				{
					list.Add(match.Groups[1].Value);
				}
			}
		}
		catch
		{
		}
		return toolFeatures = list;
	}

	private static Srv GetSrv(string exe, string acct)
	{
		acct = CleanAcct(acct);
		lock (srvs)
		{
			if (srvs.TryGetValue(acct, out var value) && value.Alive)
			{
				return value;
			}
			value = new Srv
			{
				acct = acct
			};
			ProcessStartInfo processStartInfo = Info(exe, "app-server", acct);
			processStartInfo.WorkingDirectory = Path.GetTempPath();
			value.p = new Process
			{
				StartInfo = processStartInfo
			};
			Srv srv = value;
			value.p.OutputDataReceived += delegate(object o, DataReceivedEventArgs e)
			{
				if (!string.IsNullOrEmpty(e.Data))
				{
					Dictionary<string, object> dictionary2;
					try
					{
						dictionary2 = js2.DeserializeObject(e.Data) as Dictionary<string, object>;
					}
					catch
					{
						return;
					}
					if (dictionary2 != null)
					{
						lock (srv.gate)
						{
							object value3;
							if (dictionary2.TryGetValue("id", out var value2) && value2 != null && !dictionary2.ContainsKey("method"))
							{
								srv.resp[Convert.ToInt32(value2)] = dictionary2;
								Monitor.PulseAll(srv.gate);
							}
							else if (dictionary2.TryGetValue("method", out value3))
							{
								Dictionary<string, object> dictionary3 = (dictionary2.ContainsKey("params") ? (dictionary2["params"] as Dictionary<string, object>) : null);
								if (value3 as string == "account/rateLimits/updated" && dictionary3 != null && dictionary3.ContainsKey("rateLimits"))
								{
									srv.lastRl = dictionary3["rateLimits"] as Dictionary<string, object>;
								}
								object value4;
								string text = ((dictionary3 != null && dictionary3.TryGetValue("threadId", out value4) && value4 != null) ? value4.ToString() : "");
								if (text == "" && dictionary3 != null && dictionary3.ContainsKey("thread") && dictionary3["thread"] is Dictionary<string, object> dictionary4 && dictionary4.ContainsKey("id"))
								{
									text = dictionary4["id"].ToString();
								}
								if (!(text == ""))
								{
									if (!srv.notes.TryGetValue(text, out var value5))
									{
										value5 = (srv.notes[text] = new List<Dictionary<string, object>>());
									}
									dictionary2["method"] = value3;
									value5.Add(dictionary2);
									Monitor.PulseAll(srv.gate);
								}
							}
						}
					}
				}
			};
			value.p.ErrorDataReceived += delegate(object o, DataReceivedEventArgs e)
			{
				if (e.Data != null)
				{
					lock (srv.err)
					{
						if (srv.err.Length > 4000)
						{
							srv.err.Remove(0, 2000);
						}
						srv.err.AppendLine(e.Data);
					}
				}
			};
			value.p.Start();
			value.p.BeginOutputReadLine();
			value.p.BeginErrorReadLine();
			value.w = new StreamWriter(value.p.StandardInput.BaseStream, new UTF8Encoding(encoderShouldEmitUTF8Identifier: false))
			{
				AutoFlush = true,
				NewLine = "\n"
			};
			AiProcs.Add(value.p);
			Dictionary<string, object> dictionary = Rpc(value, "initialize", "{\"clientInfo\":{\"name\":\"TroLyTimKhach\",\"version\":\"4.9\"}}", 30000);
			if (dictionary == null || dictionary.ContainsKey("error"))
			{
				try
				{
					value.p.Kill();
				}
				catch
				{
				}
				throw new Exception("Codex app-server không khởi động được");
			}
			lock (value.gate)
			{
				value.w.WriteLine("{\"jsonrpc\":\"2.0\",\"method\":\"initialized\"}");
			}
			srvs[acct] = value;
			return value;
		}
	}

	private static Dictionary<string, object> Rpc(Srv s, string method, string prm, int timeoutMs)
	{
		int key;
		lock (s.gate)
		{
			key = ++s.nextId;
			s.w.WriteLine("{\"jsonrpc\":\"2.0\",\"id\":" + key + ",\"method\":\"" + method + "\",\"params\":" + prm + "}");
		}
		DateTime dateTime = DateTime.UtcNow.AddMilliseconds(timeoutMs);
		lock (s.gate)
		{
			while (!s.resp.ContainsKey(key))
			{
				TimeSpan timeSpan = dateTime - DateTime.UtcNow;
				if (timeSpan <= TimeSpan.Zero || !s.Alive)
				{
					return null;
				}
				Monitor.Wait(s.gate, (timeSpan < TimeSpan.FromSeconds(1.0)) ? timeSpan : TimeSpan.FromSeconds(1.0));
			}
			Dictionary<string, object> result = s.resp[key];
			s.resp.Remove(key);
			return result;
		}
	}

	private static string JStr(string v)
	{
		return js2.Serialize((object)(v ?? ""));
	}

	private static string Tail(Srv s)
	{
		string text;
		lock (s.err)
		{
			text = s.err.ToString().Trim();
		}
		if (text.Length <= 400)
		{
			return text;
		}
		return text.Substring(text.Length - 400);
	}

	public static Dictionary<string, object> Ask2(string model, string effort, bool jsonOut, string system, string user, string acct, List<string> images = null)
	{
		string text = Find();
		if (text == null)
		{
			return Fail("Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.");
		}
		Srv srv;
		try
		{
			srv = GetSrv(text, acct);
		}
		catch (Exception ex)
		{
			Dictionary<string, object> dictionary = Ask(model, system, user, acct, images);
			dictionary["via"] = "exec (" + ex.Message + ")";
			return dictionary;
		}
		List<string> list = ToolFeatures(text);
		string text2 = "{\"features\":{" + string.Join(",", list.ConvertAll((string f) => JStr(f) + ":false")) + "}}";
		string v = "Bạn là trợ lý phân tích và viết chữ cho một phần mềm bán hàng. Chỉ trả lời bằng chữ, KHÔNG dùng công cụ, KHÔNG chạy lệnh, KHÔNG đọc hay sửa file." + (string.IsNullOrEmpty(system) ? "" : ("\n\n" + system));
		string prm = "{" + (string.IsNullOrEmpty(model) ? "" : ("\"model\":" + JStr(Regex.Replace(model, "[^A-Za-z0-9._\\-]", "")) + ",")) + "\"cwd\":" + JStr(Path.GetTempPath()) + ",\"approvalPolicy\":\"never\",\"sandbox\":\"read-only\",\"ephemeral\":true,\"baseInstructions\":" + JStr(v) + ",\"config\":" + text2 + "}";
		Dictionary<string, object> dictionary2 = Rpc(srv, "thread/start", prm, 60000);
		if (dictionary2 == null || dictionary2.ContainsKey("error"))
		{
			string text3 = ((dictionary2 == null) ? ("Codex không trả lời (" + (srv.Alive ? "vẫn chạy" : "đã thoát") + "): " + Tail(srv)) : js2.Serialize(dictionary2["error"]));
			if (Regex.IsMatch(text3, "model", RegexOptions.IgnoreCase))
			{
				return Fail(Explain(text3, 1));
			}
			Dictionary<string, object> dictionary3 = Ask(model, system, user, acct, images);
			dictionary3["via"] = "exec (thread/start: " + ((text3.Length > 300) ? text3.Substring(0, 300) : text3) + ")";
			return dictionary3;
		}
		string text4 = ((dictionary2["result"] as Dictionary<string, object>)["thread"] as Dictionary<string, object>)["id"].ToString();
		string prm2 = "{\"threadId\":" + JStr(text4) + ",\"input\":[{\"type\":\"text\",\"text\":" + JStr(user) + "}" + RpcImg125(images) + "]" + (Regex.IsMatch(effort ?? "", "^(low|medium|high|xhigh|max)$") ? (",\"effort\":" + JStr(effort)) : "") + (jsonOut ? ",\"outputSchema\":{\"type\":\"object\",\"additionalProperties\":true}" : "") + "}";
		Dictionary<string, object> dictionary4 = Rpc(srv, "turn/start", prm2, 60000);
		if (dictionary4 == null || dictionary4.ContainsKey("error"))
		{
			string outp = ((dictionary4 == null) ? "Codex không trả lời" : js2.Serialize(dictionary4["error"]));
			lock (srv.gate)
			{
				srv.notes.Remove(text4);
			}
			return Fail(Explain(outp, 1));
		}
		DateTime dateTime = DateTime.UtcNow.AddMinutes(6.0);
		string text5 = null;
		string text6 = null;
		Dictionary<string, object> dictionary5 = null;
		lock (srv.gate)
		{
			while (true)
			{
				srv.notes.TryGetValue(text4, out var value);
				bool flag = false;
				if (value != null)
				{
					foreach (Dictionary<string, object> item in value)
					{
						string text7 = item["method"] as string;
						Dictionary<string, object> dictionary6 = (item.ContainsKey("params") ? (item["params"] as Dictionary<string, object>) : null);
						if (dictionary6 == null)
						{
							continue;
						}
						if (text7 == "item/completed" && dictionary6.ContainsKey("item"))
						{
							if (dictionary6["item"] is Dictionary<string, object> dictionary7 && dictionary7["type"] as string == "agentMessage" && dictionary7.ContainsKey("text"))
							{
								text5 = dictionary7["text"] as string;
							}
						}
						else if (text7 == "thread/tokenUsage/updated" && dictionary6.ContainsKey("tokenUsage"))
						{
							if (dictionary6["tokenUsage"] is Dictionary<string, object> dictionary8 && dictionary8.ContainsKey("last"))
							{
								dictionary5 = dictionary8["last"] as Dictionary<string, object>;
							}
						}
						else if (text7 == "error" && dictionary6.ContainsKey("error"))
						{
							text6 = js2.Serialize(dictionary6["error"]);
						}
						else if (text7 == "turn/completed")
						{
							flag = true;
							Dictionary<string, object> dictionary9 = (dictionary6.ContainsKey("turn") ? (dictionary6["turn"] as Dictionary<string, object>) : null);
							if (dictionary9 != null && dictionary9.ContainsKey("error") && dictionary9["error"] != null)
							{
								text6 = js2.Serialize(dictionary9["error"]);
							}
						}
					}
				}
				if (flag)
				{
					break;
				}
				if (!srv.Alive)
				{
					text6 = text6 ?? "Codex đã tắt giữa chừng (có thể anh vừa bấm Dừng).";
					break;
				}
				if (dateTime - DateTime.UtcNow <= TimeSpan.Zero)
				{
					text6 = "quá lâu";
					break;
				}
				Monitor.Wait(srv.gate, TimeSpan.FromSeconds(1.0));
			}
			srv.notes.Remove(text4);
		}
		Dictionary<string, object> dictionary10 = new Dictionary<string, object>();
		if (srv.lastRl != null)
		{
			dictionary10["rateLimits"] = srv.lastRl;
		}
		if (dictionary5 != null)
		{
			dictionary10["usage"] = new Dictionary<string, object>
			{
				{
					"in",
					dictionary5.ContainsKey("inputTokens") ? dictionary5["inputTokens"] : ((object)0)
				},
				{
					"out",
					dictionary5.ContainsKey("outputTokens") ? dictionary5["outputTokens"] : ((object)0)
				},
				{
					"cached",
					dictionary5.ContainsKey("cachedInputTokens") ? dictionary5["cachedInputTokens"] : ((object)0)
				}
			};
		}
		if (text6 == "quá lâu")
		{
			dictionary10["ok"] = false;
			dictionary10["error"] = "Codex trả lời quá lâu (hơn 6 phút), đã dừng. Thử lại sau.";
			return dictionary10;
		}
		if (!string.IsNullOrEmpty(text5))
		{
			dictionary10["ok"] = true;
			dictionary10["text"] = text5.Trim();
			return dictionary10;
		}
		dictionary10["ok"] = false;
		dictionary10["error"] = Explain(text6 ?? "không có câu trả lời", 1);
		return dictionary10;
	}

	// bản 5.90 fix90: email của tài khoản ChatGPT đọc từ thông tin đăng nhập trên máy (auth.json, phần id_token) — chỉ lấy email,
	// không trả / không ghi mã đăng nhập. Dùng khi OpenAI trả về hạn mức không kèm email.
	public static string EmailOf(string acct)
	{
		try
		{
			string home = HomeOf(acct) ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), ".codex");
			string f = Path.Combine(home, "auth.json");
			if (!File.Exists(f))
			{
				return "";
			}
			Dictionary<string, object> d = js2.DeserializeObject(File.ReadAllText(f, Encoding.UTF8)) as Dictionary<string, object>;
			Dictionary<string, object> tk = (d != null && d.ContainsKey("tokens")) ? d["tokens"] as Dictionary<string, object> : null;
			string idt = (tk != null && tk.ContainsKey("id_token") && tk["id_token"] != null) ? tk["id_token"].ToString() : "";
			string[] parts = idt.Split('.');
			if (parts.Length < 2)
			{
				return "";
			}
			string p = parts[1].Replace('-', '+').Replace('_', '/');
			while (p.Length % 4 != 0)
			{
				p += "=";
			}
			Dictionary<string, object> pl = js2.DeserializeObject(Encoding.UTF8.GetString(Convert.FromBase64String(p))) as Dictionary<string, object>;
			string em = (pl != null && pl.ContainsKey("email") && pl["email"] != null) ? pl["email"].ToString() : "";
			return (em.Length <= 200 && em.Contains("@")) ? em : "";
		}
		catch
		{
			return "";
		}
	}

	public static Dictionary<string, object> Limits(string acct = null)
	{
		//IL_001b: Unknown result type (might be due to invalid IL or missing references)
		//IL_0020: Unknown result type (might be due to invalid IL or missing references)
		//IL_0030: Expected O, but got Unknown
		string text = Find();
		if (text == null)
		{
			return Fail("Bấm \"Đăng nhập ChatGPT\": lần đầu tool tự tải bộ đăng nhập chính thức của OpenAI (khoảng 170MB) rồi mở trang xác nhận.");
		}
		JavaScriptSerializer json = new JavaScriptSerializer
		{
			MaxJsonLength = int.MaxValue
		};
		Dictionary<int, Dictionary<string, object>> got = new Dictionary<int, Dictionary<string, object>>();
		ManualResetEvent done = new ManualResetEvent(initialState: false);
		StringBuilder errs = new StringBuilder();
		ProcessStartInfo processStartInfo = Info(text, "app-server", acct);
		processStartInfo.WorkingDirectory = Path.GetTempPath();
		using (Process process = new Process
		{
			StartInfo = processStartInfo
		})
		{
			process.OutputDataReceived += delegate(object s, DataReceivedEventArgs e)
			{
				if (string.IsNullOrEmpty(e.Data))
				{
					return;
				}
				try
				{
					if (!(json.DeserializeObject(e.Data) is Dictionary<string, object> dictionary5) || !dictionary5.TryGetValue("id", out var value4) || value4 == null)
					{
						return;
					}
					lock (got)
					{
						got[Convert.ToInt32(value4)] = dictionary5;
						if (got.ContainsKey(2) && got.ContainsKey(3) && got.ContainsKey(4))
						{
							done.Set();
						}
					}
				}
				catch
				{
				}
			};
			process.ErrorDataReceived += delegate(object s, DataReceivedEventArgs e)
			{
				if (e.Data != null)
				{
					lock (errs)
					{
						if (errs.Length < 2000)
						{
							errs.AppendLine(e.Data);
						}
					}
				}
			};
			try
			{
				process.Start();
			}
			catch (Exception ex)
			{
				return Fail("Không chạy được Codex: " + ex.Message);
			}
			process.BeginOutputReadLine();
			process.BeginErrorReadLine();
			AiProcs.Add(process);
			try
			{
				StreamWriter w = process.StandardInput;
				w.AutoFlush = true;
				Action<int, string, string> action = delegate(int id, string method, string prm)
				{
					w.WriteLine("{\"jsonrpc\":\"2.0\",\"id\":" + id + ",\"method\":\"" + method + "\",\"params\":" + prm + "}");
				};
				action(1, "initialize", "{\"clientInfo\":{\"name\":\"TroLyTimKhach\",\"version\":\"4.8\"}}");
				for (int num = 0; num < 100; num++)
				{
					if (got.ContainsKey(1))
					{
						break;
					}
					Thread.Sleep(100);
				}
				w.WriteLine("{\"jsonrpc\":\"2.0\",\"method\":\"initialized\"}");
				action(2, "account/read", "{}");
				action(3, "account/rateLimits/read", "{}");
				action(4, "model/list", "{}");
				done.WaitOne(25000);
			}
			catch (Exception ex2)
			{
				lock (errs)
				{
					errs.AppendLine(ex2.Message);
				}
			}
			finally
			{
				try
				{
					if (!process.HasExited)
					{
						process.Kill();
					}
				}
				catch
				{
				}
				AiProcs.Remove(process);
			}
		}
		Func<int, Dictionary<string, object>> obj2 = delegate(int k)
		{
			Dictionary<string, object> value4;
			lock (got)
			{
				got.TryGetValue(k, out value4);
			}
			object value5 = null;
			return (value4 == null || !value4.TryGetValue("result", out value5)) ? null : (value5 as Dictionary<string, object>);
		};
		Func<int, string> func = delegate(int k)
		{
			Dictionary<string, object> value4;
			lock (got)
			{
				got.TryGetValue(k, out value4);
			}
			object value5 = null;
			return (value4 == null || !value4.TryGetValue("error", out value5)) ? null : json.Serialize(value5);
		};
		Dictionary<string, object> dictionary = obj2(2);
		Dictionary<string, object> dictionary2 = obj2(3);
		Dictionary<string, object> dictionary3 = obj2(4);
		if (dictionary == null && dictionary2 == null && dictionary3 == null)
		{
			string text2;
			lock (errs)
			{
				text2 = errs.ToString().Trim();
			}
			if (text2.Length > 300)
			{
				text2 = text2.Substring(text2.Length - 300);
			}
			return Fail("Codex không trả lời (chưa đăng nhập hoặc mất mạng?). " + (func(2) ?? text2));
		}
		Dictionary<string, object> dictionary4 = new Dictionary<string, object>
		{
			{ "ok", true },
			{
				"acct",
				CleanAcct(acct)
			}
		};
		if (dictionary != null && dictionary.TryGetValue("account", out var value))
		{
			dictionary4["account"] = value;
		}
		if (dictionary2 != null && dictionary2.TryGetValue("rateLimits", out var value2))
		{
			dictionary4["rateLimits"] = value2;
		}
		if (dictionary3 != null && dictionary3.TryGetValue("data", out var value3))
		{
			dictionary4["models"] = value3;
		}
		if (dictionary != null && !dictionary4.ContainsKey("account"))
		{
			dictionary4["account"] = null;
		}
		return dictionary4;
	}

	private static Dictionary<string, object> Fail(string m)
	{
		return new Dictionary<string, object>
		{
			{ "ok", false },
			{ "error", m }
		};
	}
}
