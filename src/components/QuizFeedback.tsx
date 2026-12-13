import { useEffect, useRef, useState } from 'react';
import type { Geography } from '../map/geography';
import { mercatorY } from '../map/cartography';
import { shapeMetrics } from '../map/geometry';
import { playSound } from '../game/sound';
import { outlineFeature, needsDetailedOutline, loadOutlineDetail } from '../map/outline';

export function CountrySilhouette({ feature, marker }: { marker?:string;feature: Geography['features'][number] }) {
  const [, refresh] = useState(0);
  const [failed,setFailed] = useState(false);
  useEffect(()=>{
    let active=true;
    if (needsDetailedOutline(feature)) void loadOutlineDetail().then(()=>{if(active)refresh(n=>n+1);}).catch(()=>{if(active)setFailed(true);});
    return()=>{active=false;};
  },[feature.properties.id]);
  const waiting=needsDetailedOutline(feature)&&outlineFeature(feature)===feature&&!failed;
  feature = outlineFeature(feature);
  const [w,s,e,n] = shapeMetrics(feature).bounds;
  const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const width = Math.max(.001, e-w), height = Math.max(.001, (mercatorY(s)-mercatorY(n))*360);
  const padding = Math.max(width, height)*.06;
  const path = polygons.flatMap(p => p.map(ring => ring.map(([lng,lat], i) => `${i ? 'L':'M'}${lng + Math.round(((w+e)/2-lng)/360)*360},${mercatorY(lat)*360}`).join('')+'Z')).join('');
  const anchor=shapeMetrics(feature).anchor, markerSize=Math.max(width,height)*.28;
  if (waiting) return <svg className="hint-silhouette" role="img" aria-label="Loading detailed country outline" aria-busy="true"/>;
  return <svg className="hint-silhouette" viewBox={`${w-padding} ${mercatorY(n)*360-padding} ${width+padding*2} ${height+padding*2}`} role="img" aria-label={`Shape hint for this ${(feature.properties.id.startsWith('PH-')||feature.properties.id.startsWith('SUB-')) ? feature.properties.sourceType : 'country'}`}><path d={path} fill={feature.properties.color} stroke="#2b2118" strokeWidth="1" vectorEffect="non-scaling-stroke" fillRule="evenodd"/>{marker?<image href={marker} x={anchor[0]-markerSize/2} y={mercatorY(anchor[1])*360-markerSize/3} width={markerSize} height={markerSize} style={{imageRendering:'pixelated'}}/>:null}</svg>;
}
export function StreakBanner({ count, animated = true }: { count: number; animated?: boolean }) {
  const [visible, setVisible] = useState(false), previous = useRef(0);
  useEffect(() => {
    if (count && count !== previous.current) { setVisible(true); playSound('milestone', count); }
    previous.current = count;
    const timer = window.setTimeout(() => setVisible(false), 2600);
    return () => clearTimeout(timer);
  }, [count]);
  if (!visible || !count) return null;
  const text = count === 3 ? 'Three' : count === 5 ? 'Five' : count === 10 ? 'Ten' : count;
  return <><div className={`streak-event${count >= 10 ? ' streak-gold' : ''}${animated ? '' : ' streak-static'}`} role="status"><span>{text} in a row</span></div>{animated ? <div className="screen-confetti" aria-hidden="true">{Array.from({length:48},(_,i)=><i key={`${count}-${i}`} style={{left:`${(i*37)%100}%`,backgroundColor:['#c0362d','#ffb81c','#00a99d','#4f7cff'][i%4],animationDelay:`${i%9*45}ms`,animationDuration:`${1800+i%5*100}ms`}}/>)}</div>:null}</>;
}
