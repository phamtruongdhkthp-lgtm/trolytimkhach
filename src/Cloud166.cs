using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Web.Script.Serialization;

// bản 5.90 fix159: đăng nhập Google + đồng bộ qua máy chủ Milky Way (facebookmilkyway.phamtruong.pro.vn)
// - Phiên đăng nhập lưu cloud166.bin, mã hoá DPAPI theo tài khoản Windows (JS chỉ nhận lại để gọi máy chủ)
// - Ảnh/video của bài: chỉ tải lên file nằm trong bài của data.json (không nhận đường dẫn tuỳ ý), tải về vào media166\
internal static class Cloud166
{
	public const string Base = "https://facebookmilkyway.phamtruong.pro.vn";
	private const long MaxMedia = 25L * 1024 * 1024;
	private static readonly byte[] Salt = Encoding.UTF8.GetBytes("TroLyTimKhach.cloud166");
	private static readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };

	private static Dictionary<string, object> Ok() { return new Dictionary<string, object> { { "ok", true } }; }
	private static Dictionary<string, object> Fail(string m) { return new Dictionary<string, object> { { "ok", false }, { "error", m } }; }

	public static Dictionary<string, object> Handle(string op, Dictionary<string, string> h, byte[] body, string dataDir, string stateFile, object fileLock)
	{
		string tokFile = Path.Combine(dataDir, "cloud166.bin");
		try
		{
			switch (op)
			{
				case "tok-get":
				{
					Dictionary<string, object> r = Ok();
					r["machine"] = Environment.MachineName;
					r["tok"] = File.Exists(tokFile) ? Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(tokFile), Salt, DataProtectionScope.CurrentUser)) : "";
					return r;
				}
				case "tok-set":
				{
					string t = Encoding.UTF8.GetString(body ?? new byte[0]).Trim();
					if (t.Length < 20 || t.Length > 200) return Fail("Phiên đăng nhập không hợp lệ.");
					File.WriteAllBytes(tokFile, ProtectedData.Protect(Encoding.UTF8.GetBytes(t), Salt, DataProtectionScope.CurrentUser));
					return Ok();
				}
				case "tok-del":
					if (File.Exists(tokFile)) File.Delete(tokFile);
					return Ok();
				case "up":
				{
					string tok = ReadTok(tokFile); if (tok == "") return Fail("Chưa đăng nhập.");
					string post, idx; h.TryGetValue("X-Post", out post); h.TryGetValue("X-I", out idx);
					int i; if (string.IsNullOrEmpty(post) || !int.TryParse(idx, out i) || i < 0) return Fail("Thiếu bài / số file.");
					string path = PostFile(stateFile, fileLock, post, i);
					if (string.IsNullOrEmpty(path)) return Fail("Không thấy file trong bài.");
					if (!File.Exists(path)) { Dictionary<string, object> m = Fail("File không còn trên máy: " + Path.GetFileName(path)); m["missing"] = true; return m; }
					FileInfo fi = new FileInfo(path);
					if (fi.Length > MaxMedia) { Dictionary<string, object> m = Fail("File lớn hơn 25 MB, không đồng bộ: " + fi.Name); m["big"] = true; return m; }
					byte[] data = File.ReadAllBytes(path);
					string sha = Sha(data);
					if (!Exists(sha, tok)) Put(sha, data, MimeOf(path), tok);
					Dictionary<string, object> r = Ok(); r["sha"] = sha; r["size"] = data.LongLength; r["name"] = fi.Name; r["path"] = path;
					return r;
				}
				case "down":
				{
					string tok = ReadTok(tokFile); if (tok == "") return Fail("Chưa đăng nhập.");
					string sha, name; h.TryGetValue("X-Sha", out sha); h.TryGetValue("X-Name", out name);
					if (sha == null || sha.Length != 64) return Fail("Mã file không hợp lệ.");
					foreach (char c in sha) if (!Uri.IsHexDigit(c)) return Fail("Mã file không hợp lệ.");
					name = SafeName(Uri.UnescapeDataString(name ?? "file"));
					string dir = Path.Combine(dataDir, "media166"); Directory.CreateDirectory(dir);
					string f = Path.Combine(dir, sha.Substring(0, 12) + "_" + name);
					if (!File.Exists(f) || Sha(File.ReadAllBytes(f)) != sha)
					{
						HttpWebRequest q = Req("/api/media/" + sha, "GET", tok);
						byte[] data;
						using (HttpWebResponse res = (HttpWebResponse)q.GetResponse())
						using (Stream s = res.GetResponseStream())
						using (MemoryStream ms = new MemoryStream()) { s.CopyTo(ms); data = ms.ToArray(); }
						if (Sha(data) != sha) return Fail("File tải về bị lỗi (sai mã).");
						File.WriteAllBytes(f + ".tmp", data);
						if (File.Exists(f)) File.Delete(f);
						File.Move(f + ".tmp", f);
					}
					Dictionary<string, object> r = Ok(); r["path"] = f; r["size"] = new FileInfo(f).Length;
					return r;
				}
				case "sha":
				{
					// mã SHA-256 của file trong bài (để biết file nào đã có trên máy chủ, không tải lên lại)
					string post, idx; h.TryGetValue("X-Post", out post); h.TryGetValue("X-I", out idx);
					int i; if (string.IsNullOrEmpty(post) || !int.TryParse(idx, out i)) return Fail("Thiếu bài / số file.");
					string path = PostFile(stateFile, fileLock, post, i);
					if (string.IsNullOrEmpty(path) || !File.Exists(path)) return Fail("Không thấy file.");
					Dictionary<string, object> r = Ok(); r["sha"] = Sha(File.ReadAllBytes(path)); return r;
				}
			}
			return Fail("Thao tác không hợp lệ.");
		}
		catch (WebException ex)
		{
			string msg = ex.Message;
			try { if (ex.Response != null) using (StreamReader sr = new StreamReader(ex.Response.GetResponseStream())) { Dictionary<string, object> j = json.DeserializeObject(sr.ReadToEnd()) as Dictionary<string, object>; if (j != null && j.ContainsKey("error")) msg = Convert.ToString(j["error"]); } } catch { }
			return Fail("Máy chủ đồng bộ: " + msg);
		}
		catch (Exception ex)
		{
			return Fail("Đồng bộ lỗi: " + ex.Message);
		}
	}

	private static string ReadTok(string f)
	{
		try { return File.Exists(f) ? Encoding.UTF8.GetString(ProtectedData.Unprotect(File.ReadAllBytes(f), Salt, DataProtectionScope.CurrentUser)) : ""; } catch { return ""; }
	}
	private static string Sha(byte[] b) { using (SHA256 s = SHA256.Create()) { StringBuilder sb = new StringBuilder(); foreach (byte x in s.ComputeHash(b)) sb.Append(x.ToString("x2")); return sb.ToString(); } }
	private static HttpWebRequest Req(string path, string method, string tok)
	{
		HttpWebRequest q = (HttpWebRequest)WebRequest.Create(Base + path);
		q.Method = method; q.Headers["Authorization"] = "Bearer " + tok; q.Timeout = 120000; q.ReadWriteTimeout = 120000; q.UserAgent = "TroLyTimKhach/5.90";
		return q;
	}
	private static bool Exists(string sha, string tok)
	{
		try { using (HttpWebResponse r = (HttpWebResponse)Req("/api/media/" + sha, "HEAD", tok).GetResponse()) return r.StatusCode == HttpStatusCode.OK; }
		catch (WebException ex) { HttpWebResponse r = ex.Response as HttpWebResponse; if (r != null && r.StatusCode == HttpStatusCode.NotFound) return false; throw; }
	}
	private static void Put(string sha, byte[] data, string type, string tok)
	{
		HttpWebRequest q = Req("/api/media/" + sha, "PUT", tok); q.ContentType = type; q.ContentLength = data.LongLength;
		using (Stream s = q.GetRequestStream()) s.Write(data, 0, data.Length);
		using (HttpWebResponse r = (HttpWebResponse)q.GetResponse()) { }
	}
	private static string MimeOf(string p)
	{
		switch (Path.GetExtension(p).ToLowerInvariant())
		{
			case ".jpg": case ".jpeg": return "image/jpeg";
			case ".png": return "image/png";
			case ".gif": return "image/gif";
			case ".webp": return "image/webp";
			case ".bmp": return "image/bmp";
			case ".mp4": return "video/mp4";
			case ".mov": return "video/quicktime";
			case ".webm": return "video/webm";
			default: return "application/octet-stream";
		}
	}
	private static string SafeName(string n)
	{
		n = Path.GetFileName(n ?? "file"); StringBuilder sb = new StringBuilder();
		foreach (char c in n) sb.Append(Array.IndexOf(Path.GetInvalidFileNameChars(), c) >= 0 ? '_' : c);
		string r = sb.ToString().Trim(); if (r.Length > 80) r = r.Substring(r.Length - 80); return r == "" ? "file" : r;
	}
	// đường dẫn file thứ i của bài postId, đọc từ data.json (giống /api/files/media)
	private static string PostFile(string stateFile, object fileLock, string postId, int idx)
	{
		lock (fileLock)
		{
			foreach (string st in new[] { stateFile, stateFile + ".bak" })
			{
				if (!File.Exists(st)) continue;
				try
				{
					Dictionary<string, object> db = json.DeserializeObject(File.ReadAllText(st, Encoding.UTF8)) as Dictionary<string, object>;
					if (db == null || !db.ContainsKey("posts")) continue;
					foreach (object po in (db["posts"] as object[]) ?? new object[0])
					{
						Dictionary<string, object> p = po as Dictionary<string, object>;
						if (p == null || !p.ContainsKey("id") || Convert.ToString(p["id"]) != postId) continue;
						object[] files = (p.ContainsKey("files") ? p["files"] as object[] : null) ?? new object[0];
						if (idx >= files.Length) return null;
						Dictionary<string, object> f = files[idx] as Dictionary<string, object>;
						return f != null && f.ContainsKey("path") ? Convert.ToString(f["path"]) : null;
					}
				}
				catch { }
			}
		}
		return null;
	}
}
