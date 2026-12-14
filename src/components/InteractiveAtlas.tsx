import { overviewZoomFloor } from '../map/overview-zoom';
import {pinResultLine} from '../game/map-feedback';
import {resolvedCapitalPoints} from '../game/capitals';
import { applyPlaceState } from '../map/feature-state';
import { territoryOwner } from '../map/territory-owner';
import { memo, useEffect, useRef, useState } from 'react';
import { Map as LibreMap, Marker, setWorkerUrl, type StyleSpecification, type GeoJSONSource } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Area } from '../data/areas';
import { inScope, type Geography, type Place } from '../map/geography';
import { longitudeInterval } from '../map/grid';
import { AtlasMap } from './AtlasMap';
import { captureMap, paintResolved } from '../map/completion';
import type { Session } from '../game/session';
import { paintArrow, feedbackBounds } from '../map/feedback';
import { countryCoastlines } from '../map/coast-relief';
import { borderLines } from '../map/borders';
import { paintGlobeFrame, visibleGlobeRadius } from '../map/globe-frame';
import { mercatorY } from '../map/cartography';
import { addAtlasWater, atlasShoreLayers, atlasBoundaryLayer, atlasCoastInk, atlasHoverWash, atlasSelectionBorder } from '../map/atlas-style';
import highlightCursor from '../assets/controls/farflung-pin-48.png';
import { gridPainter } from '../map/grid-renderer';
import { globeGrid } from '../map/globe-grid';

import { shapeMetrics, aidOpacity, framing } from '../map/geometry';
import type { ExpressionSpecification } from 'maplibre-gl';
import { scopeColors } from '../map/palette';
import { loadAreaGeography, loadAreaCoastlines } from '../map/learning-geography';
import { flagTexture } from '../map/flag-fill';
import { addMapDetails } from '../map/details';
import { Compass } from './Compass';
import { useAtlasView, ViewButton } from './ViewButton';
import pinCursor from '../assets/controls/pinthatshi-pin-48.png';
import { pickSmallPlace } from '../map/selection';

export type Selection = { place: Place; focus: boolean; revision: number } | null;
type Props = { pinFeedback?:{from:[number,number];to:[number,number]}; focusId?: string; reliefIds?: readonly string[]; interaction?: 'pin' | 'typing'; background?: boolean; highlightedId?: string; area: Area; expanded: boolean; selection: Selection; onSelect: (place: Place | null, keyboard?: boolean, pin?: [number, number]) => void; easySelection?: boolean; mode?: 'explore' | 'quiz'; answered?: readonly string[]; assisted?: readonly string[]; wrong?: Session['lastWrong']; targetId?: string; complete?: boolean; capture?: boolean; hintId?: string; fitRequest?: number; onReady?: (ready: boolean) => void; onSnapshot?: (image: string | null) => void };
const noAnswers: readonly string[] = [];
function fitHighlight(map:LibreMap,feature:Geography['features'][number],animated:boolean) {
  const [w,s,e,n]=shapeMetrics(feature).bounds,cx=(w+e)/2,cy=(s+n)/2;
  const minimum=(feature.properties.id.startsWith('PH-')||feature.properties.id.startsWith('SUB-'))?.04:1;
  const dx=Math.max(minimum,(e-w)*.65),dy=Math.max(minimum,(n-s)*.65);
  const width=map.getContainer().clientWidth,height=map.getContainer().clientHeight;
  map.fitBounds([[cx-dx,Math.max(-85,cy-dy)],[cx+dx,Math.min(85,cy+dy)]],{padding:{top:height*.12,bottom:width<900?height*.12:Math.min(170,height*.28),left:width*.14,right:width*.14},maxZoom:10,bearing:0,duration:animated?duration():0});
}

setWorkerUrl(workerUrl);
function fitRecall(map:LibreMap,feature:Geography['features'][number],animated:boolean) {
    const metrics=shapeMetrics(feature),[w,s,e,n]=metrics.bounds;
    const [lng,lat]=metrics.anchor, center:[number,number]=[lng+Math.round((map.getCenter().lng-lng)/360)*360,lat];
    const local=(feature.properties.id.startsWith('PH-')||feature.properties.id.startsWith('SUB-'));
    const dx=Math.max(local?.4:6,(e-w)*1.1),dy=Math.max(local?.3:4,(n-s)*1.1);
    const width=map.getContainer().clientWidth,height=map.getContainer().clientHeight;
    const answer=map.getContainer().closest('.quiz-map')?.querySelector('.country-answer');
    const covered=answer?Math.max(0,map.getContainer().getBoundingClientRect().bottom-answer.getBoundingClientRect().top)+16:0;
    const padding={top:Math.min(24,height*.1),bottom:Math.min(covered+24,height*.4),left:width*.1,right:width*.1};
    const camera=map.cameraForBounds([[center[0]-dx,Math.max(-85,lat-dy)],[center[0]+dx,Math.min(85,lat+dy)]],{padding,maxZoom:local?9:4.5});
    map.easeTo({center,zoom:camera?.zoom??map.getZoom(),padding,bearing:0,pitch:0,duration:animated&&duration()?550:0});
}

const style: StyleSpecification = { version: 8, projection: { type: 'vertical-perspective' }, light: { anchor: 'viewport', color: '#fff2d7', intensity: .48, position: [1.4, 310, 42] }, sources: {}, layers: [{ id: 'water', type: 'background', paint: { 'background-color': '#a9c3c9' } }] };
const duration = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350;

