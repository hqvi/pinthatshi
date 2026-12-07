/** Native pixel steps stay crisp instead of antialiased canvas strokes. */
export function waterTile(): ImageData {
  const tile = document.createElement('canvas');
  tile.width = 48; tile.height = 48;
  const ink = tile.getContext('2d')!;
  ink.fillStyle = '#48687480';
  for (const [x,y] of [[4,6],[28,17],[12,31],[37,42]]) {
    ink.fillRect(x,y+1,3,1); ink.fillRect(x+3,y,2,1); ink.fillRect(x+5,y+1,3,1);
  }
  return ink.getImageData(0,0,48,48);
}
