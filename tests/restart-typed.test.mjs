import test from 'node:test';
import assert from 'node:assert/strict';
import { clearTypedRound, typedRoundKey } from '../src/game/variants.ts';

test('Start Again removes the chosen typed round and review, preserving records and other scopes', () => {
  const key = typedRoundKey('highlight','europe',false);
  const other = typedRoundKey('highlight','africa',false);
  const values = new Map([[key,'round'],[`${key}.active-review`,'review'],[`${key}.best`,'12000'],[other,'other round']]);
  clearTypedRound('highlight','europe',false,{removeItem:key => values.delete(key)});
  assert.equal(values.has(key),false); assert.equal(values.has(`${key}.active-review`),false);
  assert.equal(values.get(`${key}.best`),'12000'); assert.equal(values.get(other),'other round');
});
test('unavailable storage does not break Start Again', () => {
  assert.doesNotThrow(() => clearTypedRound('all','world',true,{removeItem(){throw new Error('denied');}}));
});
