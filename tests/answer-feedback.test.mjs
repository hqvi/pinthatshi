import test from 'node:test';
import assert from 'node:assert/strict';
import { answerStreak } from '../src/game/answer-feedback.ts';
import { countryCoastlines } from '../src/map/coast-relief.ts';
test('typing streaks stop at the most recent assisted or missed answer',()=>{
 assert.equal(answerStreak(['a','b','c'],[]),3);assert.equal(answerStreak(['a','b','c'],['b']),1);assert.equal(answerStreak(['a','b','c'],['c']),0);
});
test('coastal relief has an owner and excludes shared inland edges',()=>{
 const square=(id,x)=>({type:'Feature',properties:{id},geometry:{type:'Polygon',coordinates:[[[x,0],[x+1,0],[x+1,1],[x,1],[x,0]]]}});
 const coast=countryCoastlines({type:'FeatureCollection',features:[square('a',0),square('b',1)]});
 assert.deepEqual(new Set(coast.features.map(f=>f.properties.id)),new Set(['a','b']));
 for(const f of coast.features)for(let i=1;i<f.geometry.coordinates.length;i++){const a=f.geometry.coordinates[i-1],b=f.geometry.coordinates[i];assert.equal(a[0]===1&&b[0]===1,false);}
});

test('an enclave border is not mistaken for a coastline',()=>{
 const ring=[[1,1],[2,1],[2,2],[1,2],[1,1]];
 const land={type:'Feature',properties:{id:'outer'},geometry:{type:'Polygon',coordinates:[[[0,0],[3,0],[3,3],[0,3],[0,0]],ring]}};
 const enclave={type:'Feature',properties:{id:'inner'},geometry:{type:'Polygon',coordinates:[ring]}};
 const coast=countryCoastlines({type:'FeatureCollection',features:[land,enclave]});
 assert.equal(coast.features.some(f=>f.properties.id==='inner'),false);
});
