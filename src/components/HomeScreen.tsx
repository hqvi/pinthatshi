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
          <button className="atlas-ticket" onClick={onAtlas}><svg className="ticket-contours" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 58C32 30 66 15 94 30S128 80 104 90H-5Z M220-8C267 28 294-4 332 3S377 35 410 15V-8Z" fill="#ecdfb9" stroke="#3a2c1d" strokeWidth="1.5"/><path d="M-5 51C30 25 66 9 98 25S137 80 111 90 M216-8C267 35 296 3 332 10S378 42 410 22" fill="none" stroke="#f4e9cd" strokeWidth="3"/></svg><img src={notebook} width="48" height="48" alt="" /><span>COUNTRY ATLAS</span></button>
          <button className="help-ticket" onClick={onHelp}><span className="handwritten">Field</span><strong>GUIDE</strong><small>HOW TO PLAY</small></button>
        </div>
      </div>
    </div>

  </section>;
}
