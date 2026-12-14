import test from 'node:test';
import assert from 'node:assert/strict';
import { overviewZoomFloor } from '../src/map/overview-zoom.ts';

test('zooming out from a fitted area keeps roughly ninety percent of its size', () => {
  for (const fit of [-.5, 1, 4.5, 6, 10]) {
    const minimum = overviewZoomFloor(fit);
    const scale = 2 ** (minimum - fit);
    assert.ok(minimum < fit, 'the player can zoom out a little');
    assert.ok(scale > .9 && scale < 1, 'a country cannot shrink to an empty-world view');
  }
});

test('small or unmeasurable viewports have a finite valid map zoom floor', () => {
  assert.equal(overviewZoomFloor(-5), -1);
  assert.equal(overviewZoomFloor(undefined), -1);
  assert.equal(overviewZoomFloor(NaN), -1);
  assert.equal(overviewZoomFloor(Infinity), -1);
});
