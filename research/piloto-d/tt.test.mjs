import assert from 'node:assert/strict';import {classifyFinal as score} from './tt-identity.mjs';
const o={id:'a',competition:'TT',playerIds:['a','b'],start:'2026-12-20T10:00Z',bestOf:5};
const map={verified:true,original:'a',external:7,source:'league',competition:'TT'};
const f={...o,id:7,source:'league',status:'FINAL',receivedAt:'2026-12-20T11:00Z',sets:[[11,3],[12,10],[11,0]],setScore:[3,0]};
assert.equal(score(o,map,f,new Set()),'VERIFIED');
assert.equal(score(o,map,f,new Set(['league:7'])),'PREVIOUSLY_USED');
assert.equal(score(o,undefined,f,new Set()),'IDENTITY_REVIEW');
assert.equal(score(o,map,{...f,sets:[[11,10]]},new Set()),'SETS_REVIEW');
assert.equal(score(o,map,{...f,start:'2026-12-20T15:00Z'},new Set()),'TIME_OR_FINAL_REVIEW');
