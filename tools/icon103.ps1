# Vẽ icon fix103: nền vũ trụ xanh đen + chữ F đậm #14b8a6, xuất app.ico nhiều cỡ (PNG trong ICO) + ảnh xem trước
param([string]$out, [string]$preview)
Add-Type -AssemblyName System.Drawing
function Draw([int]$S) {
  $bmp = New-Object System.Drawing.Bitmap $S, $S, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([System.Drawing.Color]::Transparent)
  $k = $S / 64.0
  $r = 14 * $k
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = 2 * $r
  $path.AddArc(0, 0, $d, $d, 180, 90); $path.AddArc($S - $d - 0.01, 0, $d, $d, 270, 90); $path.AddArc($S - $d - 0.01, $S - $d - 0.01, $d, $d, 0, 90); $path.AddArc(0, $S - $d - 0.01, $d, $d, 90, 90); $path.CloseFigure()
  # nền: gradient tím đậm -> xanh đen -> đen
  $pg = New-Object System.Drawing.Drawing2D.PathGradientBrush $path
  $pg.CenterPoint = New-Object System.Drawing.PointF ([float](0.3 * $S)), ([float](0.25 * $S))
  $pg.CenterColor = [System.Drawing.Color]::FromArgb(255, 0x1e, 0x1b, 0x4b)
  $pg.SurroundColors = @([System.Drawing.Color]::FromArgb(255, 0x02, 0x04, 0x0b))
  $g.FillPath($pg, $path)
  # tinh vân tím góc dưới phải
  $neb = New-Object System.Drawing.Drawing2D.GraphicsPath
  $neb.AddEllipse([float](0.45 * $S), [float](0.5 * $S), [float](0.75 * $S), [float](0.7 * $S))
  $nb = New-Object System.Drawing.Drawing2D.PathGradientBrush $neb
  $nb.CenterColor = [System.Drawing.Color]::FromArgb(110, 0xa8, 0x55, 0xf7); $nb.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 0xa8, 0x55, 0xf7))
  $g.SetClip($path); $g.FillPath($nb, $neb)
  # sao
  if ($S -ge 32) {
    foreach ($st in @(@(10,12,.9,220), @(52,9,.7,160), @(56,30,.8,190), @(8,44,.6,150), @(48,53,.9,210), @(19,56,.6,130), @(40,6,.5,130))) {
      $b = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb([int]$st[3], 255, 255, 255))
      $rr = [Math]::Max(0.6, $st[2] * $k); $g.FillEllipse($b, [float]($st[0] * $k - $rr), [float]($st[1] * $k - $rr), [float](2 * $rr), [float](2 * $rr))
    }
  }
  $g.ResetClip()
  # chữ F (đa giác) + quầng sáng
  $pts = @(@(21,13), @(46,13), @(46,21.5), @(30.5,21.5), @(30.5,28.5), @(43.5,28.5), @(43.5,36.5), @(30.5,36.5), @(30.5,51), @(21,51)) | ForEach-Object { New-Object System.Drawing.PointF ([float]($_[0] * $k)), ([float]($_[1] * $k)) }
  $fp = New-Object System.Drawing.Drawing2D.GraphicsPath; $fp.AddPolygon([System.Drawing.PointF[]]$pts)
  foreach ($w in @(5, 3.2, 1.6)) { $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(45, 0x14, 0xb8, 0xa6)), ([float]($w * $k)); $pen.LineJoin = 'Round'; $g.DrawPath($pen, $fp) }
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 0x14, 0xb8, 0xa6))), $fp)
  # viền khung
  $bp = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(130, 0x14, 0xb8, 0xa6)), ([float]([Math]::Max(1, 1.5 * $k)))
  $g.DrawPath($bp, $path)
  $g.Dispose(); return $bmp
}
$sizes = 16, 24, 32, 48, 64, 128, 256
$pngs = foreach ($z in $sizes) { $b = Draw $z; $ms = New-Object IO.MemoryStream; $b.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png); $b.Dispose(); , $ms.ToArray() }
$fs = [IO.File]::Create($out); $bw = New-Object IO.BinaryWriter $fs
$bw.Write([UInt16]0); $bw.Write([UInt16]1); $bw.Write([UInt16]$sizes.Count)
$off = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) { $z = $sizes[$i]; $bw.Write([byte]($(if ($z -ge 256) { 0 } else { $z }))); $bw.Write([byte]($(if ($z -ge 256) { 0 } else { $z }))); $bw.Write([byte]0); $bw.Write([byte]0); $bw.Write([UInt16]1); $bw.Write([UInt16]32); $bw.Write([UInt32]$pngs[$i].Length); $bw.Write([UInt32]$off); $off += $pngs[$i].Length }
foreach ($p in $pngs) { $bw.Write($p) }
$bw.Close()
if ($preview) {
  $pv = New-Object System.Drawing.Bitmap 420, 280; $g = [System.Drawing.Graphics]::FromImage($pv); $g.Clear([System.Drawing.Color]::FromArgb(255, 30, 41, 59))
  $big = Draw 256; $g.DrawImage($big, 12, 12, 256, 256)
  $x = 285; foreach ($z in 64, 48, 32, 24, 16) { $im = Draw $z; $g.DrawImage($im, $x, 20, $z, $z); $x += 0; $g.TranslateTransform(0, $z + 10) }
  $g.ResetTransform(); $g.Dispose(); $pv.Save($preview, [System.Drawing.Imaging.ImageFormat]::Png)
}
"ok " + (Get-Item $out).Length
