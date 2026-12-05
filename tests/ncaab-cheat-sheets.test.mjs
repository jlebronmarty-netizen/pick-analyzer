import test from "node:test";
import assert from "node:assert/strict";
import {
  candidates,
  efficiency,
  measure,
  sample,
} from "../src/app/ncaab-cheat-sheets/evidence.mjs";
const games = Array.from({ length: 10 }, (_, i) => ({
  eventId: String(i),
  pointsFor: 76,
  pointsAgainst: 70,
  periods: [
    { period: 1, pointsFor: 32, pointsAgainst: 31 },
    { period: 2, pointsFor: 34, pointsAgainst: 35 },
    { period: 3, pointsFor: 10, pointsAgainst: 4 },
  ],
  venue: "NEUTRAL",
}));
const team = (id) => ({
  id,
  recentGames: games,
  last10: { sequenceVerified: true },
  rest: { verified: false },
});
const quote = {
  market: "SPREAD",
  period: "FULL_GAME",
  sportsbook: "Archive",
  first: { side: "HOME", line: -6, americanOdds: -250 },
  second: { side: "AWAY", line: 6, americanOdds: -251 },
};
function setup() {
  const f = {
    eventId: "espn:test",
    homeId: "1",
    awayId: "2",
    state: "PREGAME",
    scheduledAt: "2026-11-25T22:00Z",
    neutralSite: true,
    markets: {
      status: "REFERENCE_ONLY",
      capturedAt: "2026-11-25T12:00Z",
      quotes: [structuredClone(quote)],
    },
  };
  return {
    teams: [team("1"), team("2")],
    fixtures: [f],
    readAt: "2026-11-25T17:00Z",
    coverage: { readComplete: true },
  };
}
const opts = { market: "ALL", period: "FT", window: "L5", band: "standard" };
test("band limits, pushes and missing evidence", () => {
  const r = setup();
  const [home] = candidates(r, {}, opts);
  assert.equal(home.frequency.wins, 0);
  assert.equal(home.frequency.n, 5);
  assert.equal(
    home.conditions.find((c) => c.label.includes("descanso")).ok,
    null,
  );
  assert.equal(
    candidates(r, {}, { ...opts, band: "heavy" })[0].side.side,
    "AWAY",
  );
  for (const odds of [-650, -651]) {
    r.fixtures[0].markets.quotes[0].second.americanOdds = odds;
    assert.equal(
      candidates(r, {}, { ...opts, band: "heavy" }).length,
      Number(odds === -650),
    );
  }
});
test("partial sequences, elapsed games, post-cut prices and unsupported periods stay outside ranking", () => {
  const r = setup();
  r.teams[0].last10.sequenceVerified = false;
  assert.equal(candidates(r, {}, opts).length, 0);
  r.teams[0].last10.sequenceVerified = true;
  assert.equal(candidates(r, {}, { ...opts, period: "1" }).length, 0);
  r.fixtures[0].markets.capturedAt = "2026-11-25T18:00Z";
  assert.equal(candidates(r, {}, opts).length, 0);
  r.readAt = r.fixtures[0].scheduledAt;
  assert.equal(candidates(r, {}, opts).length, 0);
});
test("H2H is independent of recent games; halves exclude overtime and missing OT stays absent", () => {
  const prior = { ...games[0], eventId: "older" };
  assert.equal(sample(team("2"), [prior], "H10", true)[0].pointsFor, 70);
  assert.equal(sample(team("2"), [prior], "H5")[0].eventId, "older");
  assert.equal(measure(prior, "2").pointsFor, 34);
  assert.equal(measure(prior, "OT").pointsFor, 10);
  assert.equal(
    measure({ ...prior, periods: prior.periods.slice(0, 2) }, "OT"),
    null,
  );
});
test("shared games count once for totals and possession rates use real playing time", () => {
  const r = setup();
  r.fixtures[0].markets.quotes = [
    {
      ...quote,
      market: "TOTAL",
      first: { side: "OVER", americanOdds: -105, line: 140 },
      second: { side: "UNDER", americanOdds: -105, line: 140 },
    },
  ];
  assert.equal(candidates(r, {}, opts)[0].frequency.n, 5);
  assert.deepEqual(
    efficiency(games, {
      0: { possessions: 70, minutes: 45, pointsFor: 77, pointsAgainst: 70 },
    }),
    { n: 1, pace: (40 * 70) / 45, offense: 110, defense: 100 },
  );
});

