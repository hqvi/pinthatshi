import associations from '../data/flags/associations.json' with { type: 'json' };
import { similarFlags } from './flag-similarity.ts';
import {answer,targetId,type Session} from './session.ts';
const roster:Record<string,{asset:string|null;design:string|null;note:string}>=associations;
export const FLAG_DATASET='flags-2026-12-v1';
export function flagAsset(id:string){return roster[id]?.asset??null;}
export function flagUrl(id:string){const asset=flagAsset(id);return asset?`/flags/${asset}.svg`:undefined;}
export function sameFlag(a:string,b:string){const design=roster[a]?.design;return !!design&&design===roster[b]?.design;}
export function flagNote(id:string){return roster[id]?.note??'No verified flag association.';}
/** Stable hard choices for a prompt: prioritizes visually similar flags without equivalent designs. */
export function flagChoices(target:string,pool:readonly string[],seed=0):string[]{
 const family=(id:string)=>['IDN','MCO'].includes(id)?'red-white':['ROU','TCD'].includes(id)?'blue-yellow-red':roster[id]?.design;
 const poolSet=new Set(pool);
 const used=new Set([family(target)]),choices=[target];
 const hash=(s:string)=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,seed+197);
 const add=(id:string)=>{
  const design=family(id);
  if(design&&!used.has(design)){used.add(design);choices.push(id);return choices.length===4;}
  return false;
 };
 const similar=similarFlags(target).filter(id=>poolSet.has(id));
 const offset=similar.length>3?seed%similar.length:0;
 const rotated=offset?[...similar.slice(offset),...similar.slice(0,offset)]:similar;
 for(const id of rotated){if(add(id))break;}
 if(choices.length<4){
  for(const id of [...pool].sort((a,b)=>hash(a+target)-hash(b+target)||a.localeCompare(b))){if(add(id))break;}
 }
 return choices.sort((a,b)=>hash(target+a)-hash(target+b)||a.localeCompare(b));
}
/** Swap an equivalent unfinished place into the current prompt; score only that place. */
export function retargetFlag(session:Session,id:string):Session{
 const index=session.answers.length,other=session.order.indexOf(id);
 if(other<index||other===index||!sameFlag(session.order[index],id))return session;
 const order=[...session.order];[order[index],order[other]]=[order[other],order[index]];
 const saved=session.deferred?.[id],deferred={...session.deferred};delete deferred[id];
 const hintStage=Math.max(session.hintStage,saved?.hintStage??0) as 0|1|2;
 return {...session,order,deferred,mistakes:session.mistakes+(saved?.mistakes??0),hintStage,hinted:hintStage>0};
}

export function answerFlagMatch(session:Session,id:string):Session{
 if(session.status!=='playing')return session;
 if(id===targetId(session))return answer(session,id);
 const mistakes=session.mistakes+1;
 return {...session,mistakes,hinted:session.hinted||mistakes>=3,hintStage:mistakes>=3?2:session.hintStage};
}

/** Image sources need canonical longitudes on each side of the date line. */
export function flagSlices(west:number,east:number){
 const parts:{west:number;east:number;from:number;to:number}[]=[];let left=west;
 while(left<east){const wrap=Math.floor((left+180)/360),right=Math.min(east,180+wrap*360);parts.push({west:left-wrap*360,east:right-wrap*360,from:(left-west)/(east-west),to:(right-west)/(east-west)});left=right;}
 return parts;
}
