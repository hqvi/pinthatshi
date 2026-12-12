import sourceArt from '../data/flags/map-art.json' with { type: 'json' };
import {flagSlices} from '../game/flags.ts';
import type { Geography } from './geography';
import { shapeMetrics } from './geometry.ts';
import { mercatorY } from './cartography.ts';
type ArtBox={x:number;y:number;width:number;height:number};
const artwork:Record<string,{asset:string;body:ArtBox;box:ArtBox}>=sourceArt.entries;
const images=new Map<string,Promise<HTMLImageElement>>();
export function loadFlagImage(design:string,id?:string):Promise<HTMLImageElement>{
 const original=id&&artwork[id]?.asset===design?id:undefined,key=original??design;
 let pending=images.get(key);if(!pending){pending=new Promise<HTMLImageElement>((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error(`Flag image ${key} could not load`));image.src=original?`/flag-map/${original}.svg`:`/flags/${design}.svg`;});images.set(key,pending);pending.catch(()=>images.delete(key));}return pending;
}
/** Place the original SVG coordinate system against the same country's mainland. */
export function artworkPlacement(id:string,design:string,bounds:readonly number[]){
 const entry=artwork[id];if(!entry||entry.asset!==design)return null;
 const {box,body}=entry,[x,y,w,h]=bounds,sx=w/body.width,sy=h/body.height;
 return {x:x+(box.x-body.x)*sx,y:y+(box.y-body.y)*sy,width:box.width*sx,height:box.height*sy};
}
export function flagBody(feature:Geography['features'][number]){
 const polygons=feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
 const area=(ring:number[][])=>Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0));
 const largest=polygons.reduce((a,b)=>area(a[0])>=area(b[0])?a:b);
 return {...feature,geometry:{type:'Polygon' as const,coordinates:largest}};
}
export function paintFlag(ink:CanvasRenderingContext2D,image:HTMLImageElement,design:string,path:Path2D,bounds:readonly number[],_anchor:readonly number[],bodyBounds:readonly number[]=bounds,id=''){
 const placement=artworkPlacement(id,design,bodyBounds);
 ink.save();ink.clip(path,'evenodd');
 if(placement)ink.drawImage(image,placement.x,placement.y,placement.width,placement.height);
 else ink.drawImage(image,bounds[0],bounds[1],bounds[2],bounds[3]);
 ink.restore();
}

type TexturePart={url:string;coordinates:[[number,number],[number,number],[number,number],[number,number]]};
const textures=new WeakMap<object,Promise<TexturePart[]>>();
export function flagTexture(feature:Geography['features'][number]){
 let pending=textures.get(feature.geometry);if(pending)return pending;
 pending=(async()=>{
  const design=feature.properties.flagDesign;if(!design)throw new Error('No flag design');
  const image=await loadFlagImage(design,feature.properties.id),metrics=shapeMetrics(feature),[w,s,e,n]=metrics.bounds;
  const top=mercatorY(n),dy=mercatorY(s)-top,dx=(e-w)/360;
  const canvas=document.createElement('canvas');const ratio=dx/Math.max(dy,1e-8);const size=window.innerWidth<900?384:768;canvas.width=ratio>=1?size:Math.max(8,Math.round(size*ratio));canvas.height=ratio>=1?Math.max(8,Math.round(size/ratio)):size;
  const point=(lng:number,lat:number)=>[(lng+Math.round(((w+e)/2-lng)/360)*360-w)/(e-w)*canvas.width,(mercatorY(lat)-top)/dy*canvas.height];
  const path=new Path2D();for(const polygon of feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates)for(const ring of polygon){ring.forEach(([lng,lat],i)=>{const p=point(lng,lat);if(i)path.lineTo(p[0],p[1]);else path.moveTo(p[0],p[1]);});path.closePath();}
  const ink=canvas.getContext('2d');if(!ink)throw new Error('Flag fill canvas unavailable');
  const body=shapeMetrics(flagBody(feature)),[bw,bs,be,bn]=body.bounds,tl=point(bw,bn),br=point(be,bs);
  paintFlag(ink,image,design,path,[0,0,canvas.width,canvas.height],point(...body.anchor),[tl[0],tl[1],br[0]-tl[0],br[1]-tl[1]],feature.properties.id);
  return flagSlices(w,e).map(slice=>{const piece=document.createElement('canvas');piece.width=Math.max(1,Math.round(canvas.width*(slice.to-slice.from)));piece.height=canvas.height;piece.getContext('2d')!.drawImage(canvas,canvas.width*slice.from,0,canvas.width*(slice.to-slice.from),canvas.height,0,0,piece.width,piece.height);return {url:piece.toDataURL('image/png'),coordinates:[[slice.west,n],[slice.east,n],[slice.east,s],[slice.west,s]] as TexturePart['coordinates']};});
 })();textures.set(feature.geometry,pending);pending.catch(()=>textures.delete(feature.geometry));return pending;
}
