/** Original 24px atlas-water tile; no image from the reference is bundled. */
export function waterTile(): ImageData {
  const tile = document.createElement('canvas');
  tile.width = 24; tile.height = 24;
  const ink = tile.getContext('2d')!;
  ink.strokeStyle = '#4868746b'; ink.lineWidth = .6;
  for (const [x, y] of [[3, 6], [14, 17]]) {
    ink.beginPath(); ink.moveTo(x, y);
    ink.lineTo(x + 2, y - 1); ink.lineTo(x + 4, y); ink.lineTo(x + 6, y - 1);
    ink.stroke();
  }
  return ink.getImageData(0, 0, 24, 24);
}
