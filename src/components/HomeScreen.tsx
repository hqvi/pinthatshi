import { lazy, Suspense, useRef, useState } from 'react';
import { world } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';
import { ViewButton } from './ViewButton';
import notebook from '../../docs/style-guide/sprites/notebook.svg';

const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const ignoreSelection = () => {};

/** Independently drawn atlas home: a map, printed title plaque and ticket dock. */
export function HomeScreen({ onLearn }: { onLearn: () => void }) {
  const menu = useRef<HTMLDialogElement>(null);
  const help = useRef<HTMLDialogElement>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  return <section className="expedition-home" aria-labelledby="home-title">
    <header className="expedition-hud">
      <button className="menu-control" aria-label="Open menu" onClick={() => menu.current?.showModal()}>☰</button>
      <div className="expedition-date"><small>YOUR PERSONAL ATLAS</small><span>Learn Countries</span></div>
      <ViewButton /><SoundButton />
    </header>
    <div className="expedition-surface" onPointerMove={event => {
      if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const box = event.currentTarget.getBoundingClientRect();
      setPointer({ x: (event.clientX - box.left) / box.width - .5, y: (event.clientY - box.top) / box.height - .5 });
    }} onPointerLeave={() => setPointer({ x: 0, y: 0 })}>
      <div className="expedition-map" style={{ transform: `translate(${pointer.x * 4}px, ${pointer.y * 3}px)` }}>
        <Suspense fallback={<AtlasMap area={world} decorative />}><InteractiveAtlas background area={world} expanded={false} easySelection={false} selection={null} onSelect={ignoreSelection} /></Suspense>
      </div>
      <div className="expedition-title paper">
        <h1 id="home-title" tabIndex={-1}>pinthatshi</h1>
        <div className="expedition-subtitle"><span />THE WORLD IS YOURS<span /></div>
        <p>Find a country. Learn its name. Unfold your world.</p>
      </div>
      <div className="expedition-dock paper">
        <button className="how-to-control" onClick={() => help.current?.showModal()}><span>?</span> HOW TO PLAY</button>
        <button className="learn-ticket" onClick={onLearn}><span>LEARN COUNTRIES</span><small>№ 01</small></button>
        <div className="expedition-links">
          <button onClick={onLearn}><img src={notebook} width="48" height="48" alt="" /><span>COUNTRY ATLAS</span></button>
          <button onClick={() => menu.current?.showModal()}><span className="handwritten">Your</span><strong>NOTEBOOK</strong></button>
        </div>
      </div>
    </div>
    <dialog ref={menu} className="atlas-dialog menu-dialog" onClick={event => { if (event.target === event.currentTarget) menu.current?.close(); }}>
      <div className="dialog-heading"><h2>Field notes</h2><button aria-label="Close menu" onClick={() => menu.current?.close()}>×</button></div>
      <p>A private atlas. A little more of the world, every time.</p>
      <button className="menu-entry" onClick={() => { menu.current?.close(); onLearn(); }}>Learn Countries <span>→</span></button>
      <button className="menu-entry" onClick={() => { menu.current?.close(); help.current?.showModal(); }}>How to play <span>?</span></button>
      <div className="future-subjects"><p>More atlases</p><button disabled>Capitals</button><button disabled>Flags</button><button disabled>Administrative Divisions</button></div>
      <div className="menu-settings"><span>Map view</span><ViewButton /><span>Sound</span><SoundButton /></div>
      <p className="menu-note">Your progress and best times save in this browser.</p>
    </dialog>
    <dialog ref={help} className="atlas-dialog help-dialog">
      <div className="dialog-heading"><h2>How to play</h2><button aria-label="Close instructions" onClick={() => help.current?.close()}>×</button></div>
      <p>Choose a region, then find each country on the atlas.</p>
      <ol><li>Read the country prompt.</li><li>Click or tap the country to place your pin.</li><li>Drag to explore. Scroll, pinch, or right-click to zoom.</li><li>Need a hand? Choose Hint or press Space.</li></ol>
      <p>Find them all to finish. Return later to beat your time.</p>
      <button className="button button-navy" onClick={() => { help.current?.close(); onLearn(); }}>LET’S EXPLORE</button>
    </dialog>
  </section>;
}