function fitArea(map: LibreMap, area: Area, animate = true, data?: Geography | null, expanded = false, _background = false) {
  const flat = map.getProjection()?.type === 'mercator';
  if (!flat) {
    const size = Math.min(map.getContainer().clientWidth, map.getContainer().clientHeight);
    const base = Math.log2(Math.max(size, 180) / 196) + .25;
    map.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
    map.setMinZoom(-1); map.setMaxZoom(12); map.setMinZoom(base);
    const center: [number, number] = area.level === 'world' ? [0,15] : [(area.bounds[0] + area.bounds[2]) / 2, (area.bounds[1] + area.bounds[3]) / 2];
    if (area.level === 'world') map.easeTo({ center, zoom: base, duration: animate ? duration() : 0 });
    else {
      const bounds = data ? framing(data, area, new Set(data.features.filter(feature => inScope(feature.properties, area, expanded)).map(feature => feature.properties.id))) : area.bounds;
      const box: [[number,number],[number,number]] = [[bounds[0], Math.max(-85,bounds[1])],[bounds[2],Math.min(85,bounds[3])]];
      const padding = Math.min(map.getContainer().clientWidth,map.getContainer().clientHeight) * .23;
      map.setMinZoom(-1);
      const camera = map.cameraForBounds(box, {padding, maxZoom:12});
      map.setMinZoom(overviewZoomFloor(camera?.zoom));
      map.fitBounds(box, { padding, maxZoom: 12, duration: animate ? duration() : 0 });
    }
    return;
  }
  const minimum = Math.max(-1,Math.log2(Math.max(180,map.getContainer().clientHeight)/512)+.12);
  map.setMinZoom(minimum); map.setMaxZoom(12);
  if (area.level === 'world') {
    const margin = Math.min(map.getContainer().clientWidth,map.getContainer().clientHeight) < 500 ? 24 : 42;
    map.setPadding({top:0,bottom:0,left:0,right:0});
    const spanY = mercatorY(-60) - mercatorY(85);
    const scale = Math.min(map.getContainer().clientWidth - margin * 2, (map.getContainer().clientHeight - margin * 2) / spanY);
    const middleY = (mercatorY(-60) + mercatorY(85)) / 2;
    // Mercator clamps its camera to the equator when the viewport is taller than
    // the projected world. Offset the optical center to center the land bounds.
    const fittedZoom = Math.max(minimum,Math.log2(Math.max(1,scale)/512));
    map.setMinZoom(overviewZoomFloor(fittedZoom));
    map.easeTo({center:[0,0],zoom:fittedZoom,padding:{top:Math.max(0,2*scale*(.5-middleY)),bottom:0,left:0,right:0},bearing:0,pitch:0,duration:animate ? duration() : 0});
    return;
  }
  const bounds=data?framing(data,area,new Set(data.features.filter(f=>inScope(f.properties,area,expanded)).map(f=>f.properties.id))):area.bounds;
  const [west, south, east, north] = bounds;
  const small = map.getContainer().clientWidth < 500;
  const box: [[number,number],[number,number]] = [[west, Math.max(-85, south)], [east, Math.min(85, north)]];
  const padding = Math.min(small ? 32 : 45, map.getContainer().clientHeight * .15);
  map.setMinZoom(-1);
  const camera = map.cameraForBounds(box, {padding, maxZoom:6});
  map.setMinZoom(overviewZoomFloor(camera?.zoom));
  map.fitBounds(box, { padding, maxZoom: 6, duration: animate ? duration() : 0 });
}

