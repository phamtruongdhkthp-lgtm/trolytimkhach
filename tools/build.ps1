# Biên dịch TroLyTimKhach.exe bằng Roslyn csc (net472) có sẵn trong bộ nhớ đệm NuGet, tham chiếu .NET Framework 4.x của Windows
param([string]$src, [string]$out, [string]$html)
$ErrorActionPreference = 'Stop'
$csc = "$env:USERPROFILE\.nuget\packages\microsoft.net.compilers.toolset\5.9.0\tasks\net472\csc.exe"
$fw = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319'
$refs = 'mscorlib.dll','System.dll','System.Core.dll','System.Web.Extensions.dll','System.Management.dll','System.Windows.Forms.dll','System.Drawing.dll','System.IO.Compression.dll','System.IO.Compression.FileSystem.dll','System.Security.dll','System.Net.Http.dll' | % { "/r:$fw\$_" }
if (-not $html) { $html = Join-Path $src 'app.html' }
$cs = @('App.cs','Cdp.cs','Codex.cs','Telegram.cs','AiProcs.cs','WindowGuard590.cs','Cloud166.cs','License173.cs','Properties\AssemblyInfo.cs') | % { Join-Path $src $_ } | ? { Test-Path $_ }
& $csc /nologo /noconfig /nostdlib+ /target:winexe /langversion:12.0 /unsafe+ /optimize+ /deterministic- /out:$out "/win32icon:$(Join-Path $src 'app.ico')" "/resource:$html,app.html" @refs @cs
if ($LASTEXITCODE -ne 0) { throw "csc lỗi $LASTEXITCODE" }
Copy-Item (Join-Path $src 'app.config') ($out + '.config') -Force
"OK $out"
