import type { MultiPolygon } from 'geojson';
import type { Geography } from './geography';
import cyprus from '../data/cyprus-unified.json' with { type: 'json' };
import somalia from '../data/somalia-unified.json' with { type: 'json' };
const easy = new WeakMap<Geography, Geography>();
/** Easy combines Cyprus and Somalia; Hard retains the source's separate shapes. */
export function coverageGeography(data: Geography, expanded: boolean): Geography {
  if (expanded) return data;
  const cached = easy.get(data); if (cached) return cached;
  const result: Geography = { ...data, features: data.features.filter(f => !['CYN','SOL'].includes(f.properties.id)).map(f => f.properties.id === 'CYP' ? { ...f, geometry: cyprus as MultiPolygon } : f.properties.id==='SOM'?{...f,geometry:somalia as MultiPolygon}:f) };
  easy.set(data, result); return result;
}
