export const windows = {
  L5: "Últimos 5",
  L10: "Últimos 10",
  H5: "H2H 5",
  H10: "H2H 10",
};
export const markets = {
  ALL: "General",
  MONEYLINE: "Moneyline",
  SPREAD: "Spread",
  TOTAL: "Total",
  TEAM: "Total de equipo",
};
export function sample(team, pair, window, away = false) {
  const n = window.endsWith("10") ? 10 : 5;
  if (!window.startsWith("H")) return team.recentGames.slice(0, n);
  return pair.slice(0, n).map((g) =>
    away
      ? {
          ...g,
          pointsFor: g.pointsAgainst,
          pointsAgainst: g.pointsFor,
          periods: g.periods.map((p) => ({
            ...p,
            pointsFor: p.pointsAgainst,
            pointsAgainst: p.pointsFor,
          })),
        }
      : g,
  );
}
export function measure(g, period) {
  if (period === "FT") return g;
  const parts = g.periods.filter((p) =>
    period === "OT" ? p.period > 2 : p.period === Number(period),
  );
  if (!parts.length) return null;
  return {
    pointsFor: parts.reduce((n, p) => n + p.pointsFor, 0),
    pointsAgainst: parts.reduce((n, p) => n + p.pointsAgainst, 0),
  };
}
function margin(g, market, side) {
  if (market === "TOTAL")
    return (
      (g.pointsFor + g.pointsAgainst - side.line) *
      (side.side === "OVER" ? 1 : -1)
    );
  return g.pointsFor - g.pointsAgainst + (market === "SPREAD" ? side.line : 0);
}
function rate(rows, market, side) {
  const wins = rows.filter((g) => margin(g, market, side) > 0).length;
  return {
    wins,
    ties: rows.filter((g) => margin(g, market, side) === 0).length,
    n: rows.length,
    rate: rows.length ? wins / rows.length : null,
  };
}
export function displayLine(market, line) {
  return market === "SPREAD" && line > 0 ? "+" + line : (line ?? "");
}

function validScores(rows) {
  return rows.every(g=>g?.eventId != null && [g.pointsFor,g.pointsAgainst].every(v=>Number.isInteger(v)&&v>=0));
}
function uniqueTotals(rows) {
  const games=new Map();
  for(const g of rows) {
    const old=games.get(g.eventId);
    if(old && old.pointsFor+old.pointsAgainst!==g.pointsFor+g.pointsAgainst)return null;
    games.set(g.eventId,g);
  }
  return [...games.values()];
}

// Same historical window and current threshold for the card and alternatives.
export function marketForm(home,away,pair,market,side) {
  const isAway=side.side==="AWAY",total=market==="TOTAL";
  const team=isAway?away:home,other=isAway?home:away;
  const form={};
  for(const key of ["L5","L10","H5","H10"]) {
    const n=key.endsWith("5")?5:10,direct=key.startsWith("H");
    const first=direct?sample(team,pair,key,isAway):team.last10.sequenceVerified?team.recentGames.slice(0,n):[];
    const second=other.last10.sequenceVerified?other.recentGames.slice(0,n):[];
    const complete=direct||(first.length===n&&(!total||second.length===n));
    const all=total&&!direct?[...first,...second]:first;
    const rows=validScores(all)?(total&&!direct?uniqueTotals(all):all):null;
    form[key]=complete&&rows?.length?rate(rows,market,side):null;
  }
  return form;
}

