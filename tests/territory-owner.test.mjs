import test from 'node:test';
import assert from 'node:assert/strict';
import {territoryOwner} from '../src/map/territory-owner.ts';
test('territory tags use only recorded parents and never label countries or unassigned areas',()=>{
 for(const [parent,tag] of [['United States of America','USA'],['United Kingdom','UK'],['France','FRA'],['New Zealand','NZL']])assert.equal(territoryOwner({kind:'area',parent}),tag);
 assert.equal(territoryOwner({kind:'country',parent:'France'}),'');
 assert.equal(territoryOwner({kind:'area',parent:''}),'');
 assert.equal(territoryOwner({kind:'area',parent:'Unrecorded'}),'');
 assert.equal(territoryOwner(null),'');
});
