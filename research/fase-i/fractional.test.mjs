import assert from 'node:assert/strict';
import {residualForecast} from '../overlay/src/lib/nba/decision-residual-v2.mjs';
for(const method of ['logistic','empirical'])for(const t of [.75,1,1.25,1.5])for(let l=-20.5;l<100;l++){
 const fit={mean:.37,scale:4.123,quantiles:[-7,-4,-1,0,1,2,5,7]};
 const a=residualForecast(fit,method,t,12,l);assert.strictEqual(a.pushProbability,0);
 const b=residualForecast(fit,method,t,12,Math.ceil(l));assert(b.pushProbability>=0&&b.pushProbability<=1);
 assert.equal(residualForecast(fit,method,t,12,Math.ceil(l),{noDraw:true}).pushProbability,0);
}console.log('PASS 968 fractional lines with exact zero, whole-line mass and no-draw');
