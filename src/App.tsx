import { AreaCard } from './components/AreaCard';
import { AirplaneTrail } from './components/AirplaneTrail';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AtlasMap } from './components/AtlasMap';
import { allAreas, continents, findArea, world, offersWhole, type Area } from './data/areas';
import { ScopeSettings } from './components/ScopeSettings';
import { AtlasMenu } from './components/AtlasMenu';
import { CountryVariants } from './components/CountryVariants';
import { clearTypedRound, readVariant, typedCardProgress, variants, type Variant } from './game/variants';
import { HomeScreen } from './components/HomeScreen';
import type { Selection } from './components/InteractiveAtlas';
import type { Place } from './map/geography';
import { clearLearned, clearRound, readProgress, recordKey } from './game/storage';
import { loadGeography, inScope, type Geography } from './map/geography';
import { formatTime } from './game/session';
import { SoundButton } from './components/SoundButton';
import { playSound } from './game/sound';

const InteractiveAtlas = lazy(() => import('./components/InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const TypingCountries = lazy(() => import('./components/TypingCountries').then(module => ({ default: module.TypingCountries })));
const FindCountries = lazy(() => import('./components/FindCountries').then(module => ({ default: module.FindCountries })));

const CapitalsLearning = lazy(()=>import('./components/CapitalsLearning').then(m=>({default:m.CapitalsLearning})));
const FlagsLearning = lazy(()=>import('./components/FlagsLearning').then(m=>({default:m.FlagsLearning})));
const PhilippinesLearning = lazy(() => import('./components/PhilippinesLearning').then(module => ({ default: module.PhilippinesLearning })));

const SubdivisionsLearning = lazy(()=>import('./components/SubdivisionsLearning').then(m=>({default:m.SubdivisionsLearning})));

type Screen = 'subdivisions' | 'home' | 'games' | 'areas' | 'play' | 'philippines' | 'flags' | 'capitals';
type Route = { screen: Screen; area: Area; expanded: boolean; variant: Variant };
function readCoverage() { try { return localStorage.getItem('pinthatshi.coverage') === 'areas'; } catch { return false; } }
function readRoute(): Route {
  const [path, query = ''] = window.location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  return { variant: readVariant(params.get('variant')), screen: path === '/subdivisions' ? 'subdivisions' : path === '/capitals' ? 'capitals' : path === '/flags' ? 'flags' : path === '/philippines' ? 'philippines' : path === '/play' ? 'play' : path === '/games' ? 'games' : path === '/learn-countries' ? 'areas' : 'home', area: findArea(params.get('area') ?? undefined), expanded: path==='/flags' ? readCoverage() : params.has('coverage') ? params.get('coverage') === 'areas' : readCoverage() };
}
function makeHash(route: Route) {
  const path = route.screen === 'subdivisions' ? '/subdivisions' : route.screen === 'capitals' ? '/capitals' : route.screen === 'flags' ? '/flags' : route.screen === 'philippines' ? '/philippines' : route.screen === 'play' ? '/play' : route.screen === 'areas' ? '/learn-countries' : route.screen === 'games' ? '/games' : '/';
  return `#${path}?area=${route.area.id}&variant=${route.variant}&coverage=${route.expanded ? 'areas' : 'countries'}`;
}



export function App() {
  const [overlay, setOverlay] = useState<'menu' | 'help' | null>(null);
  useEffect(() => {
    const click = (event: MouseEvent) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (button && !button.disabled && !button.matches('.sound-control,.hint-button,.area-card')) playSound('click');
    };
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, []);
  const [route, setRoute] = useState<Route>(readRoute);
  const [phoneLayout, setPhoneLayout] = useState(() => window.matchMedia('(max-width:899px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width:899px)');
    const change = () => setPhoneLayout(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  const [geography, setGeography] = useState<Geography | null>(null);
  const [progress, setProgress] = useState(readProgress);
  const [geographyFailed, setGeographyFailed] = useState(false);
  const [geographyAttempt, setGeographyAttempt] = useState(0);
  useEffect(() => {
    if (!['areas','games'].includes(route.screen)) return;
    let active = true; setGeographyFailed(false);
    loadGeography(route.expanded).then(data => { if (active) setGeography(data); }).catch(() => { if (active) setGeographyFailed(true); });
    return () => { active = false; };
  }, [route.screen, route.expanded, geographyAttempt]);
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
    document.title = `${route.screen === 'subdivisions' ? 'Learn Subdivisions' : route.screen === 'capitals' ? 'Learn Capitals' : route.screen === 'flags' ? 'Learn Flags' : route.screen === 'philippines' ? 'Learn Philippine subdivisions' : route.screen === 'home' ? 'A little more of the world' : route.screen === 'games' ? 'Play & Learn' : `Learn Countries · ${route.area.name}`} · pinthatshi`;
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
  const startRound = (fresh: boolean, area = route.area) => { if (fresh) { if (route.variant === 'find') clearRound(area.id, route.expanded); else clearTypedRound(route.variant,area.id,route.expanded); } playSound('entry'); updateRoute({ ...route, area, screen: 'play' }); };
  const restartScope=()=>{clearLearned();startRound(true,inPlay?.area??route.area);};
  const candidates = [route.area, ...allAreas.filter(area => area.id !== route.area.id)];
  const inPlay = candidates.map(area => {
    if (route.variant !== 'find') { const save = typedCardProgress(route.variant,area.id,route.expanded); return save.resume ? {area,found:save.found,total:save.total,best:save.best} : null; }
    const save = progress.active?.status === 'playing' && progress.active.scopeId === area.id && progress.active.expanded === route.expanded ? progress.active : progress.rounds[recordKey(area.id,route.expanded)];
    return save ? {area,found:save.answers.filter(answer => !answer.skipped).map(answer => answer.id),total:save.order.length,best:progress.records[recordKey(area.id,route.expanded)]?.perfectBestMs??null} : null;
  }).find(Boolean);
  const card = (area: Area, wide = false) => {
    if (area.id === inPlay?.area.id) return null;
    const record = progress.records[recordKey(area.id, route.expanded)];
    const typed = route.variant === 'find' ? null : typedCardProgress(route.variant, area.id, route.expanded);
    return <AreaCard key={area.id} area={area} wide={wide} geography={geography} expanded={route.expanded}
      count={geography?.features.filter(feature => inScope(feature.properties, area, route.expanded)).length}
      bestLabel="Best"
      best={typed ? typed.best : record?.perfectBestMs}
      resume={typed ? typed.resume : !!progress.rounds[recordKey(area.id, route.expanded)]}
      onSelect={selected => startRound(false, selected)} />;
  };

  return <div className="game-shell" data-variant={route.variant}><AirplaneTrail/>
    <a href="#main-content" className="skip-link" onClick={e => { e.preventDefault(); document.querySelector<HTMLElement>('h1[tabindex]')?.focus(); }}>Skip to content</a>
    <main id="main-content" data-variant={route.variant} className={`atlas-book screen-${route.screen}${['subdivisions','philippines','flags','capitals'].includes(route.screen) && new URLSearchParams(window.location.hash.split('?')[1]).get('step')==='play' ? ' screen-play' : ''}`}>
      {route.screen === 'subdivisions' ? <Suspense fallback={<p className="quiz-loading">Opening Subdivisions…</p>}><SubdivisionsLearning onBack={()=>navigate('home')} onMenu={()=>setOverlay('menu')} externallyPaused={overlay!==null}/></Suspense> : route.screen === 'capitals' ? <Suspense fallback={<p className="quiz-loading">Opening Capitals…</p>}><CapitalsLearning onBack={()=>navigate('home')} onMenu={()=>setOverlay('menu')} externallyPaused={overlay!==null}/></Suspense> : route.screen === 'flags' ? <Suspense fallback={<p className="quiz-loading">Opening the Flags atlas…</p>}><FlagsLearning onBack={()=>navigate('home')} onMenu={()=>setOverlay('menu')} externallyPaused={overlay!==null}/></Suspense> : route.screen === 'philippines' ? <Suspense fallback={<p className="quiz-loading">Opening the Philippines atlas…</p>}><PhilippinesLearning onBack={() => navigate('home')} onMenu={() => setOverlay('menu')} externallyPaused={overlay!==null} /></Suspense> : route.screen === 'home' ? <HomeScreen onCapitals={()=>navigate('capitals')} onFlags={()=>navigate('flags')} onPhilippines={()=>navigate('subdivisions')} onLearn={() => navigate('games')} onMenu={() => setOverlay('menu')} /> : route.screen === 'games' ? <CountryVariants geography={geography} onBack={() => navigate('home')} onChoose={variant => updateRoute({ ...route, variant, screen: 'areas' })} /> : route.screen === 'play' ? <Suspense fallback={<p className="quiz-loading">Opening your country game…</p>}>{route.variant !== 'find' ? <TypingCountries onNext={area=>startRound(true,area)} onMenu={() => setOverlay('menu')} externallyPaused={overlay !== null} onHome={() => navigate('home')} key={`${route.variant}:${route.area.id}:${route.expanded}`} variant={route.variant} area={route.area} expanded={route.expanded} onExit={() => navigate('areas')} /> : <FindCountries onMenu={() => setOverlay('menu')} externallyPaused={overlay !== null} onHome={() => navigate('home')} easySelection={true} key={`${route.area.id}:${route.expanded}`} area={route.area} expanded={route.expanded} onExit={() => navigate('areas')} onNext={area => startRound(true, area)} />}</Suspense> : <section className="area-layout" aria-labelledby="areas-title">
        {!phoneLayout ? <div className="map-stage"><Suspense fallback={<AtlasMap area={world} />}><InteractiveAtlas area={world} expanded={route.expanded} easySelection={false} selection={selection} onSelect={selectPlace} /></Suspense></div> : null}
        <aside className="area-panel paper">
          <div className="panel-nav"><button className="back-button" onClick={() => navigate('games')}><span className="back-mark" aria-hidden="true">‹</span><span><small>Back to</small>Games</span></button><button className="home-control" aria-label="Home" onClick={() => navigate('home')}>⌂</button><SoundButton /></div>
          <div className="area-scroll">
            <div className="panel-intro"><h1 ref={heading} id="areas-title" tabIndex={-1}>Learn Countries</h1><p className="scope-variant">{variants.find(variant => variant.id === route.variant)?.name}</p>
              {geographyFailed ? <p role="status">Place totals could not load. <button className="text-action" onClick={() => setGeographyAttempt(n => n + 1)}>Retry place list</button></p> : null}<div className="overview-card"><AtlasMap area={world} colorful decorative geography={geography} expanded={route.expanded} /><div><span>{geography ? geography.features.filter(f => (route.expanded || f.properties.kind === 'country') && progress.learned.includes(f.properties.id)).length : 0} learned</span><span>{geography ? geography.features.filter(f => route.expanded || f.properties.kind === 'country').length : '…'} places · {22} maps</span></div></div>
              <ScopeSettings expanded={route.expanded} onCoverageChange={expanded => updateRoute({ ...route, expanded })} />
            </div>
            {inPlay ? <section className="in-play" aria-label={`In play: ${inPlay.area.name}`}><h2>In play</h2><button className="in-play-card" aria-label={`Resume ${inPlay.area.name}, ${inPlay.found.length} of ${inPlay.total} found`} onClick={() => startRound(false,inPlay.area)}><AtlasMap area={inPlay.area} colorful resolvedIds={inPlay.found} geography={geography} expanded={route.expanded}/><span><strong>{inPlay.area.name}</strong><small>{inPlay.found.length} of {inPlay.total} found</small>{inPlay.best!=null?<small className="in-play-best">Best {formatTime(inPlay.best)}</small>:null}</span></button><div className="in-play-actions"><button className="button" onClick={restartScope}>Start again</button><button className="button button-navy" onClick={() => startRound(false,inPlay.area)}>Resume</button></div></section> : null}
            {continents.map(continent => <section className="continent-section" key={continent.area.id} aria-labelledby={`heading-${continent.area.id}`}><h2 id={`heading-${continent.area.id}`}>{continent.name}</h2><div className="area-grid">{continent.regions.map(area => card(area))}{offersWhole(continent.area) ? card(continent.area, true) : null}</div></section>)}
            <section className="continent-section" aria-labelledby="heading-world"><h2 id="heading-world">Everything</h2>{card(world, true)}</section>
          </div>
        </aside>
      </section>}

      {route.screen !== 'home' && route.screen !== 'play' && route.screen !== 'philippines' ? <button className="atlas-menu-trigger" aria-label="Open menu" onClick={() => setOverlay('menu')}>☰</button> : null}
    </main>
    <AtlasMenu onCapitals={()=>navigate('capitals')} onFlags={()=>navigate('flags')} onPhilippines={() => navigate('subdivisions')} panel={overlay} onClose={() => setOverlay(null)} onHome={() => navigate('home')} onLearn={() => navigate('games')} onHelp={() => setOverlay('help')} />
  </div>;
}
