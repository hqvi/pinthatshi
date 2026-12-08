export const variants = [
  { id: 'find', name: 'Find Countries', description: 'Read the name. Pin it on the map.' },
  { id: 'highlight', name: 'Name the Highlighted Country', description: 'Explore the map. Name the country outlined in green.' },
  { id: 'outline', name: 'Name the Outline', description: 'One silhouette. Which country is it?' },
  { id: 'all', name: 'Name All', description: 'Name every country from memory, in any order.' },
] as const;
export type Variant = typeof variants[number]['id'];
export function readVariant(value: string | null): Variant { return variants.find(variant => variant.id === value)?.id ?? 'find'; }
import { DATASET } from './session.ts';
export const typedRoundKey = (variant: Variant, scope: string, expanded: boolean) => `pinthatshi.typed.${DATASET}.${variant}.${scope}.${expanded}`;
export function typedCardProgress(variant: Variant, scope: string, expanded: boolean): { best: number | null; resume: boolean; found: string[]; total: number } {
  try {
    const key = typedRoundKey(variant, scope, expanded);
    const time = Number(localStorage.getItem(`${key}.clean-best.v1`));
    const review = JSON.parse(localStorage.getItem(`${key}.active-review`) ?? 'null');
    const round = review?.dataset === DATASET && review?.review && Array.isArray(review.found) && Array.isArray(review.order) && review.found.length < review.order.length ? review : JSON.parse(localStorage.getItem(key) ?? 'null');
    return { found: Array.isArray(round?.found) ? round.found : [], total: Array.isArray(round?.order) ? round.order.length : 0, best: Number.isFinite(time) && time > 0 ? time : null, resume: round?.ended !== true && round?.dataset === DATASET && Array.isArray(round.order) && Array.isArray(round.found) && round.found.length < round.order.length };
  } catch { return { best: null, resume: false, found: [], total: 0 }; }
}

/** Start Again clears the current save and review, preserving all records. */
export function clearTypedRound(variant: Variant, scope: string, expanded: boolean, store?: Pick<Storage,'removeItem'>): void {
  const key = typedRoundKey(variant,scope,expanded);
  try { const storage = store ?? localStorage; storage.removeItem(key); storage.removeItem(`${key}.active-review`); } catch { /* Storage may be unavailable. */ }
}
