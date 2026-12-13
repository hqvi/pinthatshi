import type { Area } from '../data/areas';
import type { Geography } from './geography';
import { divisionBounds, loadPhilippinesLevel, type Division, type DivisionLevel } from './philippines.ts';
import { palette } from './palette.ts';
import { PHILIPPINES_DATASET } from '../game/subject-storage.ts';

const cache = new Map<DivisionLevel,Promise<Geography>>();
const regionNames: Record<string,string> = {'0100000000':'Ilocos Region','0200000000':'Cagayan Valley','0300000000':'Central Luzon','0400000000':'CALABARZON','0500000000':'Bicol Region','0600000000':'Western Visayas','0700000000':'Central Visayas','0800000000':'Eastern Visayas','0900000000':'Zamboanga Peninsula','1000000000':'Northern Mindanao','1100000000':'Davao Region','1200000000':'SOCCSKSARGEN','1300000000':'National Capital Region','1400000000':'Cordillera Administrative Region','1600000000':'Caraga','1700000000':'MIMAROPA','1800000000':'Negros Island Region','1900000000':'Bangsamoro Autonomous Region in Muslim Mindanao'};
export function divisionPlace(f: Division, index: number): Geography['features'][number] {
  const p=f.properties, [[w,s],[e,n]]=divisionBounds([f]);
  const isRegion=p.kind==='region', name=isRegion?regionNames[p.id]??p.name:p.name;
  const alias=[p.name];
  if(isRegion){const acronym=p.name.match(/\(([^)]+)\)$/)?.[1];if(acronym)alias.push(acronym);const roman=p.name.match(/^Region ([IVX]+(?:-A)?)/)?.[1];if(roman)alias.push(`Region ${roman}`,roman);}
  return {type:'Feature',id:`PH-${isRegion?'R':p.kind==='province'?'P':'C'}-${p.id}`,geometry:f.geometry,properties:{id:`PH-${isRegion?'R':p.kind==='province'?'P':'C'}-${p.id}`,name,kind:p.kind==='context'?'area':'country',parent:'',sourceType:p.kind,continent:'Philippines',region:p.islandGroup,longitude:(w+e)/2,latitude:(s+n)/2,color:palette[index%palette.length],aliases:alias}};
}
export function loadPhilippinesGeography(level:DivisionLevel):Promise<Geography>{
 let pending=cache.get(level);
 if(!pending){pending=Promise.all([loadPhilippinesLevel(level),level==='provinces'?loadPhilippinesLevel('context'):Promise.resolve({features:[]})]).then(([divisions,context])=>({type:'FeatureCollection' as const,features:[...divisions.features,...context.features].map(divisionPlace)})).catch(error=>{cache.delete(level);throw error;});cache.set(level,pending);}
 return pending;
}
export function philippinesAreas(data:Geography,level:DivisionLevel):Area[]{
 return ['All Philippines','Luzon','Visayas','Mindanao'].map((name,index)=>{
  const features=data.features.filter(f=>f.properties.kind==='country'&&(!index||f.properties.region===name));
  const [[w,s],[e,n]]=divisionBounds(features as unknown as Division[]);
  return {id:`${PHILIPPINES_DATASET}:${level}:${index?name.toLowerCase():'all'}`,name,bounds:[w,s,e,n],level:'region',subject:'philippines',divisionLevel:level,ids:features.map(f=>f.properties.id)};
 });
}
export function areaNoun(area:Area){return area.subdivision?.noun??(area.subject==='capitals'?'capital':area.subject==='philippines'?(area.divisionLevel==='regions'?'region':'province'):'country');}
export function modeName(variant:string,area:Area){if(area.subject==='capitals')return area.capitalMode==='country'?'Find its Country':area.capitalMode==='pin'?'Pin the Capital':area.capitalMode==='all'?'Name All Capitals':'Name the Capital';if(area.subject==='flags')return area.flagMode==='map'?'Map the Flag':area.flagMode==='match'?'Match the Flag':'Name the Flag';const noun=areaNoun(area);if(area.subdivision)return variant==='find'?`Find ${area.subdivision.plural[0].toUpperCase()+area.subdivision.plural.slice(1)}`:variant==='highlight'?`Name the Highlighted ${noun}`:variant==='outline'?'Name the Outline':'Name All';return variant==='find'?`Find ${noun==='country'?'Countries':noun==='region'?'Regions':'Provinces'}`:variant==='highlight'?`Name the Highlighted ${noun[0].toUpperCase()+noun.slice(1)}`:variant==='outline'?'Name the Outline':'Name All';}
export function areaPlural(area:Area){const noun=areaNoun(area);return area.subdivision?.plural??(noun==='country'?'countries':`${noun}s`);}
