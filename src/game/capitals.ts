import {answer,targetId,type Session} from './session.ts';
import roster from '../data/capitals/capitals.json' with {type:'json'};
import {acceptsAnswer} from './aliases.ts';
/** Capital pins use real city coordinates and a fixed great-circle distance rule. */
export const CAPITAL_DATASET='capitals-2026-12-v1';
export const CAPITAL_PIN_RADIUS_KM=150;
export const CAPITAL_PIN_ATTEMPTS=3;
export const CAPITAL_PIN_RULE='pin-150km-3tries';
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
const answers=new Map(Object.entries(capitals).map(([id,c])=>[id,{id:`capital-${id}`,name:c.name??'',aliases:c.aliases}]));
const unavailableAnswer={id:'capital-unavailable',name:'',aliases:[]};
export function capitalAnswer(id:string){return answers.get(id)??unavailableAnswer;}
export function acceptsCapitalAnswer(id:string,text:string){return !!capitalFor(id)?.name&&acceptsAnswer(capitalAnswer(id),text);}

export function scoreCapitalPin(session:Session,pin:CityPosition){
 if(session.status!=='playing')return null;
 const id=targetId(session),city=capitalFor(id);if(!city?.coordinates)return null;
 const distance=capitalDistanceKm(pin,city.coordinates as [number,number]),correct=distance<=CAPITAL_PIN_RADIUS_KM;
 const missed={...session,mistakes:session.mistakes+1};
 const revealed=!correct&&missed.mistakes>=CAPITAL_PIN_ATTEMPTS;
 return {distance,correct,revealed,round:correct?answer(session,id,false,city.coordinates as [number,number]):revealed?answer(missed,id,true,city.coordinates as [number,number]):missed};
}

export function resolvedCapitalPoints(ids:readonly string[]){return {type:'FeatureCollection' as const,features:[...new Set(ids)].flatMap(id=>{const c=capitalFor(id);return c?.name&&c.coordinates?[{type:'Feature' as const,geometry:{type:'Point' as const,coordinates:c.coordinates},properties:{id,name:c.name}}]:[];})};}
