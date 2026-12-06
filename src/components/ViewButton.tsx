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
  }}>{view === 'globe' ? '2D MAP' : '3D GLOBE'}</button>;
}
