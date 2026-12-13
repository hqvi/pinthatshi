import {createSession,isSession,summarize,postpone} from '../src/game/session.ts';
import {subjectStorage} from '../src/game/subject-storage.ts';
import {capitalArea} from '../src/map/capitals-geography.ts';
import {world} from '../src/data/areas.ts';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import {capitalDistanceKm,acceptsCapitalPin,CAPITAL_PIN_RADIUS_KM,capitalFor,acceptsCapitalAnswer,scoreCapitalPin,resolvedCapitalPoints} from '../src/game/capitals.ts';
test('capital pins use a fixed 150 km geodesic radius',()=>{assert.equal(CAPITAL_PIN_RADIUS_KM,150);assert.equal(capitalDistanceKm([0,0],[0,0]),0);assert.ok(acceptsCapitalPin([0,0],[0,1.348]));assert.ok(!acceptsCapitalPin([0,0],[0,1.350]));assert.ok(Math.abs(capitalDistanceKm([0,0],[1,0])-111.195)<.001);});
test('city pin distance wraps at the date line and respects high latitudes',()=>{assert.ok(capitalDistanceKm([179.9,0],[-179.9,0])<23);assert.ok(capitalDistanceKm([0,89],[1,89])<2);assert.equal(capitalDistanceKm([180,0],[-180,0]),0);assert.ok(Math.abs(capitalDistanceKm([0,0],[180,0])-20015.114)<.001);assert.throws(()=>capitalDistanceKm([0,91],[0,0]),RangeError);assert.throws(()=>capitalDistanceKm([NaN,0],[0,0]),RangeError);});

test('capital answers cannot accidentally accept country aliases',()=>{assert.ok(acceptsCapitalAnswer('USA','Washington DC'));assert.equal(acceptsCapitalAnswer('USA','USA'),false);assert.equal(acceptsCapitalAnswer('CHN','China'),false);assert.equal(capitalFor('NRU').name,null);assert.equal(capitalFor('GNQ').name,'Ciudad de la Paz');assert.equal(capitalFor('BDI').name,'Gitega');assert.equal(capitalFor('PLW').name,'Ngerulmud');});

test('capital roster covers every atlas identity with real city data or an explicit exception',async()=>{
 const roster=JSON.parse(await readFile(new URL('../src/data/capitals/capitals.json',import.meta.url),'utf8')),atlas=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
 assert.deepEqual(Object.keys(roster).sort(),atlas.features.map(f=>f.properties.id).sort());
 for(const [id,c] of Object.entries(roster)){if(c.name){assert.equal(c.coordinates.length,2,id);assert.ok(c.coordinates.every(Number.isFinite),id);assert.ok(Math.abs(c.coordinates[0])<=180&&Math.abs(c.coordinates[1])<=90,id);assert.match(c.source,/^(natural-earth|geonames):/,id);}else{assert.ok(c.note.length>15,id);assert.equal(c.coordinates,null,id);}}
});

test('capital pin retries preserve state and disqualify a clean result; actual city scores',()=>{
 let round=createSession(['PHL'],'capitals:pin-150km-3tries:world',false,'city');const city=capitalFor('PHL').coordinates;
 const miss=scoreCapitalPin(round,[0,0]);assert.equal(miss.correct,false);assert.equal(miss.round.answers.length,0);assert.equal(miss.round.mistakes,1);assert.equal(miss.round.hintStage,0);assert.ok(isSession(miss.round));
 const hit=scoreCapitalPin(miss.round,city);assert.ok(hit.correct);assert.equal(hit.round.status,'complete');assert.equal(summarize(hit.round).perfect,false);assert.equal(scoreCapitalPin(hit.round,city),null);
 const clean=scoreCapitalPin(round,city);assert.ok(summarize(clean.round).perfect);
 const skipped=postpone(createSession(['PHL','JPN'],'capitals:pin-150km-3tries:world',false,'skip',false,()=>.99));assert.ok(skipped.postponed?.length);assert.ok(isSession(skipped));
});
test('Capitals histories cannot overwrite Countries or Flags',()=>{
 const values=new Map(),memory={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const country=subjectStorage({},memory),flags=subjectStorage({subject:'flags'},memory),capitals=subjectStorage({subject:'capitals'},memory);
 country.setItem('learned','country');flags.setItem('learned','flag');capitals.setItem('learned','capital');capitals.removeItem('learned');assert.equal(country.getItem('learned'),'country');assert.equal(flags.getItem('learned'),'flag');assert.equal(capitals.getItem('learned'),null);
});
test('capital scopes omit only explicitly unavailable places and distinguish all four modes',async()=>{
 const raw=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));const data={...raw,features:raw.features.map(f=>({...f,properties:{...f.properties,capital:capitalFor(f.properties.id)?.name?capitalFor(f.properties.id):undefined}}))};
 const areas=['country','pin','name','all'].map(mode=>capitalArea(world,data,mode,true));assert.equal(new Set(areas.map(a=>a.id)).size,4);assert.match(areas[1].id,/pin-150km-3tries/);assert.ok(areas.every(a=>a.ids.includes('ISR')&&a.ids.includes('PHL')&&!a.ids.includes('NRU')&&!a.ids.includes('KAS')));
});

