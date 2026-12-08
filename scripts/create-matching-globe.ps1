$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$bmp=[Drawing.Bitmap]::new(16,16)
function Pixel($x,$y,$hex){$bmp.SetPixel($x,$y,[Drawing.ColorTranslator]::FromHtml($hex))}
for($y=0;$y -lt 12;$y++){for($x=0;$x -lt 16;$x++){$d=($x-8)*($x-8)+($y-6)*($y-6);if($d -le 30){$c=if($d -ge 20){'#38281e'}elseif($x -lt 6){'#c1dbd6'}else{'#a2c2c6'};Pixel $x $y $c}}}
foreach($p in @(@(6,2),@(7,2),@(5,3),@(6,3),@(7,3),@(5,4),@(6,4),@(7,5),@(8,5),@(7,6),@(8,6),@(8,7),@(9,7),@(9,8),@(10,3),@(11,3),@(10,4),@(11,5),@(12,5),@(11,6))){Pixel $p[0] $p[1] '#469e83'}
foreach($p in @(@(3,3),@(2,4),@(2,5),@(2,6),@(2,7),@(3,8),@(3,9),@(4,10),@(5,11),@(6,12),@(7,12),@(8,12),@(9,12),@(8,13),@(7,14),@(8,14),@(9,14),@(6,15),@(7,15),@(8,15),@(9,15),@(10,15))){Pixel $p[0] $p[1] '#38281e'}
$bmp.Save((Join-Path $pwd 'src/assets/controls/globe-map-style.png'),[Drawing.Imaging.ImageFormat]::Png)
$svg=[Text.StringBuilder]::new("<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16' shape-rendering='crispEdges'>")
for($y=0;$y -lt 16;$y++){for($x=0;$x -lt 16;$x++){$c=$bmp.GetPixel($x,$y);if($c.A){$hex='#{0:X2}{1:X2}{2:X2}' -f $c.R,$c.G,$c.B;[void]$svg.Append("<rect x='$x' y='$y' width='1' height='1' fill='$hex'/>")}}}
[void]$svg.Append('</svg>');[IO.File]::WriteAllText((Join-Path $pwd 'docs/pixel-sprites/globe-map-style.svg'),$svg.ToString());$bmp.Dispose()
Copy-Item src/assets/controls/globe-map-style.png docs/pixel-sprites/globe-map-style.png
