# fix63: thử Chrome chạy lặng ẩn hẳn (không màn hình, không taskbar) trên Chrome thật, hồ sơ thử riêng trong scratchpad
param([string]$exe, [string]$profRoot)
$ErrorActionPreference = 'Stop'
Add-Type @'
using System; using System.Collections.Generic; using System.Runtime.InteropServices; using System.Text;
public static class W63 {
  delegate bool EP(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EP f, IntPtr l);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out R r);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  public struct R { public int L, T, Rt, B; }
  public static List<string> List(uint[] pids) {
    var set = new HashSet<uint>(pids); var o = new List<string>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); R r;
      if (set.Contains(p) && IsWindowVisible(h) && GetWindowRect(h, out r) && r.Rt - r.L >= 300) {
        var sb = new StringBuilder(256); GetWindowText(h, sb, 256); int ex = GetWindowLong(h, -20);
        bool tool = (ex & 0x80) != 0 && (ex & 0x40000) == 0;
        bool on = r.L > -10000 && r.T > -10000;
        o.Add((on ? "TREN-MAN-HINH" : "ngoai-man-hinh") + " | " + (tool ? "KHONG-taskbar" : "CO-taskbar") + " | " + r.L + "," + r.T + " " + (r.Rt - r.L) + "x" + (r.B - r.T) + " | " + sb.ToString());
      } return true; }, IntPtr.Zero);
    return o;
  }
}
'@
function Pids { (Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | ? { $_.CommandLine -like "*$profRoot*" -and $_.CommandLine -notlike '*--type=*' }).ProcessId }
function Show($label) { "== $label"; $p = @(Pids | % { [uint32]$_ }); if (!$p.Count) { '(không có Chrome)'; return }; [W63]::List($p) | % { '   ' + $_ } }
$asm = [Reflection.Assembly]::LoadFile($exe)
$T = $asm.GetType('Cdp'); $BF = [Reflection.BindingFlags]'Public,NonPublic,Instance,Static'
$T.GetField('ProfileDir', $BF).SetValue($null, $profRoot)
$logs = New-Object System.Collections.ArrayList
$T.GetField('Log', $BF).SetValue($null, [Action[string]]{ param($m) [void]$logs.Add($m) })
$cdp = $T.GetMethod('For').Invoke($null, @('t63x'))
try {
  $e = $T.GetMethod('Start').Invoke($cdp, @('about:blank', $false, '', $true)); "Start: " + ($(if ($e) { $e } else { 'ok' }))
  Start-Sleep 4; Show 'sau khi mở Chrome chạy lặng (mong: ngoài màn hình, KHÔNG taskbar)'
  $html = 'data:text/html,<title>up63</title><button id=b style="position:absolute;left:100px;top:100px;width:80px;height:40px" onclick="document.title=''clicked''">B</button>'
  $tab = $T.GetMethod('TabOpen71').Invoke($cdp, @($html, $false, $false)); Start-Sleep 3
  Show 'sau khi mở cửa sổ Up (mong: mọi cửa sổ ngoài màn hình, KHÔNG taskbar)'
  $tc = $T.GetMethod('TabCall71', $BF)
  foreach ($ty in 'mousePressed', 'mouseReleased') { $a = New-Object 'System.Collections.Generic.Dictionary[string,object]'; $a['type'] = $ty; $a['x'] = 120; $a['y'] = 115; $a['button'] = 'left'; $a['clickCount'] = 1; [void]$tc.Invoke($cdp, [object[]]@($tab, 'Input.dispatchMouseEvent', $a.psobject.BaseObject, 5000)) }
  Start-Sleep 1
  $a = New-Object 'System.Collections.Generic.Dictionary[string,object]'; $a['expression'] = 'document.title'; $a['returnByValue'] = $true
  $r = $tc.Invoke($cdp, [object[]]@($tab, 'Runtime.evaluate', $a.psobject.BaseObject, 5000)); "bấm chuột vào nút trong cửa sổ ẩn -> tiêu đề: " + $r['result']['value']
  [void]$T.GetMethod('Unminimize').Invoke($cdp, @(0)); Start-Sleep 3
  Show 'sau khi bấm "Hiện cửa sổ đăng" (mong: cửa sổ chính TRÊN màn hình, CÓ taskbar)'
  [void]$T.GetMethod('Park').Invoke($cdp, @(0)); Start-Sleep 3
  Show 'sau lượt đăng / up tiếp (Park) (mong: lại ngoài màn hình, KHÔNG taskbar)'
} finally {
  "--- nhật ký tool:"; $logs | % { '   ' + $_ }
  Pids | % { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }
}
