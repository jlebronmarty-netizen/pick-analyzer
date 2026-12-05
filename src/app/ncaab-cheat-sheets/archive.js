import "server-only";
import {priorSeasons} from "../../../research/ncaab-sheet-history/read.mjs";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { loadNcaabManualData } from "@/services/ncaab-manual-data.service";
import { candidates,compactRank,uniqueRankedGames,alternativeMarkets,efficiency,opponentQuality } from "./evidence.mjs";

export {allowed} from "./access.mjs";
const cache = new Map();
async function read(date, cut) {
  const extra = {
    timings: {}, audit:new Map(), divisionEvidenceCounts:new Map(),
    histories: new Map(),
    possessions: new Map(),
    ranks: new Map(),
    divisions: new Map(),
  };
  const report = await loadNcaabManualData(
    supabaseAdmin,
    date,
    cut,
    AbortSignal.timeout(45000),
    extra,
  );
  const pairs = {},
    attempts = {};
  for (const f of report.fixtures) {
    pairs[f.eventId] = (extra.histories.get(f.homeId) ?? [])
      .filter((g) => g.opponentId === f.awayId)
      .slice(0, 10);
    for (const id of [f.homeId, f.awayId]) {
      if (attempts[id]) continue;
      const rows = extra.histories.get(id) ?? [];
      attempts[id] = Object.fromEntries(
        Object.entries({
          fieldGoalPct: "fieldGoalsAttempted",
          threePointPct: "threePointersAttempted",
          freeThrowPct: "freeThrowsAttempted",
        }).map(([key, field]) => [
          key,
          rows.reduce((sum, g) => sum + (g.stats[field] ?? 0), 0),
        ]),
      );
    }
  }
  return {
    report, audit:extra.audit, divisionEvidenceCounts:extra.divisionEvidenceCounts, timings: extra.timings,
    pairs,
    attempts,
    histories: extra.histories,
    ranks: extra.ranks,
    divisions: extra.divisions,
    possessions: Object.fromEntries(extra.possessions),
  };
}
export function archive(date, cut) {
  const key = date + "/" + cut;
  if (cache.has(key)) return cache.get(key).promise;
  if (cache.size >= 4) {
    const prior = [...cache].find(([, v]) => v.done);
    if (!prior) throw Error("READ_BUSY");
    cache.delete(prior[0]);
  }
  const slot = { done: false };
  slot.promise = read(date, cut).then(
    (v) => {
      slot.done = true;
      return v;
    },
    (err) => {
      cache.delete(key);
      throw err;
    },
  );
  cache.set(key, slot);
  return slot.promise;
}
export function ranking(data, filters) {
  const fixtures = data.report.fixtures.filter(
    (f) =>
      (!filters.team || [f.homeId, f.awayId].includes(filters.team)) &&
      (!filters.division || data.divisions.get(f.eventId) === filters.division),
  );
  const ranked=uniqueRankedGames(candidates(
    { ...data.report, fixtures },
    data.pairs,
    filters,
    data.possessions,
    Infinity,
  ),filters.market);
  const teams=new Map(data.report.teams.map(t=>[t.id,t]));
  return ranked.map(row=>{
    const {f,q,side}=row,home=teams.get(f.homeId),away=teams.get(f.awayId),pair=data.pairs[f.eventId]??[];
    return {...compactRank(row),alternatives:alternativeMarkets(f,home,away,pair,q,side,data.report.readAt,filters.activeAt),matchup:matchupDetails(data,f,teams)};
  });
}
export function matchupDetails(data,f,teams=new Map(data.report.teams.map(t=>[t.id,t]))) {
  const home=teams.get(f.homeId),away=teams.get(f.awayId),pair=data.pairs[f.eventId]??[];
  if(!home||!away)return null;
  const brief=t=>{
    const record=a=>a?{wins:a.wins,losses:a.losses,games:a.games}:null;
    return {name:t.name,conference:t.conference,reported:t.reportedRecord?.overall??null,
      observed:record(t.archive),home:record(t.archive.home),away:record(t.archive.away),neutral:record(t.archive.neutral),
      pointsFor:t.archive.pointsFor,pointsAgainst:t.archive.pointsAgainst,rest:t.rest,
      stats:t.archive.stats,quality:{L5:opponentQuality(t,data.histories,data.divisions,data.audit,data.report.readAt,5),L10:opponentQuality(t,data.histories,data.divisions,data.audit,data.report.readAt,10)},
      efficiency:efficiency(t.last10.sequenceVerified?t.recentGames.slice(0,10):[],data.possessions[t.id])};
  };

  return {home:{...brief(home),rank:data.ranks.get(f.eventId)?.[home.id]??null},away:{...brief(away),rank:data.ranks.get(f.eventId)?.[away.id]??null},neutralSite:f.neutralSite,
    currentH2H:pair.slice(0,10).map(g=>({id:g.eventId,date:g.date,homePoints:g.pointsFor,awayPoints:g.pointsAgainst})),
    priorH2H:priorSeasons(f,data.report.seasonEndingYear,data.report.readAt)};
}
export function detail(data, id) {
  const f = data.report.fixtures.find((f) => f.eventId === id);
  if (!f) return null;
  const teams = [f.homeId, f.awayId].map((id) =>
    data.report.teams.find((t) => t.id === id),
  );
  const splits = Object.fromEntries(
    teams.map((team) => {
      const groups = { DI: [0, 0], OTHER: [0, 0], CONFLICT:[0,0], UNKNOWN: [0, 0] };
      for (const g of data.histories.get(team.id) ?? [])
        groups[data.divisions.get(g.eventId) ?? "UNKNOWN"][
          g.result === "W" ? 0 : 1
        ]++;
      return [team.id, groups];
    }),
  );
  return {
    f,
    splits,
    home: teams[0],
    away: teams[1],
    pair: data.pairs[id],
    prior:priorSeasons(f,data.report.seasonEndingYear,data.report.readAt),
    ranks: data.ranks.get(id),
    attempts: Object.fromEntries(teams.map((t) => [t.id, data.attempts[t.id]])),
    possessions: Object.fromEntries(
      teams.map((t) => [t.id, data.possessions[t.id]]),
    ),
  };
}
