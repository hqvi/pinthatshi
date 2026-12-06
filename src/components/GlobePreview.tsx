import { memo, useMemo } from 'react';
import { geoArea, geoGraticule, geoOrthographic, geoPath } from 'd3-geo';
import type { Area } from '../data/areas';
import { inScope, type Geography } from '../map/geography';
import { scopeColors } from '../map/palette';

const normalized = new WeakMap<Geography, Geography>();
const grid = geoGraticule().step([15, 15])();
function sphericalData(data: Geography): Geography {
  const cached = normalized.get(data);
  if (cached) return cached;
  // D3's spherical ring convention is opposite to RFC 7946 exterior rings.
  // Correct each face once, so a small island never becomes the whole sphere.
  const result: Geography = { ...data, features: data.features.map(feature => {
    if (geoArea(feature) <= Math.PI * 2) return feature;
    const coordinates = feature.geometry.type === 'Polygon'
      ? feature.geometry.coordinates.map(ring => [...ring].reverse())
      : feature.geometry.coordinates.map(polygon => polygon.map(ring => [...ring].reverse()));
    return { ...feature, geometry: { ...feature.geometry, coordinates } } as Geography['features'][number];
  }) };
  normalized.set(data, result);
  return result;
}

/** A real spherical projection, shared by all lightweight atlas thumbnails. */
export const GlobePreview = memo(function GlobePreview({ geography, area, expanded, colorful, decorative }: { geography: Geography; area: Area; expanded: boolean; colorful: boolean; decorative: boolean }) {
  const art = useMemo(() => {
    const data = sphericalData(geography);
    const colors = scopeColors(data, area, expanded);
    const [west, south, east, north] = area.bounds;
    const center = area.level === 'world' ? [10, 15] : [(west + east) / 2, (south + north) / 2];
    const projection = geoOrthographic().rotate([-center[0], -center[1]]).translate([150, 100]).scale(94).precision(.4);
    if (area.level !== 'world') {
      projection.fitExtent([[14, 12], [286, 188]], { ...data, features: data.features.filter(feature => inScope(feature.properties, area, expanded)) });
      projection.scale(Math.min(projection.scale(), 650));
    }
    const path = geoPath(projection);
    return { sphere: path({ type: 'Sphere' }) ?? '', grid: path(grid) ?? '', faces: data.features.map(feature => ({ id: feature.properties.id, path: path(feature) ?? '', fill: colorful ? colors.get(feature.properties.id) ?? '#b8c8c4' : inScope(feature.properties, area, expanded) ? '#ecdfb9' : '#b8c8c4' })) };
  }, [geography, area, expanded, colorful]);
  return <svg className="atlas-map globe-preview" viewBox="0 0 300 200" role={decorative ? undefined : 'img'} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : `${area.name} globe overview`}>
    <path d={art.sphere} fill="#a9c3c9" stroke="#3a2c1d" strokeWidth=".7" />
    <path d={art.grid} fill="none" stroke="#50696c" strokeWidth=".4" opacity=".35" />
    {art.faces.map(face => <path key={face.id} d={face.path} fill={face.fill} stroke="#3a2c1d" strokeWidth=".5" strokeLinejoin="round" />)}
  </svg>;
});
