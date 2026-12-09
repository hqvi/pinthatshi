import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { coordinateLabel, gridStep, gridValues, longitudeInterval } from '../src/map/grid.ts';
import { inScope, normalizeAnswer, primaryContinent } from '../src/map/scope.ts';
import { scopeColors, palette } from '../src/map/palette.ts';
import { aidOpacity, containsPoint, shapeMetrics, framing, fitThumbnailBox } from '../src/map/geometry.ts';
import { pickSmallPlace } from '../src/map/selection.ts';
import { borderLines } from '../src/map/borders.ts';
import { directionAngle, hintRing, arrowFeedback } from '../src/map/feedback.ts';
import { labelOverlapsLand, layoutLabels, leaderTouchesRect, leadersConflict } from '../src/map/completion.ts';
import { mercatorY } from '../src/map/cartography.ts';
import { allAreas, findArea, world, continents } from '../src/data/areas.ts';

const geography = JSON.parse(await readFile(new URL('../src/assets/places.geojson', import.meta.url), 'utf8'));
const get = id => geography.features.find(f => f.id === id)?.properties;

test('hint rings enclose entire countries and follow zoom, pan, and wrapped worlds', () => {
  const camera = (scale, center = 0) => ({ getCenter: () => ({ lng: center }),
    project: ([lon, lat]) => ({ x: (lon - center) * scale, y: mercatorY(lat) * 360 * scale }) });
  for (const id of ['CUB', 'FJI', 'RUS', 'KIR']) {
    const feature = geography.features.find(f => f.id === id);
    assert.ok(feature, id);
    const map = camera(10), ring = hintRing(map, feature);
    const mid = (shapeMetrics(feature).bounds[0] + shapeMetrics(feature).bounds[2]) / 2;
    const offset = Math.round(-mid / 360) * 360;
    const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
    for (const polygon of polygons) for (const [lon, lat] of polygon[0]) {
      const point = map.project([lon + Math.round((mid - lon) / 360) * 360 + offset, lat]);
      assert.ok(((point.x-ring.x)/ring.rx)**2 + ((point.y-ring.y)/ring.ry)**2 < 1, `${id}: outline lies inside ring`);
    }
    const zoomed = hintRing(camera(20), feature);
    assert.ok(Math.abs(zoomed.rx - 12 - (ring.rx - 12) * 2) < 1e-6);
    assert.ok(Math.abs(zoomed.ry - 12 - (ring.ry - 12) * 2) < 1e-6);
    const wrapped = hintRing(camera(10, 720), feature);
    assert.ok(Math.abs(wrapped.x-ring.x) < 1e-6);
    assert.ok(Math.abs(wrapped.rx-ring.rx) < 1e-6);
  }
});

