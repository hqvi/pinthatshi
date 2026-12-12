import associations from '../data/flags/associations.json' with { type: 'json' };
import {answer,targetId,type Session} from './session.ts';
const roster:Record<string,{asset:string|null;design:string|null;note:string}>=associations;
export const FLAG_DATASET='flags-2026-12-v1';
export function flagAsset(id:string){return roster[id]?.asset??null;}
export function flagUrl(id:string){const asset=flagAsset(id);return asset?`/flags/${asset}.svg`:undefined;}
export function sameFlag(a:string,b:string){const design=roster[a]?.design;return !!design&&design===roster[b]?.design;}
export function flagNote(id:string){return roster[id]?.note??'No verified flag association.';}
/** Stable choices for a prompt: never two equivalent or near-identical designs. */
export function flagChoices(target:string,pool:readonly string[],seed=0):string[]{
 const family=(id:string)=>['IDN','MCO'].includes(id)?'red-white':['ROU','TCD'].includes(id)?'blue-yellow-red':roster[id]?.design;
 const used=new Set([family(target)]),choices=[target];
 const hash=(s:string)=>[...s].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,seed+197);
 for(const id of [...pool].sort((a,b)=>hash(a+target)-hash(b+target)||a.localeCompare(b))){const design=family(id);if(design&&!used.has(design)){used.add(design);choices.push(id);if(choices.length===4)break;}}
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

/** Preserve aspect ratio and cover a clipped shape while centering its flag focal point. */
export function flagPlacement(iw:number,ih:number,bounds:readonly number[],anchor:readonly number[],focal:readonly number[]){
 const [x,y,w,h]=bounds,[fx,fy]=focal,ax=Math.max(x+.01,Math.min(x+w-.01,anchor[0])),ay=Math.max(y+.01,Math.min(y+h-.01,anchor[1]));
 const scale=Math.max((ax-x)/(iw*fx),(x+w-ax)/(iw*(1-fx)),(ay-y)/(ih*fy),(y+h-ay)/(ih*(1-fy)));
 const width=iw*scale,height=ih*scale;return {x:ax-width*fx,y:ay-height*fy,width,height};
}
