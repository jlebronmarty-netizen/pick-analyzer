import test from "node:test";
import assert from "node:assert/strict";
import {
  inBand,
  rankThresholds,
  teamWindow,
} from "../src/app/nhl-cheat-sheets/windows.mjs";
const history = Array.from({ length: 10 }, (_, id) => ({
  id,
  score: 3,
  against: 2,
  opp: "B",
}));
const home = { history, abbrev: "A" };
const away = {
  history: history.map((g) => ({ ...g, opp: "A", score: 2, against: 3 })),
  abbrev: "B",
};
const fixtures = [{ id: "fixture", fixture: { teams: { home, away } } }];
const quote = {
  id: "fixture",
  market: "total",
  side: "over",
  price: -251,
  line: 5,
};
test("American price boundaries remain disjoint", () => {
  for (const p of [-651, -650, -251, -250, -110, 125])
    assert.equal(inBand(p, "all"), inBand(p, "standard") || inBand(p, "heavy"));
  assert.deepEqual(
    [-651, -650, -251, -250, -110, 125].map((p) => inBand(p, "heavy")),
    [false, true, true, false, false, false],
  );
});
test("missing games block a window and H2H restricts opponents", () => {
  assert.equal(teamWindow({ history: [null, ...history] }, "5", "B").length, 0);
  assert.equal(teamWindow(home, "h2h", "C").length, 0);
  assert.equal(teamWindow(home, "5", "B").length, 5);
});
test("totals count each unique final and keep exact thresholds in denominator", () => {
  const [r] = rankThresholds(fixtures, [quote], "total", "heavy", "10");
  assert.deepEqual([r.n, r.hits, r.ties], [10, 0, 10]);
  assert.equal(
    rankThresholds(fixtures, [quote], "total", "standard", "10").length,
    0,
  );
  assert.equal(
    rankThresholds(
      fixtures,
      [{ ...quote, side: "under", line: 5.5 }],
      "total",
      "heavy",
      "5",
    )[0].hits,
    5,
  );
});

import { regulationPeriods } from "../src/app/nhl-cheat-sheets/periods.mjs";
test("period accounting separates shootout bonus and rejects incomplete scoring", () => {
  const game = {
    gameState: "FINAL",
    gameOutcome: { lastPeriodType: "SO" },
    homeTeam: { abbrev: "H", score: 2 },
    awayTeam: { abbrev: "A", score: 1 },
    goals: [
      {
        period: 1,
        periodDescriptor: { number: 1, periodType: "REG" },
        teamAbbrev: "H",
        homeScore: 1,
        awayScore: 0,
      },
      {
        period: 3,
        periodDescriptor: { number: 3, periodType: "REG" },
        teamAbbrev: "A",
        homeScore: 1,
        awayScore: 1,
      },
    ],
  };
  assert.deepEqual(regulationPeriods(game).periods, [
    { home: 1, away: 0 },
    { home: 0, away: 0 },
    { home: 0, away: 1 },
  ]);
  assert.equal(
    regulationPeriods({ ...game, goals: game.goals.slice(0, 1) }),
    null,
  );
});

test("direct series is independent of general history and never fills missing boxes", () => {
  const team = { history: [], direct: history };
  assert.equal(teamWindow(team, "direct5").length, 5);
  assert.equal(teamWindow(team, "direct10").length, 10);
  assert.deepEqual(
    teamWindow({ ...team, direct: [null, ...history] }, "direct5"),
    [],
  );
});
test("market criteria keep unsupported factors unknown and pushes outside hits", () => {
  const [r] = rankThresholds(
    fixtures,
    [quote],
    "total",
    "heavy",
    "10",
    "conditions",
  );
  assert.equal(r.conditions.length, 9);
  assert.equal(r.conditions.find((c) => c.name === "Forma L10").pass, false);
  assert.equal(
    r.conditions.find((c) => c.name === "Porteros confirmados").pass,
    null,
  );
  assert.equal(r.conditions.find((c) => c.name === "H2H").pass, null);
});

import { alternativeMarkets } from "../src/app/nhl-cheat-sheets/windows.mjs";
test("alternatives use the same sample and exclude expired and opposite-side quotes",()=>{
 const base={...quote,market:"spread",side:"home",line:-1.5};
 const ml={...base,market:"ml",line:null};
 const plus={...base,line:1.5};
 const rows=alternativeMarkets(fixtures[0],base,[base,ml,plus,{...plus,line:2.5,expiresAt:"2026-12-01T00:00:00Z"},{...plus,side:"away"}],Date.parse("2026-12-04T00:00:00Z"));
 assert.equal(rows.length,3);
 assert.deepEqual(rows.map(r=>r.windows[1].hits),[0,10,10]);
 assert.deepEqual(rows.map(r=>r.windows[1].n),[10,10,10]);
});
test("total alternatives retain direction and monotonic frequency",()=>{
 const base={...quote,line:5.5};
 const rows=alternativeMarkets(fixtures[0],base,[{...base,line:4.5},{...base,side:"under"}],Date.parse("2026-12-04T00:00:00Z"));
 assert.deepEqual(rows.map(r=>r.windows[1].hits),[0,10]);
});