test('longitude labels wrap correctly on both sides of the date line', () => {
  assert.equal(coordinateLabel(190, false), '170°W');
  assert.equal(coordinateLabel(-190, false), '170°E');
  assert.equal(coordinateLabel(360, false), '0°');
  assert.equal(coordinateLabel(-15, true), '15°S');
  assert.equal(coordinateLabel(.2, true), '0.2°N');
});
test('grid spacing adapts without overlapping edge labels', () => {
  for (const [span, pixels] of [[360, 1200], [40, 390], [2, 800], [150, 350]]) {
    const step = gridStep(span, pixels);
    assert.ok(step * pixels / span >= 45.9);
    const values = gridValues(-span / 2, span / 2, step);
    assert.ok(values.every(Number.isFinite));
    assert.ok(values.length <= 100);
  }
});
test('dateline islands use a short focus interval instead of a world-spanning box', () => {
  const [west, east] = longitudeInterval([178, -179, 179.5, -178.5]);
  assert.ok(east - west < 5);
  assert.ok(east > 180);
});
test('French Guiana belongs to South America and is excluded by Countries coverage', () => {
  const place = get('GUF');
  assert.ok(place);
  assert.equal(place.parent, 'France');
  assert.equal(inScope(place, findArea('south-america'), true), true);
  assert.equal(inScope(place, findArea('europe'), true), false);
  assert.equal(inScope(place, world, false), false);
  assert.equal(inScope(get('FRA'), findArea('europe'), false), true);
});
test('country packs do not accidentally split the UK in the world dataset', () => {
  assert.ok(get('GBR'));
  assert.ok(!get('ENG') && !get('WLS') && !get('SCT') && !get('NIR'));
});
test('every display scope has mapped places, stable unique IDs, and finite geometry', () => {
  assert.equal(new Set(geography.features.map(f => f.id)).size, geography.features.length);
  assert.equal(new Set(allAreas.map(area => area.id)).size, allAreas.length);
  for (const area of allAreas) assert.ok(geography.features.some(f => inScope(f.properties, area, true)), area.name);
  for (const feature of geography.features) {
    assert.equal(feature.id, feature.properties.id);
    assert.match(feature.properties.color, /^#[a-f0-9]{6}$/);
    assert.ok(Number.isFinite(feature.properties.longitude) && Number.isFinite(feature.properties.latitude));
    const positions = feature.geometry.coordinates.flat(feature.geometry.type === 'Polygon' ? 1 : 2);
    assert.ok(positions.every(p => p.length >= 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90), feature.id);
  }
});
test('search ignores accents and punctuation and fails safely for unknown area IDs', () => {
  assert.equal(normalizeAnswer('  Réunion  '), 'reunion');
  assert.equal(normalizeAnswer('Côte d’Ivoire'), 'cote d ivoire');
  assert.equal(findArea('not-a-place'), world);
});
test('card thumbnails use the same place colors as live selection', async () => {
  const artwork = await readFile(new URL('../src/assets/world-color.svg', import.meta.url), 'utf8');
  for (const feature of geography.features) assert.ok(artwork.includes(`<use href="#land-${feature.id}" fill="${feature.properties.color}"/>`), feature.id);
});
test('the published game roster has 197 countries and 56 areas, without misleading parent labels', () => {
  assert.equal(geography.features.filter(f => f.properties.kind === 'country').length, 197);
  assert.equal(geography.features.filter(f => f.properties.kind === 'area').length, 56);
  for (const id of ['KOS', 'PSX', 'VAT', 'TWN']) { assert.equal(get(id).kind, 'country'); assert.equal(get(id).parent, ''); }
  assert.equal(get('SOL').kind, 'area');
  assert.equal(get('GUF').parent, 'France');
});

test('scope palettes are deterministic, complete and do not change source geography', () => {
  const before = JSON.stringify(geography);
  const area = findArea('central-asia');
  const first = scopeColors(geography, area, false);
  assert.equal(first.size, 5);
  assert.deepEqual(first, scopeColors(geography, area, false));
  assert.ok([...first.values()].every(color => palette.includes(color)));
  assert.ok(new Set(first.values()).size >= 4);
  assert.equal(JSON.stringify(geography), before);
  assert.equal(coordinateLabel(180, false), '180°');
});

test('physical coast paths use finite coordinates and fit the renderer line-mesh limit', async () => {
  const coast = JSON.parse(await readFile(new URL('../src/assets/coastlines.geojson', import.meta.url), 'utf8'));
  assert.ok(coast.features.length > 1000);
  for (const feature of coast.features) {
    assert.equal(feature.geometry.type, 'LineString');
    assert.ok(feature.geometry.coordinates.length >= 2 && feature.geometry.coordinates.length * 10 < 65535);
    assert.ok(feature.geometry.coordinates.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && Math.abs(x) <= 180 && Math.abs(y) <= 90));
  }
});

