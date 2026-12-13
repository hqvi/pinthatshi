import type { Area } from '../data/areas';
import { loadGeography, loadCoastlines } from './geography';
import { countryCoastlines } from './coast-relief';
import { isolateCountry } from './country-isolation';
export function loadAreaGeography(area:Area,expanded:boolean){
 if(area.subject==='subdivisions'&&area.subdivision)return import('./subdivision-game').then(m=>m.loadSubdivisionGeography(area.subdivision!.country,area.subdivision!.level));
 if(area.isolatedCountry)return loadGeography(true).then(data=>isolateCountry(data,area.isolatedCountry!));
 return area.subject==='capitals'?import('./capitals-geography').then(m=>m.loadCapitalsGeography(expanded)):area.subject==='philippines'?import('./philippines-game').then(m=>m.loadPhilippinesGeography(area.divisionLevel??'regions')):area.subject==='flags'?import('./flags-geography').then(m=>m.loadFlagsGeography(expanded)):loadGeography(expanded);
}
export function loadAreaCoastlines(area:Area){
 if(area.subject==='subdivisions')return loadAreaGeography(area,false).then(countryCoastlines);
 if(area.isolatedCountry)return loadGeography(true).then(data=>({type:'FeatureCollection' as const,features:countryCoastlines(data).features.filter(feature=>feature.properties.id===area.isolatedCountry)}));
 return area.subject==='philippines'?import('./philippines-game').then(m=>m.loadPhilippinesGeography('regions')).then(countryCoastlines):loadCoastlines();
}
