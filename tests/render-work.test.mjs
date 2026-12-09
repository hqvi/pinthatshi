import test from 'node:test';
import assert from 'node:assert/strict';
import { applyPlaceState } from '../src/map/feature-state.ts';
import { thumbnailVisible } from '../src/map/thumbnail.ts';
test('unchanged country states do not invalidate GPU sources and hover is preserved',()=>{
 const states={},calls=[];const map={getFeatureState:({source,id})=>states[source+id]??{},setFeatureState:(key,value)=>{calls.push(key);states[key.source+key.id]={...states[key.source+key.id],...value};}};
 assert.equal(applyPlaceState(map,'CUB',{selected:false,color:'#abc'}),true);assert.equal(calls.length,2);
 states.placesCUB.hover=true;
 assert.equal(applyPlaceState(map,'CUB',{selected:false,color:'#abc'}),false);assert.equal(calls.length,2);
 assert.equal(applyPlaceState(map,'CUB',{selected:true,color:'#abc'}),true);assert.equal(calls.length,4);assert.equal(states.placesCUB.hover,true);
});
test('thumbnail culling keeps edge and wrapped geometry without rendering distant countries',()=>{
 const frame=[0,0,100,100];assert.equal(thumbnailVisible([90,90,20,20],frame,1000),true);
 assert.equal(thumbnailVisible([1000,20,20,20],frame,1000),true);
 assert.equal(thumbnailVisible([300,20,20,20],frame,1000),false);
 assert.equal(thumbnailVisible([10,300,20,20],frame,1000),false);
});

test('optional detail tiles wait for close zoom and initialize once',async()=>{
 const {addMapDetails}=await import('../src/map/details.ts');let zoom=2,handler;const sources=new Map(),layers=[];
 const map={getZoom:()=>zoom,getSource:id=>sources.get(id),on:(_,fn)=>{handler=fn;},off:()=>{},addSource:(id,source)=>sources.set(id,source),addLayer:layer=>layers.push(layer)};
 addMapDetails(map);assert.equal(sources.size,0);zoom=5;handler();assert.equal(sources.size,1);assert.equal(layers.length,4);handler();assert.equal(layers.length,4);
});
