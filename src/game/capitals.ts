import roster from '../data/capitals/capitals.json' with {type:'json'};
import {acceptsAnswer} from './aliases.ts';
/** Capital pins use real city coordinates and a fixed great-circle distance rule. */
export const CAPITAL_DATASET='capitals-2026-12-v1';
export const CAPITAL_PIN_RADIUS_KM=50;
export type CityPosition=readonly [longitude:number,latitude:number];
function valid(position:CityPosition){return Number.isFinite(position[0])&&Number.isFinite(position[1])&&Math.abs(position[1])<=90;}
export function capitalDistanceKm(a:CityPosition,b:CityPosition){
 if(!valid(a)||!valid(b))throw new RangeError('Invalid city coordinates');
 const radians=Math.PI/180,latitude=(b[1]-a[1])*radians,longitude=((b[0]-a[0]+180)%360+360)%360-180;
 const h=Math.sin(latitude/2)**2+Math.cos(a[1]*radians)*Math.cos(b[1]*radians)*Math.sin(longitude*radians/2)**2;
 return 6371.0088*2*Math.asin(Math.sqrt(Math.max(0,Math.min(1,h))));
}
export function acceptsCapitalPin(pin:CityPosition,city:CityPosition){return capitalDistanceKm(pin,city)<=CAPITAL_PIN_RADIUS_KM;}

export type Capital={name:string|null;aliases:string[];coordinates:number[]|null;note:string;source:string|null};
const capitals:Record<string,Capital>=roster;
export function capitalFor(id:string){return capitals[id];}
export function capitalAnswer(id:string){const c=capitalFor(id);return {id:`capital-${id}`,name:c?.name??'',aliases:c?.aliases??[]};}
export function acceptsCapitalAnswer(id:string,text:string){return !!capitalFor(id)?.name&&acceptsAnswer(capitalAnswer(id),text);}
