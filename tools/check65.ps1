# fix65: lớp ẩn khung chat nổi trên mọi trang tool điều khiển — chạy thật qua lớp Cdp của exe, Chrome hồ sơ thử riêng
param([string]$exe, [string]$profRoot, [int]$port)
$ErrorActionPreference = 'Stop'
$base = "http://127.0.0.1:$port"
$asm = [Reflection.Assembly]::LoadFile($exe)
$T = $asm.GetType('Cdp'); $BF = [Reflection.BindingFlags]'Public,NonPublic,Instance,Static'
$T.GetField('ProfileDir', $BF).SetValue($null, $profRoot)
$T.GetField('Log', $BF).SetValue($null, [Action[string]]{ param($m) })
$cdp = $T.GetMethod('For').Invoke($null, @('t65x'))
$ok = 0; $bad = 0
function Ck($name, $cond, $x) { if ($cond) { $script:ok++; "ĐẠT  $name" } else { $script:bad++; "SAI  $name -> $x" } }
$state = '(() => { const v = id => { const e = document.getElementById(id); return e ? getComputedStyle(e).visibility : "none"; }; return [v("c1"), v("c2"), v("bar")].join(","); })()'
function Ev($js) { [string]$T.GetMethod('Eval').Invoke($cdp, @($js, 5000, 0)) }
try {
  [void]$T.GetMethod('Start').Invoke($cdp, @('about:blank', $true, '', $false))   # headless như Chrome quét
  $T.GetMethod('Navigate').Invoke($cdp, @("$base/post", 0)); Start-Sleep -Milliseconds 1500
  $s = Ev $state; Ck 'khung chat CÓ SẴN lúc mở trang bị ẩn, thanh rộng giữ nguyên' ($s -match '^hidden,(none|hidden),visible$') $s
  Start-Sleep 3; $s = Ev $state; Ck 'khung chat BẬT ĐỘT XUẤT (sau 2,5 giây) cũng bị ẩn' ($s -eq 'hidden,hidden,visible') $s
  $s = Ev "document.getElementById('c1') ? 'còn' : 'mất'"; Ck 'chỉ ẩn trên trang, không đóng đoạn chat' ($s -eq 'còn') $s
  $T.GetMethod('Navigate').Invoke($cdp, @("$base/post?2", 0)); Start-Sleep -Milliseconds 1500
  $s = Ev $state; Ck 'sang trang mới vẫn tự ẩn (gắn sẵn cho mọi trang)' ($s -match '^hidden,(none|hidden),visible$') $s
  $T.GetMethod('Navigate').Invoke($cdp, @("$base/messages/t/1", 0)); Start-Sleep -Milliseconds 1500
  $s = Ev $state; Ck 'trang tin nhắn (/messages): KHÔNG ẩn' ($s -eq 'visible,none,visible') $s
  $T.GetMethod('Navigate').Invoke($cdp, @("$base/profile", 0)); Start-Sleep -Milliseconds 1500
  $s = Ev $state; Ck 'trang cá nhân trước khi nhắn tin: khung chat cũ bị ẩn' ($s -eq 'hidden,none,visible') $s
  [void](Ev "document.documentElement.setAttribute('data-tlk-chatok','1'); 'x'"); Start-Sleep -Milliseconds 1200
  $s = Ev $state; Ck 'tool bắt đầu nhắn tin cho khách (dấu chatok): khung chat hiện lại' ($s -eq 'visible,none,visible') $s
  $tab = $T.GetMethod('TabOpen71').Invoke($cdp, @("$base/post?tab", $false, $false)); Start-Sleep 4
  $tc = $T.GetMethod('TabCall71', $BF); $a = New-Object 'System.Collections.Generic.Dictionary[string,object]'; $a['expression'] = $state; $a['returnByValue'] = $true
  $r = $tc.Invoke($cdp, [object[]]@($tab, 'Runtime.evaluate', $a.psobject.BaseObject, 5000)); $s = [string]$r['result']['value']
  Ck 'cửa sổ riêng (Up / đăng bài / Kết bạn): chat có sẵn + bật đột xuất đều bị ẩn' ($s -eq 'hidden,hidden,visible') $s
} finally {
  "TỔNG: $ok đạt, $bad sai"
  Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | ? { $_.CommandLine -like "*$profRoot*" } | % { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}
