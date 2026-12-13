import type { Area } from '../data/areas';
import { loadGeography, loadCoastlines } from './geography';
import { countryCoastlines } from './coast-relief';
export function loadAreaGeography(area:Area,expanded:boolean){
 return area.subject==='capitals'?import('./capitals-geography').then(m=>m.loadCapitalsGeography(expanded)):area.subject==='philippines'?import('./philippines-game').then(m=>m.loadPhilippinesGeography(area.divisionLevel??'regions')):area.subject==='flags'?import('./flags-geography').then(m=>m.loadFlagsGeography(expanded)):loadGeography(expanded);
}
export function loadAreaCoastlines(area:Area){
 return area.subject==='philippines'?import('./philippines-game').then(m=>m.loadPhilippinesGeography('regions')).then(countryCoastlines):loadCoastlines();
}
