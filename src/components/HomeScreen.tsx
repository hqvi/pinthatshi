import { lazy, Suspense, useState } from 'react';
import { world } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';
import notebook from '../../docs/style-guide/sprites/notebook.svg';

const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const ignoreSelection = () => {};

/** Independently drawn atlas home: a map, printed title plaque and ticket dock. */
export function HomeScreen({ onLearn, onAtlas, onMenu, onHelp }: { onLearn: () => void; onAtlas: () => void; onMenu: () => void; onHelp: () => void }) {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  return <section className="expedition-home" aria-labelledby="home-title">
    <header className="expedition-hud">
      <button className="menu-control" aria-label="Open menu" onClick={onMenu}>☰</button>
      <div className="expedition-date"><small>YOUR PERSONAL ATLAS</small><span>Learn Countries</span></div>
      <SoundButton />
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
        <a className="design-credit" href="https://farflung.game" target="_blank" rel="noreferrer">Inspired by Farflung ↗</a>
        <button className="learn-ticket" onClick={onLearn}><span>LEARN COUNTRIES</span><small>№ 01</small></button>
        <div className="expedition-links">
          <button className="atlas-ticket" onClick={onAtlas}><img src={notebook} width="48" height="48" alt="" /><span>COUNTRY ATLAS</span></button>
          <button className="help-ticket" onClick={onHelp}><span className="handwritten">Field</span><strong>GUIDE</strong><small>HOW TO PLAY</small></button>
        </div>
      </div>
    </div>

  </section>;
}
