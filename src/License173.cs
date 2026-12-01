using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

// bản 5.90 fix173: bản quyền — khách đăng nhập Google, chủ tool duyệt trên timkhach.phamtruong.pro.vn
// - Phiên + trạng thái lưu lic173.bin (DPAPI theo tài khoản Windows)
// - Chưa duyệt / hết hạn / bị khóa: chặn mọi lệnh chạy Facebook, AI, Telegram ở phía C# (không chỉ ở giao diện)
// - Mất mạng: vẫn dùng được tối đa 3 ngày kể từ lần kiểm tra thành công gần nhất
internal static class License173
{
	public const string Base = "https://timkhach.phamtruong.pro.vn";
	private const long Grace = 3L * 86400 * 1000;
	private static readonly byte[] Salt = Encoding.UTF8.GetBytes("TroLyTimKhach.lic173");
	private static readonly JavaScriptSerializer json = new JavaScriptSerializer();
	private static readonly object lk = new object();
	private static string file;
	private static Dictionary<string, object> st = new Dictionary<string, object>();
	private static string poll = "", lastNet = "";
	private static long lastTry;
	public static string Ver = "";

	// đường dẫn API bị chặn khi chưa được dùng
	private static readonly string[] BlockPrefix = { "/api/cdp/", "/api/pin37/", "/api/ai", "/api/codex", "/api/tg/", "/api/cloud166", "/api/uid78/", "/api/sheet96", "/api/media126", "/api/img115", "/api/avatar" };

