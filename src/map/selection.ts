import type { Map as LibreMap } from 'maplibre-gl';
import { aidOpacity, shapeMetrics, type PlaceShape } from './geometry.ts';

/** Hit-test marker centers directly: faint/culling GPU layers must not decide
 * whether a tiny territory is selectable. Found markers never steal a click. */
export function pickSmallPlace(map: Pick<LibreMap,'project'|'getCenter'|'getZoom'> & Partial<Pick<LibreMap,'unproject'>>, features: readonly PlaceShape[], point: {x:number;y:number}, answered: readonly string[] = [], coarse = false) {
  const radius=coarse?26:18, zoom=map.getZoom(), center=map.getCenter().lng;
  let closest: PlaceShape | undefined, distance=Infinity;
  for(const feature of features){
    if(answered.includes(feature.properties.id))continue;
    const metrics=shapeMetrics(feature);
    if(aidOpacity(metrics.selectionSize,zoom,true)<=.15)continue;
    const anchor=map.project([metrics.anchor[0]+Math.round((center-metrics.anchor[0])/360)*360,metrics.anchor[1]]);
    const visible = map.unproject?.(anchor);
    if (visible && (Math.abs(visible.lat-metrics.anchor[1]) > .1 || Math.abs(((visible.lng-metrics.anchor[0]+540)%360)-180) > .1)) continue;
    const d=Math.hypot(anchor.x-point.x,anchor.y-point.y);
    if(d<=radius && d<distance){closest=feature;distance=d;}
  }
  return closest?.properties ?? null;
}
