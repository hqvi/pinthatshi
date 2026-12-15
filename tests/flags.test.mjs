import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {countryCoastlines} from '../src/map/coast-relief.ts';
import {borderLines} from '../src/map/borders.ts';
import {readFile,readdir} from 'node:fs/promises';
import {flagAsset,flagUrl,sameFlag,flagChoices,retargetFlag,answerFlagMatch,flagSlices} from '../src/game/flags.ts';
import {createSession,answer,hint,postpone,targetId,isSession,summarize} from '../src/game/session.ts';
import {subjectStorage} from '../src/game/subject-storage.ts';
import {recordKey,writeSession,readProgress,clearLearned} from '../src/game/storage.ts';
import {typedRoundKey} from '../src/game/variants.ts';
import {coverageGeography} from '../src/map/coverage.ts';
import {inScope} from '../src/map/scope.ts';
import {flagBody,artworkPlacement,detachedFlagRegions} from '../src/map/flag-fill.ts';
import {shapeMetrics,containsPoint} from '../src/map/geometry.ts';
const manifest=JSON.parse(await readFile(new URL('../src/data/flags/source.json',import.meta.url),'utf8'));
const associations=JSON.parse(await readFile(new URL('../src/data/flags/associations.json',import.meta.url),'utf8'));
const source=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
const ids=Object.keys(associations).filter(flagAsset);
const memory=()=>{const values=new Map();return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};};
test('Flags covers every country and explicitly documents two unavailable expanded places',async()=>{
 assert.equal(Object.keys(associations).length,253);assert.equal(ids.length,251);
 const unavailable=Object.entries(associations).filter(([,a])=>!a.asset);assert.deepEqual(unavailable.map(([id])=>id).sort(),['KAS','SAH']);assert.ok(unavailable.every(([,a])=>a.note));
 const countries=coverageGeography(source,false).features.filter(f=>inScope(f.properties,{id:'world',level:'world'},false));assert.equal(countries.length,197);assert.ok(countries.every(f=>flagAsset(f.properties.id)));
 for(const asset of new Set(ids.map(flagAsset))){const svg=await readFile(new URL(`../public/flags/${asset}.svg`,import.meta.url),'utf8');assert.equal(createHash('sha256').update(svg).digest('hex'),manifest.assets[asset+'.svg']);assert.match(svg,/<svg[\s>]/);assert.match(svg,/viewBox=|width=/);assert.doesNotMatch(svg,/<script\b/i);}
 assert.equal(flagUrl('PHL'),'/flags/ph.svg');assert.equal(flagUrl('KAS'),undefined);
});
test('every flag prompt gets four distinct non-equivalent choices with one correct design',()=>{
 for(const id of ids)for(const seed of [0,9]){const choices=flagChoices(id,ids,seed);assert.equal(choices.length,4);assert.ok(choices.includes(id));assert.equal(new Set(choices.map(flagAsset)).size,4);assert.equal(choices.filter(x=>sameFlag(x,id)).length,1);assert.deepEqual(flagChoices(id,ids,seed),choices);}
 assert.ok(!flagChoices('IDN',ids).includes('MCO'));assert.ok(!flagChoices('ROU',ids).includes('TCD'));
 const colChoices=flagChoices('COL',ids,0);assert.ok(colChoices.includes('ECU')&&colChoices.includes('VEN'));
 const tjk=flagChoices('TJK',ids,0).filter(x=>x!=='TJK');const kaz=flagChoices('KAZ',ids,1).filter(x=>x!=='KAZ');
 assert.notDeepEqual(tjk.sort(),kaz.sort());
});
test('shared flag answers score only the selected unfinished place and remain resumable',()=>{
 let s=createSession(['FRA','GUF','DEU'],'flags:map:world',true,'shared',false,()=>.99);
 assert.equal(targetId(s),'FRA');assert.ok(sameFlag('FRA','GUF'));assert.ok(sameFlag('CYP','CYN'));assert.ok(sameFlag('SOM','SOL'));assert.equal(sameFlag('MCO','IDN'),false);
 s=answer(retargetFlag(s,'GUF'),'GUF');assert.equal(s.answers.length,1);assert.equal(s.answers[0].id,'GUF');assert.ok(isSession(s));assert.ok(s.order.slice(1).includes('FRA'));
 const before=s;assert.equal(retargetFlag(s,'GUF'),s);assert.equal(answer(s,'GUF'),before);
 s=answer(retargetFlag(s,'FRA'),'FRA');assert.ok(isSession(s));assert.equal(s.answers.length,2);
});
test('shared flag retargeting preserves prior Skip and hint penalties',()=>{
 let s=createSession(['FRA','GUF','DEU'],'flags:map:world',true,'deferred',false,()=>.99);
 s=postpone(hint(s));assert.ok(s.postponed.includes('FRA'));s=retargetFlag(s,'FRA');s=answer(s,'FRA');assert.ok(isSession(s));assert.ok(s.answers[0].hinted);assert.ok(summarize(s).reviewIds.includes('FRA'));
});
test('wrong Match distractors outside the round still cost a mistake and clean Best',()=>{
 let s=createSession(['PHL'],'flags:match:oceania',false,'match');s=answerFlagMatch(s,'DEU');assert.equal(s.mistakes,1);assert.ok(isSession(s));s=answerFlagMatch(s,'PHL');assert.equal(s.status,'complete');assert.equal(summarize(s).perfect,false);assert.equal(s.answers[0].mistakes,1);
});
test('Flags Learned, mode records and restart cannot overwrite Countries or Philippines',()=>{
 const raw=memory(),country=subjectStorage({},raw),flags=subjectStorage({subject:'flags'},raw),ph=subjectStorage({subject:'philippines'},raw);
 let c=createSession(['USA'],'world',false,'country');writeSession(c,country);const before=country.getItem('pinthatshi.progress.v1');
 let s=createSession(['PHL'],'flags-2026-12-v1:map:world',false,'flags');s=answer(s,'PHL');s.elapsedMs=5000;writeSession(s,flags);
 assert.equal(readProgress(flags).records[recordKey(s.scopeId,false)].perfectBestMs,5000);assert.equal(readProgress(ph).learned.length,0);clearLearned(flags);assert.equal(readProgress(flags).learned.length,0);assert.equal(country.getItem('pinthatshi.progress.v1'),before);
 assert.notEqual(recordKey(s.scopeId,false),recordKey(s.scopeId.replace(':map:',':match:'),false));assert.notEqual(typedRoundKey('highlight','flags-2026-12-v1:name:world',false),typedRoundKey('highlight','world',false));
});
test('Easy Somalia includes Somaliland; Hard keeps both shapes and old records stay stored',()=>{
 const easy=coverageGeography(source,false),hard=coverageGeography(source,true);assert.ok(!easy.features.some(f=>f.properties.id==='SOL'));assert.ok(hard.features.some(f=>f.properties.id==='SOL'));
 const somalia=easy.features.find(f=>f.properties.id==='SOM');assert.ok(containsPoint(somalia,[45,9.5]));assert.ok(containsPoint(somalia,[45,4]));
 const raw=memory();raw.setItem('pinthatshi.progress.v1',JSON.stringify({version:1,recordedIds:[],records:{'old-somalia-record':{runs:1,perfectBestMs:123}},rounds:{},learned:['SOM']}));
 const p=readProgress(raw);assert.equal(p.records['old-somalia-record'].perfectBestMs,123);assert.deepEqual(p.learned,['SOM']);
 assert.ok(recordKey('world',false).endsWith(':somalia-unified-v1'));assert.ok(!recordKey('world',true).includes('somalia-unified'));assert.ok(!recordKey('caribbean',false).includes('somalia-unified'));
 const old={...createSession(['SOM'],'world',false,'old'),ruleVersion:undefined};assert.equal(isSession(old),false);
});

