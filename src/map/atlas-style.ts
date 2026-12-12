import type { Map as LibreMap, FillLayerSpecification, LineLayerSpecification } from 'maplibre-gl';
import { oceanWaves } from './cartography';
import { waterTile } from './waves';

/** The existing Learn Countries cartography, shared by every atlas surface. */
export function addAtlasWater(map: LibreMap) {
  map.addImage('atlas-wave', waterTile());
  map.addLayer(oceanWaves());
  map.addLayer({ id: 'sea-waves', type: 'background', paint: { 'background-pattern': 'atlas-wave', 'background-opacity': .65 } });
}
export function atlasShoreLayers(source: string): LineLayerSpecification[] {
  return ([['shallows',20,'#b7ced1'],['waterline',13,'#a9c3c9'],['coastal-rim',7,'#c7dad9']] as const).map(([id,width,color]) => ({ id, type:'line', source, paint:{'line-color':color,'line-width':width}, layout:{'line-join':'round'} }));
}
export function atlasBoundaryLayer(source: string): LineLayerSpecification {
  return { id:'boundaries',type:'line',source,paint:{'line-color':'#3a2c1d','line-width':1.25,'line-opacity':.78,'line-dasharray':[4,1.6,1,1.6]},layout:{'line-join':'round'} };
}
export function atlasCoastInk(source: string): LineLayerSpecification {
  return {id:'coast-ink',type:'line',source,paint:{'line-color':'#3a2c1d','line-width':['interpolate',['linear'],['zoom'],1,1.2,6,1.5,12,2.2]}};
}
export function atlasHoverWash(source: string): FillLayerSpecification {
  return {id:'hover-wash',type:'fill',source,paint:{'fill-color':'#fffaf0','fill-opacity':['case',['boolean',['feature-state','hover'],false],.38,0]}};
}
export function atlasSelectionBorder(source: string): LineLayerSpecification {
  return {id:'selection-border',type:'line',source,paint:{
    'line-color':['case',['boolean',['feature-state','wrong'],false],'#c0362d',['boolean',['feature-state','highlighted'],false],'#387a43','#2b2118'],
    'line-width':['case',['boolean',['feature-state','highlighted'],false],3,['boolean',['feature-state','hint'],false],3,['case',['boolean',['feature-state','hover'],false],3,1.6]],
    'line-opacity':['case',['any',['boolean',['feature-state','highlighted'],false],['boolean',['feature-state','selected'],false],['boolean',['feature-state','keyboard'],false],['boolean',['feature-state','hint'],false],['boolean',['feature-state','hover'],false],['boolean',['feature-state','wrong'],false]],1,0],
  }};
}
