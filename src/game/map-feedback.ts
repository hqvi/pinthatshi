export function gameCursor(subject:string|undefined,variant:string,capitalMode?:string){return subject==='flags'?'flag':subject==='capitals'&&capitalMode==='pin'&&variant==='find'?'highlight':variant;}
/** Shortest wrapped line from the actual tap to the correct city, after a successful pin. */
export function pinResultLine(from:readonly number[],to:readonly number[]){const end=to[0]+Math.round((from[0]-to[0])/360)*360;return [[from[0],from[1]],[end,to[1]]];}
export const CAPITAL_RESULT_HOLD_MS=1400;
