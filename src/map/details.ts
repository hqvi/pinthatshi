import type { MultiPolygon } from 'geojson';
import type { Map as LibreMap } from 'maplibre-gl';
// Optional detail source. The local quiz geometry remains available if tiles fail.
export function addMapDetails(map: LibreMap, clip?: MultiPolygon) {
  const add=()=>{
  if(map.getZoom()<5||map.getSource('openfreemap'))return;
  map.off('zoomend',add);
  const filter = clip ? {filter: ['within',clip] as import('maplibre-gl').ExpressionSpecification} : {};
  map.addSource('openfreemap', { type: 'vector', url: 'https://tiles.openfreemap.org/planet' });
  map.addLayer({ id: 'detail-water', type: 'fill', source: 'openfreemap', ...filter, 'source-layer': 'water', minzoom: 5, paint: { 'fill-color': '#a9c3c9' } }, 'boundaries');
  map.addLayer({ id: 'detail-water-waves', type: 'fill', source: 'openfreemap', ...filter, 'source-layer': 'water', minzoom: 5, paint: { 'fill-pattern': 'atlas-wave', 'fill-opacity': .8 } }, 'boundaries');
  map.addLayer({ id: 'detail-rivers', type: 'line', source: 'openfreemap', ...filter, 'source-layer': 'waterway', minzoom: 5, paint: { 'line-color': '#a9c3c9', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, .5, 10, 1.5] } }, 'boundaries');
  map.addLayer({ id: 'detail-roads', type: 'line', source: 'openfreemap', ...filter, 'source-layer': 'transportation', minzoom: 7, paint: { 'line-color': '#b9a67e', 'line-opacity': .45, 'line-width': ['interpolate', ['linear'], ['zoom'], 7, .35, 12, 1.4] } }, 'boundaries');
  };
  map.on('zoomend',add);add();
}
