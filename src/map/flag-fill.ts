import {flagPlacement} from '../game/flags';
import type { Geography } from './geography';
import { shapeMetrics } from './geometry';
import { mercatorY } from './cartography';
const images=new Map<string,Promise<HTMLImageElement>>();
export function loadFlagImage(design:string):Promise<HTMLImageElement>{let pending=images.get(design);if(!pending){pending=new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Flag image ${design} could not load`));image.src=`/flags/${design}.svg`;});images.set(design,pending);pending.catch(()=>images.delete(design));}return pending;}
/** Keep the emblem/canton on an interior anchor, without distorting the flag. */
export function flagFocal(design:string):[number,number]{return ['us','au','nz','my','lr'].includes(design)?[.25,.25]:design==='cn'?[.2,.25]:[.5,.5];}
export function paintFlag(ink:CanvasRenderingContext2D,image:HTMLImageElement,design:string,path:Path2D,bounds:readonly number[],anchor:readonly number[]){
 const p=flagPlacement(image.naturalWidth,image.naturalHeight,bounds,anchor,flagFocal(design));
 ink.save();ink.clip(path,'evenodd');ink.drawImage(image,p.x,p.y,p.width,p.height);ink.restore();
}
const textures=new WeakMap<object,Promise<{url:string;coordinates:[[number,number],[number,number],[number,number],[number,number]]}>>();
export function flagTexture(feature:Geography['features'][number]){
 let pending=textures.get(feature.geometry);if(pending)return pending;
 pending=(async()=>{
  const design=feature.properties.flagDesign;if(!design)throw new Error('No flag design');
  const image=await loadFlagImage(design),metrics=shapeMetrics(feature),[w,s,e,n]=metrics.bounds;
  const top=mercatorY(n),dy=mercatorY(s)-top,dx=(e-w)/360;
  const canvas=document.createElement('canvas');const ratio=dx/Math.max(dy,1e-8);const size=window.innerWidth<900?384:768;canvas.width=ratio>=1?size:Math.max(8,Math.round(size*ratio));canvas.height=ratio>=1?Math.max(8,Math.round(size/ratio)):size;
  const point=(lng:number,lat:number)=>[(lng+Math.round(((w+e)/2-lng)/360)*360-w)/(e-w)*canvas.width,(mercatorY(lat)-top)/dy*canvas.height];
  const path=new Path2D();for(const polygon of feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates)for(const ring of polygon){ring.forEach(([lng,lat],i)=>{const p=point(lng,lat);if(i)path.lineTo(p[0],p[1]);else path.moveTo(p[0],p[1]);});path.closePath();}
  const ink=canvas.getContext('2d');if(!ink)throw new Error('Flag fill canvas unavailable');
  paintFlag(ink,image,design,path,[0,0,canvas.width,canvas.height],point(...metrics.anchor));
  return {url:canvas.toDataURL('image/png'),coordinates:[[w,n],[e,n],[e,s],[w,s]] as [[number,number],[number,number],[number,number],[number,number]]};
 })();textures.set(feature.geometry,pending);pending.catch(()=>textures.delete(feature.geometry));return pending;
}