test("total conditions and favorable gaps survive swapping the teams", () => {
  const r=setup();
  r.fixtures[0].neutralSite=false;
  r.teams[0].recentGames=games.map((g,i)=>({...g,venue:"HOME",eventId:"h"+i,pointsFor:110}));
  r.teams[1].recentGames=games.map((g,i)=>({...g,venue:"AWAY",eventId:"a"+i,pointsFor:39}));
  r.fixtures[0].markets.quotes=[{...quote,market:"TOTAL",first:{side:"OVER",line:140,americanOdds:-105},second:{side:"UNDER",line:140,americanOdds:-105}}];
  const select=()=>candidates(r,{}, {...opts,sort:"percent"}).map(({conditions,frequency,side,gap,percent})=>({conditions,frequency,side,gap,percent}));
  const before=select(); assert.equal(before.length,2); assert.equal(before[0].frequency.n,10);
  const f=r.fixtures[0];[f.homeId,f.awayId]=[f.awayId,f.homeId];assert.deepEqual(select(),before);
  assert.equal(candidates(setup(),{},{...opts,sort:"percent"}).length,0);
});

test("prior-season matchups respect capture time, team orientation and season boundaries",async()=>{
  const {priorSeasons}=await import("../research/ncaab-sheet-history/read.mjs");
  const f={homeId:"245",awayId:"145"},cut="2026-11-24T17:00:00Z";
  assert.deepEqual(priorSeasons(f,2027,"2026-10-01T12:00:00Z"),[]);
  const a=priorSeasons(f,2027,cut), b=priorSeasons({homeId:"145",awayId:"245"},2027,cut);
  assert.ok(a.length && a.every(g=>g.year<2027 && g.n>=g.games.length && g.games.length<=10));
  assert.equal(a[0].games[0].homePoints,b[0].games[0].awayPoints);
});

test("the selected odds band refills its top ten after tip and quote expiry", () => {
  const report = setup();
  const boundary = Date.parse(report.readAt) + 60000;
  report.fixtures = Array.from({length: 12}, (_, i) => {
    const f = structuredClone(report.fixtures[0]);
    f.eventId = "espn:" + String(i).padStart(2, "0");
    if (i === 0) f.scheduledAt = new Date(boundary).toISOString();
    if (i === 1) f.markets.quotes[0].expiresAt = new Date(boundary).toISOString();
    return f;
  });
  for (const band of ["standard", "heavy"]) {
    const rankAt = activeAt => candidates(report, {}, {...opts, band, activeAt}).map(r => r.f.eventId);
    assert.deepEqual(rankAt(boundary - 1), report.fixtures.slice(0, 10).map(f => f.eventId));
    assert.deepEqual(rankAt(boundary), report.fixtures.slice(2).map(f => f.eventId));
  }
});

