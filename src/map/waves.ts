/** Native pixel steps stay crisp instead of antialiased canvas strokes. */
export function waterTile(): ImageData {
  const tile = document.createElement('canvas');
  tile.width = 48; tile.height = 48;
  const ink = tile.getContext('2d')!;
  ink.fillStyle = '#48687465';
  for (const [x,y] of [[4,6],[28,17],[12,31],[37,42]]) {
    for (const [dx,dy,w] of [[0,1,2],[2,0,2],[4,1,3],[7,0,2]]) ink.fillRect(x+dx,y+dy,w,1);
  }
  return ink.getImageData(0,0,48,48);
}
