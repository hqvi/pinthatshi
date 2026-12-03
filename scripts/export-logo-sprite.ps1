param([Parameter(Mandatory=$true)][string]$Source, [ValidatePattern('^v[0-9]+$')][string]$Version = 'v1')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
# A deterministic export pass: block-majority palette sampling, binary alpha,
# and integer nearest-neighbour scaling. Does not change the original image.
Add-Type -ReferencedAssemblies System.Drawing.Common,System.Drawing.Primitives,System.Private.Windows.GdiPlus,System.Private.Windows.Core -TypeDefinition @'
using System;
using System.Drawing;
public static class LogoSpriteExport {
  public static void Export(string source, string output, string preview) {
    string[] colors = { "302718", "57331E", "875031", "AC5331", "C76A3D",
      "ECDFB9", "F8E5B2", "F4D795", "DCAD64", "BE9156",
      "7FA9B6", "A9C3C9", "36502A", "536D32", "789544", "A3B65C",
      "882B24", "B8382E", "E34A36", "F36B48", "FFF0CA" };
    Color[] palette = Array.ConvertAll(colors, c => ColorTranslator.FromHtml("#"+c));
    using (var input = new Bitmap(source))
    using (var sprite = new Bitmap(256,128,System.Drawing.Imaging.PixelFormat.Format32bppArgb)) {
      for(int y=0;y<128;y++) for(int x=0;x<256;x++) {
        int[] counts = new int[palette.Length]; int opaque=0,total=0;
        int x0=x*input.Width/256,x1=(x+1)*input.Width/256;
        int y0=y*input.Height/128,y1=(y+1)*input.Height/128;
        for(int sy=y0;sy<y1;sy++) for(int sx=x0;sx<x1;sx++) {
          Color c=input.GetPixel(sx,sy);total++;if(c.A<160)continue;opaque++;
          int best=0,score=int.MaxValue;
          for(int i=0;i<palette.Length;i++) {
            int r=c.R-palette[i].R,g=c.G-palette[i].G,b=c.B-palette[i].B;
            int distance=r*r+g*g+b*b;
            if(distance<score){score=distance;best=i;}
          }
          counts[best]++;
        }
        if(opaque*2<total)continue;
        int winner=0;for(int i=1;i<counts.Length;i++)if(counts[i]>counts[winner])winner=i;
        sprite.SetPixel(x,y,palette[winner]);
      }
      sprite.Save(output,System.Drawing.Imaging.ImageFormat.Png);
      using(var enlarged=new Bitmap(1024,512,System.Drawing.Imaging.PixelFormat.Format32bppArgb)) {
        for(int y=0;y<512;y++)for(int x=0;x<1024;x++)enlarged.SetPixel(x,y,sprite.GetPixel(x/4,y/4));
        enlarged.Save(preview,System.Drawing.Imaging.ImageFormat.Png);
      }
    }
  }
}
'@
$logoOutput = Join-Path $PSScriptRoot '../docs/logo-concepts'
New-Item -ItemType Directory -Force -Path $logoOutput | Out-Null
[LogoSpriteExport]::Export((Resolve-Path -LiteralPath $Source).Path,
  (Join-Path $logoOutput "pinthatshi-island-sprite-$Version.png"),
  (Join-Path $logoOutput "pinthatshi-island-sprite-$Version-preview.png"))
