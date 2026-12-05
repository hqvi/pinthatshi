import type { MultiLineString } from 'geojson';

// Sample the parallels as well as the meridians so the ink follows the sphere.
export function globeGrid(): MultiLineString {
  const coordinates: number[][][] = [];
  for (let lon = -180; lon < 180; lon += 15) {
    coordinates.push(Array.from({length: 85}, (_, i) => [lon, i * 2 - 84]));
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    coordinates.push(Array.from({length: 181}, (_, i) => [i * 2 - 180, lat]));
  }
  return {type: 'MultiLineString', coordinates};
}
