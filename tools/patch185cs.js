// fix185 (mục 95 đợt 2) — phần C#: sheet chuẩn markBooked / cancelBooked, chụp ảnh bill trong tab Messenger gửi Telegram (sendPhoto)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const ed = (file, a, b, n = 1) => { const f = path.join(D, file); let s = fs.readFileSync(f, 'utf8'); const c = s.split(a).length - 1; if (c !== n) throw new Error(file + ': khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); fs.writeFileSync(f, s); };

// 1. /api/sheet184: thêm op "mark" (markBooked) và "cancel" (cancelBooked) — chỉ các tham số cho phép
ed('App.cs', '						else if (op184 == "snap" || op184 == "ping" || op184 == "csv")',
String.raw`							else if (op184 == "mark" || op184 == "cancel")   // bản 5.90 fix185: ghi sổ đơn cọc / hủy đơn trên sheet chuẩn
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
						else if (op184 == "snap" || op184 == "ping" || op184 == "csv")`);

// 2. Cdp: chụp 1 vùng của tab (ảnh bill)
ed('Cdp.cs', '	public string TabShot133(string targetId)',
String.raw`	public string TabShotClip185(string targetId, double x, double y, double w, double h)   // bản 5.90 fix185: chụp đúng vùng ảnh bill khách gửi
	{
		Dictionary<string, object> clip = new Dictionary<string, object> { { "x", x }, { "y", y }, { "width", w }, { "height", h }, { "scale", 1 } };
		Dictionary<string, object> d = TabCall71(targetId, "Page.captureScreenshot", new Dictionary<string, object> { { "format", "jpeg" }, { "quality", 88 }, { "clip", clip } }, 25000);
		return (d != null && d.ContainsKey("data")) ? ((d["data"] as string) ?? "") : "";
	}
	public string TabShot133(string targetId)`);

// 3. Telegram: gửi ảnh (multipart) kèm chữ + nút
ed('Telegram.cs', '	public static Dictionary<string, object> Call(string method, Dictionary<string, object> args)',
String.raw`	public static Dictionary<string, object> SendPhoto185(string chat, byte[] jpg, string caption, string markupJson)   // bản 5.90 fix185: ảnh bill cọc cho người xác nhận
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

	public static Dictionary<string, object> Call(string method, Dictionary<string, object> args)`);

// 4. /api/tg/shot185 {id, x, y, w, h, chat, caption, markup}
ed('App.cs', '				case "/api/cdp/tabshot133":',
String.raw`				case "/api/tg/shot185":   // bản 5.90 fix185: chụp ảnh bill trong tab tự trả lời của tài khoản rồi gửi Telegram cho người xác nhận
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
				case "/api/cdp/tabshot133":`);
console.log('patch185cs OK');
