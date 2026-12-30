import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {originalParticipation} from '../../src/lib/nba/original-participation.mjs';
import {materializerFixture} from '../../tests/fixtures/nba-archived-player-materializer.mjs';
import {teamPoints} from './ncaaf-team-points.mjs';
test('Original bytes, played minutes and zero-minute outcomes are separate',()=>{
 const {context,schedule,asOf}=materializerFixture(), raw=Buffer.from(JSON.stringify(context.player_stats));
 assert.throws(()=>originalParticipation(context,schedule,asOf),/ORIGINAL/);
 context.player_stats_original={version:1,source:'balldontlie/v1/stats',receivedAt:context.player_stats_captured_at,bytes:raw.length,gzip:gzipSync(raw).toString('base64'),sha256:createHash('sha256').update(raw).digest('hex')};
 const rows=originalParticipation(context,schedule,asOf);
 assert.equal(rows.filter(r=>r.status==='VERIFIED_PLAYED').length,10);
 assert.equal(rows.filter(r=>r.status==='ZERO_MINUTES'&&r.stats===null).length,2);
 context.player_stats.data[0].pts++;assert.throws(()=>originalParticipation(context,schedule,asOf),/DIFFERS/);
});
test('Team total frozen rule filters same-day information and duplicate games',()=>{
 const game={sport:'NCAAF',season:2026,event_id:'next',home_id:'A',away_id:'B',scheduled_at:'2026-12-10T21:00Z',captured_at:'2026-12-10T12:00Z',status:'SCHEDULED',time_verified:true};
 const h=[1,2,3].map(i=>({...game,status:'FINAL',outcome_validation:'PASS',event_id:String(i),home_score:i*10,away_score:7,scheduled_at:'2026-12-0'+i+'T18:00Z',captured_at:'2026-12-0'+i+'T23:00Z'}));
 const r=teamPoints(game,[...h,h[0],{...h[0],event_id:'late',captured_at:'2026-12-10T01:00Z'}],'2026-12-10T13:00Z');
 assert.equal(r.length,2);assert.equal(r[0].ownIds.length,3);assert.ok(Math.abs(r[0].projection-(140/6+20)/2)<1e-8);
 assert.deepEqual(teamPoints(game,h,game.scheduled_at),[]);
});
import {judgeTeamPoints} from './judge-team-points.mjs';
test('Team points require a contemporaneous final and agreement on teams and score',()=>{
 const s={event_id:'e',sport:'NCAAF',season:2026,time_verified:true,status:'SCHEDULED',home_id:'h',away_id:'a',captured_at:'2026-12-29T12:00Z',scheduled_at:'2026-12-30T22:00Z'};
 const f={...s,status:'FINAL',outcome_validation:'PASS',captured_at:'2026-12-31T02:00Z',home_score:21,away_score:17};
 const r={id:'r',event:'e',tip:s.scheduled_at,decisionAt:'2026-12-29T12:01Z',team:'a',projection:18};
 assert.equal(judgeTeamPoints(r,s,[f],'2026-12-30T23:00Z').status,'PENDING');
 assert.equal(judgeTeamPoints(r,s,[f,f],f.captured_at).absoluteError,1);
 assert.equal(judgeTeamPoints({...r,team:'h'},s,[f],f.captured_at).actual,21);
 assert.equal(judgeTeamPoints(r,s,[f,{...f,away_score:20}],f.captured_at).status,'PENDING');
});