// Keep previous-season evidence separate: priorSeasons is explicitly a partial archive.
export function collegeRivalEvidence(form,matchup,market,side) {
  const old=(matchup?.priorH2H??[]).flatMap(y=>y.games).slice(0,10);
  const away=side.side==="AWAY";
  const prior=old.map(g=>({eventId:g.id,pointsFor:away?g.awayPoints:g.homePoints,pointsAgainst:away?g.homePoints:g.awayPoints}));
  const previous=prior.length&&validScores(prior)?rate(prior,market,side):null;
  return [{label:"Temporada actual (hasta 10)",stats:form?.H10??null},{label:"H2H L5 · actual",stats:form?.H5??null},{label:"H2H L10 · actual",stats:form?.H10??null},{label:"Temporadas anteriores · archivo parcial",stats:previous}];
}
export function alternativeMarkets(f,home,away,pair,q,side,readAt,activeAt=Date.parse(readAt)) {
  const cut=Date.parse(readAt),captured=Date.parse(f.markets.capturedAt);
  if(!Number.isFinite(cut)||!Number.isFinite(activeAt)||!(captured<=cut&&captured<=activeAt&&activeAt<Date.parse(f.scheduledAt))||f.state!=="PREGAME"||f.markets.status!=="REFERENCE_ONLY"||q.period!=="FULL_GAME")return [];
  const total=q.market==="TOTAL";
  const expiry=(quote,leg)=>[f.markets.expiresAt,quote.expiresAt,leg.expiresAt].filter(v=>v!=null);
  const active=(quote,leg)=>expiry(quote,leg).every(v=>Date.parse(v)>activeAt)&&Number.isInteger(leg.americanOdds)&&Math.abs(leg.americanOdds)>=100;
  const valid=(market,line)=>market==="MONEYLINE"?line==null:Number.isFinite(line)&&(market!=="TOTAL"||line>0);
  if(!valid(q.market,side.line)||!active(q,side))return [];
  const rows=[],seen=new Set();
  const add=(market,leg,quote=null,original=false)=>{
    const line=market==="MONEYLINE"?null:leg.line,key=market+"|"+line;
    if(seen.has(key)||!valid(market,line))return;
    seen.add(key);
    rows.push({market,line,side:side.side,americanOdds:quote?leg.americanOdds:null,sportsbook:quote?quote.sportsbook:null,expiresAt:quote?expiry(quote,leg).sort((a,b)=>Date.parse(a)-Date.parse(b))[0]??null:null,original,form:marketForm(home,away,pair,market,{side:side.side,line})});
  };
  add(q.market,side,q,true);
  for(const quote of f.markets.quotes) {
    if(quote.sportsbook!==q.sportsbook||quote.period!=="FULL_GAME"||(total?quote.market!=="TOTAL":!["MONEYLINE","SPREAD"].includes(quote.market)))continue;
    const leg=[quote.first,quote.second].find(x=>x.side===side.side);
    if(leg&&active(quote,leg))add(quote.market,leg,quote);
  }
  if(total) {
    add("TOTAL",{line:side.line+(side.side==="OVER"?-5:5)});
  } else {
    add("MONEYLINE",{line:null});
    if(q.market==="SPREAD")add("SPREAD",{line:side.line+5});
    else {
      add("SPREAD",{line:5.5});
      add("SPREAD",{line:-5.5});
    }
  }
  return rows;
}

