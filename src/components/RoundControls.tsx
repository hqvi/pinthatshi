import type { ReactNode } from 'react';
import { MapControlsGuide } from './MapControlsGuide';

/** Shared footer for country modes and future subjects. Key bindings stay functional. */
export function RoundControls({ children, onHint, disabled, label='Hint' }: { children:ReactNode;onHint:()=>void;disabled:boolean;label?:string }) {
  return <div className="round-controls"><div className="quiz-tools"><MapControlsGuide/>{children}</div><button className="button button-red hint-button" onClick={onHint} disabled={disabled}>{label}</button></div>;
}
