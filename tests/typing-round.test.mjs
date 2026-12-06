import test from 'node:test';
import assert from 'node:assert/strict';
import { freshRound, readRound, resumableTypingRound } from '../src/game/typing-round.ts';
const ids=['A','B','C'];
test('typing shuffles a unique complete pool and refuses empty rounds',()=>{
 const round=freshRound([...ids,'A']);
 assert.deepEqual([...round.order].sort(),ids);
 assert.ok(resumableTypingRound(round,ids,false));
 assert.throws(()=>freshRound([]));
});
test('typed reviews resume their own subset without replacing the full scope',()=>{
 const full=freshRound(ids),review={...freshRound(['A','C'],true),found:['A']};
 const store={getItem:key=>JSON.stringify(key.endsWith('.active-review')?review:full)};
 assert.deepEqual(readRound('scope',ids,store),review);
 assert.equal(resumableTypingRound(review,ids,false),false);
});
test('malformed reviews preserve a valid normal save; changed rosters start fresh',()=>{
 const full={...freshRound(ids),found:['B'],elapsed:1200};
 assert.deepEqual(readRound('scope',ids,{getItem:key=>key.endsWith('.active-review')?'{broken':JSON.stringify(full)}),full);
 const reset=readRound('scope',['A','B','D'],{getItem:()=>JSON.stringify(full)});
 assert.deepEqual([...reset.order].sort(),['A','B','D']);
 assert.deepEqual(reset.found,[]);
});
test('completed, ended or corrupt typed rounds cannot silently resume',()=>{
 const round=freshRound(ids);
 for(const invalid of [{...round,elapsed:Infinity},{...round,found:['A','A']},{...round,found:['Z']},{...round,found:ids},{...round,ended:true},{...round,missed:['A','A']},{...round,order:'bad'}]) assert.equal(resumableTypingRound(invalid,ids,false),false);
});
