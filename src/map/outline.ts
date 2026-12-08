import type { Geography } from './geography';
import ids from '../data/detailed-outline-ids.json' with { type: 'json' };

type Shape = Geography['features'][number];
let detailed: Record<string, Shape['geometry']> | undefined;
let pending: Promise<void> | undefined;
export const needsDetailedOutline = (feature: Shape) => ids.includes(feature.properties.id);
export function loadOutlineDetail(): Promise<void> {
  pending ??= fetch(new URL('../data/outline-geometries.json', import.meta.url)).then(async response=>{
    if (!response.ok) throw new Error('Could not load detailed country outlines');
    detailed=await response.json() as Record<string,Shape['geometry']>;
  }).catch(error=>{ pending=undefined; throw error; });
  return pending;
}
const cache = new WeakMap<Shape, Shape>();
/** Detailed silhouettes are independent of the lighter live-map boundary dataset. */
export function outlineFeature(feature: Shape): Shape {
  const geometry=detailed?.[feature.properties.id];
  if (!geometry) return feature;
  let result=cache.get(feature);
  if (!result) { result={...feature,geometry}; cache.set(feature,result); }
  return result;
}
