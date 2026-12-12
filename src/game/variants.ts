import { coverageSuffix } from './coverage-rule.ts';
export const variants = [
  { id: 'find', name: 'Find Countries', description: 'Read the name. Pin it on the map.' },
  { id: 'highlight', name: 'Name the Highlighted Country', description: 'Explore the map. Name the country outlined in green.' },
  { id: 'outline', name: 'Name the Outline', description: 'One silhouette. Which country is it?' },
  { id: 'all', name: 'Name All', description: 'Name every country from memory, in any order.' },
] as const;
export type Variant = typeof variants[number]['id'];
export function readVariant(value: string | null): Variant { return variants.find(variant => variant.id === value)?.id ?? 'find'; }
import { DATASET } from './session.ts';
export const typedRoundKey = (variant: Variant, scope: string, expanded: boolean) => `pinthatshi.typed.${DATASET}.${variant}.${scope}.${expanded}${coverageSuffix(scope,expanded)}`;
export function readTypedBest(key:string, store?:Pick<Storage,'getItem'>):number|null {
  try {const raw=(store??localStorage).getItem(`${key}.clean-best.v1`);if(raw===null||!raw.trim())return null;const time=Number(raw);return Number.isFinite(time)&&time>=0?time:null;}catch{return null;}
}
export function typedCardProgress(variant: Variant, scope: string, expanded: boolean, store?:Pick<Storage,'getItem'>): { best: number | null; resume: boolean; found: string[]; total: number } {
  const key=typedRoundKey(variant,scope,expanded), best=readTypedBest(key,store);
  try {
    const storage=store??localStorage;
    const review=JSON.parse(storage.getItem(`${key}.active-review`)??'null');
    const round=review?.dataset===DATASET&&review?.review&&Array.isArray(review.found)&&Array.isArray(review.order)&&review.found.length<review.order.length?review:JSON.parse(storage.getItem(key)??'null');
    return {found:Array.isArray(round?.found)?round.found:[],total:Array.isArray(round?.order)?round.order.length:0,best,resume:round?.ended!==true&&round?.dataset===DATASET&&Array.isArray(round?.order)&&Array.isArray(round?.found)&&round.found.length<round.order.length};
  } catch {return {best,resume:false,found:[],total:0};}
}

/** Start Again clears the current save and review, preserving all records. */
export function clearTypedRound(variant: Variant, scope: string, expanded: boolean, store?: Pick<Storage,'removeItem'>): void {
  const key = typedRoundKey(variant,scope,expanded);
  try { const storage = store ?? localStorage; storage.removeItem(key); storage.removeItem(`${key}.active-review`); } catch { /* Storage may be unavailable. */ }
}
