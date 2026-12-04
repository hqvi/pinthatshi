$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing.Common,System.Drawing.Primitives,System.Private.Windows.GdiPlus,System.Private.Windows.Core -TypeDefinition @'
using System;
using System.Drawing;
public static class ControlSprites {
  static readonly string codes="OCRWHBSTA";
  static readonly string[] hex={"38281e","f3e5c6","c43d31","8e2d29","fff0ce","d4c09b","e3d9bc","278e92","edba43"};
  static Color Pixel(char code) { int i=codes.IndexOf(code); return i<0?Color.Transparent:ColorTranslator.FromHtml("#"+hex[i]); }
  public static void Write(string path,string[] rows,int scale,string button="") {
    int w=rows[0].Length,h=rows.Length;
    using(var image=new Bitmap(w*scale,h*scale,System.Drawing.Imaging.PixelFormat.Format32bppArgb)) {
      for(int y=0;y<h;y++) {
        if(rows[y].Length!=w)throw new Exception("Inconsistent sprite row "+y);
        for(int x=0;x<w;x++) {
          char pixel=rows[y][x];
          if(pixel=='C' && y<=6) {
            if(button=="left" && x<6)pixel='R';
            if(button=="right" && x>6)pixel='T';
          }
          if(button!="" && x==6 && y>=1 && y<=6)pixel='O';
          if(button=="wheel" && (x==5||x==6) && y>=2 && y<=5)pixel='A';
          Color color=Pixel(pixel);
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
$mouseRows=@(
  '....OOOO....','..OOCCCCOO..','.OCCCCCCCCO.','.OCCCCCCCCO.',
  '.OCCCCCCCCO.','.OCCCCCCCCO.','.OCCCCCCCCO.','.OOOOOOOOOO.',
  '.OCCCCCCCCO.','.OCBBBBBBCO.','.OCBBBBBBCO.','.OCBBBBBBCO.',
  '.OCCCCCCCCO.','..OOCCCCOO..','....OOOO....','............'
)
foreach($mouseButton in @('left','right','wheel')) {
  [ControlSprites]::Write((Join-Path $spriteDirectory "mouse-$mouseButton.png"),$mouseRows,1,$mouseButton)
}
$panRows=@(
  '............','.....OO.....','....OTTO....','...OTTTTO...',
  '.....TT.....','..O..TT..O..','.OTTTTTTTTO.','.OTTTTTTTTO.',
  '..O..TT..O..','.....TT.....','...OTTTTO...','....OTTO....',
  '.....OO.....','............','............','............'
)
[ControlSprites]::Write((Join-Path $spriteDirectory 'pan.png'),$panRows,1)
$cursorRows=@(
  '........OOOOOOO........',
  '......ORRRRRRRRRO......',
  '.....ORRRRRRRRRRRO.....',
  '....ORRRRRRRRRRRRRO....',
  '...ORRHHHRRRRRRRRRRO...',
  '...ORHHHHRRRRRRRRRRO...',
  '..ORRHHHHRRRRRRRRRRRO..',
  '..ORRRHHRRRRRRRRRRRRO..',
  '..ORRRRRRRRRRRRRRRRRO..',
  '..ORRRRRRRRRRRRRRWWWO..',
  '..ORRRRRRRRRRRRRRWWWO..',
  '...ORRRRRRRRRRRRRWWO...',
  '...ORRRRRRRRRRRRRWWO...',
  '....ORRRRRRRRRRRRWO....',
  '.....OWWWWWWWWWWWO.....',
  '......OWWWWWWWWWO......',
  '........OOOOOOO........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '..........OSO..........',
  '...........O...........'
)
[ControlSprites]::Write((Join-Path $spriteDirectory 'pushpin.png'),$cursorRows,1)