// Retain all legs for Coincidencias; only the Top 10 board is deduplicated.
export function uniqueRankedGames(rows,market,limit=10) {
  const seen=new Set(),result=[];
  for(const row of rows) {
    const key=row.f.eventId;
    if(seen.has(key))continue;
    seen.add(key);result.push(row);
    if(result.length>=limit)break;
  }
  return result;
}
// Descriptive opponent-quality proxy, not an official SOS or predictive signal.
// All opponent results are restricted to the card cutoff, excluding games vs the focal team.
// Count each distinct opponent equally. Show denominator and reject conflicted identities.
export function opponentQuality(team,histories,divisions,audit,readAt,window=5) {
  const cut=Date.parse(readAt);
  const recent=team.last10.sequenceVerified?team.recentGames.slice(0,window):[];
  if(!Number.isFinite(cut)||recent.length!==window||!validScores(recent)||
    recent.some(g=>!(Date.parse(g.scheduledAt)<cut&&Date.parse(g.capturedAt)<=cut)||!g.opponentId||g.opponentId===team.id))return null;
  const split={DI:{wins:0,n:0},OTHER:{wins:0,n:0},UNKNOWN:{wins:0,n:0},CONFLICT:{wins:0,n:0}};
  for(const g of recent){
    const group=split[divisions.get(g.eventId)]??split.UNKNOWN;
    group.n++;group.wins+=Number(g.pointsFor>g.pointsAgainst);
  }
  const opponents=new Map();
  for(const g of recent)opponents.set(g.opponentId,g.opponentName);
  const samples=[];
  for(const [id,name] of opponents){
    const flags=audit.get(id)??[];
    if(flags.some(v=>["identity_conflict","result_or_version_conflict","invalid_observation"].includes(v)))continue;
    const raw=(histories.get(id)??[]).filter(g=>g.opponentId!==team.id&&g.opponentId!==id&&Date.parse(g.scheduledAt)<cut&&Date.parse(g.capturedAt)<=cut);
    if(!validScores(raw)||raw.some(g=>g.pointsFor===g.pointsAgainst))continue;
    const unique=new Map();let conflict=false;
    for(const g of raw){
      const old=unique.get(g.eventId);
      if(old&&(old.pointsFor!==g.pointsFor||old.pointsAgainst!==g.pointsAgainst||old.opponentId!==g.opponentId))conflict=true;
      unique.set(g.eventId,g);
    }
    const rows=[...unique.values()];
    if(conflict||rows.length<5)continue;
    const wins=rows.filter(g=>g.pointsFor>g.pointsAgainst).length;
    samples.push({name,wins,n:rows.length,rate:wins/rows.length});
  }
  return {window,split,opponents:opponents.size,covered:samples.length,
    average:samples.length>=3?samples.reduce((n,r)=>n+r.rate,0)/samples.length:null,samples};
}
export function efficiency(games, samples) {
  const rows = games.map((g) => samples?.[g.eventId]).filter(Boolean);
  const sum = (key) => rows.reduce((n, r) => n + r[key], 0);
  const pos = sum("possessions");
  return {
    n: rows.length,
    pace: pos ? (40 * pos) / sum("minutes") : null,
    offense: pos ? (100 * sum("pointsFor")) / pos : null,
    defense: pos ? (100 * sum("pointsAgainst")) / pos : null,
  };
}
export const sorts = { frequency: "Frecuencia histórica", conditions: "Condiciones favorables", gap: "Brecha en puntos", percent: "Brecha porcentual" };
export function candidates(
  report,
  pairs,
  { window, market, band, period, game, conference, sort = "frequency", activeAt = Date.parse(report.readAt) },
  possessions = {},
  limit = 10,
) {
  if (period !== "FT" || market === "TEAM" || !report.coverage.readComplete)
    return [];
  const teams = new Map(report.teams.map((t) => [t.id, t])),
    result = [];
  for (const f of report.fixtures) {
    const home = teams.get(f.homeId),
      away = teams.get(f.awayId),
      pair = pairs[f.eventId] ?? [];
    if (
      !home ||
      !away ||
      (game && game !== f.eventId) ||
      (conference && ![home.conference, away.conference].includes(conference))
    )
      continue;
    if (
      f.state !== "PREGAME" ||
      !(Date.parse(f.scheduledAt) > activeAt) ||
      f.markets.status !== "REFERENCE_ONLY" ||
      !(Date.parse(f.markets.capturedAt) <= Date.parse(report.readAt))
    )
      continue;
    for (const q of f.markets.quotes) {
      if (q.period !== "FULL_GAME" || (market !== "ALL" && market !== q.market))
        continue;
      for (const side of [q.first, q.second]) {
        if (
          ([f.markets.expiresAt,q.expiresAt,side.expiresAt].some(v=>v!=null && !(Date.parse(v)>activeAt))) ||
          side.americanOdds < -650 ||
          (band === "heavy" && side.americanOdds >= -250) ||
          (band === "standard" && side.americanOdds < -250)
        )
          continue;
        const isAway = side.side === "AWAY",
          team = isAway ? away : home,
          other = isAway ? home : away,
          total = q.market === "TOTAL";
        const hist = sample(team, pair, window, isAway),
          required = window.endsWith("10") ? 10 : 5,
          h2h = window.startsWith("H");
        if (
          (!h2h &&
            (!team.last10.sequenceVerified || hist.length !== required)) ||
          hist.length < 5
        )
          continue;
        if (
          total &&
          !h2h &&
          (!other.last10.sequenceVerified ||
            other.recentGames.length < required)
        )
          continue;
        const unique = (rows) => [
          ...new Map(rows.map((g) => [g.eventId, g])).values(),
        ];
        const rows =
          total && !h2h
            ? unique([...hist, ...sample(other, pair, window)])
            : hist;
        if (!validScores(rows) || (total && !h2h && !uniqueTotals([...hist,...sample(other,pair,window)]))) continue;
        const frequency = rate(rows, q.market, side);
        const conditions = [];
        function add(label, ok, n) {
          conditions.push({ label, ok, n });
        }
        function threshold(label, games) {
          const r = rate(games, q.market, side);
          add(label, r.n >= 5 ? r.rate >= 0.6 : null, r.n);
        }
        const recent = team.last10.sequenceVerified ? team.recentGames : [];
        const opponentRecent = other.last10.sequenceVerified ? other.recentGames : [];
        function compareSamples(label, first, second, minimum = 5) {
          if (!total) return threshold(label, first.length >= minimum ? first : []);
          const merged = unique([...first, ...second]);
          const enough = first.length >= minimum && second.length >= minimum;
          add(label, enough ? rate(merged, q.market, side).rate >= 0.6 : null, merged.length);
        }
        compareSamples("Forma L5 a la línea de referencia", recent.slice(0, 5), opponentRecent.slice(0, 5));
        compareSamples("Forma L10 a la línea de referencia", recent, opponentRecent, 10);
        const venue = f.neutralSite === true ? "NEUTRAL" : f.neutralSite === false ? (isAway ? "AWAY" : "HOME") : null;
        const opposite = venue === "HOME" ? "AWAY" : venue === "AWAY" ? "HOME" : venue;
        const venueSample = (games, expected) => games.filter(g =>
          expected !== null && (total && expected !== "NEUTRAL"
            ? ["HOME", "AWAY"].includes(g.venue) : g.venue === expected));
        compareSamples(total ? "Totales en sede neutral o con localía" : "Rendimiento en la sede",
          venueSample(recent, venue), venueSample(opponentRecent, opposite));
        threshold("Ante el rival", sample(team, pair, "H10", isAway));
        const form = marketForm(home,away,pair,q.market,side);
        const gap =
          rows.reduce((s, g) => s + margin(g, q.market, side), 0) / rows.length;
        add(
          total ? "Margen medio sobre el total" : "Margen medio favorable",
          gap >= 2,
          rows.length,
        );
        if (q.market === "SPREAD")
          add("ATS a la línea histórica de cada partido", null, 0);
        const halves = recent.filter((g) => g.periods.length >= 2);
        if (total) {
          const otherHalves = other.last10.sequenceVerified
            ? other.recentGames.filter((g) => g.periods.length >= 2)
            : [];
          const combined = unique([...halves, ...otherHalves]);
          const halfFloor = Math.min(halves.length, otherHalves.length);
          const avg = (idx) =>
            combined.reduce(
              (n, g) =>
                n + g.periods[idx].pointsFor + g.periods[idx].pointsAgainst,
              0,
            ) / combined.length;
          add(
            "Volumen de ambas mitades",
            halfFloor >= 5
              ? [avg(0), avg(1)].every(
                  (v) =>
                    (v - side.line / 2) * (side.side === "OVER" ? 1 : -1) > 0,
                )
              : null,
            combined.length,
          );
        } else {
          const positive = (idx) =>
            halves.reduce(
              (n, g) =>
                n + g.periods[idx].pointsFor - g.periods[idx].pointsAgainst,
              0,
            ) > 0;
          add(
            "Diferencial positivo en ambas mitades",
            halves.length >= 5 ? positive(0) && positive(1) : null,
            halves.length,
          );
        }
        if (!total)
          add(
            "Ventaja de descanso",
            team.rest.verified && other.rest.verified
              ? team.rest.daysOff > other.rest.daysOff
              : null,
            Number(team.rest.verified) + Number(other.rest.verified),
          );
        const e = efficiency(recent, possessions[team.id]),
          o = efficiency(
            other.last10.sequenceVerified ? other.recentGames : [],
            possessions[other.id],
          );
        const n = Math.min(e.n, o.n);
        if (total) {
          // Pool unique game totals and minutes. Each team's floor is checked
          // separately; a prior meeting contributes one game to the estimate.
          const pooled = new Map();
          let conflict = false;
          for (const [id, games] of [[team.id,recent],[other.id,opponentRecent]]) {
            for (const g of games) {
              const stats = possessions[id]?.[g.eventId];
              if (!stats) continue;
              const entry = { points:stats.pointsFor+stats.pointsAgainst, minutes:stats.minutes, possessions:stats.possessions };
              const old = pooled.get(g.eventId);
              if (old && (old.points !== entry.points || old.minutes !== entry.minutes || old.possessions !== entry.possessions)) conflict=true;
              pooled.set(g.eventId,entry);
            }
          }
          const stats = [...pooled.values()];
          const sum = k => stats.reduce((s,r)=>s+r[k],0);
          const pos = sum("possessions"), mins=sum("minutes");
          const expected = pos>0 && mins>0 ? (40*pos/mins)*(sum("points")/pos) : null;
          add("Ritmo y eficiencia frente al total", n>=5 && !conflict && expected!==null
            ? (expected-side.line)*(side.side==="OVER"?1:-1)>=2 : null, stats.length);
        } else
          add(
            "Ventaja de eficiencia neta",
            n >= 5
              ? e.offense - e.defense - (o.offense - o.defense) >= 3
              : null,
            n,
          );
        // A reference total has a positive points denominator. ML has no points
        // line and percent change at a signed handicap is not comparable.
        const percent = total && side.line > 0 ? 100 * gap / side.line : null;
        if (sort === "percent" && percent === null) continue;
        const fulfilled = conditions.filter(c => c.ok === true).length;
        result.push({ f, q, side, team, form, frequency, conditions, rows, gap, percent, fulfilled });
      }
    }
  }
  return result
    .sort(
      (a, b) =>
        (sort === "conditions" ? b.fulfilled - a.fulfilled :
         sort === "gap" ? b.gap - a.gap : sort === "percent" ? b.percent - a.percent : 0) ||
        b.frequency.rate - a.frequency.rate ||
        b.frequency.n - a.frequency.n ||
        a.f.eventId.localeCompare(b.f.eventId) ||
        a.q.sportsbook.localeCompare(b.q.sportsbook) ||
        a.side.side.localeCompare(b.side.side),
    )
    .slice(0, limit);
}

export function compactRank({ f, q, side, team, form, conditions, frequency, gap, percent }) {
  return {
    f: {
      eventId: f.eventId, state:f.state, scheduledAt:f.scheduledAt,
      homeName: f.homeName,
      awayName: f.awayName,
      markets: { capturedAt: f.markets.capturedAt, expiresAt:f.markets.expiresAt??null },
    },
    q: { market: q.market, sportsbook: q.sportsbook, expiresAt:q.expiresAt??null },
    side,
    team: { name: team.name },
    conditions, form,
    frequency, gap, percent,
  };
}
