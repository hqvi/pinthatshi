import { geoArea } from 'd3-geo';
import type { Geography } from './geography';

const normalized = new WeakMap<Geography, Geography>();
export function sphericalData(data: Geography): Geography {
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

