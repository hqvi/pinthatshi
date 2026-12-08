import { territoryOwner } from './territory-owner.ts';
import { layoutLabels } from './completion';
import { shapeMetrics } from './geometry';
import { waterTile } from './waves';
import { geoGraticule, geoMercator, geoPath } from 'd3-geo';
import type { Area } from '../data/areas';
import { inScope, type Geography } from './geography';
import { sphericalData } from './spherical';
import { scopeColors } from './palette';
import { formatTime } from '../game/session';

type Result = { geography: Geography; area: Area; expanded: boolean; found: readonly string[]; total: number; elapsed: number; variant: string; reviewCount: number; score?:number; hints?:number };

/** Export an original, local atlas postcard using only the bundled geometry. */
export async function resultImage(result: Result): Promise<Blob> {
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;
  const ink=canvas.getContext('2d');if(!ink)throw new Error('Image export unavailable');
  ink.fillStyle='#f4e9cd';ink.fillRect(0,0,1200,900);
  ink.strokeStyle='#79633e22';ink.lineWidth=1;
  for(let x=0;x<1200;x+=24){ink.beginPath();ink.moveTo(x,0);ink.lineTo(x,900);ink.stroke();}
  for(let y=0;y<900;y+=24){ink.beginPath();ink.moveTo(0,y);ink.lineTo(1200,y);ink.stroke();}
  ink.fillStyle='#b8322b';ink.fillRect(108,108,1000,670);
  ink.fillStyle='#f7efd9';ink.fillRect(100,100,1000,670);
  let seed=197;for(let i=0;i<12000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=100+seed%1000;seed=(Math.imul(seed,1664525)+1013904223)>>>0;ink.fillStyle='#6a583f22';ink.fillRect(x,100+seed%670,1,1);}
  ink.strokeStyle='#2b2118';ink.lineWidth=2;ink.strokeRect(100,100,1000,670);ink.lineWidth=1;ink.strokeRect(112,112,976,646);
  const image=new Image();image.src=await postcardMap(result.geography,result.area,result.expanded,result.found);await image.decode();
  ink.font='22px VT323';const modeWidth=Math.min(480,ink.measureText(result.variant.toUpperCase()).width+24);ink.fillStyle='#f4e9cd';ink.fillRect(1068-modeWidth,124,modeWidth,30);ink.strokeStyle='#2b2118';ink.strokeRect(1068-modeWidth,124,modeWidth,30);ink.fillStyle='#2b2118';ink.fillText(result.variant.toUpperCase(),1080-modeWidth,146,modeWidth-24);
  ink.fillStyle='#b8322b';ink.font='40px Yellowtail';ink.fillText('Greetings from',132,154);
  const title=result.area.name.toUpperCase();let size=64;do{ink.font=`${size--}px Bungee`;}while(ink.measureText(title).width>930&&size>22);
  ink.fillStyle='#b8322b';ink.fillText(title,136,226);ink.lineWidth=2;ink.strokeText(title,132,222);ink.fillStyle=ink.createPattern(image,'repeat')??'#a9c3c9';ink.fillText(title,132,222);
  ink.drawImage(image,132,252,500,480);
  const score=result.score??result.found.length;ink.fillStyle='#2b2118';ink.font='90px Bungee';ink.fillText(String(score),670,344);const numberWidth=ink.measureText(String(score)).width;ink.font='38px Bungee';ink.fillText(`/${result.total}`,674+numberWidth,344);
  ink.fillStyle='#b8322b';ink.font='36px Yellowtail';ink.fillText('Time',670,408);ink.fillStyle='#2b2118';ink.font='36px Bungee';ink.fillText(formatTime(result.elapsed),752,408);
  ink.font='22px VT323';ink.fillText(`${result.reviewCount} places to review · ${result.hints??0} hints`,670,452);ink.fillText(result.variant,670,688);
  ink.save();ink.translate(330,645);ink.rotate(-.23);const stamp=score===result.total&&!result.reviewCount&&!result.hints?'PERFECT':result.found.length<result.total?'FINISHED':'COMPLETE';ink.font='bold 62px Oswald';const width=ink.measureText(stamp).width+28;ink.strokeStyle=stamp==='PERFECT'?'#2b2118':'#b8322b';ink.fillStyle=stamp==='PERFECT'?'#f2c14e':'#f4e9cd88';ink.fillRect(-10,-65,width,86);ink.lineWidth=3;ink.strokeRect(-10,-65,width,86);ink.lineWidth=1;ink.strokeRect(-4,-59,width-12,74);ink.fillStyle=ink.strokeStyle;ink.fillText(stamp,4,0);ink.restore();
  const colors=['#00a99d','#ffb81c','#f47932','#8cbe3b','#ff8dcb','#a85fed','#4f7cff','#ff5e7e','#2b2118','#b8322b'];colors.forEach((color,i)=>{ink.fillStyle=color;ink.fillRect(100+i*20,807,20,18);});
  ink.fillStyle='#6a583f';ink.font='18px VT323';ink.fillText(`PINTHATSHI · ${result.variant.toUpperCase()} · ${title} · Natural Earth`,100,852);
  for(const [x,y] of [[600,62],[60,435],[1140,435]]){ink.strokeStyle='#b8322b';ink.beginPath();ink.arc(x,y,9,0,Math.PI*2);ink.moveTo(x-15,y);ink.lineTo(x+15,y);ink.moveTo(x,y-15);ink.lineTo(x,y+15);ink.stroke();}
  return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image export failed')),'image/png'));
}

