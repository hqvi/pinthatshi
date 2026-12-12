import { useEffect, useMemo, useRef, useState } from 'react';
import { Map as LibreMap, setWorkerUrl, type GeoJSONSource, type StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Compass } from './Compass';
import { SoundButton } from './SoundButton';
import { divisionBounds, inIslandGroup, loadPhilippines, type Division, type DivisionLevel, type IslandGroup, type PhilippinesPack } from '../map/philippines';
import { addAtlasWater, atlasShoreLayers, atlasBoundaryLayer, atlasCoastInk, atlasHoverWash, atlasSelectionBorder } from '../map/atlas-style';
import { countryCoastlines } from '../map/coast-relief';
import { borderLines } from '../map/borders';
import { palette } from '../map/palette';
import { gridPainter } from '../map/grid-renderer';
import './philippines-preview.css';

setWorkerUrl(workerUrl);
const style: StyleSpecification = { version: 8, sources: {}, layers: [{ id: 'sea', type: 'background', paint: { 'background-color': '#a9c3c9' } }] };
const motion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350;

export function PhilippinesPreview({ onBack }: { onBack: () => void }) {
  const [pack, setPack] = useState<PhilippinesPack | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [level, setLevel] = useState<DivisionLevel>('regions');
  const [group, setGroup] = useState<IslandGroup>('All');
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLCanvasElement>(null);
  const map = useRef<LibreMap | null>(null);
  const lookup = useRef(new Map<string, Division>());
  const groupRef = useRef(group); groupRef.current = group;
  const selectedRef = useRef(selected); selectedRef.current = selected;
  const features = useMemo(() => pack ? [...pack[level].features, ...(level === 'provinces' ? pack.context.features : [])] : [], [pack, level]);
  lookup.current = new Map(features.map(f => [f.properties.id, f]));
  const choices = useMemo(() => features.filter(f => f.properties.kind !== 'context' && inIslandGroup(f, group)).sort((a,b) => a.properties.name.localeCompare(b.properties.name)), [features, group]);
  const shown = lookup.current.get(hovered ?? selected ?? '');
  const region = shown && pack?.regions.features.find(f => f.properties.id === shown.properties.regionId);
  const fit = (division?: Division) => {
    if (!map.current || !pack) return;
    const scope = division ? [division] : pack.regions.features.filter(f => inIslandGroup(f, group));
    const bounds = divisionBounds(scope), size = Math.min(map.current.getContainer().clientWidth, map.current.getContainer().clientHeight);
    map.current.stop();
    map.current.fitBounds(bounds, { padding: Math.max(24, Math.min(60, size * .1)), maxZoom: division ? 10 : 7, duration: motion() });
  };
  const fitRef = useRef(fit); fitRef.current = fit;

  useEffect(() => {
    let active = true; setFailed(false);
    loadPhilippines().then(data => { if (active) setPack(data); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    if (!pack || !host.current) return;
    let atlas: LibreMap;
    setMapFailed(false); setReady(false);
    try {
      atlas = new LibreMap({ container: host.current, style, center: [122,12], zoom: 4, maxZoom: 12, minZoom: 1, renderWorldCopies: false, attributionControl: false,
        dragRotate: false, pitchWithRotate: false, touchPitch: false,
        pixelRatio: Math.min(window.devicePixelRatio || 1, 2) });
    } catch { setMapFailed(true); return; }
    map.current = atlas;
    atlas.on('load', () => {
      addAtlasWater(atlas);
      atlas.addSource('coast', {type:'geojson',data:countryCoastlines(pack.regions),tolerance:.03});
      for (const layer of atlasShoreLayers('coast')) atlas.addLayer(layer);
      atlas.addSource('border-lines', {type:'geojson',data:{type:'FeatureCollection',features:[]},tolerance:.25});
      atlas.addSource('divisions', { type: 'geojson', promoteId: 'renderId', data: { type:'FeatureCollection', features:[] }, tolerance: 0 });
      atlas.addLayer({ id: 'land', type: 'fill', source: 'divisions', paint: {
        'fill-color': ['case', ['boolean',['feature-state','selected'],false], ['get','color'], ['get','baseColor']],
        'fill-opacity': 1,
      } });
      atlas.addLayer(atlasBoundaryLayer('border-lines'));
      atlas.addLayer(atlasCoastInk('coast'));
      atlas.addLayer(atlasHoverWash('divisions'));
      atlas.addLayer(atlasSelectionBorder('divisions'));
      setReady(true);
    });
    const drawGrid = gridPainter();
    atlas.on('render', () => { if (grid.current) drawGrid(grid.current,atlas); });
    atlas.on('dragstart', () => atlas.getCanvas().classList.add('map-dragging'));
    atlas.on('dragend', () => atlas.getCanvas().classList.remove('map-dragging'));
    let lastHover: string | null = null;
    const clearHover = () => {
      if (lastHover) atlas.setFeatureState({source:'divisions',id:`ph-${lastHover}`},{hover:false});
      lastHover = null; setHovered(null);
    };
    atlas.on('mousemove','land',event => {
      const id = String(event.features?.[0]?.properties?.id ?? '');
      const f = lookup.current.get(id);
      if (!f || !inIslandGroup(f,groupRef.current)) { clearHover(); return; }
      if (id === lastHover) return;
      clearHover(); lastHover = id;
      atlas.setFeatureState({source:'divisions',id:`ph-${id}`},{hover:true}); setHovered(id);
    });
    atlas.on('mouseleave','land',clearHover);
    atlas.on('click','land',event => {
      const id = String(event.features?.[0]?.properties?.id ?? ''), f = lookup.current.get(id);
      if (f && inIslandGroup(f,groupRef.current)) { setSelected(id); clearHover(); }
    });
    const observer = new ResizeObserver(() => { atlas.resize(); if (atlas.isStyleLoaded()) fitRef.current(lookup.current.get(selectedRef.current ?? '')); });
    observer.observe(host.current);
    return () => { observer.disconnect(); map.current = null; atlas.remove(); };
  }, [pack, attempt]);

  useEffect(() => {
    const atlas = map.current;
    if (!ready || !atlas || !pack) return;
    atlas.removeFeatureState({source:'divisions'});
    const data = features.map((f,index) => ({ ...f, id: `ph-${f.properties.id}`, properties: { ...f.properties, renderId: `ph-${f.properties.id}`,
      color: f.properties.kind === 'context' ? '#bacac5' : palette[index % palette.length],
      baseColor: !inIslandGroup(f,group) || f.properties.kind === 'context' ? '#bacac5' : '#ecdfb9',
    } }));
    (atlas.getSource('border-lines') as GeoJSONSource).setData(borderLines({type:'FeatureCollection',features}));
    (atlas.getSource('divisions') as GeoJSONSource).setData({type:'FeatureCollection',features:data});
    fitRef.current();
  }, [ready, pack, features, group]);

  useEffect(() => {
    if (!ready || !map.current) return;
    const atlas = map.current;
    if (selected) atlas.setFeatureState({source:'divisions',id:`ph-${selected}`},{selected:true});
    return () => { if (selected && map.current === atlas && atlas.getSource('divisions')) atlas.setFeatureState({source:'divisions',id:`ph-${selected}`},{selected:false}); };
  }, [selected, ready]);

  const changeLevel = (next: DivisionLevel) => { setSelected(null); setHovered(null); setLevel(next); };
  return <section className="ph-preview paper" data-cursor-variant="find" aria-labelledby="ph-title">
    <header className="ph-top panel-nav"><button className="ph-back back-button" onClick={onBack}>‹ Home</button><span>FIELD ATLAS · PHILIPPINES</span><SoundButton /></header>
    <div className="ph-heading panel-intro"><div><p className="ph-kicker eyebrow">EXPLORE THE ARCHIPELAGO</p><h1 id="ph-title" tabIndex={-1}>The Philippines</h1></div></div>
    <div className="ph-toolbar panel-nav">
      <div className="ph-levels difficulty-buttons" role="group" aria-label="Subdivision level">{(['regions','provinces'] as const).map(value => <button key={value} aria-pressed={level===value} onClick={()=>changeLevel(value)}>{value==='regions'?'Regions':'Provinces'} <small>{pack?.[value].features.length ?? '…'}</small></button>)}</div>
      <label className="ph-scope"><span>Explore</span><select className="button" aria-label="Island group" value={group} onChange={event=>{setGroup(event.target.value as IslandGroup);setSelected(null);setHovered(null);}}>{(['All','Luzon','Visayas','Mindanao'] as const).map(value=><option key={value} value={value}>{value==='All'?'All Philippines':value}</option>)}</select></label>
    </div>
    <div className="ph-body">
      <div className="ph-map map-stage" aria-label={`Philippines ${level} map`}>
        <div className="interactive-atlas" data-mode="quiz" data-interaction="pin">
        <div ref={host} className="map-canvas" />
        <canvas ref={grid} className="coordinate-grid" aria-hidden="true" />
        {!ready && !mapFailed && !failed ? <p className="ph-map-message paper" role="status">Unfolding the Philippines…</p> : null}
        {failed || mapFailed ? <div className="ph-map-message paper" role="alert"><p>{failed?'The local map could not load.':'The map renderer could not start. Try a browser with WebGL enabled.'}</p><button className="button" onClick={()=>{setMapFailed(false);setAttempt(n=>n+1);}}>Try again</button></div> : null}
        {ready ? <><div className="map-controls" aria-label="Atlas controls"><div className="map-zoom-row"><button aria-label="Zoom in" onClick={()=>map.current?.zoomIn({duration:motion()})}>+</button><button aria-label="Zoom out" onClick={()=>map.current?.zoomOut({duration:motion()})}>−</button></div><button className="fit-control" onClick={()=>fit()}>Fit area</button></div><Compass map={map.current} onReset={()=>fit()} /></> : null}
        </div>
      </div>
      <aside className="ph-info area-panel" aria-label="Division details">
        <label className="ph-picker"><span>Find a {level==='regions'?'region':'province'}</span><select className="button" disabled={!ready} value={choices.some(f=>f.properties.id===selected)?selected!:''} onChange={event=>{const f=lookup.current.get(event.target.value);setSelected(f?.properties.id??null);setHovered(null);if(f)fit(f);}}><option value="">Choose a name…</option>{choices.map(f=><option key={f.properties.id} value={f.properties.id}>{f.properties.name}</option>)}</select></label>
        <div className="ph-detail" aria-live="polite" aria-atomic="true"><p className="ph-kicker eyebrow">{shown ? shown.properties.kind==='context'?'NON-PROVINCE AREA':shown.properties.kind.toUpperCase() : 'A CLOSER LOOK'}</p><h2>{shown?.properties.name ?? 'Explore the map'}</h2><p>{shown ? `${shown.properties.islandGroup}${shown.properties.kind!=='region' ? ` · ${region?.properties.name ?? ''}` : ''}` : 'Hover or tap an area to see its name. Choose a name above to find even the smallest islands.'}</p>{shown ? <button className="ph-focus button" onClick={()=>{setSelected(shown.properties.id);fit(shown);}}>Focus on area</button> : null}</div>
        <details className="ph-notes"><summary>About this map</summary><p>Learning-map preview, not a boundary survey. No scores or progress are saved.</p><p>In province view, NCR districts, Isabela City and the Special Geographic Area are neutral context, not provinces. Province shapes are geographic envelopes and may include independent-city areas; they do not establish city jurisdiction.</p><p>Boundaries: NAMRIA / PSA via <a href="https://data.humdata.org/dataset/cod-ab-phl" target="_blank" rel="noreferrer">OCHA COD-AB</a> (<a href="https://creativecommons.org/licenses/by/3.0/igo/" target="_blank" rel="noreferrer">CC BY 3.0 IGO</a>), adapted by <a href="https://github.com/faeldon/philippines-json-maps" target="_blank" rel="noreferrer">James Faeldon</a> (<a href="/licenses/philippines-json-maps-MIT.txt" target="_blank" rel="noreferrer">MIT</a>).</p></details>
      </aside>
    </div>
  </section>;
}
