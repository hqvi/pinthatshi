import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {loadPhilippinesGeography,philippinesAreas} from '../src/map/philippines-game.ts';
import {containsPoint,framing} from '../src/map/geometry.ts';
import {inScope} from '../src/map/scope.ts';
import {acceptsAnswer} from '../src/game/aliases.ts';
import {subjectStorage} from '../src/game/subject-storage.ts';
import {createSession,answer,summarize,targetId} from '../src/game/session.ts';
import {writeSession,readProgress,clearLearned,recordKey,savedRound} from '../src/game/storage.ts';
import {typedRoundKey,readTypedBest} from '../src/game/variants.ts';
import {freshRound,readRound} from '../src/game/typing-round.ts';
const original=globalThis.fetch;
globalThis.fetch=async url=>new Response(await readFile(url));
const [regions,provinces]=await Promise.all([loadPhilippinesGeography('regions'),loadPhilippinesGeography('provinces')]);
globalThis.fetch=original;
const memory=()=>{const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};};

test('all four Philippines scopes partition the full level without scoring context areas',()=>{
 for(const [level,data,total] of [['regions',regions,18],['provinces',provinces,82]]){
  const scopes=philippinesAreas(data,level);assert.equal(scopes.length,4);
  assert.equal(data.features.filter(f=>inScope(f.properties,scopes[0],false)).length,total);
  assert.equal(scopes.slice(1).reduce((sum,a)=>sum+a.ids.length,0),total);
  assert.equal(new Set(scopes.slice(1).flatMap(a=>a.ids)).size,total);
  for(const a of scopes) for(const f of data.features.filter(f=>f.properties.kind==='area')) assert.equal(inScope(f.properties,a,true),false);
 }
});

test('regional names, acronyms and roman-number aliases are accepted without country alias collisions',()=>{
 const ncr=regions.features.find(f=>f.properties.name==='National Capital Region');assert.ok(acceptsAnswer(ncr.properties,'NCR'));assert.ok(acceptsAnswer(ncr.properties,'National Capital Region'));
 const ilocos=regions.features.find(f=>f.properties.name==='Ilocos Region');assert.ok(acceptsAnswer(ilocos.properties,'Region I'));assert.ok(acceptsAnswer(ilocos.properties,'Ilocos Region'));
 const car=regions.features.find(f=>f.properties.name==='Cordillera Administrative Region');assert.ok(acceptsAnswer(car.properties,'CAR'));assert.equal(acceptsAnswer(car.properties,'Central African Republic'),false);
 const norte=provinces.features.find(f=>f.properties.name==='Maguindanao del Norte');assert.ok(acceptsAnswer(norte.properties,'maguindanao del norte'));assert.equal(acceptsAnswer(norte.properties,'Maguindanao'),false);
});

test('subdivision Find completion earns its own Best and cannot modify country progress',()=>{
 const underlying=memory(),countries=subjectStorage({},underlying),ph=subjectStorage({subject:'philippines'},underlying);
 const countryRound=createSession(['USA'],'world',false,'country');writeSession(countryRound,countries);
 const before=countries.getItem('pinthatshi.progress.v1');
 const scope=philippinesAreas(regions,'regions')[0];let round=createSession(scope.ids,scope.id,false,'ph-regions');
 while(round.status==='playing')round=answer(round,targetId(round));round.elapsedMs=1234;assert.ok(summarize(round).perfect);assert.ok(writeSession(round,ph));
 assert.equal(readProgress(ph).records[recordKey(scope.id,false)].perfectBestMs,1234);assert.equal(readProgress(ph).learned.length,18);
 assert.equal(countries.getItem('pinthatshi.progress.v1'),before);assert.equal(savedRound('world',false,countries).id,'country');
 clearLearned(ph);assert.equal(readProgress(ph).learned.length,0);assert.equal(readProgress(ph).records[recordKey(scope.id,false)].perfectBestMs,1234);assert.equal(countries.getItem('pinthatshi.progress.v1'),before);
});

test('typing modes and subdivision levels retain separate resume and Best slots',()=>{
 const underlying=memory(),ph=subjectStorage({subject:'philippines'},underlying),country=subjectStorage({},underlying);
 const r=philippinesAreas(regions,'regions')[0],p=philippinesAreas(provinces,'provinces')[0];
 for(const variant of ['highlight','outline','all']){
  const key=typedRoundKey(variant,r.id,false),round=freshRound(r.ids);round.found=[round.order[0]];ph.setItem(key,JSON.stringify(round));ph.setItem(key+'.clean-best.v1','2500');
  assert.deepEqual(readRound(key,r.ids,ph).found,round.found);assert.equal(readTypedBest(key,ph),2500);assert.equal(readTypedBest(key,country),null);
  assert.notEqual(typedRoundKey(variant,p.id,false),key);
 }
});

test('detailed archipelago framing handles more vertices than a function argument limit',()=>{
 const area=philippinesAreas(regions,'regions')[0];
 const bounds=framing(regions,area,new Set(area.ids));
 assert.ok(bounds.every(Number.isFinite));assert.ok(bounds[0]<118&&bounds[3]>20);
});
test('independent cities are context and cannot be answered as provinces',()=>{
 for(const [id,point] of [['0730600000',[123.895,10.32]],['1130700000',[125.50,7.20]],['0105518000',[120.34,16.04]],['0501724000',[123.21,13.62]]]){
  const city=provinces.features.find(f=>f.properties.id==='PH-C-'+id);assert.ok(city,id);
  assert.equal(city.properties.kind,'area');assert.ok(containsPoint(city,point),id);
  assert.equal(provinces.features.filter(f=>f.properties.kind==='country').some(f=>containsPoint(f,point)),false,id);
 }
});
