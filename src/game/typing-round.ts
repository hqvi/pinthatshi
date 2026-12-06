import { DATASET } from './session.ts';

export type Round = { dataset: string; order: string[]; found: string[]; missed: string[]; elapsed: number; hints: number; review: boolean; ended?: boolean };
type Store = Pick<Storage, 'getItem'>;

export function freshRound(ids: readonly string[], review = false): Round {
  const order = [...new Set(ids)];
  if (!order.length) throw new Error('A round needs at least one place');
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { dataset: DATASET, order, found: [], missed: [], elapsed: 0, hints: 0, review };
}

/** A review may use a subset, but a normal round must retain its whole roster. */
export function resumableTypingRound(value: unknown, ids: readonly string[], review: boolean): value is Round {
  if (!value || typeof value !== 'object') return false;
  const round = value as Round, pool = new Set(ids);
  if (round.dataset !== DATASET || round.review !== review || round.ended === true || round.ended !== undefined && typeof round.ended !== 'boolean') return false;
  if (!Array.isArray(round.order) || !round.order.length || new Set(round.order).size !== round.order.length || round.order.some(id => typeof id !== 'string' || !pool.has(id)) || (review ? round.order.length > pool.size : round.order.length !== pool.size)) return false;
  if (!Array.isArray(round.found) || new Set(round.found).size !== round.found.length || round.found.length >= round.order.length || round.found.some(id => !round.order.includes(id))) return false;
  return Array.isArray(round.missed) && new Set(round.missed).size === round.missed.length && round.missed.every(id => round.order.includes(id)) && Number.isFinite(round.elapsed) && round.elapsed >= 0 && Number.isInteger(round.hints) && round.hints >= 0;
}

function parse(value: string | null): unknown { try { return JSON.parse(value ?? 'null'); } catch { return null; } }

export function readRound(key: string, ids: readonly string[], store?: Store): Round {
  try {
    const storage = store ?? localStorage;
    const review = parse(storage.getItem(`${key}.active-review`));
    if (resumableTypingRound(review, ids, true)) return review;
    const ordinary = parse(storage.getItem(key));
    if (resumableTypingRound(ordinary, ids, false)) return ordinary;
  } catch { /* Invalid or unavailable storage starts a fresh round. */ }
  return freshRound(ids);
}