test('Easy and Hard boundary caches cannot reuse each other’s merged geometry',()=>{
 const easy=coverageGeography(source,false),hard=coverageGeography(source,true);
 const ec=countryCoastlines(easy),hc=countryCoastlines(hard);assert.notEqual(ec,hc);assert.equal(countryCoastlines(easy),ec);assert.ok(!ec.features.some(f=>f.properties.id==='SOL'));assert.ok(hc.features.some(f=>f.properties.id==='SOL'));
 assert.notEqual(borderLines(easy),borderLines(hard));
});

test('USA date-line flag textures split into canonical, gap-free image-source bounds',()=>{
 const usa=source.features.find(f=>f.properties.id==='USA'),[west,,east]=shapeMetrics(usa).bounds;
 const slices=flagSlices(west,east);assert.equal(slices.length,2);assert.equal(slices[0].from,0);assert.equal(slices.at(-1).to,1);assert.equal(slices[0].to,slices[1].from);
 assert.ok(slices.every(s=>s.west>=-180&&s.east<=180&&s.west<s.east));
 assert.deepEqual(flagSlices(-140,-50),[{west:-140,east:-50,from:0,to:1}]);
});
test('Canadian islands and Alaska cannot inflate the main-body emblem fit',()=>{
 for(const id of ['CAN','USA']){const f=source.features.find(f=>f.properties.id===id),all=shapeMetrics(f),body=shapeMetrics(flagBody(f));assert.ok((body.bounds[2]-body.bounds[0])*(body.bounds[3]-body.bounds[1])<(all.bounds[2]-all.bounds[0])*(all.bounds[3]-all.bounds[1]));assert.ok(containsPoint(flagBody(f),body.anchor));}
 const us=shapeMetrics(flagBody(source.features.find(f=>f.properties.id==='USA')));assert.ok(us.bounds[0]<-120&&us.bounds[2]>-80&&us.bounds[3]<55);
});