export async function saveResultImage(result: Result) {
  const blob = await resultImage(result), url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = `pinthatshi-${result.area.id}.png`; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}


/** Postcard artwork is always flat and independent of the live globe camera. */
export async function postcardMap(geography: Geography,area:Area,expanded:boolean,foundIds:readonly string[]):Promise<string> {
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=800;canvas.height=1000;
  const ink=canvas.getContext('2d');if(!ink)throw new Error('Postcard image unavailable');
  const data=sphericalData(geography),selected={...data,features:data.features.filter(f=>inScope(f.properties,area,expanded))};
  const center=area.level==='world'?0:(area.bounds[0]+area.bounds[2])/2;
  const projection=geoMercator().rotate([-center,0]).fitExtent([[30,30],[770,970]],selected),path=geoPath(projection,ink);
  ink.fillStyle='#a9c3c9';ink.fillRect(0,0,800,1000);
  const tile=document.createElement('canvas');const waves=waterTile();tile.width=waves.width;tile.height=waves.height;tile.getContext('2d')!.putImageData(waves,0,0);const pattern=ink.createPattern(tile,'repeat');if(pattern){ink.fillStyle=pattern;ink.fillRect(0,0,800,1000);}
  ink.beginPath();path(geoGraticule().step([15,15])());ink.strokeStyle='#50696c55';ink.lineWidth=.6;ink.stroke();
  const colors=scopeColors(data,area,expanded),found=new Set(foundIds);
  for(const feature of data.features){ink.beginPath();path(feature);ink.fillStyle=found.has(feature.properties.id)?colors.get(feature.properties.id)??'#ecdfb9':inScope(feature.properties,area,expanded)?'#ecdfb9':'#c6d0c2';ink.fill();ink.strokeStyle='#2b2118';ink.lineWidth=.8;ink.stroke();}
  ink.font='18px VT323,monospace';
  const labels=data.features.filter(f=>found.has(f.properties.id)).map(f=>{const p=projection(shapeMetrics(f).anchor)!;ink.save();ink.font='16px Yellowtail';const ownerWidth=territoryOwner(f.properties)?ink.measureText(territoryOwner(f.properties)).width+10:0;ink.restore();return {id:f.properties.id,x:p[0],y:p[1],width:ink.measureText(f.properties.name).width+25+ownerWidth,height:24,offset:false};});
  for(const label of layoutLabels(labels,800,1000)) {const f=data.features.find(f=>f.properties.id===label.id)!;const r=label.rect;
    if(label.leader){ink.beginPath();ink.moveTo(label.leader.start.x,label.leader.start.y);ink.lineTo(label.leader.end.x,label.leader.end.y);ink.strokeStyle='#2b2118';ink.lineWidth=1;ink.stroke();}
    ink.fillStyle='#f4e9cd';ink.fillRect(r.x,r.y,r.width,r.height);ink.strokeStyle='#2b2118';ink.strokeRect(r.x+.5,r.y+.5,r.width,r.height);ink.beginPath();ink.arc(r.x+8,r.y+12,3.5,0,Math.PI*2);ink.fillStyle=colors.get(label.id)??'#2b2118';ink.fill();ink.fillStyle='#2b2118';ink.fillText(f.properties.name,r.x+17,r.y+17);const owner=territoryOwner(f.properties);if(owner){const nameWidth=ink.measureText(f.properties.name).width;ink.save();ink.font='16px Yellowtail';ink.fillStyle='#6a583f';ink.fillText(owner,r.x+23+nameWidth,r.y+17);ink.restore();}
  }
  return canvas.toDataURL('image/png');
}
