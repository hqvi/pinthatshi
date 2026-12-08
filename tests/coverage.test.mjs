import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { coverageGeography } from '../src/map/coverage.ts';
import { inScope } from '../src/map/scope.ts';
const data=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
const world={id:'world',level:'world'};
test('Israel belongs to both country rosters; Northern Cyprus is Hard only',()=>{
 const israel=data.features.find(f=>f.properties.id==='ISR').properties;
 const north=data.features.find(f=>f.properties.id==='CYN').properties;
 assert.ok(inScope(israel,world,false));assert.ok(inScope(israel,world,true));
 assert.equal(inScope(north,world,false),false);assert.ok(inScope(north,world,true));
});
test('Easy Cyprus has one continuous outer boundary covering both source shapes',()=>{
 const easy=coverageGeography(data,false), hard=coverageGeography(data,true);
 assert.ok(!easy.features.some(f=>f.properties.id==='CYN'));
 assert.ok(hard.features.some(f=>f.properties.id==='CYN'));
 const united=easy.features.find(f=>f.properties.id==='CYP').geometry;
 assert.equal(united.coordinates.length,1);
 const area=g=>{const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;return polys.reduce((sum,p)=>sum+Math.abs(p[0].slice(1).reduce((a,v,i)=>a+p[0][i][0]*v[1]-v[0]*p[0][i][1],0)/2),0)};
 const originals=data.features.filter(f=>['CYP','CYN'].includes(f.properties.id));
 assert.ok(Math.abs(area(united)-originals.reduce((n,f)=>n+area(f.geometry),0))<1e-8);
 assert.equal(coverageGeography(data,false),easy);
 assert.equal(hard,data);
 assert.ok(data.features.some(f=>f.properties.id==='CYN'),'source remains untouched');
});