test('the 22-map picker matches reference countries and continent totals with no missing primary continent', () => {
  assert.equal(allAreas.length, 22);
  assert.deepEqual(allAreas.slice(0,3).map(a=>a.id),['north-central-america','caribbean','south-america']);
  const counts = { 'north-central-america':10, caribbean:13, 'south-america':12, europe:45, asia:49, africa:54, oceania:14, world:197 };
  for (const [id,count] of Object.entries(counts)) assert.equal(geography.features.filter(f => inScope(f.properties, findArea(id), false)).length, count, id);
  for (const feature of geography.features) {
    assert.ok(primaryContinent(feature.id), feature.id);
    assert.equal(continents.filter(c => inScope(feature.properties,c.area,true)).length,1,feature.id);
  }
  assert.equal(inScope(get('MDV'),findArea('asia'),false),true);
  assert.equal(findArea('central-america').id,'north-central-america');
  assert.equal(findArea('polynesia').id,'oceania');
});
test('selection aids anchor on actual geometry, fade with country footprint and disappear at maximum zoom', () => {
  for (const feature of geography.features) {
    const metrics = shapeMetrics(feature);
    assert.ok(containsPoint(feature,metrics.anchor),feature.id);
    assert.ok(metrics.size > 0 && metrics.bounds.every(Number.isFinite),feature.id);
  }
  assert.equal(aidOpacity(.1,1),1);
  assert.ok(aidOpacity(1,4) > 0 && aidOpacity(1,4) < 1);
  assert.equal(aidOpacity(1,5),0);
  assert.equal(aidOpacity(.001,12),0);
});
test('direction arrows take the short route across the date line without snapping their angle', () => {
  assert.equal(directionAngle([179,0],[-179,0]),0);
  assert.equal(directionAngle([899,0],[-179,0]),0);
  assert.equal(Math.abs(directionAngle([-179,0],[179,0])),Math.PI);
  const angle = directionAngle([0,0],[20,10]);
  assert.ok(Math.abs(angle-Math.atan2((mercatorY(10)-mercatorY(0))*360,20))<1e-9);
  assert.ok(!Number.isInteger(angle/(Math.PI/4)));
});

test('arrows follow projected target direction, shorten nearby, scale with zoom and keep geographic warmth', () => {
  const camera = scale => ({ getCenter:()=>({lng:0}), project:([lon,lat])=>({x:lon*scale,y:mercatorY(lat)*360*scale}) });
  const arrow=arrowFeedback(camera(10),[-61,14],[-61.4,15.4]);
  const end=camera(10).project([-61.4,15.4]);
  const tip={x:arrow.start.x+Math.cos(arrow.angle)*arrow.length,y:arrow.start.y+Math.sin(arrow.angle)*arrow.length};
  assert.ok(Math.abs((tip.x-arrow.start.x)*(end.y-arrow.start.y)-(tip.y-arrow.start.y)*(end.x-arrow.start.x))<1e-8);
  assert.ok(Math.hypot(tip.x-end.x,tip.y-end.y)<Math.hypot(arrow.start.x-end.x,arrow.start.y-end.y));
  const zoom=arrowFeedback(camera(20),[-61,14],[-61.4,15.4]);
  assert.ok(Math.abs(zoom.length-arrow.length*2)<1e-8);
  assert.equal(zoom.color,arrow.color);
  const close=arrowFeedback(camera(10),[0,0],[.02,.01]),far=arrowFeedback(camera(10),[0,0],[40,20]);
  assert.ok(close.length<arrow.length && arrow.length<far.length);
  assert.ok(close.length<Math.hypot(.2,(mercatorY(.01)-mercatorY(0))*3600));
  assert.notEqual(close.color,far.color);
  const wrapped=arrowFeedback(camera(10),[179,0],[-179,1]);
  assert.ok(wrapped.angle<0 && wrapped.angle>-Math.PI/2);
});

