import test from 'node:test';
import assert from 'node:assert/strict';
import { globeHorizon } from '../src/map/globe-frame.ts';

test('globe frame matches a perspective sphere at equatorial, polar and dateline centers', () => {
  const radians = Math.PI / 180, distance = 3, focal = 1000;
  for (const center of [{lng:0,lat:0},{lng:170,lat:65},{lng:-179,lat:-70}]) {
    const latitude = center.lat * radians;
    const project = ([lng,lat]) => {
      const phi = lat * radians, lambda = (lng-center.lng)*radians;
      const x = Math.cos(phi)*Math.sin(lambda);
      const y = Math.cos(latitude)*Math.sin(phi)-Math.sin(latitude)*Math.cos(phi)*Math.cos(lambda);
      const z = Math.sin(latitude)*Math.sin(phi)+Math.cos(latitude)*Math.cos(phi)*Math.cos(lambda);
      return {x:400+focal*x/(distance-z),y:300-focal*y/(distance-z)};
    };
    const rim=globeHorizon(center,project);
    assert.ok(rim);
    assert.ok(Math.abs(rim.radius-focal/Math.sqrt(distance*distance-1))<.001);
    assert.ok(Math.abs(rim.center.x-400)<.001);
    assert.ok(Math.abs(rim.center.y-300)<.001);
  }
});
test('invalid projections do not produce a globe mask', () => {
  assert.equal(globeHorizon({lng:0,lat:0},()=>({x:NaN,y:0})),null);
});
