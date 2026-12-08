import { useEffect, useRef, useState, useId } from 'react';
import { createPortal } from 'react-dom';

/** A global learned reset must be explicit, including from the postcard's Play again. */
export function useRestartConfirmation(restart:()=>void) {
  const titleId=useId();
  const [open,setOpen]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(open)dialog.current?.showModal();else dialog.current?.close();},[open]);
  const confirmation=createPortal(<dialog ref={dialog} className="atlas-dialog restart-confirmation" onCancel={()=>setOpen(false)} onClose={()=>setOpen(false)} aria-labelledby={titleId}>
    <h2 id={titleId}>Start over?</h2><p>This clears learned progress across the entire atlas and starts this round again. Best-time records stay saved.</p>
    <div className="restart-confirmation-actions"><button className="button" autoFocus onClick={()=>setOpen(false)}>Cancel</button><button className="button button-red" onClick={()=>{setOpen(false);restart();}}>Clear learned progress & restart</button></div>
  </dialog>,document.body);
  return {requestRestart:()=>setOpen(true),confirmation};
}
