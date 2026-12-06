import { useSyncExternalStore } from 'react';

export type AtlasView = 'globe' | 'map';
const event = 'pinthatshi:view';
function readView(): AtlasView {
  try { return localStorage.getItem(event) === 'map' ? 'map' : 'globe'; }
  catch { return 'globe'; }
}
let current = readView();
function subscribe(callback: () => void) {
  const storage = () => { current = readView(); callback(); };
  window.addEventListener(event, callback);
  window.addEventListener('storage', storage);
  return () => { window.removeEventListener(event, callback); window.removeEventListener('storage', storage); };
}
export function useAtlasView() { return useSyncExternalStore(subscribe, () => current); }
export function ViewButton() {
  const view = useAtlasView();
  return <button className="view-control" aria-label={`Switch to ${view === 'globe' ? '2D map' : '3D globe'}`} onClick={() => {
    current = view === 'globe' ? 'map' : 'globe';
    try { localStorage.setItem(event, current); } catch { /* Keep the preference for this visit. */ }
    window.dispatchEvent(new Event(event));
  }}><svg viewBox="0 0 16 16" width="20" height="20" shapeRendering="crispEdges" aria-hidden="true">{view === 'globe' ? <><path fill="none" stroke="currentColor" d="M1.5 3.5 5.5 1.5 10.5 3.5 14.5 1.5v11l-4 2-5-2-4 2zM5.5 2v11M10.5 4v10"/></> : <><path fill="none" stroke="currentColor" d="M5 1.5h6l3.5 3.5v6L11 14.5H5L1.5 11V5zM8 1.5 5 5v6l3 3.5L11 11V5zM2 6h12M2 10h12"/></>}</svg><span>{view === 'globe' ? '2D MAP' : '3D GLOBE'}</span></button>;
}
