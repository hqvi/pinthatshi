/** Shared by typing-based subjects; Name All intentionally advances immediately. */
export const TYPED_CONFIRMATION_MS = 700;
export function answerStreak(found: readonly string[], missed: readonly string[]): number {
  let count=0;const breaks=new Set(missed);
  for(let i=found.length-1;i>=0;i--){if(breaks.has(found[i]))break;count++;}
  return count;
}
