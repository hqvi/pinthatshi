import { waveHash } from './cartography';

/** A large, stable scattered field avoids the visible 48px repeating wave grid. */
export function waterTile(): ImageData {
  const tile=document.createElement('canvas');tile.width=512;tile.height=512;
  const ink=tile.getContext('2d')!;const marks:{x:number;y:number}[]=[];
  for(let i=0;i<1800&&marks.length<400;i++){
    const x=4+Math.floor(waveHash(i,19,733)*500),y=4+Math.floor(waveHash(i,97,117)*500);
    if(marks.some(p=>Math.hypot(p.x-x,p.y-y)<11))continue;
    marks.push({x,y});const w=waveHash(i,1,42)>.5?3:2;
    ink.fillStyle=`rgba(72,104,116,${.27+waveHash(i,11,88)*.25})`;
    ink.fillRect(x,y+1,w,1);ink.fillRect(x+w,y,2,1);ink.fillRect(x+w+2,y+1,w,1);
  }
  return ink.getImageData(0,0,512,512);
}
