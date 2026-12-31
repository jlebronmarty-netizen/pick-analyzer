import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {impliedProbability,expectedValue}=await import(pathToFileURL(resolve(process.argv[2])));
let n=0;
for(const odds of [-650,-500,-400,-300,-250,-200,-110,-100,100,110,250,600]){
 const dec=odds<0?1+100/-odds:1+odds/100;
 assert.ok(Math.abs(1/dec-impliedProbability(odds))<1e-12);
 for(const winConditional of [0,.25,.5,.75,1])for(const tie of [0,.1,.5,1]){
  const pw=winConditional*(1-tie),pl=(1-winConditional)*(1-tie);
  assert.ok(Math.abs(expectedValue(winConditional,odds,tie)-(pw*(dec-1)-pl))<=.00000051);n++;
 }
}
assert.equal(expectedValue(.5,0),null);assert.equal(expectedValue(.5,110,2),null);
console.log(n,'independent EV assertions plus price and bounds passed');