import {displayLine,marketForm,alternativeMarkets,uniqueRankedGames} from "../src/app/ncaab-cheat-sheets/evidence.mjs";
test("NCAAB spread signs and unique top ten retain all coincidence candidates",()=>{
 assert.equal(displayLine("SPREAD",5.5),"+5.5");
 assert.equal(displayLine("SPREAD",-5.5),-5.5);
 assert.equal(displayLine("TOTAL",140.5),140.5);
 assert.equal(displayLine("MONEYLINE",null),"");
 const r=setup();
 const rows=candidates(r,{}, {...opts,band:"both"}, {},Infinity);
 assert.equal(rows.length,2);
 assert.equal(uniqueRankedGames(rows,"ALL").length,1);
});
test("NCAAB alternatives share verified samples, preserve quotes and do not invent odds",()=>{
 const r=setup(),f=r.fixtures[0],q=f.markets.quotes[0];
 f.markets.quotes.push({...quote,market:"MONEYLINE",first:{side:"HOME",line:null,americanOdds:-180},second:{side:"AWAY",line:null,americanOdds:150}});
 const rows=alternativeMarkets(f,...r.teams,[],q,q.first,r.readAt);
 assert.deepEqual(rows.map(x=>[x.market,x.line,x.americanOdds,x.form.L5.wins,x.form.L5.n]),[["SPREAD",-6,-250,0,5],["MONEYLINE",null,-180,5,5],["SPREAD",-1,null,5,5]]);
 f.markets.quotes[1].expiresAt=r.readAt;
 assert.equal(alternativeMarkets(f,...r.teams,[],q,q.first,r.readAt).find(x=>x.market==="MONEYLINE").americanOdds,null);
 assert.equal(alternativeMarkets(f,...r.teams,[],q,q.first,r.readAt,Date.parse(f.scheduledAt)).length,0);
});
test("NCAAB total alternatives deduplicate and missing scores fail closed",()=>{
 const r=setup(),f=r.fixtures[0];
 const q={...quote,market:"TOTAL",first:{side:"OVER",line:150,americanOdds:-110},second:{side:"UNDER",line:150,americanOdds:-110}};
 f.markets.quotes=[q];
 const rows=alternativeMarkets(f,...r.teams,[],q,q.first,r.readAt);
 assert.deepEqual(rows.map(x=>[x.line,x.form.L5.wins,x.form.L5.n]),[[150,0,5],[145,5,5]]);
 r.teams[0].recentGames=[{...games[0],pointsFor:null},...games.slice(1)];
 assert.equal(marketForm(...r.teams,[],"TOTAL",q.first).L5,null);
});

import {opponentQuality} from "../src/app/ncaab-cheat-sheets/evidence.mjs";
test("opponent quality excludes focal games, future captures, duplicates and unverified divisions",()=>{
 const cut="2026-12-04T17:00:00Z";
 const recent=Array.from({length:5},(_,i)=>({eventId:"focus"+i,opponentId:"r"+(i%3),opponentName:"R"+(i%3),scheduledAt:"2026-11-26T00:00:00Z",capturedAt:"2026-11-26T03:00:00Z",pointsFor:80,pointsAgainst:70}));
 const focal={id:"f",last10:{sequenceVerified:true},recentGames:recent};
 const hist=new Map();
 for(let i=0;i<3;i++){
   const rows=Array.from({length:5},(_,j)=>({eventId:i+"-"+j,opponentId:"x"+j,scheduledAt:"2026-11-20T00:00:00Z",capturedAt:"2026-11-20T03:00:00Z",pointsFor:j<3?80:70,pointsAgainst:j<3?70:80}));
   hist.set("r"+i,[...rows,rows[0],{...rows[0],eventId:"future"+i,capturedAt:"2026-12-05T00:00:00Z"},{...rows[0],eventId:"focal"+i,opponentId:"f"}]);
 }
 const division=new Map([["focus0","DI"],["focus1","OTHER"]]);
 const q=opponentQuality(focal,hist,division,new Map(),cut,5);
 assert.equal(q.opponents,3);assert.equal(q.covered,3);assert.equal(q.average,0.6);
 assert.deepEqual(q.split.DI,{wins:1,n:1});assert.equal(q.split.UNKNOWN.n,3);
 assert.ok(q.samples.every(x=>x.n===5));
 const missing=opponentQuality(focal,hist,division,new Map([["r2",["identity_conflict"]]]),cut,5);
 assert.equal(missing.covered,2);assert.equal(missing.average,null);
 assert.equal(opponentQuality(focal,hist,division,new Map(),cut,10),null);
});

import {collegeRivalEvidence} from "../src/app/ncaab-cheat-sheets/evidence.mjs";
test("current H2H and previous partial archive use the same signed line but remain separate",()=>{
 const r=setup(),q=r.fixtures[0].markets.quotes[0],side=q.first;
 const pair=[{...games[0],eventId:"current",pointsFor:80,pointsAgainst:70}];
 const form=marketForm(...r.teams,pair,"SPREAD",side);
 const matchup={priorH2H:[{games:[{id:"previous",homePoints:75,awayPoints:72}]}]};
 const evidence=collegeRivalEvidence(form,matchup,"SPREAD",side);
 assert.equal(evidence[0].stats.wins,1);
 assert.equal(evidence[0].stats.n,1);
 assert.equal(evidence[3].stats.wins,0);
 assert.equal(evidence[3].stats.n,1);
});
