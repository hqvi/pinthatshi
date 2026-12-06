import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AtlasMap } from './components/AtlasMap';
import { continents, findArea, world, offersWhole, type Area } from './data/areas';
import { AtlasMenu } from './components/AtlasMenu';
import { CountryVariants } from './components/CountryVariants';
import { readVariant, typedCardProgress, variants, type Variant } from './game/variants';
import { HomeScreen } from './components/HomeScreen';
import { ViewButton } from './components/ViewButton';
import type { Selection } from './components/InteractiveAtlas';
import type { Place } from './map/geography';
import { clearRound, readProgress, recordKey } from './game/storage';
import { loadGeography, inScope, type Geography } from './map/geography';
import { formatTime } from './game/session';
import { SoundButton } from './components/SoundButton';
import { playSound } from './game/sound';

const InteractiveAtlas = lazy(() => import('./components/InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const TypingCountries = lazy(() => import('./components/TypingCountries').then(module => ({ default: module.TypingCountries })));
const FindCountries = lazy(() => import('./components/FindCountries').then(module => ({ default: module.FindCountries })));

type Screen = 'home' | 'games' | 'areas' | 'play';
type Route = { screen: Screen; area: Area; expanded: boolean; variant: Variant };
function readCoverage() { try { return localStorage.getItem('pinthatshi.coverage') === 'areas'; } catch { return false; } }
function readEasySelection() { try { return localStorage.getItem('pinthatshi.easy-selection') !== 'false'; } catch { return true; } }
function readRoute(): Route {
  const [path, query = ''] = window.location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  return { variant: readVariant(params.get('variant')), screen: path === '/play' ? 'play' : path === '/games' ? 'games' : path === '/learn-countries' ? 'areas' : 'home', area: findArea(params.get('area') ?? undefined), expanded: params.has('coverage') ? params.get('coverage') === 'areas' : readCoverage() };
}
function makeHash(route: Route) {
  const path = route.screen === 'play' ? '/play' : route.screen === 'areas' ? '/learn-countries' : route.screen === 'games' ? '/games' : '/';
  return `#${path}?area=${route.area.id}&variant=${route.variant}&coverage=${route.expanded ? 'areas' : 'countries'}`;
}

function AreaCard({ area, onSelect, wide = false, count, best, resume, geography, expanded, bestLabel = 'Perfect' }: { bestLabel?: string; area: Area; onSelect: (area: Area) => void; wide?: boolean; count?: number; best?: number | null; resume?: boolean; geography?: Geography | null; expanded: boolean }) {
  return <button className={`area-card${wide ? ' area-card-wide' : ''}`} onClick={() => onSelect(area)} aria-label={`${resume ? 'Continue' : 'Play'} ${area.name}${count === undefined ? '' : `, ${count} places`}`}>
    <span className="card-map"><AtlasMap area={area} colorful decorative geography={geography} expanded={expanded} />{best != null || resume ? <span className={`card-state${best != null && bestLabel === 'Perfect' ? ' perfect-badge' : ''}`}>{best != null ? `${bestLabel} ${formatTime(best)}` : 'Continue'}</span> : null}</span>
    <span className="card-label">{area.name}<span>{count ?? '…'}</span></span>
  </button>;
}

export function App() {
  const [overlay, setOverlay] = useState<'menu' | 'help' | null>(null);
  const [easySelection,setEasySelection]=useState(readEasySelection);
  const changeEasySelection=(enabled:boolean)=>{setEasySelection(enabled);try{localStorage.setItem('pinthatshi.easy-selection',String(enabled));}catch{/* Selection remains usable if storage is unavailable. */}};
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (button && !button.disabled && !button.matches('.sound-control,.hint-button,.area-card')) playSound('click');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  const [route, setRoute] = useState<Route>(readRoute);
  const [geography, setGeography] = useState<Geography | null>(null);
  const [progress, setProgress] = useState(readProgress);
  const [geographyFailed, setGeographyFailed] = useState(false);
  const [geographyAttempt, setGeographyAttempt] = useState(0);
  useEffect(() => {
    if (!['areas','games'].includes(route.screen) || geography) return;
    let active = true; setGeographyFailed(false);
    loadGeography().then(data => { if (active) setGeography(data); }).catch(() => { if (active) setGeographyFailed(true); });
    return () => { active = false; };
  }, [route.screen, geography, geographyAttempt]);
  const [selection, setSelection] = useState<Selection>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const previousScreen = useRef(route.screen);
  useEffect(() => {
    const sync = () => { setRoute(readRoute()); setSelection(null); };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    setProgress(readProgress());
    document.title = `${route.screen === 'home' ? 'A little more of the world' : route.screen === 'games' ? 'Play & Learn' : `Learn Countries · ${route.area.name}`} · pinthatshi`;
    if (!firstRender.current && previousScreen.current !== route.screen) {
      (heading.current ?? document.querySelector<HTMLElement>('h1[tabindex]'))?.focus();
      window.scrollTo(0, 0);
    }
    firstRender.current = false;
    previousScreen.current = route.screen;
  }, [route.screen, route.area.name]);
  const updateRoute = (next: Route) => { setOverlay(null); try { localStorage.setItem('pinthatshi.coverage', next.expanded ? 'areas' : 'countries'); } catch { /* Optional preference. */ } setSelection(null); setRoute(next); window.location.hash = makeHash(next); };
  const navigate = (screen: Screen) => updateRoute({ ...route, screen });
  const selectPlace = (place: Place | null) => setSelection(previous => place ? { place, focus: false, revision: (previous?.revision ?? 0) + 1 } : null);
  const startRound = (fresh: boolean, area = route.area) => { if (fresh) clearRound(area.id, route.expanded); playSound('entry'); updateRoute({ ...route, area, screen: 'play' }); };
  const card = (area: Area, wide = false) => {
    const record = progress.records[recordKey(area.id, route.expanded)];
    const typed = route.variant === 'find' ? null : typedCardProgress(route.variant, area.id, route.expanded);
    return <AreaCard key={area.id} area={area} wide={wide} geography={geography} expanded={route.expanded}
      count={geography?.features.filter(feature => inScope(feature.properties, area, route.expanded)).length}
      bestLabel={route.variant === 'find' && record?.perfectBestMs != null ? 'Perfect' : 'Best'}
      best={typed ? typed.best : record?.perfectBestMs ?? record?.bestMs}
      resume={typed ? typed.resume : !!progress.rounds[recordKey(area.id, route.expanded)]}
      onSelect={selected => startRound(false, selected)} />;
  };

  return <>
    <a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('h1[tabindex]')?.focus(); }}>Skip to content</a>
    <main id="main-content" className={`atlas-book screen-${route.screen}`}>
      {route.screen === 'home' ? <HomeScreen onLearn={() => navigate('games')} onMenu={() => setOverlay('menu')} onHelp={() => setOverlay('help')} /> : route.screen === 'games' ? <CountryVariants geography={geography} onBack={() => navigate('home')} onChoose={variant => updateRoute({ ...route, variant, screen: 'areas' })} /> : route.screen === 'play' ? <Suspense fallback={<p className="quiz-loading">Opening your country game…</p>}>{route.variant !== 'find' ? <TypingCountries onMenu={() => setOverlay('menu')} externallyPaused={overlay !== null} onHome={() => navigate('home')} key={`${route.variant}:${route.area.id}:${route.expanded}`} variant={route.variant} area={route.area} expanded={route.expanded} onExit={() => navigate('areas')} /> : <FindCountries onMenu={() => setOverlay('menu')} externallyPaused={overlay !== null} onHome={() => navigate('home')} easySelection={easySelection} onEasySelectionChange={changeEasySelection} key={`${route.area.id}:${route.expanded}`} area={route.area} expanded={route.expanded} onExit={() => navigate('areas')} onNext={area => startRound(true, area)} />}</Suspense> : <section className="area-layout" aria-labelledby="areas-title">
        <div className="map-stage"><Suspense fallback={<AtlasMap area={world} />}><InteractiveAtlas area={world} expanded={route.expanded} easySelection={false} selection={selection} onSelect={selectPlace} /></Suspense></div>
        <aside className="area-panel paper">
          <div className="panel-nav"><button className="back-button" onClick={() => navigate('games')}><span className="back-mark" aria-hidden="true">‹</span><span><small>Back to</small>Games</span></button><button className="home-control" aria-label="Home" onClick={() => navigate('home')}>⌂</button><ViewButton /><SoundButton /></div>
          <div className="area-scroll">
            <div className="panel-intro"><h1 ref={heading} id="areas-title" tabIndex={-1}>Learn Countries</h1><p className="scope-variant">{variants.find(variant => variant.id === route.variant)?.name}</p>
              {geographyFailed ? <p role="status">Place totals could not load. <button className="text-action" onClick={() => setGeographyAttempt(n => n + 1)}>Retry place list</button></p> : null}<div className="overview-card"><AtlasMap area={world} colorful decorative geography={geography} expanded={route.expanded} /><div><span>{geography ? geography.features.filter(f => (route.expanded || f.properties.kind === 'country') && progress.learned.includes(f.properties.id)).length : 0} learned</span><span>{geography ? geography.features.filter(f => route.expanded || f.properties.kind === 'country').length : '…'} places · {22} maps</span></div></div>
              {progress.archivedRounds.length ? <p className="legacy-note">Earlier rounds and records are retained. Updated maps start new times.</p> : null}<p className="overview-note">Pick a map to begin. Your progress and best times stay in this browser.</p>
              <label className="coverage-option"><input type="checkbox" checked={route.expanded} onChange={e => updateRoute({ ...route, expanded: e.target.checked })} /><span>Include territories & overseas areas</span></label>
              {route.variant === 'find' ? <label className="coverage-option selection-option"><input type="checkbox" checked={easySelection} onChange={e=>changeEasySelection(e.target.checked)}/><span>Easy to select small places<small>Clearer markers and larger click areas. Off: shapes only.</small></span></label> : null}
            </div>
            {continents.map(continent => <section className="continent-section" key={continent.area.id} aria-labelledby={`heading-${continent.area.id}`}><h2 id={`heading-${continent.area.id}`}>{continent.name}</h2><div className="area-grid">{continent.regions.map(area => card(area))}{offersWhole(continent.area) ? card(continent.area, true) : null}</div></section>)}
            <section className="continent-section" aria-labelledby="heading-world"><h2 id="heading-world">Everything</h2>{card(world, true)}</section>
          </div>
        </aside>
      </section>}

      {route.screen !== 'home' && route.screen !== 'play' ? <button className="atlas-menu-trigger" aria-label="Open menu" onClick={() => setOverlay('menu')}>☰</button> : null}
    </main>
    <AtlasMenu panel={overlay} onClose={() => setOverlay(null)} onHome={() => navigate('home')} onLearn={() => navigate('games')} onHelp={() => setOverlay('help')} />
  </>;
}
