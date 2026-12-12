import type { Area } from '../data/areas';
import type { Geography } from './geography';
import { loadGeography } from './geography';
import { inScope } from './scope';
import { FLAG_DATASET,flagAsset } from '../game/flags';
const cached=new Map<boolean,Promise<Geography>>();
export function loadFlagsGeography(expanded:boolean):Promise<Geography>{let pending=cached.get(expanded);if(!pending){pending=loadGeography(expanded).then(data=>({...data,features:data.features.map(f=>({...f,properties:{...f.properties,flagDesign:flagAsset(f.properties.id)??undefined}}))})).catch(error=>{cached.delete(expanded);throw error;});cached.set(expanded,pending);}return pending;}
export function flagArea(base:Area,data:Geography,mode:'map'|'name'|'match',expanded:boolean):Area{return {...base,id:`${FLAG_DATASET}:${mode}:${base.id}`,subject:'flags',flagMode:mode,ids:data.features.filter(f=>inScope(f.properties,base,expanded)&&flagAsset(f.properties.id)).map(f=>f.properties.id)};}
