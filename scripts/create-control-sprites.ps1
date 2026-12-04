$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing.Common,System.Drawing.Primitives,System.Private.Windows.GdiPlus,System.Private.Windows.Core -TypeDefinition @'
using System;
using System.Drawing;
public static class ControlSprites {
  static readonly string codes="OCRWHTA";
  static readonly string[] hex={"38281e","f3e5c6","c43d31","8e2d29","fff0ce","278e92","edba43"};
  static Color Pixel(char code) { int i=codes.IndexOf(code); return i<0?Color.Transparent:ColorTranslator.FromHtml("#"+hex[i]); }
  public static void Write(string path,string[] rows) {
    const int grid=12, scale=2;
    if(rows.Length!=grid)throw new Exception("Expected 12 sprite rows");
    using(var image=new Bitmap(grid*scale,grid*scale,System.Drawing.Imaging.PixelFormat.Format32bppArgb)) {
      for(int y=0;y<grid;y++) {
        if(rows[y].Length!=grid)throw new Exception("Invalid sprite row "+y);
        for(int x=0;x<grid;x++) {
          Color color=Pixel(rows[y][x]);
          for(int yy=0;yy<scale;yy++)for(int xx=0;xx<scale;xx++)image.SetPixel(x*scale+xx,y*scale+yy,color);
        }
      }
      image.Save(path,System.Drawing.Imaging.ImageFormat.Png);
    }
  }
}
'@
$spriteDirectory=Join-Path $PSScriptRoot '../src/assets/controls'
New-Item -ItemType Directory -Path $spriteDirectory -Force | Out-Null
$mouseTopRows = [ordered]@{
  left = @('..ORROCCO...','.ORRROCCCO..','.ORRROCCCO..')
  right = @('..OCCOTTO...','.OCCCOTTTO..','.OCCCOTTTO..')
  wheel = @('..OCCOCCO...','.OCCCACCCO..','.OCCCACCCO..')
}
$mouseBottomRows = @(
  '.OOOOOOOOO..',
  '.OCCCCCCCO..',
  '.OCCCCCCCO..',
  '.OCCCCCCCO..',
  '..OCCCCCO...',
  '...OOOOO....',
  '............'
)
foreach ($button in $mouseTopRows.Keys) {
  $rows = @('............','...OOOOO....') + $mouseTopRows[$button] + $mouseBottomRows
  [ControlSprites]::Write((Join-Path $spriteDirectory "mouse-$button.png"),$rows)
}
$panRows=@(
  '............','.....OO.....','....OTTO....','...OTTTTO...',
  '..O..TT..O..','.OTTTTTTTTO.','.OTTTTTTTTO.','..O..TT..O..',
  '...OTTTTO...','....OTTO....','.....OO.....','............'
)
[ControlSprites]::Write((Join-Path $spriteDirectory 'pan.png'),$panRows)
$cursorRows=@(
  '....OOO.....',
  '...ORRRO....',
  '..OHRRRRO...',
  '..ORRRRRO...',
  '..ORRRWWO...',
  '...OWWWO....',
  '....OOO.....',
  '.....O......',
  '.....O......',
  '.....O......',
  '.....O......',
  '.....O......'
)
[ControlSprites]::Write((Join-Path $spriteDirectory 'pushpin.png'),$cursorRows)
