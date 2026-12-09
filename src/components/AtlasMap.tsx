import { thumbnailVisible } from '../map/thumbnail';
import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { Area } from '../data/areas';
import type { Geography } from '../map/geography';
import { framing, shapeMetrics, fitThumbnailBox } from '../map/geometry';
import { scopeColors } from '../map/palette';

const mercator = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + latitude * Math.PI / 360));
const top = mercator(85), bottom = mercator(-60);
const scale = Math.min(1200 / (2 * Math.PI), 800 / (top - bottom));
const left = (1200 - 2 * Math.PI * scale) / 2;
const inset = (800 - (top - bottom) * scale) / 2;

function viewBox(area: Area, bounds = area.bounds): string {
  const [west, south, east, north] = bounds;
  const x = left + (west + 180) * Math.PI / 180 * scale;
  const y = inset + (top - mercator(north)) * scale;
  const width = (east - west) * Math.PI / 180 * scale;
  const height = (mercator(north) - mercator(south)) * scale;
  return `${x} ${y} ${width} ${height}`;
}

type ShapePath={d:string;bounds:[number,number,number,number]};
const paths = new WeakMap<Geography, Map<string, ShapePath>>();
function geographyPaths(data: Geography) {
  let result = paths.get(data); if (result) return result;
  result = new Map();
  for (const f of data.features) {
    const rings = f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat();
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
    const d=rings.map(ring=>ring.map(([lng,lat],i)=>{const x=left+(lng+180)*Math.PI/180*scale,y=inset+(top-mercator(Math.max(-85,Math.min(85,lat))))*scale;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);return `${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`;}).join('')+'Z').join('');
    result.set(f.properties.id,{d,bounds:[minX,minY,maxX-minX,maxY-minY]});
  }
  paths.set(data, result); return result;
}
export const AtlasMap = memo(function AtlasMap({ area, colorful = false, decorative = false, geography, expanded = true, highlightedId, resolvedIds }: { resolvedIds?: readonly string[]; highlightedId?: string; area: Area; colorful?: boolean; decorative?: boolean; geography?: Geography | null; expanded?: boolean }) {
  const mapId=useId().replaceAll(':','');
  const frame=useRef<SVGSVGElement>(null);
  const [aspect,setAspect]=useState<number>(area.level==='region'?1.45:1.9);
  useEffect(()=>{
    const svg=frame.current;if(!svg)return;
    const measure=()=>{const {width,height}=svg.getBoundingClientRect();if(width&&height)setAspect(current=>Math.abs(current-width/height)<.001?current:width/height);};
    measure();const observer=new ResizeObserver(measure);observer.observe(svg);return()=>observer.disconnect();
  },[!!geography]);
  const context=useMemo(()=>{
    if(!geography)return null;
    const colors=scopeColors(geography,area,expanded),ids=new Set(colors.keys());
    return {colors,ids,bounds:framing(geography,area,ids),shapePaths:geographyPaths(geography)};
  },[geography,area,expanded]);
  const rawBox=viewBox(area,context?.bounds).split(' ').map(Number);
  // Leave breathing room for the Caribbean island chain in narrow phone cards.
  if(area.id==='caribbean'){const margin=Math.max(rawBox[2],rawBox[3])*.1;rawBox[0]-=margin;rawBox[1]-=margin;rawBox[2]+=margin*2;rawBox[3]+=margin*2;}
  const box = fitThumbnailBox(rawBox,aspect).join(' ');
  const art=useMemo(()=>{
    if(!geography||!context)return null;
    const {colors,ids,bounds,shapePaths}=context,viewport=box.split(' ').map(Number);
    const visible=geography.features.filter(f=>thumbnailVisible(shapePaths.get(f.properties.id)!.bounds,viewport,2*Math.PI*scale));
    return {faces:visible.map(f=><path key={f.properties.id} d={shapePaths.get(f.properties.id)!.d} fill={colorful&&(!resolvedIds||resolvedIds.includes(f.properties.id))?colors.get(f.properties.id)??'#c6d0c2':'#ecdfb9'} fillRule="evenodd"/>),borders:visible.map(f=><path key={f.properties.id} d={shapePaths.get(f.properties.id)!.d} fill="none" stroke={f.properties.id===highlightedId?'#387a43':ids.has(f.properties.id)?'#3a2c1d':'#71867f'} strokeWidth={f.properties.id===highlightedId?2:ids.has(f.properties.id)?1:.7} vectorEffect="non-scaling-stroke"/>),aids:visible.filter(f=>ids.has(f.properties.id)&&shapeMetrics(f).size<.04).map(f=>{
      const anchor=shapeMetrics(f).anchor;
      return <circle key={f.properties.id} cx={left+(anchor[0]+180)*Math.PI/180*scale} cy={inset+(top-mercator(anchor[1]))*scale} r={Math.max(.5,(bounds[2]-bounds[0])*Math.PI/180*scale*(area.level==='world'?1.8:3.5)/(area.level==='region'?220:440))} fill={colors.get(f.properties.id)} stroke="#3a2c1d" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>;
    })};
  },[geography,context,box,colorful,resolvedIds,highlightedId,area.level]);
  // Fit the selected geography, but clip only at the physical panel edge.
  // Clipping at the geographic viewBox cuts surrounding countries off inside
  // the SVG's letterboxed margins and leaves empty strips in region cards.
  return <svg ref={frame} className="atlas-map" viewBox={box} preserveAspectRatio="xMidYMid meet" style={{overflow:'hidden'}} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : `${area.name} atlas overview`} aria-hidden={decorative || undefined}>
    {art ? <><defs><g id={`${mapId}-faces`}>{art.faces}</g><g id={`${mapId}-borders`}>{art.borders}{art.aids}</g></defs>{[-1,0,1].map(copy => <use key={copy} href={`#${mapId}-faces`} x={copy*2*Math.PI*scale}/>)}{[-1,0,1].map(copy=><use key={copy} href={`#${mapId}-borders`} x={copy*2*Math.PI*scale}/>)}</> : <rect x={box.split(' ')[0]} y={box.split(' ')[1]} width={box.split(' ')[2]} height={box.split(' ')[3]} fill="#a9c3c9"/>}
  </svg>;
});
