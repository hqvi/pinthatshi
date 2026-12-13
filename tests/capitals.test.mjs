import {readFile} from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import {capitalDistanceKm,acceptsCapitalPin,CAPITAL_PIN_RADIUS_KM,capitalFor,acceptsCapitalAnswer} from '../src/game/capitals.ts';
test('capital pins use a fixed 50 km geodesic radius',()=>{assert.equal(CAPITAL_PIN_RADIUS_KM,50);assert.equal(capitalDistanceKm([0,0],[0,0]),0);assert.ok(acceptsCapitalPin([0,0],[0,.449]));assert.ok(!acceptsCapitalPin([0,0],[0,.451]));assert.ok(Math.abs(capitalDistanceKm([0,0],[1,0])-111.195)<.001);});
test('city pin distance wraps at the date line and respects high latitudes',()=>{assert.ok(capitalDistanceKm([179.9,0],[-179.9,0])<23);assert.ok(capitalDistanceKm([0,89],[1,89])<2);assert.equal(capitalDistanceKm([180,0],[-180,0]),0);assert.ok(Math.abs(capitalDistanceKm([0,0],[180,0])-20015.114)<.001);assert.throws(()=>capitalDistanceKm([0,91],[0,0]),RangeError);assert.throws(()=>capitalDistanceKm([NaN,0],[0,0]),RangeError);});

test('capital answers cannot accidentally accept country aliases',()=>{assert.ok(acceptsCapitalAnswer('USA','Washington DC'));assert.equal(acceptsCapitalAnswer('USA','USA'),false);assert.equal(acceptsCapitalAnswer('CHN','China'),false);assert.equal(capitalFor('NRU').name,null);assert.equal(capitalFor('GNQ').name,'Ciudad de la Paz');assert.equal(capitalFor('BDI').name,'Gitega');assert.equal(capitalFor('PLW').name,'Ngerulmud');});

test('capital roster covers every atlas identity with real city data or an explicit exception',async()=>{
 const roster=JSON.parse(await readFile(new URL('../src/data/capitals/capitals.json',import.meta.url),'utf8')),atlas=JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
 assert.deepEqual(Object.keys(roster).sort(),atlas.features.map(f=>f.properties.id).sort());
 for(const [id,c] of Object.entries(roster)){if(c.name){assert.equal(c.coordinates.length,2,id);assert.ok(c.coordinates.every(Number.isFinite),id);assert.ok(Math.abs(c.coordinates[0])<=180&&Math.abs(c.coordinates[1])<=90,id);assert.match(c.source,/^(natural-earth|geonames):/,id);}else{assert.ok(c.note.length>15,id);assert.equal(c.coordinates,null,id);}}
});
