import mapIcon from '../assets/controls/map-icon-reference.png';
import globeIcon from '../assets/controls/globe-map-style.png';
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
  window.addEventListener('resize', callback);
  window.addEventListener('storage', storage);
  return () => { window.removeEventListener(event, callback); window.removeEventListener('resize', callback); window.removeEventListener('storage', storage); };
}
export function useAtlasView() { return useSyncExternalStore(subscribe, () => window.innerWidth<900?'map':current); }
export function ViewButton() {
  const view = useAtlasView();
  if(window.innerWidth<900)return null;
  return <button className="view-control" aria-label={`Switch to ${view === 'globe' ? '2D map' : '3D globe'}`} onClick={() => {
    current = view === 'globe' ? 'map' : 'globe';
    try { localStorage.setItem(event, current); } catch { /* Keep the preference for this visit. */ }
    window.dispatchEvent(new Event(event));
  }}><img src={view === 'globe' ? mapIcon : globeIcon} className={view === 'globe' ? 'reference-map-icon' : 'matching-globe-icon'} width={view === 'globe' ? 40 : 32} height={view === 'globe' ? 28 : 32} alt="" /><span>{view === 'globe' ? '2D MAP' : '3D GLOBE'}</span></button>;
}
