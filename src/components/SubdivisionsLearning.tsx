import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { world, type Area } from '../data/areas';
import { subdivisionPack, subdivisionPacks } from '../data/subdivision-packs';
import { acceptsAnswer } from '../game/aliases';
import { loadGeography, normalizeAnswer, type Geography, type Place } from '../map/geography';
import { shapeMetrics } from '../map/geometry';
import { AtlasMap } from './AtlasMap';
import { SoundButton } from './SoundButton';

const InteractiveAtlas = lazy(() => import('./InteractiveAtlas').then(module => ({ default: module.InteractiveAtlas })));
const PhilippinesLearning = lazy(() => import('./PhilippinesLearning').then(module => ({ default: module.SubdivisionPackLearning })));
const readCountry = () => new URLSearchParams(window.location.hash.split('?')[1]).get('country') ?? '';
const availableOrder = new Map(Object.keys(subdivisionPacks).map((id, index) => [id, index]));

export function SubdivisionsLearning({ onBack, onMenu, externallyPaused }: { onBack: () => void; onMenu: () => void; externallyPaused: boolean }) {
  const [country, setCountry] = useState(readCountry);
  const [data, setData] = useState<Geography>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');
  useEffect(() => {
    const sync = () => { setCountry(readCountry()); setSearch(''); };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    let active = true;
    setFailed(false);
    loadGeography(true).then(value => { if (active) setData(value); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);
  const countries = useMemo(() => [...(data?.features ?? [])].sort((a, b) => (availableOrder.get(a.properties.id) ?? 999) - (availableOrder.get(b.properties.id) ?? 999) || a.properties.name.localeCompare(b.properties.name)), [data]);
  const selected = countries.find(feature => feature.properties.id === country);
  const area = useMemo<Area>(() => selected ? {
    id: `subdivision-country:${selected.properties.id}`, name: selected.properties.name, level: 'region',
    bounds: shapeMetrics(selected).bounds, ids: [selected.properties.id], isolatedCountry: selected.properties.id,
  } : world, [selected]);
  const choose = (place: Place | null) => {
    if (!place) return;
    window.location.hash = `/subdivisions?country=${encodeURIComponent(place.id)}&step=levels`;
  };
  const changeCountry = () => { window.location.hash = '/subdivisions'; };
  const query = normalizeAnswer(search);
  const matches = countries.filter(({ properties: place }) => !query || normalizeAnswer(place.name).includes(query) || acceptsAnswer(place, search));
  const pack=subdivisionPack(country);
  if (selected && pack) return <Suspense fallback={<p className="quiz-loading">Opening the country pack…</p>}>
    <PhilippinesLearning key={country} pack={pack} routePath={`/subdivisions?country=${country}&`} onChangeCountry={changeCountry} onBack={onBack} onMenu={onMenu} externallyPaused={externallyPaused} />
  </Suspense>;
  return <section className="area-layout variant-layout subdivisions-picker" aria-labelledby="subdivisions-title">
    <div className="map-stage"><Suspense fallback={<AtlasMap area={area} geography={selected ? { type: 'FeatureCollection', features: [selected] } : data} />}>
      <InteractiveAtlas key={selected?.properties.id ?? 'world'} area={area} expanded easySelection selection={null} highlightedId={selected?.properties.id} onSelect={selected ? () => {} : choose} />
    </Suspense></div>
    <aside className="area-panel paper">
      <div className="panel-nav"><button className="back-button" onClick={selected ? changeCountry : onBack}>‹ {selected ? 'Change country' : 'Home'}</button><button className="home-control" aria-label="Home" onClick={onBack}>⌂</button><SoundButton /></div>
      <div className="area-scroll">
        <div className="panel-intro"><h1 id="subdivisions-title" tabIndex={-1}>{selected ? selected.properties.name : 'Learn Subdivisions'}</h1>
          <p>{selected ? 'Not available yet. This country has no reviewed subdivision pack.' : `Choose a country on the map or search below. ${availableOrder.size} countries playable; more to come.`}</p>
          {country && !selected && data ? <p role="status">That country is unavailable in this atlas. Choose another country.</p> : null}
          {failed ? <p role="status">The country list could not load. <button className="text-action" onClick={() => setAttempt(value => value + 1)}>Try again</button></p> : !data ? <p role="status">Unfolding the world…</p> : null}
          {!selected ? <form className="subdivision-search" onSubmit={event => { event.preventDefault(); if (matches.length === 1) choose(matches[0].properties); }}>
            <label htmlFor="subdivision-country-search">Search countries and territories</label>
            <input id="subdivision-country-search" type="search" value={search} onChange={event => setSearch(event.target.value)} autoComplete="off" />
          </form> : null}
        </div>
        {!selected && data ? <div className="variant-choices" aria-label="Countries and pack availability">
          {matches.length === 0 ? <p role="status">No matching countries.</p> : matches.map(({ properties: place }) => <button className="variant-choice" key={place.id} onClick={() => choose(place)}>
            <span><strong>{place.name}</strong><small>{subdivisionPack(place.id) ? `Playable · ${subdivisionPack(place.id)!.levels.map(level=>level.name).join(' / ')}` : 'Not available yet'}</small></span>
          </button>)}
        </div> : null}
      </div>
    </aside>
  </section>;
}
