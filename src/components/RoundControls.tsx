import type { Variant } from '../game/variants';
import type { ReactNode } from 'react';
import { MapControlsGuide } from './MapControlsGuide';

/** Shared footer for country modes and future subjects. Key bindings stay functional. */
export function RoundControls({ children, onHint, disabled, mode, label='Hint' }: { children:ReactNode;mode:Variant;onHint:()=>void;disabled:boolean;label?:string }) {
  return <div className="round-controls"><div className="quiz-tools"><MapControlsGuide mode={mode}/>{children}</div><button className="button button-red hint-button" onClick={onHint} disabled={disabled}>{label}<kbd>SPACE</kbd></button></div>;
}