test('city markers reveal only resolved or explicitly hinted identities',()=>{assert.equal(resolvedCapitalPoints([]).features.length,0);const points=resolvedCapitalPoints(['PHL','PHL','NRU']);assert.equal(points.features.length,1);assert.equal(points.features[0].properties.id,'PHL');assert.deepEqual(points.features[0].geometry.coordinates,capitalFor('PHL').coordinates);});

test('third capital miss reveals without credit and survives saved deferred attempts',()=>{
 let round=createSession(['PHL','JPN'],'capitals:pin-150km-3tries:world',false,'tries',false,()=>.99);
 round=scoreCapitalPin(round,[0,0]).round;
 round=scoreCapitalPin(round,[0,0]).round;
 assert.equal(round.answers.length,0);
 round=postpone(round);round=postpone(round);
 round=JSON.parse(JSON.stringify(round));assert.ok(isSession(round));
 const result=scoreCapitalPin(round,[0,0]);assert.equal(result.revealed,true);assert.equal(result.correct,false);
 assert.equal(result.round.answers[0].mistakes,3);assert.equal(result.round.answers[0].skipped,true);
 assert.deepEqual(summarize(result.round).reviewIds,['PHL','JPN']);assert.equal(summarize(result.round).found,0);assert.equal(summarize(result.round).perfect,false);assert.ok(isSession(result.round));
 const end=scoreCapitalPin(scoreCapitalPin(scoreCapitalPin(result.round,[0,0]).round,[0,0]).round,[0,0]);
 assert.equal(end.round.status,'complete');assert.equal(summarize(end.round).skipped,2);
});

test('revealed capital persists in Review without Learned or Best and review does not overwrite records',async()=>{
 const {writeSession,readProgress,recordKey}=await import('../src/game/storage.ts');
 const values=new Map(),memory={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const store=subjectStorage({subject:'capitals'},memory),scope='capitals:pin-150km-3tries:world';
 let round=createSession(['PHL'],scope,false,'reveal');
 for(let i=0;i<3;i++)round=scoreCapitalPin(round,[0,0]).round;
 assert.equal(round.status,'complete');assert.ok(writeSession(round,store));
 let saved=readProgress(store);assert.deepEqual(saved.learned,[]);assert.equal(saved.records[recordKey(scope,false)].perfectBestMs,null);
 const review=createSession(summarize(round).reviewIds,scope,false,'review',true);
 const corrected=scoreCapitalPin(review,capitalFor('PHL').coordinates).round;
 assert.equal(corrected.status,'complete');writeSession(corrected,store);
 saved=readProgress(store);assert.equal(saved.records[recordKey(scope,false)].runs,1);assert.deepEqual(saved.learned,[]);
 const clean=scoreCapitalPin(createSession(['PHL'],scope,false,'clean'),capitalFor('PHL').coordinates).round;
 clean.elapsedMs=12345;writeSession(clean,store);saved=readProgress(store);
 assert.equal(saved.records[recordKey(scope,false)].perfectBestMs,12345);assert.deepEqual(saved.learned,['PHL']);
});
