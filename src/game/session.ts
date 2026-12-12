import { coverageRule } from './coverage-rule.ts';
export const DATASET = 'natural-earth-5.1.2-pinthatshi-2';
export type Answer = { id: string; mistakes: number; hinted: boolean; skipped: boolean; learnedEpoch?: number };
export type Session = {
  ruleVersion?:string; version: 2; dataset: string; id: string; scopeId: string; expanded: boolean; review: boolean;
  postponed?: string[]; streakStart?: number; ended?: boolean; learnedEpoch?: number; deferred?: Record<string,{ mistakes:number;hinted:boolean;hintStage:0|1|2 }>;
  order: string[]; answers: Answer[]; mistakes: number; hinted: boolean; elapsedMs: number;
  wrongIds?: string[]; status: 'playing' | 'complete'; hintStage: 0 | 1 | 2; lastWrong: { id: string; point: [number, number] } | null;
};

export function createSession(ids: string[], scopeId: string, expanded: boolean, id: string, review = false, random = Math.random): Session {
  const order = [...new Set(ids)];
  if (!order.length) throw new Error('A round needs at least one place');
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { ruleVersion:coverageRule(scopeId,expanded), version: 2, wrongIds: [], hintStage: 0, lastWrong: null, dataset: DATASET, id, scopeId, expanded, review, order, answers: [], mistakes: 0, hinted: false, elapsedMs: 0, status: 'playing' };
}
export const targetId = (session: Session) => session.order[session.answers.length];
export function answer(session: Session, id: string | null, skip = false, point?: [number, number]): Session {
  if (session.status !== 'playing' || (!skip && (!id || !session.order.includes(id) || session.answers.some(a => a.id === id) || session.wrongIds?.includes(id)))) return session;
  if (!skip && id !== targetId(session)) return { ...session, wrongIds: [...(session.wrongIds ?? []), id!], mistakes: session.mistakes + 1, hintStage: session.mistakes + 1 >= 3 ? 2 : session.hintStage, hinted: session.hinted || session.mistakes + 1 >= 3, lastWrong: { id: id!, point: point ?? [0,0] } };
  const answers = [...session.answers, { id: targetId(session), mistakes: session.mistakes, hinted: session.hinted, skipped: skip, learnedEpoch: session.learnedEpoch ?? 0 }];
  const next=session.order[answers.length], saved=next?session.deferred?.[next]:undefined;
  const deferred={...session.deferred}; if(next)delete deferred[next];
  return { ...session, answers, deferred, wrongIds: [], mistakes: saved?.mistakes??0, hinted: saved?.hinted??false, hintStage: saved?.hintStage??0, lastWrong: null, status: answers.length === session.order.length ? 'complete' : 'playing' };
}
/** Postpone only unresolved prompts; answered IDs stay as the order prefix. */
export function postpone(session: Session): Session {
  if(session.status!=='playing'||session.order.length-session.answers.length<2)return session;
  const id=targetId(session), prefix=session.order.slice(0,session.answers.length), pending=session.order.slice(session.answers.length+1);
  const deferred={...session.deferred,[id]:{mistakes:session.mistakes,hinted:session.hinted,hintStage:session.hintStage}};
  const next=pending[0], saved=deferred[next];delete deferred[next];
  return {...session,order:[...prefix,...pending,id],deferred,postponed:[...new Set([...(session.postponed??[]),id])],streakStart:session.answers.length,wrongIds:[],mistakes:saved?.mistakes??0,hinted:saved?.hinted??false,hintStage:saved?.hintStage??0,lastWrong:null};
}
export function finish(session: Session): Session {
  return session.status==='playing'?{...session,status:'complete',ended:true}:session;
}
export const hint = (session: Session): Session => session.status === 'playing' && session.hintStage < 2 ? { ...session, hinted: true, hintStage: (session.hintStage + 1) as 1 | 2 } : session;
export const addTime = (session: Session, ms: number): Session => session.status === 'playing' && Number.isFinite(ms) && ms > 0 ? { ...session, elapsedMs: session.elapsedMs + ms } : session;
export function summarize(session: Session) {
  const found = session.answers.filter(a => !a.skipped).length;
  const mistakes = session.answers.reduce((sum, a) => sum + a.mistakes, session.mistakes) + Object.values(session.deferred??{}).reduce((n,p)=>n+p.mistakes,0);
  const hints = session.answers.filter(a => a.hinted).length + Number(session.hinted) + Object.values(session.deferred??{}).filter(p=>p.hinted).length;
  const skipped = session.answers.filter(a => a.skipped).length;
  const firstTry = session.answers.filter(a => !a.skipped && !a.hinted && !a.mistakes && !session.postponed?.includes(a.id)).length;
  return { found, mistakes, hints, skipped, firstTry, perfect: session.status === 'complete' && !session.ended && firstTry === session.order.length, reviewIds: [...new Set([...session.answers.filter(a => a.skipped || a.hinted || a.mistakes > 0).map(a => a.id),...(session.postponed??[]),...(session.ended?session.order.slice(session.answers.length):[])])] };
}
export function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false;
  const s = value as Session;
  const count = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  if (s.version !== 2 || s.dataset !== DATASET || typeof s.id !== 'string' || typeof s.scopeId !== 'string' || typeof s.expanded !== 'boolean' || typeof s.review !== 'boolean' || !count(s.elapsedMs) || !Number.isInteger(s.mistakes) || s.mistakes < 0 || typeof s.hinted !== 'boolean') return false;
  if(s.ruleVersion!==coverageRule(s.scopeId,s.expanded))return false;
  if (![0,1,2].includes(s.hintStage) || s.hinted !== (s.hintStage > 0) || (s.lastWrong !== null && (!s.lastWrong || typeof s.lastWrong.id !== 'string' || !Array.isArray(s.lastWrong.point) || s.lastWrong.point.length !== 2 || !s.lastWrong.point.every(Number.isFinite) || Math.abs(s.lastWrong.point[1]) > 90))) return false;
  if (!Array.isArray(s.order) || !s.order.length || s.order.length > 500 || s.order.some(id => typeof id !== 'string') || new Set(s.order).size !== s.order.length || !Array.isArray(s.answers) || s.answers.length > s.order.length) return false;
  if (s.ended!==undefined&&typeof s.ended!=='boolean')return false;
  if(s.learnedEpoch!==undefined&&(!Number.isInteger(s.learnedEpoch)||s.learnedEpoch<0))return false;
  if(s.streakStart!==undefined&&(!Number.isInteger(s.streakStart)||s.streakStart<0||s.streakStart>s.answers.length))return false;
  if(s.postponed!==undefined&&(!Array.isArray(s.postponed)||new Set(s.postponed).size!==s.postponed.length||s.postponed.some(id=>!s.order.includes(id))))return false;
  if(s.deferred!==undefined&&(!s.deferred||typeof s.deferred!=='object'||Array.isArray(s.deferred)||Object.entries(s.deferred).some(([id,p])=>!s.order.includes(id)||s.answers.some(a=>a.id===id)||!p||!Number.isInteger(p.mistakes)||p.mistakes<0||![0,1,2].includes(p.hintStage)||p.hinted!==(p.hintStage>0))))return false;
  if (s.status !== (s.ended || s.answers.length === s.order.length ? 'complete' : 'playing')) return false;
  if (s.wrongIds !== undefined && (!Array.isArray(s.wrongIds) || new Set(s.wrongIds).size !== s.wrongIds.length || s.wrongIds.some(id => typeof id !== 'string' || !s.order?.includes(id)))) return false;
  return s.answers.every((a, i) => a && a.id === s.order[i] && Number.isInteger(a.mistakes) && a.mistakes >= 0 && typeof a.hinted === 'boolean' && typeof a.skipped === 'boolean' && (a.learnedEpoch===undefined || Number.isInteger(a.learnedEpoch)&&a.learnedEpoch>=0));
}
export function canResume(session: Session | null, ids: string[], scopeId: string, expanded: boolean): session is Session {
  if (!session || !isSession(session) || session.scopeId !== scopeId || session.expanded !== expanded) return false;
  const pool = new Set(ids);
  return session.order.every(id => pool.has(id)) && (session.review || session.order.length === pool.size);
}
export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes >= 60 ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}` : `${minutes}:${String(seconds % 60).padStart(2, '0')}`;
}

export function streak(session: Session): number {
  if (session.mistakes || session.hinted) return 0;
  let count = 0;
  for (const a of session.answers.slice(session.streakStart??0).reverse()) { if (a.mistakes || a.hinted || a.skipped || session.postponed?.includes(a.id)) break; count++; }
  return count;
}
export const isMilestone = (count: number) => count === 3 || count === 5 || (count >= 10 && count % 5 === 0);