test("unpriced reference has no invented price and remains outside normal ranking",()=>{
 const base={...quote,market:"spread",side:"home",line:-1.5};
 const rows=alternativeMarkets(fixtures[0],base,[base],Date.parse("2026-12-04T00:00:00Z"));
 const ml=rows.find(r=>r.quote.market==="ml");
 assert.equal(ml.quote.price,null);
 assert.equal(ml.windows[1].hits,10);
 assert.equal(rankThresholds(fixtures,[ml.quote],"ml","all","10").length,0);
});

import { displayLine, quoteVisibleAt } from "../src/app/nhl-cheat-sheets/windows.mjs";
test("archive numeric timestamp is eligible, future and expired quotes are not",()=>{
 const now=Date.parse("2026-12-04T12:00:00Z");
 const base={...quote,market:"spread",side:"home",line:-1.5,captured:now-1000,expiresAt:new Date(now+1000).toISOString()};
 const ml={...base,market:"ml",line:null,price:223};
 const rows=alternativeMarkets(fixtures[0],base,[ml,{...base,line:1.5,captured:now+1},{...base,line:2.5,expiresAt:new Date(now).toISOString()}],now);
 assert.equal(rows.find(r=>r.quote.market==="ml").quote.price,223);
 assert.equal(rows.find(r=>r.quote.line===1.5).quote.price,null);
 assert.equal(rows.some(r=>r.quote.line===2.5),false);
 assert.equal(quoteVisibleAt({...base,captured:new Date(now-1).toISOString()},now),true);
 assert.equal(quoteVisibleAt({...base,captured:now+1},now),false);
 assert.equal(quoteVisibleAt({...base,expiresAt:new Date(now).toISOString()},now),false);
 assert.deepEqual(alternativeMarkets(fixtures[0],{...base,captured:now+1},[],now),[]);
});
test("puck line format preserves sign and does not change totals",()=>{
 assert.equal(displayLine({market:"spread",line:1.5}),"+1.5");
 assert.equal(displayLine({market:"spread",line:-1.5}),-1.5);
 assert.equal(displayLine({market:"total",line:6.5}),6.5);
 assert.equal(displayLine({market:"ml"}),"");
});
test("H2H expanded sample matches conditions and alternative markets",()=>{
 const t={...home,direct:history.slice(0,2),priorMeetings:history.slice(2)};
 const g={...fixtures[0],fixture:{teams:{home:t,away}}};
 const base={...quote,market:"spread",side:"home",line:1.5};
 const entry=rankThresholds([g],[base],"spread","all","direct10","frequency",true)[0];
 assert.equal(entry.n,10);assert.equal(entry.hits,10);
 assert.equal(entry.conditions.find(c=>c.name==="H2H").pass,true);
 assert.equal(alternativeMarkets(g,base,[],Date.parse("2026-12-04T12:00:00Z"))[0].windows[2].n,10);
});
test("missing scores are not silently converted to zero",()=>{
 const bad={...home,history:[{...history[0],score:null},...history.slice(1)]};
 const g={...fixtures[0],fixture:{teams:{home:bad,away}}};
 assert.equal(rankThresholds([g],[quote],"total","all","10").length,0);
});

import {rivalEvidence,thresholdEvidence} from "../src/app/nhl-cheat-sheets/windows.mjs";
test("single Winnipeg-Vegas shootout is visible without changing the five-game ranking gate",()=>{
 const latest={id:"nhl:2026020369",score:4,against:5,finish:"SO"};
 const g={...fixtures[0],fixture:{teams:{home:{...home,direct:[latest]},away:{...away,direct:[{...latest,score:5,against:4}]}}}};
 const q={...quote,market:"spread",side:"home",line:1.5,price:-180};
 const evidence=rivalEvidence(g,q);
 assert.deepEqual(evidence.map(r=>r.stats?.hits),[1,1,1]);
 assert.deepEqual(evidence.map(r=>r.stats?.n),[1,1,1]);
 assert.equal(rankThresholds([g],[q],"spread","all","direct10","frequency",true).length,0);
 assert.equal(alternativeMarkets(g,q,[q],Date.parse("2026-12-05T12:00Z"))[0].rival[0].stats.hits,1);
 const missing={...g,fixture:{teams:{home:{...g.fixture.teams.home,direct:[latest,null]},away:g.fixture.teams.away}}};
 assert.equal(rivalEvidence(missing,q)[0].stats.incomplete,true);
 assert.equal(rivalEvidence(missing,q)[1].stats,null);
});
