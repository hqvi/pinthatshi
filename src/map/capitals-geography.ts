import type {Area} from '../data/areas';
import type {Geography} from './geography';
import {inScope} from './scope.ts';
import {capitalFor,CAPITAL_DATASET,CAPITAL_PIN_RULE} from '../game/capitals.ts';
const cached=new Map<boolean,Promise<Geography>>();
export function loadCapitalsGeography(expanded:boolean):Promise<Geography>{let pending=cached.get(expanded);if(!pending){pending=import('./geography').then(m=>m.loadGeography(expanded)).then(data=>({...data,features:data.features.map(f=>{const c=capitalFor(f.properties.id);return {...f,properties:{...f.properties,capital:c?.name&&c.coordinates?{name:c.name,aliases:c.aliases,coordinates:c.coordinates as [number,number],note:c.note}:undefined}};})})).catch(error=>{cached.delete(expanded);throw error;});cached.set(expanded,pending);}return pending;}
export function capitalArea(base:Area,data:Geography,mode:NonNullable<Area['capitalMode']>,expanded:boolean):Area{return {...base,id:`${CAPITAL_DATASET}:${mode==='pin'?CAPITAL_PIN_RULE:mode}:${base.id}`,subject:'capitals',capitalMode:mode,ids:data.features.filter(f=>inScope(f.properties,base,expanded)&&!!f.properties.capital).map(f=>f.properties.id)};}
