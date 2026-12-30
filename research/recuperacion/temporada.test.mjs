import {test} from 'node:test';import assert from 'node:assert/strict';
import {parseTeamSchedule} from '../../src/lib/edge-lab/ncaaf-sources.mjs';
const opts=[ '2',2026,{captured_at:'2026-12-30T22:00:00Z',id:'fixture'}, {verified_parent:'80',id:'8'}];
const body={team:{id:'2',displayName:'A',groups:{id:'8'}},requestedSeason:{year:2026,type:2},season:{year:2026,type:3},events:[{id:'1234',season:{year:2026},seasonType:{id:'2',type:2},date:'2026-10-01T12:00:00Z',competitions:[{id:'1234',status:{type:{state:'post',completed:true,name:'STATUS_FINAL'}},competitors:[{id:'2',homeAway:'home',team:{displayName:'A'},score:21,winner:true},{id:'3',homeAway:'away',team:{displayName:'B'},score:10,winner:false}]}]}]};
test('regular season explicitly selected during postseason',()=>assert.equal(parseTeamSchedule(body,...opts).rows[0].outcome_validation,'PASS'));
for(const [name,mutate] of [['wrong team',b=>b.team.id='99'],['wrong season',b=>b.season.year=2025],['wrong requested type',b=>b.requestedSeason.type=3],['mixed event',b=>b.events[0].seasonType.type=3],['unproved event',b=>delete b.events[0].seasonType],['empty schedule',b=>b.events=[]],['null event',b=>b.events=[null]]]){
 test(name,()=>{const copy=structuredClone(body);mutate(copy);assert.throws(()=>parseTeamSchedule(copy,...opts));});
}