test('dense Caribbean plaques and leaders stay separate without crossing or hiding country anchors', () => {
  const countries=geography.features.filter(f=>inScope(f.properties,findArea('caribbean'),false));
  const inputs=countries.map(f=>{
    const [lon,lat]=shapeMetrics(f).anchor;
    return {id:f.id,x:(lon+90)*26,y:(mercatorY(lat)-mercatorY(30))*9360,width:f.properties.name.length*6.5+22,height:22,offset:true};
  });
  const placed=layoutLabels(inputs,1000,850);
  assert.ok(placed.length>=12,`Only ${placed.length} visible country labels`);
  assert.deepEqual(layoutLabels([...inputs].reverse(),1000,850),placed);
  for(let i=0;i<placed.length;i++) for(let j=i+1;j<placed.length;j++){
    const a=placed[i],b=placed[j];
    assert.ok(a.rect.x+a.rect.width<=b.rect.x || b.rect.x+b.rect.width<=a.rect.x || a.rect.y+a.rect.height<=b.rect.y || b.rect.y+b.rect.height<=a.rect.y,`${a.id}/${b.id}: plaques overlap`);
    if(a.leader)assert.equal(leaderTouchesRect(a.leader,b.rect),false,`${a.id}: line crosses ${b.id}`);
    if(b.leader)assert.equal(leaderTouchesRect(b.leader,a.rect),false,`${b.id}: line crosses ${a.id}`);
    if(a.leader&&b.leader)assert.equal(leadersConflict(a.leader,b.leader),false,`${a.id}/${b.id}: crossed leaders`);
  }
  for(const label of placed)for(const input of inputs)if(input.id!==label.id)assert.ok(input.x<label.rect.x-6 || input.x>label.rect.x+label.rect.width+6 || input.y<label.rect.y-6 || input.y>label.rect.y+label.rect.height+6,`${label.id} covers ${input.id}`);
});
test('Morocco and Western Sahara retain separate source geometry and coverage ownership', () => {
  const morocco = geography.features.find(f=>f.id==='MAR'), sahara = geography.features.find(f=>f.id==='SAH');
  assert.ok(containsPoint(morocco,[-13,25])); assert.ok(!containsPoint(sahara,[-13,25]));
  assert.ok(containsPoint(sahara,[-14,23])); assert.ok(!containsPoint(morocco,[-14,23]));
  assert.equal(inScope(sahara.properties,findArea('northern-africa'),false),false);
  assert.equal(inScope(sahara.properties,findArea('northern-africa'),true),true);
});

test('shared boundaries are rendered once so neighbouring dash phases cannot fill each other', () => {
  const data={type:'FeatureCollection',features:[[[0,0],[1,0],[1,1],[0,1],[0,0]],[[1,0],[2,0],[2,1],[1,1],[1,0]]].map(ring=>({type:'Feature',properties:{},geometry:{type:'Polygon',coordinates:[ring]}}))};
  const edges=[];
  for(const f of borderLines(data).features) for(let i=1;i<f.geometry.coordinates.length;i++) edges.push([f.geometry.coordinates[i-1].join(','),f.geometry.coordinates[i].join(',')].sort().join('/'));
  assert.equal(edges.length,7); assert.equal(new Set(edges).size,7);
});
test('regional thumbnails frame local geography without pulling all of Siberia into Eastern Europe', () => {
  const area=findArea('eastern-europe'), ids=new Set(geography.features.filter(f=>inScope(f.properties,area,false)).map(f=>f.id));
  const bounds=framing(geography,area,ids);
  assert.ok(bounds[0]>=10 && bounds[2]<=55);
  assert.ok(ids.has('RUS'));
  const source=shapeMetrics(geography.features.find(f=>f.id==='RUS')).bounds;
  assert.ok(source[2]>150); // Framing never alters the actual quiz polygon.
});

test('region-card framing contains selected coastlines outside nominal area boxes', () => {
  for(const id of ['southern-asia','northern-africa','north-central-america','oceania']) {
    const area=findArea(id),members=geography.features.filter(f=>inScope(f.properties,area,false));
    const [w,s,e,n]=framing(geography,area,new Set(members.map(f=>f.id))),mid=(w+e)/2;
    for(const feature of members){
      const polygons=feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
      for(const polygon of polygons)for(const [lon,lat] of polygon[0]){
        const wrapped=lon+Math.round((mid-lon)/360)*360;
        assert.ok(wrapped>=w && wrapped<=e && lat>=s && lat<=n,`${id}: ${feature.id} clipped at ${lon},${lat}`);
      }
    }
  }
  const globe=framing(geography,world,new Set());
  assert.ok(globe[3]>=84,'Greenland should fit in the world overview');
});

