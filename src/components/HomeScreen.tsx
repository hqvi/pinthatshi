import { lazy, Suspense, useRef, useEffect } from 'react';
import { world } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';

const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const ignoreSelection = () => {};

/** Independently drawn atlas home: a map, printed title plaque and ticket dock. */
export function HomeScreen({ onLearn, onCapitals, onFlags, onPhilippines, onMenu }: { onLearn: () => void; onCapitals: () => void; onFlags: () => void; onPhilippines: () => void; onMenu: () => void }) {
  const panFrame=useRef(0);
  useEffect(()=>()=>cancelAnimationFrame(panFrame.current),[]);
  return <section className="expedition-home" aria-labelledby="home-title">
    <header className="expedition-hud">
      <button className="menu-control" aria-label="Open menu" onClick={onMenu}>☰</button>
      <div className="expedition-date"><small>YOUR PERSONAL ATLAS</small><span>Play &amp; Learn</span></div>
      <SoundButton />
    </header>
    <div className="expedition-surface" onPointerMove={event => {
      if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const box = event.currentTarget.getBoundingClientRect();
      const element=event.currentTarget,x=((event.clientX-box.left)/box.width-.5)*4,y=((event.clientY-box.top)/box.height-.5)*3;
      cancelAnimationFrame(panFrame.current);
      panFrame.current=requestAnimationFrame(()=>{element.style.setProperty('--home-pan-x',`${x}px`);element.style.setProperty('--home-pan-y',`${y}px`);});
    }} onPointerLeave={event=>{cancelAnimationFrame(panFrame.current);event.currentTarget.style.setProperty('--home-pan-x','0px');event.currentTarget.style.setProperty('--home-pan-y','0px');}}>

      <div className="expedition-map" style={{transform:'translate(var(--home-pan-x,0px),var(--home-pan-y,0px))'}}>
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
          <button className="atlas-ticket" onClick={onCapitals}><svg className="ticket-contours" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 58C32 30 66 15 94 30S128 80 104 90H-5Z M220-8C267 28 294-4 332 3S377 35 410 15V-8Z" fill="#ecdfb9" stroke="#3a2c1d" strokeWidth="1.5"/><path d="M-5 51C30 25 66 9 98 25S137 80 111 90 M216-8C267 35 296 3 332 10S378 42 410 22" fill="none" stroke="#f4e9cd" strokeWidth="3"/></svg><span><span className="handwritten">Learn</span> CAPITALS</span></button>
          <button className="help-ticket" onClick={onFlags}><span className="handwritten">Learn</span><strong>FLAGS</strong></button>
          <button className="philippines-ticket" onClick={onPhilippines}><span className="handwritten">Explore</span><strong>THE PHILIPPINES</strong><small>REGIONS &amp; PROVINCES</small></button>
        </div>
      </div>
    </div>

  </section>;
}
