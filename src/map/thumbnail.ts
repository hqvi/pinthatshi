/** Keep only geometry that can intersect this thumbnail, including wrapped world copies. */
export function thumbnailVisible(bounds:readonly number[],viewport:readonly number[],worldWidth:number) {
  const [x,y,w,h]=bounds,[vx,vy,vw,vh]=viewport;
  return y+h>=vy&&y<=vy+vh&&[-1,0,1].some(copy=>x+copy*worldWidth+w>=vx&&x+copy*worldWidth<=vx+vw);
}
