import test from 'node:test';
import assert from 'node:assert/strict';
import { globeFrameRadius } from '../src/map/globe-frame.ts';

test('the fixed globe and coordinate ring remain contained at every viewport', () => {
 for (const [width,height] of [[1438,946],[900,700],[375,500],[334,197]]) {
  const radius=globeFrameRadius(width,height);
  assert.ok(radius>0);
  assert.ok(radius+44<=Math.min(width,height)/2+.001);
 }
 assert.equal(globeFrameRadius(1438,946),378.40000000000003);
});
test('invalid or empty viewport dimensions do not produce a globe',()=>{
 assert.equal(globeFrameRadius(0,0),0);
 assert.equal(globeFrameRadius(-10,200),0);
});
