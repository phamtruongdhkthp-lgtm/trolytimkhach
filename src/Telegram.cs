using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;

internal static class Telegram
{
	public static Func<string> Token = () => (string)null;

	public static Action<string> Log = delegate
	{
	};

	private static readonly JavaScriptSerializer json = new JavaScriptSerializer
	{
		MaxJsonLength = int.MaxValue
	};

	private static readonly object gate = new object();

	private static readonly List<Dictionary<string, object>> inbox = new List<Dictionary<string, object>>();

	private static int gen;

	private static long offset;

	public static volatile string BotName = "";

	public static volatile string LastError = "";

	public static volatile bool Running;

	private static readonly HashSet<string> allowed = new HashSet<string> { "sendMessage", "answerCallbackQuery", "editMessageText", "editMessageReplyMarkup", "sendChatAction" };

	public static void Restart()
	{
		int my = Interlocked.Increment(ref gen);
		BotName = "";
		LastError = "";
		Running = false;
		string t = Token();
		if (!string.IsNullOrEmpty(t))
		{
			Thread thread = new Thread((ThreadStart)delegate
			{
				Loop(t, my);
			});
			thread.IsBackground = true;
			thread.Name = "telegram";
			thread.Start();
		}
	}

	private static void Loop(string t, int my)
	{
		try
		{
			BotName = ((Api(t, "getMe", null, 15000)["result"] is Dictionary<string, object> dictionary && dictionary.ContainsKey("username")) ? ((string)dictionary["username"]) : "");
			Running = true;
			Log("Telegram: đã kết nối bot @" + BotName + ".");
		}
		catch (Exception ex)
		{
			LastError = ex.Message;
			Log("Telegram: không kết nối được bot: " + ex.Message);
			if (my == gen)
			{
				Running = false;
			}
			return;
		}
		while (my == gen)
		{
			try
			{
				Dictionary<string, object> dictionary2 = Api(t, "getUpdates", new Dictionary<string, object>
				{
					{ "offset", offset },
					{ "timeout", 25 },
					{
						"allowed_updates",
						new string[2] { "message", "callback_query" }
					}
				}, 40000);
				if (my != gen)
				{
					break;
				}
				object[] array = (dictionary2["result"] as object[]) ?? new object[0];
				for (int i = 0; i < array.Length; i++)
				{
					if (!(array[i] is Dictionary<string, object> dictionary3))
					{
						continue;
					}
					offset = Convert.ToInt64(dictionary3["update_id"]) + 1;
					Dictionary<string, object> dictionary4 = Simplify(dictionary3);
					if (dictionary4 == null)
					{
						continue;
					}
					lock (gate)
					{
						inbox.Add(dictionary4);
						if (inbox.Count > 200)
						{
							inbox.RemoveAt(0);
						}
					}
				}
				LastError = "";
				Running = true;
			}
			catch (Exception ex2)
			{
				if (my != gen)
				{
					break;
				}
				LastError = ex2.Message;
				Running = false;
				Thread.Sleep(5000);
			}
		}
	}

	private static Dictionary<string, object> Simplify(Dictionary<string, object> u)
	{
		Func<Dictionary<string, object>, string> func = (Dictionary<string, object> f) => (f != null) ? (((f.ContainsKey("first_name") ? (f["first_name"]?.ToString() + " ") : "") + (f.ContainsKey("last_name") ? f["last_name"] : "")).Trim() + (f.ContainsKey("username") ? (" (@" + f["username"]?.ToString() + ")") : "")) : "";
		if (u.ContainsKey("message"))
		{
			if (!(u["message"] is Dictionary<string, object> dictionary))
			{
				return null;
			}
			Dictionary<string, object> dictionary2 = dictionary["chat"] as Dictionary<string, object>;
			return new Dictionary<string, object>
			{
				{ "type", "msg" },
				{
					"chat",
					(dictionary2 != null) ? Convert.ToString(dictionary2["id"]) : ""
				},
				{
					"from",
					func(dictionary.ContainsKey("from") ? (dictionary["from"] as Dictionary<string, object>) : null)
				},
				{
					"text",
					dictionary.ContainsKey("text") ? dictionary["text"] : (dictionary.ContainsKey("caption") ? dictionary["caption"] : "")
				},
				{ "photo", Photo133(dictionary) },   // bản 5.90 fix133: ảnh anh gửi (bản lớn nhất)
				{
					"msgId",
					dictionary.ContainsKey("message_id") ? dictionary["message_id"] : ((object)0)
				}
			};
		}
		if (u.ContainsKey("callback_query"))
		{
			if (!(u["callback_query"] is Dictionary<string, object> dictionary3))
			{
				return null;
			}
			Dictionary<string, object> dictionary4 = (dictionary3.ContainsKey("message") ? (dictionary3["message"] as Dictionary<string, object>) : null);
			Dictionary<string, object> dictionary5 = ((dictionary4 != null) ? (dictionary4["chat"] as Dictionary<string, object>) : null);
			return new Dictionary<string, object>
			{
				{ "type", "cb" },
				{
					"chat",
					(dictionary5 != null) ? Convert.ToString(dictionary5["id"]) : ""
				},
				{
					"from",
					func(dictionary3.ContainsKey("from") ? (dictionary3["from"] as Dictionary<string, object>) : null)
				},
				{
					"data",
					dictionary3.ContainsKey("data") ? dictionary3["data"] : ""
				},
				{
					"cbId",
					dictionary3["id"]
				},
				{
					"msgId",
					(dictionary4 != null && dictionary4.ContainsKey("message_id")) ? dictionary4["message_id"] : ((object)0)
				}
			};
		}
		return null;
	}

