import test from 'node:test';
import assert from 'node:assert/strict';
import { saveImageBlob } from '../src/game/save-image.ts';
const blob=new Blob(['PNG'],{type:'image/png'});
test('mobile sharing starts synchronously with a PNG file',async()=>{
 let started=false,downloads=0;
 const promise=saveImageBlob(blob,'postcard.png',{canShare:()=>true,share:({files})=>{started=true;assert.equal(files[0].name,'postcard.png');assert.equal(files[0].type,'image/png');return Promise.resolve();}},()=>downloads++);
 assert.equal(started,true);await promise;assert.equal(downloads,0);
});
test('cancelling the share sheet does not download unexpectedly',async()=>{
 let downloads=0;await saveImageBlob(blob,'postcard.png',{canShare:()=>true,share:()=>Promise.reject({name:'AbortError'})},()=>downloads++);assert.equal(downloads,0);
});
test('unsupported or blocked file sharing falls back to download',async()=>{
 for(const browser of [{},{canShare:()=>false},{canShare:()=>true,share:()=>Promise.reject({name:'NotAllowedError'})},{canShare:()=>true,share:()=>{throw new Error('Unavailable');}}]){
  let downloads=0;await saveImageBlob(blob,'postcard.png',browser,(saved,name)=>{assert.equal(saved,blob);assert.equal(name,'postcard.png');downloads++;});assert.equal(downloads,1);
 }
});
