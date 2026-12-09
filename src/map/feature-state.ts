import type { Map as LibreMap } from 'maplibre-gl';
/** Avoid invalidating two GPU sources when only the timer or another country changed. */
export function applyPlaceState(map:Pick<LibreMap,'getFeatureState'|'setFeatureState'>,id:string|number,state:Record<string,string|boolean>) {
  const previous=map.getFeatureState({source:'places',id});
  if(Object.entries(state).every(([key,value])=>previous[key]===value))return false;
  map.setFeatureState({source:'places',id},state);
  map.setFeatureState({source:'small-places',id},state);
  return true;
}
