import test from 'node:test';import assert from 'node:assert/strict';import {gameCursor,pinResultLine,CAPITAL_RESULT_HOLD_MS} from '../src/game/map-feedback.ts';

test('subject mode cursors do not inherit the outer route default',()=>{assert.equal(gameCursor('capitals','find','pin'),'highlight');assert.equal(gameCursor('capitals','all'),'all');assert.equal(gameCursor('philippines','outline'),'outline');assert.equal(gameCursor('philippines','highlight'),'highlight');assert.equal(gameCursor(undefined,'find'),'find');for(const mode of ['find','highlight','all'])assert.equal(gameCursor('flags',mode),'flag');});

test('pin feedback connects actual coordinates by the shortest dateline path',()=>{assert.deepEqual(pinResultLine([179.8,10],[-179.9,11]),[[179.8,10],[180.1,11]]);assert.deepEqual(pinResultLine([-89,14],[-89.2,13.7]),[[-89,14],[-89.2,13.7]]);assert.ok(CAPITAL_RESULT_HOLD_MS>=1000);});



test('finding a capital’s country keeps the Countries round pin',()=>{assert.equal(gameCursor('capitals','find','country'),'find');assert.equal(gameCursor('capitals','highlight','name'),'highlight');assert.equal(gameCursor('capitals','all','all'),'all');});
