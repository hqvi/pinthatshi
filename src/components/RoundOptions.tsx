import type { ReactNode, MouseEvent } from 'react';

/** The same secondary actions remain reachable at every viewport size. */
export function RoundOptions({ paused, disabled, onPause, onFinish, onRestart, children }: { paused:boolean;disabled:boolean;onPause:()=>void;onFinish:()=>void;onRestart:()=>void;children?:ReactNode }) {
  const act=(event:MouseEvent<HTMLButtonElement>,action:()=>void)=>{event.currentTarget.closest('details')?.removeAttribute('open');action();};
  return <details className="round-options round-options-menu"><summary aria-label="Round options" title="Round options">⋯</summary><div>
    <button onClick={event=>act(event,onPause)}>{paused?'Resume':'Pause'}</button>
    <button disabled={disabled} onClick={event=>act(event,onFinish)}>Finish round</button>
    <button onClick={event=>act(event,onRestart)}>Restart round</button>{children}
  </div></details>;
}
