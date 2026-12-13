import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isolateCountry } from '../src/map/country-isolation.ts';
import { countryCoastlines } from '../src/map/coast-relief.ts';
import { framing, shapeMetrics } from '../src/map/geometry.ts';
import { subdivisionPack } from '../src/data/subdivision-packs.ts';
import { createHash } from 'node:crypto';
import { geoArea } from 'd3-geo';
import { acceptsAnswer } from '../src/game/aliases.ts';
import { subjectStorage } from '../src/game/subject-storage.ts';
import { clearLearned, readProgress, writeLearned } from '../src/game/storage.ts';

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
  assert.equal(subdivisionPack('CAN').levels[0].count, 13);
  for (const [id, count] of [['USA', 50], ['GBR', 4], ['IDN', 38]]) assert.equal(subdivisionPack(id).levels[0].count, count);
  for (const id of ['invalid', 'toString']) assert.equal(subdivisionPack(id), undefined);
});

for (const [country, level, expectedCount] of [['USA', 'states', 50], ['GBR', 'countries', 4], ['IDN', 'provinces', 38]]) {
  test(`${country} has a complete pinned roster, retained islands and unambiguous aliases`, async () => {
    const base = `../src/data/subdivisions/${country}/${level}`;
    const raw = await readFile(new URL(base + '.geojson', import.meta.url));
    const audit = JSON.parse(await readFile(new URL(base + '-source.json', import.meta.url), 'utf8'));
    const features = JSON.parse(raw).features;
    const targets = features.filter(f => f.properties.playable !== false);
    assert.equal(createHash('sha256').update(raw).digest('hex'), audit.outputSHA256);
    assert.equal(targets.length, expectedCount);
    assert.equal(new Set(features.map(f => f.id)).size, features.length);
    assert.equal(subdivisionPack(country).version, audit.version);
    for (const f of features) {
      assert.equal(f.properties.country, country);
      assert.equal(f.geometry.type === 'Polygon' ? 1 : f.geometry.coordinates.length, audit.polygonCounts[f.id]);
      assert.ok(geoArea(f) > 0 && geoArea(f) < 2 * Math.PI, f.id);
    }
    const answer = f => ({ ...f.properties, id: `SUB-${country}-${f.id}` });
    for (const f of targets) for (const name of [f.properties.name, ...f.properties.aliases]) {
      assert.deepEqual(targets.filter(other => acceptsAnswer(answer(other), name)).map(other => other.id), [f.id], name);
    }
    if (country === 'USA') {
      assert.equal(features.find(f => f.id === 'US-DC').properties.playable, false);
      for (const id of ['US-AK', 'US-HI']) assert.ok(targets.find(f => f.id === id));
      for (const id of ['US-PR', 'US-GU', 'US-AS', 'US-MP', 'US-VI']) assert.equal(features.some(f => f.id === id), false);
      assert.equal(targets.find(f => f.id === 'US-SD').properties.sourceISO, 'SU-SD');
      const points = targets.flatMap(f => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap(p => p[0]));
      const area = { id: 'us-test', name: 'States', level: 'region', bounds: [-180, 15, 180, 75], ids: targets.map(f => f.id) };
      const [w, , e] = framing({ type: 'FeatureCollection', features: targets.map(f => ({ ...f, properties: { ...f.properties, longitude: -100, latitude: 40 } })) }, area, new Set(area.ids));
      assert.ok(e - w < 180, 'state framing uses the short interval across the date line');
      assert.ok(points.some(p => p[0] > 170) && points.some(p => p[0] < -170), 'both sides of the Aleutians remain');
    }
    if (country === 'GBR') assert.deepEqual(targets.map(f => f.properties.name).sort(), ['England', 'Northern Ireland', 'Scotland', 'Wales']);
    if (country === 'IDN') {
      assert.equal(audit.inputSources.length, 38);
      assert.equal(audit.inputSources.reduce((n, source) => n + source.districtCount, 0), 514);
      for (const name of ['Papua', 'West Papua', 'Southwest Papua', 'Highland Papua', 'South Papua', 'Central Papua']) assert.ok(targets.some(f => f.properties.name === name));
      assert.equal(targets.filter(f => f.properties.sourceName.startsWith('Papua')).length, 6);
    }
  });
}

test('Canada import matches the pinned audit, corrected IDs and all islands', async () => {
  const path = '../src/data/subdivisions/CAN/provinces-territories';
  const raw = await readFile(new URL(path + '.geojson', import.meta.url));
  const audit = JSON.parse(await readFile(new URL(path + '-source.json', import.meta.url), 'utf8'));
  assert.equal(createHash('sha256').update(raw).digest('hex'), audit.outputSHA256);
  const pack = JSON.parse(raw);
  assert.equal(pack.features.length, 13);
  assert.equal(pack.features.filter(f => f.properties.kind === 'territory').length, 3);
  assert.equal(new Set(pack.features.map(f => f.id)).size, 13);
  for (const f of pack.features) {
    assert.equal(f.properties.country, 'CAN');
    assert.equal(f.geometry.type === 'Polygon' ? 1 : f.geometry.coordinates.length, audit.polygonCounts[f.id]);
    assert.ok(geoArea(f) > 0 && geoArea(f) < 2 * Math.PI, f.id);
    assert.ok(acceptsAnswer({ ...f.properties, id: `SUB-CAN-${f.id}` }, f.properties.name));
  }
  const quebec = pack.features.find(f => f.id === 'CA-QC');
  assert.equal(quebec.properties.sourceISO, 'CA-QB');
  assert.ok(acceptsAnswer({ ...quebec.properties, id: 'SUB-CAN-CA-QC' }, 'Québec'));
  assert.equal(acceptsAnswer({ ...quebec.properties, id: 'SUB-CAN-CA-QC' }, 'Qatar'), false);
});

test('new subdivision histories isolate countries and versions while Philippines keys stay intact', () => {
  const values = new Map();
  const underlying = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  const store = (country, version) => subjectStorage({ subject: 'subdivisions', subdivision: { country, version } }, underlying);
  const canada = store('CAN', 'v1'), other = store('USA', 'v1'), newer = store('CAN', 'v2');
  const ph = subjectStorage({ subject: 'philippines' }, underlying);
  writeLearned(['CA-QC'], canada); writeLearned(['other'], other); writeLearned(['PH'], ph);
  assert.deepEqual(readProgress(newer).learned, []);
  clearLearned(canada);
  assert.deepEqual(readProgress(canada).learned, []);
  assert.deepEqual(readProgress(other).learned, ['other']);
  assert.deepEqual(readProgress(ph).learned, ['PH']);
  assert.ok([...values.keys()].some(key => key.startsWith('pinthatshi.subject.ph-psgc-2026q3-med-2.')));
});