test('reviewed SVG artwork is local, intact and associated with approved quiz flags',async()=>{
 const art=JSON.parse(await readFile(new URL('../src/data/flags/map-art.json',import.meta.url),'utf8'));
 const files=await readdir(new URL('../public/flag-map/',import.meta.url));assert.equal(files.length,Object.keys(art.entries).length);
 for(const [id,entry] of Object.entries(art.entries)){
  assert.equal(entry.asset,flagAsset(id),id);const raw=await readFile(new URL(`../public/flag-map/${id}.svg`,import.meta.url));
  assert.equal(createHash('sha256').update(raw).digest('hex'),entry.sha256,id);assert.ok(entry.body.width>0&&entry.body.height>0,id);
  const svg=raw.toString('utf8');assert.ok(!/(?:href|url)=["']https?:|<script|<foreignObject/i.test(svg),id);
 }
 for(const id of ['CAN','USA','AUS','BRA','CHN','JPN','FRA','MEX','PAN'])assert.ok(art.entries[id],id);
 // Keep approved associations instead of the reference's colonial/older flags.
 for(const id of ['GRL','NCL','CYN','SOL','KGZ','MRT','SYR'])assert.ok(!art.entries[id],id);
});

test('original artwork coordinates retain the source placement rather than refitting emblems',async()=>{
 const art=JSON.parse(await readFile(new URL('../src/data/flags/map-art.json',import.meta.url),'utf8'));
 for(const id of ['CAN','USA','AUS','JPN']){
  const {box,body}=art.entries[id],p=artworkPlacement(id,flagAsset(id),[20,30,body.width*2,body.height*3]);
  assert.equal(p.x,20+(box.x-body.x)*2);assert.equal(p.y,30+(box.y-body.y)*3);assert.equal(p.width,box.width*2);assert.equal(p.height,box.height*3);
 }
 assert.equal(artworkPlacement('GRL','gl',[0,0,100,100]),null);assert.equal(artworkPlacement('CAN','us',[0,0,100,100]),null);
});


test('Alaska registers its own source artwork without moving the contiguous US or Hawaii',()=>{
 const usa=source.features.find(f=>f.properties.id==='USA'),regions=detachedFlagRegions(usa);
 assert.equal(regions.length,1);assert.equal(regions[0].key,'alaska');const alaska=regions[0].feature;
 assert.ok(containsPoint(alaska,[-150,64]));assert.equal(containsPoint(alaska,[-100,40]),false);assert.equal(containsPoint(alaska,[-155,20]),false);
 assert.equal(detachedFlagRegions(source.features.find(f=>f.properties.id==='CAN')).length,0);
 const bounds=[20,30,200,100],main=artworkPlacement('USA','us',bounds),local=artworkPlacement('USA','us',bounds,'alaska');assert.notEqual(main.y,local.y);assert.ok(local.height>0);
});
