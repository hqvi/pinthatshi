import { useEffect, useId, useRef } from 'react';
import { SoundButton } from './SoundButton';
import { ViewButton } from './ViewButton';

export function AtlasMenu({ panel, onClose, onHome, onLearn, onHelp, onPhilippines, onFlags, onCapitals }: { panel: 'menu' | 'help' | null; onClose: () => void; onHome: () => void; onLearn: () => void; onHelp: () => void; onPhilippines: () => void; onFlags: () => void; onCapitals:()=>void }) {
  const titleId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (panel) { if (!dialog.current?.open) dialog.current?.showModal(); title.current?.focus(); }
    else dialog.current?.close();
  }, [panel]);
  return <dialog ref={dialog} aria-labelledby={titleId} className={`atlas-dialog ${panel === 'menu' ? 'menu-dialog' : 'help-dialog'}`} onCancel={onClose} onClose={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-heading"><h2 id={titleId} ref={title} tabIndex={-1}>{panel === 'help' ? 'How to play' : 'Field notes'}</h2><button aria-label={panel === 'help' ? 'Close instructions' : 'Close menu'} onClick={onClose}>×</button></div>
    {panel === 'help' ? <>
      <p>Choose a learning game, then choose your part of the world.</p>
      <ol><li><strong>Find Countries:</strong> read the name, then click or tap the country.</li><li><strong>Highlighted Country:</strong> type the name of the country outlined in green. Zoom out for context.</li><li><strong>Outline:</strong> identify the country from its silhouette.</li><li><strong>Name All:</strong> type countries in any order. Finish when you’re ready, then review the ones you missed.</li></ol>
      <p>Drag to explore. In Find, arrows step through countries and Enter pins the selection. Scroll, pinch, +/−, or right-click to zoom. Find Countries uses Space for hints. In typing games, Space hints while the answer box is empty; spaces inside names work normally.</p>
      <p><strong>Flags:</strong> Map the Flag selects its place; Name the Flag types its name; Match the Flag chooses from four designs. Shared flags accept any matching unfinished place within the scope.</p>
      <p><strong>Capitals:</strong> Find its Country selects the country; Pin the Capital allows three attempts within 150 km, then reveals the city for Review. Name the Capital and Name All Capitals accept city names.</p>
      <p>Aliases such as USA and UK work. Progress and best times save in this browser.</p>
      <button className="button button-navy" onClick={onClose}>BACK TO THE ATLAS</button>
    </> : <>
      <p>A private atlas. A little more of the world, every time.</p>
      <button className="menu-entry" onClick={onClose}>Continue <span>→</span></button>
      <button className="menu-entry" onClick={onHome}>Home <span>⌂</span></button>
      <button className="menu-entry" onClick={onLearn}>Learn Countries <span>→</span></button>
      <button className="menu-entry" onClick={onHelp}>Field Guide <span>?</span></button>
      <div className="future-subjects"><p>Learning games</p><button onClick={onCapitals}>Learn Capitals →</button><button onClick={onFlags}>Learn Flags →</button><button onClick={onPhilippines}>Learn the Philippines →</button></div>
      <div className="menu-settings"><span>Map view</span><ViewButton /><span>Sound</span><SoundButton /></div>
      <p className="menu-note">Motion follows your device’s reduced-motion setting. Rounds pause while this menu is open.</p>
      <p className="menu-note">Capitals: Natural Earth / GeoNames. <a href="/licenses/capitals.md" target="_blank" rel="noreferrer">City data credits</a>.</p><p className="menu-note">Flags: Hampus Nilsson / Commons. <a href="/licenses/flags.md" target="_blank" rel="noreferrer">Flag artwork credits and licenses</a>.</p>
      <p className="menu-note">Map geometry: Natural Earth. Detailed silhouettes: <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">geoBoundaries</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL</a>); IMB/Sentinel land cover (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>); Vatican City: public domain. Optional details: OpenFreeMap, OpenMapTiles and OpenStreetMap.</p>
    </>}
  </dialog>;
}
