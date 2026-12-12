import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';

export type IslandGroup = 'All' | 'Luzon' | 'Visayas' | 'Mindanao';
export type DivisionLevel = 'regions' | 'provinces';
export type DivisionProperties = { id: string; name: string; regionId: string; kind: 'region' | 'province' | 'context'; islandGroup: Exclude<IslandGroup, 'All'> };
export type Division = Feature<Polygon | MultiPolygon, DivisionProperties>;
export type DivisionCollection = FeatureCollection<Polygon | MultiPolygon, DivisionProperties>;
export type PhilippinesPack = { regions: DivisionCollection; provinces: DivisionCollection; context: DivisionCollection };
const urls = {
  regions: new URL('../data/philippines/regions.json', import.meta.url),
  provinces: new URL('../data/philippines/provinces.json', import.meta.url),
  context: new URL('../data/philippines/context.json', import.meta.url),
};
const pendingLevels = new Map<keyof typeof urls,Promise<DivisionCollection>>();
export function loadPhilippinesLevel(level:keyof typeof urls):Promise<DivisionCollection>{
 let pending=pendingLevels.get(level);
 if(!pending){pending=fetch(urls[level]).then(async response=>{if(!response.ok)throw new Error('Could not load the Philippines map');return response.json() as Promise<DivisionCollection>;}).catch(error=>{pendingLevels.delete(level);throw error;});pendingLevels.set(level,pending);}
 return pending;
}
let pending: Promise<PhilippinesPack> | undefined;
export function loadPhilippines(): Promise<PhilippinesPack> {
 pending ??= Promise.all([loadPhilippinesLevel('regions'),loadPhilippinesLevel('provinces'),loadPhilippinesLevel('context')]).then(([regions,provinces,context])=>({regions,provinces,context})).catch(error=>{pending=undefined;throw error;});
 return pending;
}
export function inIslandGroup(feature: Division, group: IslandGroup) {
  return group === 'All' || feature.properties.islandGroup === group;
}
/** Extent from all islands; never use a centroid to frame an archipelago. */
export function divisionBounds(features: readonly Division[]): [[number, number], [number, number]] {
  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
  for (const f of features) {
    const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const polygon of polygons) for (const ring of polygon) for (const [lng, lat] of ring) {
      west = Math.min(west, lng); east = Math.max(east, lng); south = Math.min(south, lat); north = Math.max(north, lat);
    }
  }
  if (![west, south, east, north].every(Number.isFinite)) throw new Error('Cannot frame an empty division set');
  return [[west, south], [east, north]];
}

let detailMask: Promise<MultiPolygon> | undefined;
export function loadPhilippinesDetailMask() {
 return detailMask ??= fetch(new URL('../data/philippines/detail-mask.json',import.meta.url)).then(async r=>{if(!r.ok)throw new Error('Could not load detail mask');return r.json() as Promise<MultiPolygon>;}).catch(error=>{detailMask=undefined;throw error;});
}
