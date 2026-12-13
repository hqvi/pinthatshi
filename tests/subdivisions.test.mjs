import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isolateCountry } from '../src/map/country-isolation.ts';
import { countryCoastlines } from '../src/map/coast-relief.ts';
import { framing, shapeMetrics } from '../src/map/geometry.ts';
import { subdivisionPack } from '../src/data/subdivision-packs.ts';

const data = JSON.parse(await readFile(new URL('../src/assets/places.geojson', import.meta.url), 'utf8'));

test('country isolation retains all polygons and holes without foreign selectable features', () => {
  for (const id of ['PHL', 'IDN', 'USA', 'RUS', 'FJI']) {
    const original = data.features.find(feature => feature.properties.id === id);
    assert.ok(original, id);
    const isolated = isolateCountry(data, id);
    assert.equal(isolated.features.length, 1);
    assert.equal(isolated.features[0], original);
    assert.deepEqual(isolated.features[0].geometry, original.geometry);
    const area = { id, name: id, level: 'region', isolatedCountry: id, ids: [id], bounds: shapeMetrics(original).bounds };
    const [w, s, e, n] = framing(isolated, area, new Set([id]));
    const [fw, fs, fe, fn] = shapeMetrics(original).bounds;
    assert.ok(w <= fw && e >= fe && s <= Math.max(-85, fs) && n >= Math.min(85, fn), id);
  }
  assert.deepEqual(isolateCountry(data, 'invalid').features, []);
  assert.ok(data.features.length > 200);
});

test('isolated coasts preserve ownership and omit shared foreign borders', () => {
  const square = (id, x) => ({ type: 'Feature', properties: { id }, geometry: { type: 'Polygon', coordinates: [[[x,0],[x+1,0],[x+1,1],[x,1],[x,0]]] } });
  const neighbours = { type: 'FeatureCollection', features: [square('a', 0), square('b', 1)] };
  const coast = countryCoastlines(neighbours).features.filter(feature => feature.properties.id === 'a');
  assert.ok(coast.length);
  for (const feature of coast) for (let i = 1; i < feature.geometry.coordinates.length; i++) {
    const [a, b] = feature.geometry.coordinates.slice(i - 1, i + 1);
    assert.equal(a[0] === 1 && b[0] === 1, false);
  }
});

test('availability exposes only reviewed playable packs', () => {
  assert.equal(subdivisionPack('PHL').adapter, 'philippines');
  assert.deepEqual(subdivisionPack('PHL').levels.map(level => level.count), [18, 82]);
  for (const id of ['USA', 'IDN', 'invalid', 'toString']) assert.equal(subdivisionPack(id), undefined);
});