	private static long Now() { return (long)(DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalMilliseconds; }
	private static string S(string k) { object v; lock (lk) return st.TryGetValue(k, out v) && v != null ? Convert.ToString(v) : ""; }
	private static long L(string k) { long n; return long.TryParse(S(k), out n) ? n : 0; }

	public static void Init(string dataDir)
	{
		file = Path.Combine(dataDir, "lic173.bin");
		try { Ver = Assembly.GetExecutingAssembly().GetName().Version.ToString(); } catch { }
		try { if (File.Exists(file)) st = json.Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(file), Salt, DataProtectionScope.CurrentUser))) ?? new Dictionary<string, object>(); } catch { st = new Dictionary<string, object>(); }
		if (S("dev") == "") { lock (lk) st["dev"] = Guid.NewGuid().ToString("N"); Save(); }
		new Thread((ThreadStart)delegate
		{
			while (true)
			{
				try { Check(); } catch { }
				Thread.Sleep(Allowed() ? 30 * 60 * 1000 : 60 * 1000);
			}
		}) { IsBackground = true }.Start();
	}
	private static void Save()
	{
		try { string t; lock (lk) t = json.Serialize(st); File.WriteAllBytes(file, ProtectedData.Protect(Encoding.UTF8.GetBytes(t), Salt, DataProtectionScope.CurrentUser)); } catch { }
	}
	public static bool Allowed()
	{
		if (S("tok") == "" || S("status") != "approved") return false;
		long now = Now(), exp = L("exp"), chk = L("checked");
		if (exp > 0 && exp < now) return false;
		if (chk <= 0 || now - chk > Grace || chk - now > 3600000) return false;   // quá 3 ngày chưa kiểm tra được, hoặc đồng hồ máy bị lùi
		return true;
	}
	public static bool Blocked(string path)
	{
		if (Allowed()) return false;
		foreach (string p in BlockPrefix) if (path.StartsWith(p)) return true;
		return false;
	}

	private static Dictionary<string, object> Call(string path, string method, object body, string tok, out int code)
	{
		HttpWebRequest q = (HttpWebRequest)WebRequest.Create(Base + path);
		q.Method = method; q.Timeout = 20000; q.ReadWriteTimeout = 20000; q.UserAgent = "TroLyTimKhach/" + Ver;
		q.Headers["X-Ver"] = Ver;
		if (!string.IsNullOrEmpty(tok)) q.Headers["Authorization"] = "Bearer " + tok;
		if (body != null)
		{
			byte[] b = Encoding.UTF8.GetBytes(json.Serialize(body)); q.ContentType = "application/json"; q.ContentLength = b.Length;
			using (Stream s = q.GetRequestStream()) s.Write(b, 0, b.Length);
		}
		HttpWebResponse res;
		try { res = (HttpWebResponse)q.GetResponse(); }
		catch (WebException we) { res = we.Response as HttpWebResponse; if (res == null) throw; }
		using (res)
		using (StreamReader r = new StreamReader(res.GetResponseStream(), Encoding.UTF8))
		{
			code = (int)res.StatusCode;
			return json.Deserialize<Dictionary<string, object>>(r.ReadToEnd()) ?? new Dictionary<string, object>();
		}
	}
	// hỏi máy chủ trạng thái bản quyền; mất mạng thì giữ trạng thái cũ (tính hạn 3 ngày)
	public static void Check()
	{
		string tok = S("tok"); if (tok == "") return;
		lastTry = Now();
		int code; Dictionary<string, object> r;
		try { r = Call("/api/license", "GET", null, tok, out code); }
		catch (Exception e) { lastNet = "Không kết nối được máy chủ bản quyền (" + e.Message + ")."; return; }
		lastNet = "";
		if (code == 401) { lock (lk) { st.Remove("tok"); st["status"] = "none"; } Save(); return; }
		if (code != 200 || !(r.ContainsKey("ok") && r["ok"] is bool && (bool)r["ok"])) { lastNet = "Máy chủ bản quyền báo lỗi " + code + "."; return; }
		lock (lk)
		{
			foreach (string k in new[] { "email", "name", "picture", "status", "exp", "contact", "owner" }) if (r.ContainsKey(k)) st[k] = r[k];
			st["checked"] = Now();
		}
		Save();
	}
	private static Dictionary<string, object> State()
	{
		Dictionary<string, object> d = new Dictionary<string, object> { { "ok", true } };
		lock (lk) foreach (string k in new[] { "email", "name", "picture", "status", "exp", "contact", "owner", "checked" }) if (st.ContainsKey(k)) d[k] = st[k];
		d["loggedIn"] = S("tok") != "";
		d["allowed"] = Allowed();
		d["net"] = lastNet;
		d["waiting"] = poll != "";
		d["ver"] = Ver;
		d["site"] = Base;
		return d;
	}
	public static Dictionary<string, object> Handle(string op, byte[] body)
	{
		try
		{
			switch (op)
			{
				case "status":
					if (Encoding.UTF8.GetString(body ?? new byte[0]).Trim() == "check" && Now() - lastTry > 5000) Check();
					return State();
				case "start":
				{
					int code; Dictionary<string, object> r = Call("/api/device/start", "POST", new Dictionary<string, object> { { "name", Environment.MachineName }, { "dev", S("dev") }, { "ver", Ver } }, null, out code);
					if (code != 200 || !r.ContainsKey("poll")) return Fail(r.ContainsKey("error") ? Convert.ToString(r["error"]) : "Máy chủ bản quyền báo lỗi " + code + ".");
					poll = Convert.ToString(r["poll"]);
					string url = Convert.ToString(r["url"]);
					if (url.StartsWith(Base + "/")) { try { Process.Start(url); } catch { } }
					Dictionary<string, object> d = State(); d["code"] = r["code"]; d["url"] = url;
					return d;
				}
				case "poll":
				{
					if (poll == "") return Fail("Chưa bấm đăng nhập.");
					int code; Dictionary<string, object> r = Call("/api/device/poll", "POST", new Dictionary<string, object> { { "poll", poll } }, null, out code);
					if (r.ContainsKey("token"))
					{
						poll = "";
						lock (lk) { st["tok"] = Convert.ToString(r["token"]); st["email"] = r.ContainsKey("email") ? r["email"] : ""; st["status"] = "pending"; st["checked"] = 0; }
						Save(); Check();
						Dictionary<string, object> d = State(); d["done"] = true; return d;
					}
					if (r.ContainsKey("gone") && r["gone"] is bool && (bool)r["gone"]) { poll = ""; return Fail(r.ContainsKey("error") ? Convert.ToString(r["error"]) : "Hết thời gian chờ, bấm đăng nhập lại."); }
					return State();
				}
				case "cancel":
					poll = ""; return State();
				case "logout":
				{
					string tok = S("tok");
					if (tok != "") { try { int c; Call("/api/logout", "POST", new Dictionary<string, object>(), tok, out c); } catch { } }
					lock (lk) { string dev = S("dev"); st = new Dictionary<string, object> { { "dev", dev } }; }
					Save(); poll = "";
					return State();
				}
				default:
					return Fail("Thao tác không hợp lệ.");
			}
		}
		catch (Exception e) { return Fail("Không kết nối được máy chủ bản quyền: " + e.Message); }
	}
	private static Dictionary<string, object> Fail(string m) { Dictionary<string, object> d = State(); d["ok"] = false; d["error"] = m; return d; }
}
