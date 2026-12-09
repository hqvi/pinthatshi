$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$root=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$docs=Join-Path $root 'docs/pixel-sprites'
$assets=Join-Path $root 'src/assets/controls'
function Scale-Pixels($inputPath,$outputPath,$width,$height){
 $source=[Drawing.Bitmap]::new($inputPath);$target=[Drawing.Bitmap]::new($width,$height)
 try{for($y=0;$y -lt $height;$y++){for($x=0;$x -lt $width;$x++){$sx=[Math]::Min($source.Width-1,[int][Math]::Floor(($x+.5)*$source.Width/$width));$sy=[Math]::Min($source.Height-1,[int][Math]::Floor(($y+.5)*$source.Height/$height));$target.SetPixel($x,$y,$source.GetPixel($sx,$sy))}};$target.Save($outputPath,[Drawing.Imaging.ImageFormat]::Png)}finally{$source.Dispose();$target.Dispose()}
}
function Export-PixelSvg($inputPath,$outputPath){
 $source=[Drawing.Bitmap]::new($inputPath);$svg=[Text.StringBuilder]::new("<svg xmlns='http://www.w3.org/2000/svg' width='$($source.Width)' height='$($source.Height)' viewBox='0 0 $($source.Width) $($source.Height)' shape-rendering='crispEdges'>")
 try{for($y=0;$y -lt $source.Height;$y++){for($x=0;$x -lt $source.Width;$x++){$c=$source.GetPixel($x,$y);if($c.A){$hex='#{0:X2}{1:X2}{2:X2}' -f $c.R,$c.G,$c.B;[void]$svg.Append("<rect x='$x' y='$y' width='1' height='1' fill='$hex' fill-opacity='$([Math]::Round($c.A/255,3))'/>")}}};[void]$svg.Append('</svg>');[IO.File]::WriteAllText($outputPath,$svg.ToString())}finally{$source.Dispose()}
}
$pin=Join-Path $docs 'pinthatshi-pin-preview-4x.png'
Copy-Item -LiteralPath $pin -Destination (Join-Path $assets 'pinthatshi-pin-master.png') -Force
Scale-Pixels $pin (Join-Path $assets 'pinthatshi-pin-48.png') 48 48
Scale-Pixels $pin (Join-Path $assets 'pinthatshi-pin-42.png') 42 42
Scale-Pixels (Join-Path $assets 'airplane-cursor-48.png') (Join-Path $assets 'airplane-cursor-40.png') 40 40
Scale-Pixels $pin (Join-Path $assets 'pinthatshi-pin.png') 24 24
Copy-Item -LiteralPath (Join-Path $assets 'pinthatshi-pin.png') -Destination (Join-Path $docs 'pinthatshi-pin.png') -Force
Export-PixelSvg $pin (Join-Path $docs 'pinthatshi-pin-master.svg')
Export-PixelSvg (Join-Path $assets 'pinthatshi-pin.png') (Join-Path $docs 'pinthatshi-pin.svg')
$globe=Join-Path $docs 'globe-map-style.png'
Copy-Item -LiteralPath $globe -Destination (Join-Path $assets 'globe-map-style.png') -Force
Export-PixelSvg $globe (Join-Path $docs 'globe-map-style.svg')
Scale-Pixels $globe (Join-Path $docs 'globe-map-style-preview-4x.png') 64 64
Copy-Item -LiteralPath (Join-Path $docs 'map-icon-reference.png') -Destination (Join-Path $assets 'map-icon-reference.png') -Force
Compress-Archive -Path (Join-Path $docs '*') -DestinationPath (Join-Path $root 'docs/pixel-sprites.zip') -Force
