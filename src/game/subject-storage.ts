import type { Area } from '../data/areas';
export type SubjectStore = Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export const PHILIPPINES_DATASET = 'ph-psgc-2026q3-med-2';
/** Countries keep their exact existing keys. Subdivision history is isolated. */
export function subjectStorage(area: Pick<Area,'subject'|'subdivision'>, underlying?: SubjectStore): SubjectStore {
  const storage = () => underlying ?? localStorage;
  const prefix = area.subject === 'subdivisions' ? `pinthatshi.subject.subdivisions.${area.subdivision!.country}.${area.subdivision!.version}.` : area.subject === 'capitals' ? 'pinthatshi.subject.capitals-2026-12-v1.' : area.subject === 'philippines' ? `pinthatshi.subject.${PHILIPPINES_DATASET}.` : area.subject === 'flags' ? 'pinthatshi.subject.flags-2026-12-v1.' : '';
  return {getItem:key=>storage().getItem(prefix+key),setItem:(key,value)=>storage().setItem(prefix+key,value),removeItem:key=>storage().removeItem(prefix+key)};
}