test('thumbnail viewports fill wide and tall panels without cropping fitted geography', () => {
  const original=[120,230,80,160];
  for(const aspect of [1.45,1.9,3.2,.8]){
    const [x,y,w,h]=fitThumbnailBox(original,aspect);
    assert.ok(Math.abs(w/h-aspect)<1e-9);
    assert.ok(x<=original[0] && y<=original[1]);
    assert.ok(x+w>=original[0]+original[2] && y+h>=original[1]+original[3]);
  }
});

test('easy selection keeps tiny targets usable and picks forgiving desktop/touch hits without a GPU layer', () => {
  const feature=geography.features.find(f=>f.id==='MDV'),metrics=shapeMetrics(feature);
  const map={getCenter:()=>({lng:metrics.anchor[0]}),getZoom:()=>4,project:([lon,lat])=>({x:lon*10,y:mercatorY(lat)*3600})};
  const anchor=map.project(metrics.anchor);
  assert.equal(pickSmallPlace(map,[feature],{x:anchor.x+17,y:anchor.y})?.id,'MDV');
  assert.equal(pickSmallPlace(map,[feature],{x:anchor.x+19,y:anchor.y}),null);
  assert.equal(pickSmallPlace(map,[feature],{x:anchor.x+25,y:anchor.y},[],true)?.id,'MDV');
  assert.equal(pickSmallPlace(map,[feature],anchor,['MDV']),null);
  assert.ok(aidOpacity(.001,12,true)>.9,'tiny markers remain usable at max zoom in easy mode');
  assert.equal(aidOpacity(2,6,true),0,'markers fade when the shape itself becomes easy to select');
  const synthetic={...feature,properties:{...feature.properties,id:'other'},geometry:structuredClone(feature.geometry)};
  assert.equal(pickSmallPlace(map,[feature,synthetic],anchor,['MDV'])?.id,'other','a found marker must not swallow an unresolved marker at the same point');
  const thin=geography.features.find(f=>f.id==='GMB'),thinMetrics=shapeMetrics(thin);
  assert.ok(thinMetrics.selectionSize<thinMetrics.size,'narrow places use their short dimension for marker eligibility');
});


test('label positions retain a valid offset when another country is found',()=>{
 const first={id:'A',x:300,y:300,width:110,height:28,offset:true};
 const original=layoutLabels([first],800,600)[0];
 const previous=new Map([['A',{x:original.rect.x+55-first.x,y:original.rect.y+14-first.y}]]);
 const next=layoutLabels([{id:'B',x:400,y:240,width:100,height:28,offset:true},first],800,600,[],previous);
 assert.deepEqual(next.find(p=>p.id==='A').rect,original.rect);
});
test('labels reserve unresolved anchors and unanswered country land',()=>{
 const input={id:'A',x:300,y:300,width:100,height:28,offset:false};
 const land={x:250,y:270,width:100,height:60};
 const blocked=r=>r.x<land.x+land.width&&r.x+r.width>land.x&&r.y<land.y+land.height&&r.y+r.height>land.y;
 const result=layoutLabels([input],800,600,[],new Map(),[{x:360,y:300}],blocked);
 assert.equal(result.length,1);
 assert.equal(blocked(result[0].rect),false);
 assert.equal(leaderTouchesRect({start:{x:360,y:300},end:{x:360,y:300}},result[0].rect,7),false);
});

test('land protection catches enclosing polygons and leaves diagonal ocean gaps available',()=>{
 const rect={x:100,y:100,width:30,height:20};
 assert.equal(labelOverlapsLand(rect,[{x:0,y:0},{x:500,y:0},{x:500,y:500},{x:0,y:500}]),true);
 assert.equal(labelOverlapsLand(rect,[{x:0,y:0},{x:500,y:0},{x:0,y:80}]),false);
 assert.equal(labelOverlapsLand(rect,[{x:95,y:95},{x:115,y:115},{x:140,y:95}]),true);
});
