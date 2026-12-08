import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadOutlineDetail, outlineFeature } from '../src/map/outline.ts';
globalThis.fetch=async url=>new Response(await readFile(url));
const data=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
const points=g=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).flatMap(p=>p.flat());
test('microstates receive detailed closed boundaries without changing the atlas shapes',async()=>{
 await loadOutlineDetail();
 for (const id of ['MCO','VAT','SMR','LIE']) {
  const original=data.features.find(f=>f.properties.id===id), serialized=JSON.stringify(original);
  const detail=outlineFeature(original);
  assert.ok(points(detail.geometry).length>100,id);
  assert.ok(points(detail.geometry).length>points(original.geometry).length*5,id);
  assert.equal(detail.properties,original.properties);
  assert.equal(JSON.stringify(original),serialized,'live geometry remains untouched');
  assert.equal(outlineFeature(original),detail,'detail is cached');
 }
});
test('small-island detail preserves islands, while unified Cyprus and large countries keep their geometry',async()=>{
 await loadOutlineDetail();
 for (const id of ['BHR','MLT','SGP','TUV']) {
  const original=data.features.find(f=>f.properties.id===id), detail=outlineFeature(original);
  assert.ok(points(detail.geometry).length>points(original.geometry).length,id);
  for (const poly of detail.geometry.type==='Polygon'?[detail.geometry.coordinates]:detail.geometry.coordinates) for (const ring of poly) assert.deepEqual(ring[0],ring.at(-1));
 }
 for (const id of ['CYP','USA','FRA']) {const f=data.features.find(f=>f.properties.id===id);assert.equal(outlineFeature(f),f);}
});
import { geoArea } from 'd3-geo';
test('every small mapped country and territory has a valid detailed silhouette',async()=>{
 await loadOutlineDetail();let checked=0;
 for(const original of data.features){
  const a=geoArea(original),km2=Math.min(a,4*Math.PI-a)*6371**2;
  if(km2>10000||original.properties.id==='CYP')continue;
  const detail=outlineFeature(original);assert.notEqual(detail,original,original.properties.id);checked++;
  const polygons=detail.geometry.type==='Polygon'?[detail.geometry.coordinates]:detail.geometry.coordinates;
  for(const polygon of polygons)for(const ring of polygon){assert.ok(ring.length>=4);assert.deepEqual(ring[0],ring.at(-1));assert.ok(ring.every(p=>p.every(Number.isFinite)));}
 }
 assert.equal(checked,82);
});
