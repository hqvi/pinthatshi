import type { Variant } from '../game/variants';
import { MapControlsGuide } from './MapControlsGuide';

/** Shared footer for country modes and future subjects. Key bindings stay functional. */
export function RoundControls({ onHint, disabled, mode, label='Hint', onSecondary, secondaryLabel, secondaryDisabled=false }: { mode:Variant|'match';onHint:()=>void;disabled:boolean;label?:string;onSecondary:()=>void;secondaryLabel:string;secondaryDisabled?:boolean }) {
  return <div className="round-controls"><div className="quiz-tools"><MapControlsGuide mode={mode}/></div><div className="round-action-row" onPointerDown={event=>{if(window.innerWidth<900&&document.activeElement instanceof HTMLInputElement)event.preventDefault();}}><button className="button button-red hint-button" onClick={onHint} disabled={disabled}>{label}<kbd>SPACE</kbd></button><button className="button secondary-round-action" onClick={onSecondary} disabled={secondaryDisabled}>{secondaryLabel}</button></div></div>;
}
