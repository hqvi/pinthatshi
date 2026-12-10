import test from 'node:test';
import assert from 'node:assert/strict';
import { clearTypedRound, typedRoundKey, typedCardProgress, readTypedBest } from '../src/game/variants.ts';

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


test('Best survives missing or damaged saves across all typing modes and scopes',()=>{
 for(const variant of ['highlight','outline','all'])for(const scope of ['world','caribbean','europe'])for(const expanded of [false,true]){
  const key=typedRoundKey(variant,scope,expanded),values=new Map([[`${key}.clean-best.v1`,'3661000']]);
  const store={getItem:k=>values.get(k)??null};
  assert.equal(typedCardProgress(variant,scope,expanded,store).best,3661000);
  values.set(key,'broken JSON');
  assert.equal(typedCardProgress(variant,scope,expanded,store).best,3661000);
  values.set(`${key}.clean-best.v1`,'0');assert.equal(readTypedBest(key,store),0);
  for(const bad of ['', '-1','Infinity','NaN']){values.set(`${key}.clean-best.v1`,bad);assert.equal(readTypedBest(key,store),null);}
 }
});