export const InteractiveAtlas = memo(function InteractiveAtlas({ pinFeedback, focusId, reliefIds, interaction = 'pin', background = false, highlightedId, area, expanded, selection, onSelect, easySelection = true, mode = 'explore', answered = noAnswers, assisted = noAnswers, wrong, targetId, complete = false, capture = true, hintId, fitRequest = 0, onReady, onSnapshot }: Props) {
  const preferredView = useAtlasView();
  const view = area.subject==='philippines'||area.subject==='subdivisions'||area.isolatedCountry ? 'map' : preferredView;
  const renderCount = useRef(0); renderCount.current++;
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LibreMap | null>(null);
  const dataRef = useRef<Geography | null>(null);
  const unresolvedIds=useRef<string[]>([]);
  const overlay = useRef<HTMLCanvasElement>(null);
  const feedbackCanvas = useRef<HTMLCanvasElement>(null);
  const gridCanvas = useRef<HTMLCanvasElement>(null);
  const [mapInstance, setMapInstance] = useState<LibreMap | null>(null);
  const [tilesFailed, setTilesFailed] = useState(false);
  const latest = useRef({ focusId, highlightedId, interaction, background, area, expanded, onSelect, easySelection, mode, answered, wrong, targetId, hintId, complete, onReady, onSnapshot });
  latest.current = { focusId, highlightedId, interaction, background, area, expanded, onSelect, easySelection, mode, answered, wrong, targetId, hintId, complete, onReady, onSnapshot };
  const [phase, setPhase] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [keyboardName, setKeyboardName] = useState('');
  const zoomInButton = useRef<HTMLButtonElement>(null), zoomOutButton = useRef<HTMLButtonElement>(null);
  const zoom = mapRef.current?.getZoom() ?? 0;

  useEffect(() => {
    let disposed = false;
    let map: LibreMap | undefined;

    let observer: ResizeObserver | undefined;
    setPhase('loading');
    Promise.all([loadAreaGeography(area,expanded), loadAreaCoastlines(area)]).then(([data, coastline]) => {
      if (disposed || !container.current) return;
      dataRef.current = data;
      try {
        map = new LibreMap({ container: container.current, style:{...style,projection:{type:view==='map'?'mercator':'vertical-perspective'}}, pixelRatio:Math.min(devicePixelRatio||1,window.innerWidth<900?2:3), center: [0, 15], zoom: 1, minZoom: -1, maxZoom: 12, attributionControl: false, doubleClickZoom: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, renderWorldCopies: false, cooperativeGestures: false, canvasContextAttributes: { preserveDrawingBuffer: capture, antialias: true } });
        mapRef.current = map; setMapInstance(map);
        const atlas = map;
        atlas.touchZoomRotate.disableRotation();
        atlas.doubleClickZoom.disable();
        let rightDown: { x: number; y: number } | undefined;
        atlas.on('mousedown', event => { if (event.originalEvent.button === 2) rightDown = event.point; });
        atlas.on('contextmenu', event => { event.preventDefault(); if (event.originalEvent.button !== 2) return; if (rightDown && Math.hypot(event.point.x - rightDown.x, event.point.y - rightDown.y) > 5) return; atlas.zoomTo(Math.min(atlas.getMaxZoom(), atlas.getZoom() + .75), { around: event.lngLat, duration: duration() ? 180 : 0 }); });
        atlas.keyboard.disableRotation();
        const subject=(area.subject==='philippines'||area.subject==='subdivisions')?'division':'country', subjects=(area.subject==='philippines'||area.subject==='subdivisions')?'divisions':'countries';
        atlas.getCanvas().setAttribute('aria-label', latest.current.area.capitalMode==='pin' ? 'Pin the capital within 150 km. Arrow keys pan; Enter pins the map centre; Space gives a hint.' : latest.current.area.subject==='flags'&&latest.current.area.flagMode==='match' ? 'Atlas. Drag to explore; choose your answer from the flag options. Space gives a hint.' : latest.current.background ? 'Atlas background. Drag to explore; scroll or pinch to zoom.' : latest.current.interaction === 'typing' ? `Atlas. Drag or use arrow keys to explore; plus and minus zoom. Type your answer in the answer field.` : latest.current.mode === 'quiz' ? `Quiz atlas. Arrow keys select ${subjects}; plus and minus zoom. Enter pins the selected ${subject}; Space gives a hint.` : `Interactive atlas. Arrow keys pan; plus and minus zoom. Click a ${subject} to explore its outline.`);
        let ready = false;
        const timings: number[] = [];
        const paintFlatGrid = gridPainter();
        let painted = '';
        let paintedState: unknown;
        const updateGrid = () => {
          if (disposed || !ready) return;
          const camera = `${atlas.getCenter().lng},${atlas.getCenter().lat},${atlas.getZoom()},${atlas.getBearing()},${atlas.getPitch()},${atlas.getContainer().clientWidth},${atlas.getContainer().clientHeight},${atlas.getProjection()?.type}`;
          if (camera === painted && paintedState === latest.current) return;
          painted = camera; paintedState = latest.current;
          const started = performance.now();
          if (zoomInButton.current) zoomInButton.current.disabled = atlas.getZoom() >= atlas.getMaxZoom() - .01;
          if (zoomOutButton.current) zoomOutButton.current.disabled = atlas.getZoom() <= atlas.getMinZoom() + .01;

          if (gridCanvas.current) { if (atlas.getProjection()?.type === 'mercator') paintFlatGrid(gridCanvas.current, atlas); else paintGlobeFrame(gridCanvas.current, atlas); }
          if (overlay.current) paintResolved(overlay.current, atlas, dataRef.current ?? data, latest.current.answered, latest.current.complete, feedbackBounds(atlas,data,latest.current.wrong ?? null,latest.current.targetId,!!latest.current.hintId),latest.current.highlightedId, unresolvedIds.current);
          if (feedbackCanvas.current) paintArrow(feedbackCanvas.current, atlas, data, latest.current.wrong ?? null, latest.current.targetId, !!latest.current.hintId);
          if (container.current) {
            container.current.parentElement!.dataset.mapZoom = atlas.getZoom().toFixed(2);
            container.current.parentElement!.dataset.mapCenter = `${atlas.getCenter().lng},${atlas.getCenter().lat}`;
            const elapsed = performance.now() - started;
            container.current.parentElement!.dataset.overlayMs = elapsed.toFixed(2);
            { timings.push(elapsed); if (timings.length > 120) timings.shift(); container.current.parentElement!.dataset.overlaySamples = String(timings.length); container.current.parentElement!.dataset.overlayP95 = [...timings].sort((a,b) => a-b)[Math.floor((timings.length-1)*.95)].toFixed(2); }
          }
        };
        atlas.on('render', updateGrid);
        atlas.on('webglcontextlost', () => { if (!disposed) setPhase('error'); });
        atlas.on('webglcontextrestored', () => { if (!disposed) { setPhase('ready'); updateGrid(); } });
        atlas.on('error', event => { if (!disposed && 'sourceId' in event && event.sourceId === 'openfreemap') setTilesFailed(true); });
        atlas.on('load', () => {
          if (disposed) return;
          addAtlasWater(atlas);
          atlas.addSource('globe-grid', {type: 'geojson', data: globeGrid()});
          atlas.addLayer({id: 'graticule', type: 'line', source: 'globe-grid', paint: {'line-color': '#50696c', 'line-width': .75, 'line-opacity': .35}});
          atlas.addSource('places', { type: 'geojson', data, promoteId: 'id', tolerance: .25, maxzoom: 12 });
          atlas.addSource('border-lines', { type: 'geojson', data: borderLines(data), tolerance: .25 });
          atlas.addSource('coast', { type: 'geojson', data: coastline, tolerance: .03 });
          for (const layer of atlasShoreLayers('coast')) atlas.addLayer(layer);
          // Offset the physical coastline under land: shared inland borders never extrude.
          atlas.addSource('country-coasts',{type:'geojson',data:countryCoastlines(data)});
          atlas.addLayer({ id: 'coast-shadow', type: 'line', source: 'country-coasts', filter:['in',['get','id'],['literal',[]]], layout: { 'line-join': 'round', visibility: 'none' }, paint: { 'line-color': '#b84f3f', 'line-width': 5, 'line-translate': [3,4], 'line-translate-anchor': 'viewport', 'line-opacity': .9 } });
          atlas.addLayer({ id: 'land', type: 'fill', source: 'places', paint: { 'fill-color': ['case', ['boolean', ['feature-state', 'selected'], false], ['coalesce', ['feature-state', 'color'], ['get', 'color']], ['boolean', ['feature-state', 'active'], false], '#ecdfb9', '#b8c8c4'], 'fill-opacity': 1 } });
          atlas.addLayer(atlasBoundaryLayer('border-lines'));
          atlas.addLayer(atlasCoastInk('coast'));
          atlas.addLayer(atlasHoverWash('places'));
          atlas.addLayer({ id: 'wrong-wash', type: 'fill', source: 'places', paint: { 'fill-color': '#c0362d', 'fill-opacity': ['case', ['boolean', ['feature-state', 'wrong'], false], .24, 0] } });
          atlas.addLayer(atlasSelectionBorder('places'));
          atlas.addLayer({ id: 'raised-countries', type: 'fill-extrusion', source: 'places',
            filter: ['in', ['get', 'id'], ['literal', []]],
            paint: {
              'fill-extrusion-color': ['coalesce', ['feature-state', 'color'], ['get', 'color']],
              'fill-extrusion-height': ['interpolate', ['exponential', .5], ['zoom'], 0, 130000, 4, 26000, 8, 1700, 12, 100],
              'fill-extrusion-vertical-gradient': true
            }
          });
          const points = data.features.map(feature => {
            const metrics = shapeMetrics(feature);
            const opacity = Object.fromEntries(Array.from({ length: 49 }, (_, i) => [`a${i}`, aidOpacity(metrics.selectionSize, i / 4)]));
            return { type: 'Feature' as const, id: feature.id, properties: { ...feature.properties, ...opacity }, geometry: { type: 'Point' as const, coordinates: metrics.anchor } };
          });
          const placeById = new Map(data.features.map(f => [f.properties.id, f]));
          atlas.addSource('small-places', { type: 'geojson', promoteId: 'id', data: { type: 'FeatureCollection', features: points } });
          const ringOpacity = (alpha=1) => ['interpolate', ['linear'], ['zoom'], ...Array.from({ length: 49 }, (_, i) => [i / 4, ['case', ['all',['boolean', ['feature-state', 'active'], false],['boolean',['feature-state','easy'],true]], ['*', alpha, ['case',['boolean',['feature-state','selected'],false],.4,.95], ['get', `a${i}`]], 0]]).flat()] as ExpressionSpecification;
          for (const [id, radius, stroke, width] of [['small-place-halos', 13, '#f8f0dc', 3], ['small-place-dots', 10, '#5b4934', 1.6]] as const) atlas.addLayer({ id, type: 'circle', source: 'small-places', paint: { 'circle-radius': ['interpolate',['linear'],['zoom'],0,radius*.4,2,radius*.6,4,radius], 'circle-color': '#f4e9cd', 'circle-opacity': ringOpacity(.16), 'circle-stroke-color': id === 'small-place-dots' ? ['case', ['boolean', ['feature-state', 'wrong'], false], '#c0362d', ['boolean', ['feature-state', 'selected'], false], ['coalesce', ['feature-state', 'color'], stroke], stroke] : stroke, 'circle-stroke-width': width, 'circle-stroke-opacity': ringOpacity() } });
          let scopeArea = latest.current.area, scopeExpanded = latest.current.expanded;
          let eligible = data.features.filter(f=>inScope(f.properties,scopeArea,scopeExpanded));
          const hitAt = (x: number, y: number) => {
            if (atlas.getProjection()?.type !== 'mercator' && Math.hypot(x - atlas.getContainer().clientWidth / 2, y - atlas.getContainer().clientHeight / 2) > visibleGlobeRadius(atlas)) return null;
            if((latest.current.area.subject==='philippines'||latest.current.area.subject==='subdivisions') && atlas.queryRenderedFeatures([x,y],{layers:['land']}).some(hit=>placeById.get(String(hit.id))?.properties.kind==='area'))return null;
            if(latest.current.easySelection){
              if(scopeArea !== latest.current.area || scopeExpanded !== latest.current.expanded) { scopeArea = latest.current.area; scopeExpanded = latest.current.expanded; eligible = data.features.filter(f=>inScope(f.properties,scopeArea,scopeExpanded)); }
              const aid=pickSmallPlace(atlas,eligible,{x,y},latest.current.mode==='quiz'?latest.current.answered:[],window.matchMedia('(pointer: coarse)').matches);
              if(aid)return aid;
            }
            return atlas.queryRenderedFeatures([x,y], { layers: ['land'] }).map(hit => placeById.get(String(hit.id))?.properties).find(p => p && inScope(p, latest.current.area, latest.current.expanded)) ?? null;
          };
          const impactAt = (x:number,y:number) => {
            const ring=document.createElement('span'); ring.className='pin-impact';ring.style.left=`${x}px`;ring.style.top=`${y}px`;
            atlas.getContainer().append(ring);
            window.setTimeout(()=>{ring.remove();},450);
          };
          const chooseAt = (x: number, y: number, keyboard = false) => {
            if(latest.current.interaction==='pin'&&!latest.current.background&&!latest.current.complete)impactAt(x,y);
            // The paper and stationary meridian ring are outside the playable globe.
            const container = atlas.getContainer();
            if (atlas.getProjection()?.type !== 'mercator' && Math.hypot(x - container.clientWidth / 2, y - container.clientHeight / 2) > visibleGlobeRadius(atlas)) return;
            const coordinate = atlas.unproject([x,y]);
            latest.current.onSelect(hitAt(x,y), keyboard, [coordinate.lng, coordinate.lat]);
          };
          atlas.on('click', event => chooseAt(event.point.x, event.point.y));
          let keyboardPlace: Place | undefined;
          atlas.getCanvas().addEventListener('keydown', event => {
            if (latest.current.mode !== 'quiz' || latest.current.interaction !== 'pin' || latest.current.complete || event.altKey || event.ctrlKey || event.metaKey) return;
            if(latest.current.area.capitalMode==='pin'){
              const delta:Record<string,[number,number]>={ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]};
              if(delta[event.key]){event.preventDefault();event.stopImmediatePropagation();atlas.panBy(delta[event.key],{duration:100});return;}
              if(event.key==='Enter'){event.preventDefault();event.stopImmediatePropagation();chooseAt(atlas.getContainer().clientWidth/2,atlas.getContainer().clientHeight/2,true);return;}
            }
            if (event.key.startsWith('Arrow')) {
              event.preventDefault(); event.stopImmediatePropagation();
              const pool = data.features.filter(feature => inScope(feature.properties, latest.current.area, latest.current.expanded) && !latest.current.answered.includes(feature.properties.id)).map(feature => feature.properties).sort((a,b) => a.name.localeCompare(b.name));
              if (!pool.length) return;
              const previous = pool.findIndex(place => place.id === keyboardPlace?.id);
              const step = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
              if (keyboardPlace) atlas.setFeatureState({ source: 'places', id: keyboardPlace.id }, { keyboard: false });
              keyboardPlace = pool[previous < 0 ? step > 0 ? 0 : pool.length - 1 : (previous + step + pool.length) % pool.length];
              atlas.setFeatureState({ source: 'places', id: keyboardPlace.id }, { keyboard: true });
              setKeyboardName(`${keyboardPlace.name} selected. Press Enter to pin.`);
              const feature = data.features.find(item => item.properties.id === keyboardPlace!.id)!;
              atlas.easeTo({ center: shapeMetrics(feature).anchor, duration: 0 });
            } else if (event.key === 'Enter') {
              event.preventDefault();
              if (keyboardPlace) latest.current.onSelect(keyboardPlace, true, shapeMetrics(data.features.find(feature => feature.properties.id === keyboardPlace!.id)!).anchor);
              else chooseAt(atlas.getContainer().clientWidth / 2, atlas.getContainer().clientHeight / 2, true);
            }
          }, true);
          let hovered: string | number | undefined;
          const clearHover = () => { if (hovered !== undefined) atlas.setFeatureState({ source: 'places', id: hovered }, { hover: false }); hovered = undefined; };
          let lastHover = 0;
          atlas.on('mousemove', event => {
            if (atlas.isMoving() || performance.now()-lastHover < 32) return;
            lastHover = performance.now();
            if (latest.current.background) return;
            const hit = hitAt(event.point.x, event.point.y);
            if (hit?.id !== hovered) { clearHover(); hovered = hit?.id; if (hovered !== undefined) atlas.setFeatureState({ source: 'places', id: hovered }, { hover: true }); }
          });
          atlas.getCanvas().addEventListener('mouseleave', clearHover);
          atlas.on('dragstart', () => { clearHover(); atlas.getCanvas().classList.add('map-dragging'); });
          atlas.on('dragend', () => atlas.getCanvas().classList.remove('map-dragging'));
          if(area.isolatedCountry||area.subject==='subdivisions'){/* Country previews use only isolated local geometry; foreign detail tiles cannot leak. */}else if(area.subject==='philippines')void import('../map/philippines').then(m=>m.loadPhilippinesDetailMask()).then(mask=>{if(!disposed)addMapDetails(atlas,mask);}).catch(()=>{/* Local quiz geometry remains available. */});else addMapDetails(atlas);
          atlas.moveLayer('graticule', 'hover-wash');
          fitArea(atlas, latest.current.area, false, data,latest.current.expanded);
          const localReady = () => {
            if (!disposed && ['places', 'coast', 'small-places'].every(id => atlas.getSource(id) && atlas.isSourceLoaded(id))) { ready = true; setPhase('ready'); atlas.triggerRepaint(); }
          };
          atlas.on('sourcedata', localReady);
          atlas.once('idle', localReady);
          updateGrid();
        });
        observer = new ResizeObserver(() => {
          // Keyboard resizing must not compete with the current country camera.
          if (latest.current.highlightedId || latest.current.focusId) atlas.stop();
          atlas.resize();
          const highlighted=dataRef.current?.features.find(f=>f.properties.id===latest.current.highlightedId);
          const recalled=dataRef.current?.features.find(f=>f.properties.id===latest.current.focusId);
          if(highlighted)fitHighlight(atlas,highlighted,false);
          else if(recalled)fitRecall(atlas,recalled,false);
          else if (latest.current.area.isolatedCountry || (latest.current.area.subject==='philippines'||latest.current.area.subject==='subdivisions')&&latest.current.mode==='explore') fitArea(atlas, latest.current.area, false, dataRef.current, latest.current.expanded);
          else if (latest.current.background) fitArea(atlas, latest.current.area, false, dataRef.current, latest.current.expanded, true);
          updateGrid();
        });
        observer.observe(container.current);
      } catch { if (!disposed) setPhase('error'); }
    }).catch(() => { if (!disposed) setPhase('error'); });
    return () => { disposed = true; observer?.disconnect(); map?.remove(); mapRef.current = null; };
  }, [attempt, expanded, area.subject, area.divisionLevel, area.isolatedCountry, area.subdivision?.country, area.subdivision?.level]);

  useEffect(() => {
    const map = mapRef.current, data = dataRef.current;
    if (phase !== 'ready' || !map || !data) return;
    unresolvedIds.current=mode==='quiz'&&!complete?data.features.filter(f=>inScope(f.properties,area,expanded)&&!answered.includes(f.properties.id)).map(f=>f.properties.id):[];
    const colors = scopeColors(data, area, expanded);
    for (const feature of data.features) {
      const id = feature.properties.id;
      const rawColor = colors.get(id) ?? feature.properties.color;
      const opacity = assisted.includes(id) ? .5 : id === answered.at(-1) ? .9 : .72;
      const tint = (amount: number) => '#' + [0, 1, 2].map(i => Math.round(parseInt(rawColor.slice(1 + i * 2, 3 + i * 2), 16) * amount + [236, 223, 185][i] * (1 - amount)).toString(16).padStart(2, '0')).join('');
      const composite = tint(opacity);
      const state = { highlighted: id === highlightedId, easy:easySelection, color: mode === 'quiz' ? composite : rawColor, wrong: id === wrong?.id, active: inScope(feature.properties, area, expanded), selected: mode === 'quiz' ? answered.includes(feature.properties.id) : feature.id === selection?.place.id && inScope(feature.properties, area, expanded), hint: feature.id === hintId };
      applyPlaceState(map,feature.id??id,state);
    }
    map.setFilter('coast-shadow',['in',['get','id'],['literal',[...(reliefIds ?? answered)]]]);
    map.setFilter('raised-countries', ['in', ['get', 'id'], ['literal', mode === 'quiz' ? [...answered] : []]]);
    map.setPaintProperty('land', 'fill-color', ['case', ['boolean', ['feature-state', 'selected'], false], ['coalesce', ['feature-state', 'color'], ['get', 'color']], ['boolean', ['feature-state', 'highlighted'], false], '#dfe7ba', ['boolean', ['feature-state', 'active'], false], highlightedId ? '#c4cbbd' : '#ecdfb9', complete ? '#b2c4c3' : '#bacac5']);
    const coloredData = { ...data, features: data.features.map(f => ({ ...f, properties: { ...f.properties, color: colors.get(f.properties.id) ?? f.properties.color } })) };
    dataRef.current = coloredData;
    map.triggerRepaint();
  }, [area, expanded, selection, phase, answered, complete, mode, hintId, wrong, assisted,easySelection, highlightedId, view, reliefIds]);

  useEffect(() => { latest.current.onReady?.(phase === 'ready'); if (phase === 'error' && complete) latest.current.onSnapshot?.(null); }, [phase, complete]);
  useEffect(() => { if (fitRequest && phase === 'ready' && mapRef.current) fitArea(mapRef.current, area, true, dataRef.current, expanded); }, [fitRequest, phase, area, expanded]);

  useEffect(()=>{
    const map=mapRef.current;if(phase!=='ready'||!map)return;
    const data={type:'FeatureCollection' as const,features:pinFeedback?[{type:'Feature' as const,geometry:{type:'LineString' as const,coordinates:pinResultLine(pinFeedback.from,pinFeedback.to)},properties:{}}]:[]};
    const source=map.getSource('capital-pin-result') as GeoJSONSource|undefined;if(source)source.setData(data);else if(pinFeedback){map.addSource('capital-pin-result',{type:'geojson',data});map.addLayer({id:'capital-pin-result',type:'line',source:'capital-pin-result',paint:{'line-color':'#2b2118','line-width':2,'line-dasharray':[2,2]}});}
    const tap={type:'FeatureCollection' as const,features:pinFeedback?[{type:'Feature' as const,geometry:{type:'Point' as const,coordinates:pinFeedback.from},properties:{}}]:[]};
    const pointSource=map.getSource('capital-pin-tap') as GeoJSONSource|undefined;if(pointSource)pointSource.setData(tap);else if(pinFeedback){map.addSource('capital-pin-tap',{type:'geojson',data:tap});map.addLayer({id:'capital-pin-tap',type:'circle',source:'capital-pin-tap',paint:{'circle-radius':4,'circle-color':'#cba762','circle-stroke-color':'#fff3d5','circle-stroke-width':2}});}
  },[phase,pinFeedback]);

  useEffect(()=>{
    const map=mapRef.current,data=dataRef.current;if(area.subject!=='capitals'||phase!=='ready'||!map||!data)return;
    const visible=new Set([...answered,...(hintId?[hintId]:[])]);
    const cities=resolvedCapitalPoints([...visible]);
    const source=map.getSource('capital-cities') as GeoJSONSource|undefined;if(source)source.setData(cities);else if(!source){map.addSource('capital-cities',{type:'geojson',data:cities});map.addLayer({id:'capital-cities',type:'circle',source:'capital-cities',paint:{'circle-radius':5,'circle-color':'#bd342b','circle-stroke-color':'#fff3d5','circle-stroke-width':2}});}
  },[area.subject,phase,answered,hintId]);

  useEffect(()=>{
    const map=mapRef.current,data=dataRef.current;if(area.subject!=='flags'||phase!=='ready'||!map||!data)return;
    let active=true;const found=new Set(answered);
    for(const layer of map.getStyle().layers??[])if(layer.id.startsWith('flag-fill-')&&!found.has(layer.id.split('-').at(-1)!)){map.removeLayer(layer.id);map.removeSource(layer.id);}
    for(const id of found){const name=`flag-fill-0-${id}`,feature=data.features.find(f=>f.properties.id===id);if(!feature?.properties.flagDesign||map.getSource(name))continue;
      void flagTexture(feature).then(parts=>{if(!active||map.getSource(name))return;parts.forEach((texture,index)=>{const key=`flag-fill-${index}-${id}`;map.addSource(key,{type:'image',url:texture.url,coordinates:texture.coordinates});map.addLayer({id:key,type:'raster',source:key,paint:{'raster-opacity':1,'raster-fade-duration':0}},'boundaries');});}).catch(()=>{/* Local coloured fill and labels remain available if an image fails. */});
    }
    return()=>{active=false;};
  },[answered,phase,area.subject]);

  useEffect(() => {
    const map = mapRef.current, data = dataRef.current;
    if (!complete || !capture || phase !== 'ready' || !map || !data) return;
    let active = true;
    const takeSnapshot = () => {
      if (!active || !overlay.current) return;
      active = false;
      try { paintResolved(overlay.current, map, data, answered, true); latest.current.onSnapshot?.(captureMap(map, overlay.current, gridCanvas.current)); }
      catch { latest.current.onSnapshot?.(null); }
    };
    // The game covers the live map before requesting this scope-wide capture.
    fitArea(map, area, false, data, expanded);
    map.once('idle', takeSnapshot); map.triggerRepaint();
    const timeout = window.setTimeout(takeSnapshot, 4000);
    return () => { active = false; clearTimeout(timeout); map.off('idle', takeSnapshot); };
  }, [complete, capture, phase, answered, area, expanded]);

  useEffect(() => {
    const map = mapRef.current, feature = dataRef.current?.features.find(f => f.properties.id === hintId);
    if (phase !== 'ready' || !map || !feature) return;
    const point = shapeMetrics(feature).anchor;
    const position = map.project(point), width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
    if ((map.getProjection()?.type !== 'mercator' && Math.hypot(position.x - width / 2, position.y - height / 2) > visibleGlobeRadius(map) * .8) || position.x < 30 || position.x > width - 30 || position.y < 30 || position.y > height - 30) map.panTo(point, { duration: duration() });
  }, [hintId, phase]);

  useEffect(() => {
    const map = mapRef.current;
    if (phase !== 'ready' || !map) return;
    map.setProjection({ type: view === 'globe' ? 'vertical-perspective' : 'mercator' });
    map.setRenderWorldCopies(!!area.subdivision?.wrapLongitude || !area.isolatedCountry && area.subject!=='philippines'&&area.subject!=='subdivisions' && view === 'map');
    if (view === 'globe') { map.touchZoomRotate.enableRotation(); map.dragRotate.enable(); }
    else { map.touchZoomRotate.disableRotation(); map.dragRotate.disable(); map.setBearing(0); }
    map.setLayoutProperty('coast-shadow','visibility',view === 'globe' ? 'visible' : 'none');
    map.setLayoutProperty('raised-countries', 'visibility', 'none');
    map.setLayoutProperty('ocean-waves', 'visibility', view === 'map' ? 'visible' : 'none');
    map.setLayoutProperty('sea-waves', 'visibility', view === 'globe' ? 'visible' : 'none');
    map.setLayoutProperty('graticule', 'visibility', view === 'globe' ? 'visible' : 'none');
    fitArea(map, area, false, dataRef.current, expanded, background);
  }, [view, phase, area, expanded, background]);

  useEffect(() => { if (phase === 'ready' && mapRef.current && !highlightedId) fitArea(mapRef.current, area, true, dataRef.current, expanded, background); }, [area, phase, expanded, background]);

  useEffect(() => {
    const map = mapRef.current, feature = dataRef.current?.features.find(feature => feature.properties.id === highlightedId);
    if (phase !== 'ready' || !map || !feature) return;
    fitHighlight(map,feature,true);
  }, [highlightedId, phase, view]);

  useEffect(()=>{
    const map=mapRef.current,feature=dataRef.current?.features.find(f=>f.properties.id===focusId);
    if(phase!=='ready'||!map||!feature)return;
    fitRecall(map,feature,true);
  },[focusId,phase,view]);

  useEffect(() => {
    const map = mapRef.current;
    if (phase !== 'ready' || !map || !selection || !inScope(selection.place, area, expanded)) return;
    const place = selection.place;
    if (selection.focus) {
      const feature = dataRef.current?.features.find(f => f.id === place.id);
      if (feature) {
        const vertices = (feature.geometry.type === 'Polygon' ? feature.geometry.coordinates : feature.geometry.coordinates.flat()).flat();
        const [west, east] = longitudeInterval(vertices.map(p => p[0]));
        const ys = vertices.map(p => p[1]);
        map.fitBounds([[west, Math.min(...ys)], [east, Math.max(...ys)]], { padding: 65, maxZoom: 7, duration: duration() });
      }
    }
    const label = document.createElement('span');
    label.className = 'country-plaque';
    const dot = document.createElement('i'); dot.style.backgroundColor = place.color;
    label.append(dot, document.createTextNode(place.name));
    const owner=territoryOwner(place);if(owner){const tag=document.createElement('small');tag.className='territory-owner';tag.textContent=owner;tag.title=place.parent;label.append(tag);}
    const longitude = place.longitude + Math.round((map.getCenter().lng - place.longitude) / 360) * 360;
    const marker = new Marker({ element: label, anchor: 'center' }).setLngLat([longitude, place.latitude]).addTo(map);
    return () => { marker.remove(); };
  }, [selection, phase, area, expanded]);

  return <div className="interactive-atlas" data-view={view} data-mode={mode} data-interaction={interaction} data-map-state={phase} data-easy-selection={easySelection} data-react-renders={renderCount.current} data-map-zoom={zoom.toFixed(2)} style={{ '--map-pin': `url("${interaction === 'typing' ? highlightCursor : pinCursor}") ${interaction === 'typing' ? 24 : 24} ${interaction === 'typing' ? 34 : 38}, default` } as React.CSSProperties}>
    <div className="map-canvas" ref={container} />
    <span className="map-keyboard-status" role="status">{keyboardName}</span>
    <canvas ref={gridCanvas} className="coordinate-grid" aria-hidden="true" />
    <canvas ref={feedbackCanvas} className="feedback-overlay" aria-hidden="true" />
    <canvas ref={overlay} className="resolved-overlay" aria-hidden="true" />
    {phase !== 'ready' ? <div className="atlas-fallback"><AtlasMap area={area} geography={dataRef.current} /><p role="status" className="paper">{phase === 'loading' ? 'Unfolding the atlas…' : 'Interactive map unavailable. The overview is still here.'}{phase === 'error' ? <button onClick={() => setAttempt(value => value + 1)}>Try again</button> : null}</p></div> : null}
    {area.subject!=='philippines'&&area.subject!=='subdivisions'&&!area.isolatedCountry ? <div className="map-view-toggle"><ViewButton /></div> : null}<div className="map-controls" aria-label="Atlas controls"><div className="map-zoom-row"><button ref={zoomInButton} aria-label="Zoom in" disabled={phase !== 'ready' || zoom >= (mapRef.current?.getMaxZoom() ?? 12) - .01} onClick={() => mapRef.current?.zoomIn({ duration: duration() })}>+</button><button ref={zoomOutButton} aria-label="Zoom out" disabled={phase !== 'ready' || zoom <= (mapRef.current?.getMinZoom() ?? -1) + .01} onClick={() => mapRef.current?.zoomOut({ duration: duration() })}>−</button></div><button className="fit-control" disabled={phase !== 'ready'} onClick={() => { if (mapRef.current) fitArea(mapRef.current, area, true, dataRef.current, expanded); }}>Fit area</button></div>
    <Compass map={mapInstance} onReset={() => { if (mapRef.current) fitArea(mapRef.current, area, true, dataRef.current, expanded); }} />
    <details className="map-attribution"><summary aria-label="Map credits">©</summary><span><a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> · <a href="https://openmaptiles.org" target="_blank" rel="noreferrer">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a> · {area.subdivision ? area.subdivision.attribution : area.subject==='philippines' ? 'NAMRIA / PSA via OCHA · Faeldon (CC BY-IGO / MIT)' : 'Natural Earth'}{area.subject==='capitals'?<> · <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> (CC BY 4.0)</>:null}{tilesFailed ? ' · Detail tiles unavailable; local atlas active.' : ''}</span></details>
  </div>;
});