	private static string Photo133(Dictionary<string, object> m)   // bản 5.90 fix133
	{
		try
		{
			if (m.ContainsKey("photo") && m["photo"] is object[] arr && arr.Length > 0 && arr[arr.Length - 1] is Dictionary<string, object> big && big.ContainsKey("file_id")) return Convert.ToString(big["file_id"]);
			if (m.ContainsKey("document") && m["document"] is Dictionary<string, object> doc && doc.ContainsKey("file_id") && doc.ContainsKey("mime_type") && Convert.ToString(doc["mime_type"]).StartsWith("image/")) return Convert.ToString(doc["file_id"]);
		}
		catch { }
		return "";
	}

	public static string Download133(string fileId, string dir)   // bản 5.90 fix133: tải ảnh anh gửi về máy cho trợ lý xem (≤10 MB, giữ 2 ngày)
	{
		string t = Token();
		if (string.IsNullOrEmpty(t)) throw new Exception("Chưa có mã bot Telegram.");
		if (string.IsNullOrEmpty(fileId) || fileId.Length > 300) throw new Exception("Mã ảnh không hợp lệ.");
		Dictionary<string, object> f = Api(t, "getFile", new Dictionary<string, object> { { "file_id", fileId } }, 20000)["result"] as Dictionary<string, object>;
		string fp = (f != null && f.ContainsKey("file_path")) ? Convert.ToString(f["file_path"]) : "";
		if (fp == "" || fp.Contains("..")) throw new Exception("Telegram không trả đường dẫn ảnh.");
		if (f.ContainsKey("file_size") && Convert.ToInt64(f["file_size"]) > 10L * 1024 * 1024) throw new Exception("Ảnh quá lớn (trên 10 MB).");
		string ext = Path.GetExtension(fp).ToLowerInvariant();
		if (ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp") ext = ".jpg";
		Directory.CreateDirectory(dir);
		foreach (string old in Directory.GetFiles(dir)) { try { if ((DateTime.Now - File.GetLastWriteTime(old)).TotalDays > 2) File.Delete(old); } catch { } }
		byte[] b;
		using (WebClient wc = new WebClient()) { wc.Proxy = null; b = wc.DownloadData("https://api.telegram.org/file/bot" + t + "/" + fp); }
		if (b.Length > 10 * 1024 * 1024) throw new Exception("Ảnh quá lớn (trên 10 MB).");
		string p = Path.Combine(dir, "tg-" + DateTime.Now.ToString("yyyyMMdd-HHmmss-fff") + ext);
		File.WriteAllBytes(p, b);
		return p;
	}

	public static object[] Drain()
	{
		lock (gate)
		{
			Dictionary<string, object>[] result = inbox.ToArray();
			inbox.Clear();
			return result;
		}
	}

	public static Dictionary<string, object> SendPhoto185(string chat, byte[] jpg, string caption, string markupJson)   // bản 5.90 fix185: ảnh bill cọc cho người xác nhận
	{
		string tk = Token();
		if (string.IsNullOrEmpty(tk)) throw new Exception("Chưa có mã bot Telegram.");
		string bd = "----tlk185" + DateTime.UtcNow.Ticks.ToString("x");
		HttpWebRequest rq = (HttpWebRequest)WebRequest.Create("https://api.telegram.org/bot" + tk + "/sendPhoto");
		rq.Method = "POST"; rq.Timeout = 40000; rq.ReadWriteTimeout = 40000; rq.Proxy = null;
		rq.ContentType = "multipart/form-data; boundary=" + bd;
		using (MemoryStream ms = new MemoryStream())
		{
			Action<string> w = s => { byte[] b = Encoding.UTF8.GetBytes(s); ms.Write(b, 0, b.Length); };
			Action<string, string> f = (n, v) => { if (v == null) return; w("--" + bd + "\r\nContent-Disposition: form-data; name=\"" + n + "\"\r\n\r\n" + v + "\r\n"); };
			f("chat_id", chat);
			f("caption", caption != null && caption.Length > 1000 ? caption.Substring(0, 1000) : caption);
			f("reply_markup", string.IsNullOrEmpty(markupJson) ? null : markupJson);
			w("--" + bd + "\r\nContent-Disposition: form-data; name=\"photo\"; filename=\"bill.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n");
			ms.Write(jpg, 0, jpg.Length);
			w("\r\n--" + bd + "--\r\n");
			byte[] all = ms.ToArray();
			using (Stream st = rq.GetRequestStream()) st.Write(all, 0, all.Length);
		}
		string text;
		try { using (WebResponse rs = rq.GetResponse()) using (StreamReader sr = new StreamReader(rs.GetResponseStream(), Encoding.UTF8)) text = sr.ReadToEnd(); }
		catch (WebException ex) { if (ex.Response == null) throw new Exception("Không kết nối được Telegram (" + ex.Status.ToString() + ")."); using (StreamReader sr2 = new StreamReader(ex.Response.GetResponseStream(), Encoding.UTF8)) text = sr2.ReadToEnd(); }
		if (!(json.DeserializeObject(text) is Dictionary<string, object> d)) throw new Exception("Telegram trả về dữ liệu lạ.");
		if (!d.TryGetValue("ok", out object ok) || !(ok is bool) || !(bool)ok) throw new Exception(d.ContainsKey("description") ? Convert.ToString(d["description"]) : "lỗi không rõ");
		return d;
	}

	public static Dictionary<string, object> Call(string method, Dictionary<string, object> args)
	{
		if (!allowed.Contains(method))
		{
			throw new Exception("Lệnh Telegram không được phép: " + method);
		}
		string text = Token();
		if (string.IsNullOrEmpty(text))
		{
			throw new Exception("Chưa có mã bot Telegram.");
		}
		return Api(text, method, args, 20000);
	}

	private static Dictionary<string, object> Api(string token, string method, Dictionary<string, object> args, int timeoutMs)
	{
		HttpWebRequest httpWebRequest = (HttpWebRequest)WebRequest.Create("https://api.telegram.org/bot" + token + "/" + method);
		httpWebRequest.Method = "POST";
		httpWebRequest.Timeout = timeoutMs;
		httpWebRequest.ReadWriteTimeout = timeoutMs;
		httpWebRequest.Proxy = null;
		httpWebRequest.ContentType = "application/json; charset=utf-8";
		byte[] bytes = Encoding.UTF8.GetBytes(json.Serialize((object)(args ?? new Dictionary<string, object>())));
		using (Stream stream = httpWebRequest.GetRequestStream())
		{
			stream.Write(bytes, 0, bytes.Length);
		}
		string text;
		try
		{
			using WebResponse webResponse = httpWebRequest.GetResponse();
			using StreamReader streamReader = new StreamReader(webResponse.GetResponseStream(), Encoding.UTF8);
			text = streamReader.ReadToEnd();
		}
		catch (WebException ex)
		{
			if (ex.Response == null)
			{
				throw new Exception("Không kết nối được Telegram (" + ex.Status.ToString() + ").");
			}
			using StreamReader streamReader2 = new StreamReader(ex.Response.GetResponseStream(), Encoding.UTF8);
			text = streamReader2.ReadToEnd();
		}
		if (!(json.DeserializeObject(text) is Dictionary<string, object> dictionary))
		{
			throw new Exception("Telegram trả về dữ liệu lạ.");
		}
		if (!dictionary.TryGetValue("ok", out var value) || !(value is bool) || !(bool)value)
		{
			string text2 = (dictionary.ContainsKey("description") ? Convert.ToString(dictionary["description"]) : "lỗi không rõ");
			if (text2.IndexOf("Unauthorized", StringComparison.OrdinalIgnoreCase) >= 0)
			{
				text2 = "Mã bot không đúng (Telegram báo Unauthorized). Lấy lại mã ở @BotFather.";
			}
			throw new Exception(text2);
		}
		return dictionary;
	}
}
