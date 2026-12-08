$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$asset=Join-Path $PSScriptRoot '../src/assets/controls'
$out=Join-Path $PSScriptRoot '../docs/pixel-sprites'
New-Item -ItemType Directory -Force $out | Out-Null
$image=[Drawing.Bitmap]::new(24,24)
function Rect($x,$y,$w,$h,$hex){ for($yy=$y;$yy -lt ($y+$h);$yy++){for($xx=$x;$xx -lt ($x+$w);$xx++){$image.SetPixel($xx,$yy,[Drawing.ColorTranslator]::FromHtml($hex))}} }
Rect 3 1 18 22 '#38281e'
Rect 2 2 18 20 '#6d362b'
Rect 4 2 16 20 '#542a24'
Rect 4 3 2 18 '#70392d'
Rect 6 21 14 1 '#e4c99b'
Rect 4 4 16 1 '#8b4a35'
Rect 4 19 16 1 '#8b4a35'
# The small gold title is pixel lettering, never antialiased system text.
foreach($x in @(6,9,12,15,18)){Rect $x 6 1 2 '#f2c14e';Rect ($x+1) 6 1 1 '#f2c14e'}
for($y=0;$y -lt 24;$y++){for($x=0;$x -lt 24;$x++){$d=($x-12)*($x-12)+($y-13)*($y-13);if($d -ge 22 -and $d -le 30){$image.SetPixel($x,$y,[Drawing.ColorTranslator]::FromHtml('#ffcf42'))}}}
Rect 9 9 3 1 '#ffcf42';Rect 8 10 3 2 '#ffcf42';Rect 9 12 3 1 '#ffcf42';Rect 11 13 2 2 '#ffcf42';Rect 12 15 1 2 '#ffcf42';Rect 15 11 1 2 '#ffcf42';Rect 14 13 3 2 '#ffcf42'
$image.Save((Join-Path $asset 'passport-native.png'),[Drawing.Imaging.ImageFormat]::Png);$image.Dispose()
# Export editable copies without resampling or changing any existing artwork.
$names=@('passport-native','map-icon','globe-icon','mouse-left','mouse-right','mouse-wheel','pan','pinthatshi-pin','farflung-pin','outline-cursor','all-cursor','airplane-cursor')
foreach($name in $names){
 $path=Join-Path $asset "$name.png";Copy-Item -LiteralPath $path -Destination (Join-Path $out "$name.png") -Force
 $sprite=[Drawing.Bitmap]::new($path)
 $svg=[Text.StringBuilder]::new();[void]$svg.Append("<svg xmlns='http://www.w3.org/2000/svg' width='$($sprite.Width)' height='$($sprite.Height)' viewBox='0 0 $($sprite.Width) $($sprite.Height)' shape-rendering='crispEdges'>")
 for($y=0;$y -lt $sprite.Height;$y++){for($x=0;$x -lt $sprite.Width;$x++){$c=$sprite.GetPixel($x,$y);if($c.A -gt 0){$hex='#{0:X2}{1:X2}{2:X2}' -f $c.R,$c.G,$c.B;[void]$svg.Append("<rect x='$x' y='$y' width='1' height='1' fill='$hex' fill-opacity='$([Math]::Round($c.A/255,3))'/>")}}}
 [void]$svg.Append('</svg>');[IO.File]::WriteAllText((Join-Path $out "$name.svg"),$svg.ToString())
 $large=[Drawing.Bitmap]::new($sprite.Width*4,$sprite.Height*4)
 for($y=0;$y -lt $sprite.Height;$y++){for($x=0;$x -lt $sprite.Width;$x++){for($dy=0;$dy -lt 4;$dy++){for($dx=0;$dx -lt 4;$dx++){$large.SetPixel($x*4+$dx,$y*4+$dy,$sprite.GetPixel($x,$y))}}}}
 $large.Save((Join-Path $out "$name-preview-4x.png"),[Drawing.Imaging.ImageFormat]::Png);$large.Dispose();$sprite.Dispose()
}
