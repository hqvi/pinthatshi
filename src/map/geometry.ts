import type { Geography } from './geography';
import type { Area, Bounds } from '../data/areas';
import { longitudeInterval, normalizeLongitude } from './grid.ts';

export type PlaceShape = Geography['features'][number];
const cache = new WeakMap<object, { anchor: [number, number]; bounds: Bounds; size: number; selectionSize: number }>();
const my = (lat: number) => (1 - Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * Math.PI / 360)) / Math.PI) / 2;
export function pointInRing(point: readonly number[], ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > point[1]) !== (b[1] > point[1]) && point[0] < (b[0] - a[0]) * (point[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
export function containsPoint(feature: PlaceShape, point: readonly number[]): boolean {
  const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  return polygons.some(p => pointInRing(point, p[0]) && !p.slice(1).some(r => pointInRing(point, r)));
}
export function shapeMetrics(feature: PlaceShape) {
  const saved = cache.get(feature.geometry); if (saved) return saved;
  const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const rings = polygons.map(p => p[0]);
  const area = (ring: number[][]) => Math.abs(ring.reduce((n, p, i) => { const q = ring[(i + 1) % ring.length]; return n + p[0] * q[1] - q[0] * p[1]; }, 0));
  const largest = rings.reduce((best, ring) => area(ring) > area(best) ? ring : best, rings[0]);
  const vertices = rings.flat();
  const [west, east] = longitudeInterval(vertices.map(p => p[0]));
  const south = vertices.reduce((n,p) => Math.min(n,p[1]),Infinity), north = vertices.reduce((n,p) => Math.max(n,p[1]),-Infinity);
  const [lw, le] = longitudeInterval(largest.map(p => p[0]));
  const ls = largest.reduce((n,p) => Math.min(n,p[1]),Infinity), ln = largest.reduce((n,p) => Math.max(n,p[1]),-Infinity);
  let anchor: [number, number] = [feature.properties.longitude, feature.properties.latitude];
  if (!containsPoint(feature, anchor)) {
    let distance = Infinity; anchor = [largest[0][0], largest[0][1]];
    for (let i = 1; i < 20; i++) for (let j = 1; j < 20; j++) {
      const point: [number, number] = [normalizeLongitude(lw + (le - lw) * i / 20), ls + (ln - ls) * j / 20];
      const d = (i - 10) ** 2 + (j - 10) ** 2;
      if (d < distance && containsPoint(feature, point)) { anchor = point; distance = d; }
    }
  }
  const result = { anchor, bounds: [west, south, east, north] as Bounds, size: 512 * Math.max((le - lw) / 360, Math.abs(my(ln) - my(ls))), selectionSize: 512 * Math.min((le-lw)/360,Math.abs(my(ln)-my(ls))) };
  cache.set(feature.geometry, result); return result;
}
export function aidOpacity(sizeAtZoom0: number, zoom: number, easy = false) {
  if (easy) return Math.max(0,Math.min(1,(36-sizeAtZoom0*2**zoom)/18));
  return Math.max(0, Math.min(1, (24 - sizeAtZoom0 * 2 ** zoom) / 12)) * Math.max(0, Math.min(1, (12 - zoom) / .75));
}

export function fitThumbnailBox(box: readonly number[], aspect: number): [number,number,number,number] {
  const [x,y,width,height]=box;
  if (!Number.isFinite(aspect) || aspect<=0) return [x,y,width,height];
  if (width/height<aspect) { const fitted=height*aspect;return [x-(fitted-width)/2,y,fitted,height]; }
  const fitted=width/aspect;return [x,y-(fitted-height)/2,width,fitted];
}
export function framing(data: Geography, area: Area, ids: ReadonlySet<string>): Bounds {
  if (area.level === 'world') return [-180, -60, 180, 85];
  const members = data.features.filter(f => ids.has(f.properties.id));
  if (!members.length) return area.bounds;
  const [west,south,east,north] = area.bounds;
  const local = (p: readonly number[]) => {
    const lon = p[0] + Math.round(((west+east)/2-p[0])/360)*360;
    return lon >= west && lon <= east && p[1] >= south && p[1] <= north;
  };
  const points = members.flatMap(f => {
    const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    // Fit full selected countries, including coastlines beyond the nominal
    // region box (for example Iran in Southern Asia and Sudan in North Africa).
    // Russia spans Europe and Asia; its European cards retain a local crop.
    const vertices=polygons.flatMap(p => p[0]);
    return f.properties.id === 'RUS' && !area.isolatedCountry ? [...vertices.filter(local), ...[shapeMetrics(f).anchor].filter(local)] : vertices;
  });
  if (!points.length) return area.bounds;
  const [w,e] = longitudeInterval(points.map(p => p[0]));
  const s = points.reduce((n,p) => Math.min(n,p[1]),Infinity), n = points.reduce((n,p) => Math.max(n,p[1]),-Infinity);
  const margin=area.subject==='philippines'?.25:2;
  return [w-margin,Math.max(-85,s-margin),e+margin,Math.min(85,n+margin)];
}
