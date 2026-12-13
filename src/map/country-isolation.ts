import type { Geography } from './geography';

/** Keep the complete feature, including detached islands and polygon holes. */
export function isolateCountry(data: Geography, id: string): Geography {
  return { type: 'FeatureCollection', features: data.features.filter(feature => feature.properties.id === id) };
}
