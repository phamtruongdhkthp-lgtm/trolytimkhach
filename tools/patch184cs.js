// fix184 (mục 95 đợt 1) — phần C#: /api/sheet184 (đọc sheet chuẩn lịch phòng + Google Sheet số liệu, mật khẩu ghi lưu DPAPI) và /api/pin37/tabtype (gõ mã PIN vào tab Messenger)
'use strict';
const fs = require('fs'), path = require('path');
const D = process.argv[2];
const f = path.join(D, 'App.cs'); let s = fs.readFileSync(f, 'utf8');
const rep = (a, b, n = 1) => { const c = s.split(a).length - 1; if (c !== n) throw new Error('khớp ' + c + ' lần (cần ' + n + '): ' + a.slice(0, 110)); s = s.split(a).join(b); };
const CS = String.raw`				case "/api/sheet184":   // bản 5.90 fix184: tự trả lời tin nhắn — đọc sheet chuẩn lịch phòng (Apps Script) + Google Sheet số liệu (CSV); mật khẩu ghi mã hoá DPAPI, giao diện không đọc lại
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
								get184 = u184 + "?action=" + op184 + "&token=" + Uri.EscapeDataString(tk184) + "&t=" + DateTime.UtcNow.Ticks;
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
`;
rep('				case "/api/pin37/list":', CS + '				case "/api/pin37/list":');
fs.writeFileSync(f, s);
console.log('patch184cs OK');
