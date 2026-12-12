import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { geoArea } from 'd3-geo';
import { divisionBounds, inIslandGroup, loadPhilippines } from '../src/map/philippines.ts';
const read = async name => JSON.parse(await readFile(new URL(`../src/data/philippines/${name}.json`, import.meta.url), 'utf8'));
const [regions, provinces, context] = await Promise.all(['regions', 'provinces', 'context'].map(read));

test('Philippines pack keeps 18 regions, 82 provinces and non-provinces separate', () => {
  assert.equal(regions.features.length,18); assert.equal(provinces.features.length,82); assert.equal(context.features.length,28);
  const ids=new Set(); const parents=new Set(regions.features.map(f=>f.id));
  for(const [data,kind] of [[regions,'region'],[provinces,'province'],[context,'context']]) for(const f of data.features){
    assert.match(f.id,/^\d{10}$/); assert.equal(f.id,f.properties.id); assert.ok(!ids.has(f.id)); ids.add(f.id);
    assert.equal(f.properties.kind,kind); assert.ok(parents.has(f.properties.regionId)); assert.ok(f.properties.name.trim());
  }
  assert.ok(context.features.find(f=>f.id==='1999900000')); assert.ok(!provinces.features.some(f=>f.properties.name.includes('District')));
});

test('current NIR, split Maguindanao and Sulu membership survive import',()=>{
 const find=name=>provinces.features.find(f=>f.properties.name===name);
 for(const name of ['Negros Occidental','Negros Oriental','Siquijor']) assert.equal(find(name).properties.regionId,'1800000000');
 assert.equal(find('Sulu').properties.regionId,'0900000000');
 for(const name of ['Maguindanao del Norte','Maguindanao del Sur']) assert.equal(find(name).properties.regionId,'1900000000');
 assert.ok(!find('Maguindanao'));
});

test('all subdivision polygons retain finite closed rings and local spherical area',()=>{
 for(const f of [...regions.features,...provinces.features,...context.features]){
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
  assert.ok(polys.length);
  for(const p of polys) for(const ring of p){assert.ok(ring.length>=4,f.id);assert.deepEqual(ring[0],ring.at(-1));for(const [x,y] of ring){assert.ok(Number.isFinite(x)&&Number.isFinite(y));assert.ok(x>110&&x<130&&y>3&&y<22);}}
  const area=polys.reduce((sum,coordinates)=>{const raw=geoArea({type:'Polygon',coordinates});return sum+Math.min(raw,4*Math.PI-raw);},0); assert.ok(area>0&&area<.1,`${f.properties.name}: winding or empty shape`);
 }
});

test('archipelago framing includes Batanes, Palawan and Tawi-Tawi and partitions groups',()=>{
 const b=divisionBounds(regions.features);assert.ok(b[0][0]<117.1);assert.ok(b[0][1]<4.8);assert.ok(b[1][1]>20.8);
 for(const data of [regions,provinces]){
  let total=0;for(const group of ['Luzon','Visayas','Mindanao']){const subset=data.features.filter(f=>inIslandGroup(f,group));assert.ok(subset.length);total+=subset.length;const extent=divisionBounds(subset);assert.ok(extent[0][0]<extent[1][0]);}
  assert.equal(total,data.features.length);
 }
 assert.equal(provinces.features.find(f=>f.properties.name==='Palawan').properties.islandGroup,'Luzon');
 assert.throws(()=>divisionBounds([]));
});

test('local pack loader retries after a failed request and caches successful data',async()=>{
 const original=globalThis.fetch;
 try{
  globalThis.fetch=async()=>new Response('',{status:503});await assert.rejects(loadPhilippines());
  globalThis.fetch=async url=>new Response(await readFile(url));const pack=await loadPhilippines();assert.equal(pack.provinces.features.length,82);assert.equal(await loadPhilippines(),pack);
 }finally{globalThis.fetch=original;}
});
