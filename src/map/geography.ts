import type { FeatureCollection, MultiPolygon, Polygon, LineString } from 'geojson';
import { coverageGeography } from './coverage';
import { countryName } from './names';
import coastUrl from '../assets/coastlines.geojson?url';
import geographyUrl from '../assets/places.geojson?url';

export type Place = { capital?: {name:string;aliases:string[];coordinates:[number,number];note:string}; flagDesign?: string; aliases?: readonly string[]; id: string; name: string; kind: 'country' | 'area'; parent: string; sourceType: string; continent: string; region: string; longitude: number; latitude: number; color: string };
export type Geography = FeatureCollection<Polygon | MultiPolygon, Place>;
let pending: Promise<Geography> | undefined;
export function loadGeography(expanded = true): Promise<Geography> {
  pending ??= fetch(geographyUrl).then(async response => {
    if (!response.ok) throw new Error('Could not load atlas geography');
    const data = await response.json() as Geography;
    for (const feature of data.features) {
      feature.properties.name = countryName(feature.properties.id, feature.properties.name);
      if (feature.properties.id === 'ISR') feature.properties.kind = 'country';
      if (feature.properties.id === 'CYN') feature.properties.kind = 'area';
    }
    return data;
  }).catch(error => { pending = undefined; throw error; });
  return pending.then(data => coverageGeography(data, expanded));
}

export { inScope, normalizeAnswer } from './scope';

let coastPending: Promise<FeatureCollection<LineString>> | undefined;
export function loadCoastlines(): Promise<FeatureCollection<LineString>> {
  coastPending ??= fetch(coastUrl).then(async response => {
    if (!response.ok) throw new Error('Could not load coastline');
    return await response.json() as FeatureCollection<LineString>;
  }).catch(error => { coastPending = undefined; throw error; });
  return coastPending;
}
