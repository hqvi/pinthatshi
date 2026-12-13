import type { Area } from '../data/areas';
import type { Geography, Place } from './geography';
import { framing, shapeMetrics } from './geometry';
import { palette } from './palette';

const urls = import.meta.glob('../data/subdivisions/*/*.geojson', { query: '?url', import: 'default' });
const cache = new Map<string, Promise<Geography>>();
export function loadSubdivisionGeography(country: string, level: string): Promise<Geography> {
  const key = `${country}/${level}`;
  let pending = cache.get(key);
  if (!pending) {
    const load = urls[`../data/subdivisions/${key}.geojson`];
    if (!load) return Promise.reject(new Error('This subdivision level is unavailable'));
    pending = load().then(url => fetch(url as string)).then(async response => {
      if (!response.ok) throw new Error('Could not load subdivision geography');
      const raw = await response.json() as { features: { geometry: Geography['features'][number]['geometry']; properties: { id: string; name: string; aliases: string[]; kind: string; playable?: boolean } }[] };
      return { type: 'FeatureCollection' as const, features: raw.features.map((feature, index) => {
        const p = feature.properties, id = `SUB-${country}-${level}-${p.id}`;
        const place: Place = { id, name: p.name, aliases: p.aliases, kind: p.playable === false ? 'area' : 'country', parent: '', sourceType: p.kind, continent: country, region: 'all', longitude: 0, latitude: 0, color: palette[index % palette.length] };
        const result = { type: 'Feature' as const, id, geometry: feature.geometry, properties: place };
        const [longitude, latitude] = shapeMetrics(result).anchor;
        return { ...result, properties: { ...place, longitude, latitude } };
      }) };
    }).catch(error => { cache.delete(key); throw error; });
    cache.set(key, pending);
    if (cache.size > 2) cache.delete(cache.keys().next().value!);
  }
  return pending;
}

export function subdivisionAreas(data: Geography, info: NonNullable<Area['subdivision']>): Area[] {
  const points = data.features.map(feature => shapeMetrics(feature).bounds);
  const bounds = [Math.min(...points.map(b => b[0])), Math.min(...points.map(b => b[1])), Math.max(...points.map(b => b[2])), Math.max(...points.map(b => b[3]))] as const;
  const area: Area = { id: `subdivisions:${info.country}:${info.version}:${info.level}:all`, name: `All ${info.name}`, level: 'region', subject: 'subdivisions', subdivision: info, bounds, ids: data.features.filter(feature => feature.properties.kind === 'country').map(feature => feature.properties.id) };
  return [{ ...area, bounds: framing(data, area, new Set(area.ids)) }];
}
