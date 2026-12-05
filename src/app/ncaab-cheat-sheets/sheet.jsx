"use client";
import {MatchNav} from "@/components/cheat-sheets/matches";
import {RivalEvidence,rateText} from "@/components/cheat-sheets/market-evidence";
import { useEffect, useRef, useState } from "react";
import {
  FilterGroup,
  SheetCard,
  TrendBars,
} from "@/components/cheat-sheets/presentation";
import layout from "../nhl-cheat-sheets/layout.module.css";
import s from "@/components/cheat-sheets/sheet.module.css";
import { windows, markets, sorts, sample, measure, efficiency, displayLine, collegeRivalEvidence } from "./evidence.mjs";

const periods = {
  FT: "Partido",
  1: "Primera mitad",
  2: "Segunda mitad",
  OT: "Prórroga",
};
const bands = {
  both: "Ambos rangos",
  standard: "−250 o mejor",
  heavy: "−251 a −650",
};
const fmt = (v) => (Number.isFinite(v) ? Number(v.toFixed(1)) : "—");
// Puerto Rico observes UTC−4 throughout the season. Keep SSR and browsers identical.
function clock(value) {
  const time = new Date(Date.parse(value) - 4 * 60 * 60 * 1000);
  const hour = time.getUTCHours();
  const minute = String(time.getUTCMinutes()).padStart(2, "0");
  return (hour % 12 || 12) + ":" + minute + (hour < 12 ? " a. m." : " p. m.");
}
const record = (a) =>
  a.games ? a.wins + "–" + a.losses + " (" + a.games + ")" : "Sin muestra";
function Comparison({
  f,
  home,
  away,
  pair,
  window,
  period,
  possessions,
  ranks,
  prior = [],
  attempts,
  splits,
}) {
  const columns = [home, away].map((t, i) => {
    const history = sample(t, pair, window, i === 1);
    const bars = history.toReversed().flatMap((g) => {
      const p = measure(g, period);
      return p
        ? [
            {
              id: g.eventId,
              value: p.pointsFor,
              hit: p.pointsFor > p.pointsAgainst,
              title: g.date + " · " + p.pointsFor + "–" + p.pointsAgainst,
              label: g.date + " · " + p.pointsFor + " puntos",
            },
          ]
        : [];
    });
    return { t, bars, history };
  });
  const scale = Math.max(
    1,
    ...columns.flatMap((c) => c.bars.map((b) => b.value)),
  );
  const rows = [
    ["Conferencia", (t) => t.conference ?? "Sin dato"],
    ["Ranking publicado en ESPN", (t) => ranks?.[t.id] ?? "Sin dato"],
    ["Récord reportado", (t) => t.reportedRecord?.overall ?? "Sin dato"],
    ...Object.entries(divisions).map(([k, label]) => [
      label,
      (t) => {
        const [w, l] = splits[t.id][k];
        return w + "–" + l + " (n=" + (w + l) + ")";
      },
    ]),
    ["Temporada observada", (t) => record(t.archive)],
    ...[
      ["Local", "home"],
      ["Visitante", "away"],
      ["Neutral", "neutral"],
    ].map(([label, key]) => [label, (t) => record(t.archive[key])]),
    [
      "PF / PC por juego",
      (t) =>
        fmt(t.archive.pointsFor) +
        " / " +
        fmt(t.archive.pointsAgainst) +
        " (n=" +
        t.archive.games +
        ")",
    ],
    ...Object.entries({
      fieldGoalPct: "TC%",
      threePointPct: "3P%",
      freeThrowPct: "TL%",
      rebounds: "Rebotes",
      assists: "Asistencias",
      turnovers: "Pérdidas",
    }).map(([key, label]) => [
      label,
      (t) => {
        const m = t.archive.stats[key];
        return (
          fmt(
            m.value === null ? null : m.value * (key.endsWith("Pct") ? 100 : 1),
          ) +
          " (" +
          m.games +
          " juegos" +
          (key.endsWith("Pct")
            ? ", " + attempts[t.id][key] + " intentos"
            : "") +
          ")"
        );
      },
    ]),
    [
      "Descanso",
      (t) =>
        t.rest.verified
          ? t.rest.daysOff === 0
            ? "Juegos consecutivos"
            : t.rest.daysOff + " días"
          : "Sin verificar",
    ],
    ...Object.entries({
      pace: "Posesiones estimadas / 40 min",
      offense: "Puntos por 100 posesiones",
      defense: "Permitidos por 100 posesiones",
    }).map(([k, label]) => [
      label,
      (t) => {
        const e = efficiency(
          sample(t, pair, window, t === away),
          possessions[t.id],
        );
        return fmt(e[k]) + " (n=" + e.n + ")";
      },
    ]),
  ];
  return (
    <SheetCard>
      <header>
        {clock(f.scheduledAt)} PR ·{" "}
        {f.neutralSite === true
          ? "Sede neutral"
          : f.neutralSite === false
            ? "Localía registrada"
            : "Sede por verificar"}
      </header>
      <h2>
        {away.name} @ {home.name}
      </h2>
      <div className={s.score}>
        {windows[window]} · {periods[period]}
      </div>
      <div className={s.trend}>
        {columns.map(({ t, bars, history }) => (
          <figure key={t.id}>
            <figcaption>
              {t.name} · puntos · {bars.length}/{history.length} juegos con
              datos
            </figcaption>
            {bars.length ? (
              <TrendBars bars={bars} scale={scale} />
            ) : (
              <small>Sin muestra</small>
            )}
          </figure>
        ))}
      </div>
      <details className={s.analysis}>
        <summary>Comparativa de equipos</summary>
        <table>
          <thead>
            <tr>
              <th>Estadística</th>
              <th>{home.abbreviation ?? home.name}</th>
              <th>{away.abbreviation ?? away.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([k, read]) => (
              <tr key={k}>
                <th>{k}</th>
                <td>{read(home)}</td>
                <td>{read(away)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3>H2H de temporadas anteriores · archivo parcial</h3>
        {prior.length ? prior.map(({year,n,games})=><div key={year}>
          <b>{year-1}–{year} · {n} encuentros archivados</b>
          <ul>{games.slice(0,window.endsWith("5")?5:10).map(g=><li key={g.id}>{g.date} UTC · {home.abbreviation ?? home.name} {g.homePoints}–{g.awayPoints} {away.abbreviation ?? away.name}</li>)}</ul>
        </div>) : <p>Sin cruces conciliados en el archivo anterior.</p>}
        <h3>Recibo del partido · cuotas archivadas</h3>
        {f.markets.quotes.length === 0 ? (
          <p>Sin precio pareado al corte.</p>
        ) : (
          f.markets.quotes.map((q) => (
            <p key={q.sportsbook + q.market}>
              {q.sportsbook} · {markets[q.market]} ·{" "}
              {[q.first, q.second]
                .map((x) => {
                  const labels = {
                    HOME: home.name,
                    AWAY: away.name,
                    OVER: "Más de",
                    UNDER: "Menos de",
                  };
                  return [labels[x.side], displayLine(q.market,x.line), "(" + (x.americanOdds>0?"+":"") + x.americanOdds + ")"]
                    .filter((v) => v !== null)
                    .join(" ");
                })
                .join(" / ")}{" "}
              · {clock(f.markets.capturedAt)} PR · reglas pendientes
            </p>
          ))
        )}
        {[home, away].map((t) => (
          <p key={t.id}>
            {t.name} · {t.warnings.join(" ") || "Secuencia verificada."}
          </p>
        ))}
      </details>
    </SheetCard>
  );
}
const divisions = {
  DI: "División I vs. División I",
  OTHER: "Participa otra división",
  UNKNOWN: "División sin verificar",CONFLICT:"División contradictoria",
};
export function CardMatchup({matchup}) {
  const [n,setN]=useState(5);
  if(!matchup)return null;
  const {home,away,neutralSite,currentH2H,priorH2H}=matchup;
  const recent=currentH2H.slice(0,n);
  const old=priorH2H.flatMap(g=>g.games);
  const bars=recent.toReversed().map(g=>({id:g.id,value:g.homePoints+g.awayPoints,hit:null,title:g.date+" · "+g.awayPoints+"–"+g.homePoints,label:g.date+" · "+(g.homePoints+g.awayPoints)+" puntos"}));
  const rec=a=>a?.games?a.wins+"–"+a.losses+" (n="+a.games+")":"—";
  const rows=[
    ["Conferencia",t=>t.conference??"—"],
    ["Ranking ESPN publicado",t=>t.rank??"—"],
    ["Récord publicado",t=>t.reported??"—"],
    ["Récord archivado",t=>rec(t.observed)],
    ["Local / visita / neutral",t=>[t.home,t.away,t.neutral].map(rec).join(" / ")],
    ["PF / PC",t=>fmt(t.pointsFor)+" / "+fmt(t.pointsAgainst)],
    ...Object.entries({fieldGoalPct:"TC%",threePointPct:"3P%",freeThrowPct:"TL%",rebounds:"Rebotes",assists:"Asistencias",turnovers:"Pérdidas"}).map(([k,label])=>[label,t=>{
      const m=t.stats?.[k];return m?.value!=null?fmt(m.value*(k.endsWith("Pct")?100:1))+" (n="+m.games+")":"—";
    }]),
    ["Descanso",t=>t.rest?.verified?t.rest.daysOff+" días":"Sin verificar"],
    ["Ritmo / 40 min",t=>fmt(t.efficiency.pace)+" (n="+t.efficiency.n+")"],
    ["Ofensiva / defensiva por 100 posesiones",t=>fmt(t.efficiency.offense)+" / "+fmt(t.efficiency.defense)]
  ];
  return <details className={s.analysis}>
    <summary>Resumen del partido · {neutralSite===true?"sede neutral":neutralSite===false?"localía registrada":"sede sin verificar"}</summary>
    <div style={{overflowX:"auto"}}><table><thead><tr><th>Dato</th><th>{away.name}</th><th>{home.name}</th></tr></thead><tbody>{rows.map(([label,read])=><tr key={label}><th>{label}</th><td>{read(away)}</td><td>{read(home)}</td></tr>)}</tbody></table></div>
    <FilterGroup label="Ventana de análisis" options={{5:"L5",10:"L10"}} value={String(n)} onChange={v=>setN(Number(v))}/>
    <h3>Calidad observada de los rivales · L{n}</h3>
    {[away,home].map(t=>{
      const quality=t.quality?.["L"+n];
      if(!quality)return <p key={t.name}>{t.name} · Sin secuencia verificada para L{n}.</p>;
      const split=quality.split;
      return <div key={t.name}>
        <p><strong>{t.name}</strong> · Récord de los rivales al corte: {quality.average==null?"Sin muestra suficiente":fmt(100*quality.average)+"% de victorias"} ({quality.covered}/{quality.opponents} rivales evaluables)</p>
        <p>DI vs DI {split.DI.wins}/{split.DI.n} · Participa otra división {split.OTHER.wins}/{split.OTHER.n} · División no verificada {split.UNKNOWN.n+split.CONFLICT.n}/{quality.window}</p>
        <details><summary>Ver rivales evaluados</summary>{quality.samples.length?quality.samples.map((x,i)=><p key={i}>{x.name} · {x.wins}/{x.n} ({fmt(100*x.rate)}%)</p>):<p>Sin rivales con cinco finales válidos.</p>}</details>
      </div>;
    })}
    <small>Indicador descriptivo del archivo actual, no SOS oficial. Promedio de porcentajes de rivales distintos con cinco finales observados como mínimo, excluyendo sus partidos contra el equipo evaluado. Se requieren tres rivales evaluables; la cobertura puede ser parcial. No modifica el ranking.</small>
    <h3>Enfrentamientos directos · L{n}</h3>
    <p>{recent.length} cruces archivados esta temporada{recent.length?" · Promedio total "+fmt(recent.reduce((sum,g)=>sum+g.homePoints+g.awayPoints,0)/recent.length):""}</p>
    {bars.length>0&&<TrendBars bars={bars} scale={Math.max(1,...bars.map(b=>b.value))}/>}
    {recent.map(g=><p key={g.id}>{g.date} · {away.name} {g.awayPoints}–{g.homePoints} {home.name}</p>)}
    <p><strong>Temporadas anteriores · archivo parcial</strong></p>
    {old.length?old.slice(0,n).map(g=><p key={g.id}>{g.date} UTC · {away.name} {g.awayPoints}–{g.homePoints} {home.name}</p>):<p>Sin cruces anteriores conciliados.</p>}
    <small>Los cruces anteriores no se incorporan al ranking ni a las condiciones de la temporada actual.</small>
  </details>;
}
export function Alternatives({rows,now}) {
  if(!rows?.length)return null;
  return <details className={s.analysis}>
    <summary>Mercados alternativos</summary>
    <p>Frecuencia histórica a la línea indicada. Sin cuota = referencia estadística; no es disponibilidad ni probabilidad predictiva.</p>
    <div style={{overflowX:"auto"}}><table><thead><tr><th>Mercado</th><th>L5</th><th>L10</th><th>H2H L5 actual</th><th>H2H L10 actual</th><th>Cuota</th></tr></thead><tbody>
      {rows.map(r=><tr key={r.market+"|"+r.line}><th>{r.original?"Actual · ":""}{r.market==="MONEYLINE"?"ML":r.market==="SPREAD"?"Spread "+displayLine(r.market,r.line):(r.side==="OVER"?"Over ":"Under ")+r.line}</th>
      {["L5","L10","H5","H10"].map(k=><td key={k}>{rateText(r.form[k])}</td>)}
      <td>{r.americanOdds!=null&&(!r.expiresAt||Date.parse(r.expiresAt)>now)?r.sportsbook+" "+(r.americanOdds>0?"+":"")+r.americanOdds:"Sin cuota"}</td></tr>)}
    </tbody></table></div>
    <small>Mismo lado y período; los iguales a la línea no suman aciertos. En totales se cuentan partidos únicos de ambos equipos.</small>
  </details>;
}
function get(cache, url) {
  if (!cache.has(url)) {
    const request = fetch(url)
      .then((r) => {
        if (!r.ok) throw Error("READ_FAILED");
        return r.json();
      })
      .catch((e) => {
        cache.delete(url);
        throw e;
      });
    cache.set(url, request);
  }
  return cache.get(url);
}
function Game({ f, window, period, base, cache }) {
  const [data, setData] = useState(null),
    [state, setState] = useState("closed");
  async function open() {
    if (data) {
      setState(state === "open" ? "closed" : "open");
      return;
    }
    setState("loading");
    try {
      setData(await get(cache, base + "&id=" + encodeURIComponent(f.eventId)));
      setState("open");
    } catch {
      setState("error");
    }
  }
  return (
    <section>
      <SheetCard>
        <header>
          {clock(f.scheduledAt)} PR · {f.phaseLabel} · {divisions[f.division]} ·{" "}
          {f.neutralSite === true
            ? "Sede neutral"
            : f.neutralSite === false
              ? "Localía registrada"
              : "Sede sin verificar"}
        </header>
        <h2>
          {f.awayName} @ {f.homeName}
        </h2>
        <button
          className={s.line}
          disabled={state === "loading"}
          aria-expanded={state === "open"}
          onClick={open}
        >
          {state === "loading"
            ? "Cargando análisis…"
            : state === "open"
              ? "Cerrar análisis"
              : state === "error"
                ? "Lectura fallida · reintentar"
                : "Ver análisis del partido"}
        </button>
      </SheetCard>
      {state === "open" && data && (
        <Comparison {...data} window={window} period={period} />
      )}
    </section>
  );
}
import {useJornada,JornadaControls,useSheetFilter} from "@/components/cheat-sheets/jornada";
import {eligible,labels,phase} from "@/lib/cheat-sheets/jornada.mjs";

export default function Board({ report, initial, frozen }) {
  const [window, setWindow] = useSheetFilter("ncaab","window","L5"),
    [market, setMarket] = useSheetFilter("ncaab","market","ALL"),
    [period, setPeriod] = useState("FT"),
    [band, setBand] = useSheetFilter("ncaab","band","both"),
    [game, setGame] = useState(""),
    [conference, setConference] = useState("");
  const [sort, setSort] = useState("frequency");
  const [limit, setLimit] = useState(8);
  const [team, setTeam] = useState(""),
    [division, setDivision] = useState("");
  const deadlines=[...report.fixtures.map(g=>g.scheduledAt),...(report.expiries??[])].map(v=>Date.parse(v));
  const state=useJornada(report.date,report.readAt,deadlines,frozen);
  const boundary=deadlines.reduce((latest,t)=>t<=state.now && t>Date.parse(report.readAt)?Math.max(latest,t):latest,0);
  const cache = useRef(new Map());
  const base =
    "/ncaab-cheat-sheets/data?" +
    new URLSearchParams({ date: report.date, cut: report.readAt });
  const key =
    base +
    "&" +
    new URLSearchParams({
      team,
      division,
      window,
      conference,
      game,
      market, sort, boundary:String(boundary),
      period,
    });
  const isInitial = !boundary &&
    !team &&
    !division &&
    !conference &&
    !game &&
    sort === "frequency" && market === "ALL" &&
    period === "FT" &&
    window === "L5";
  const [response, setResponse] = useState(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (isInitial) return;
    let current = true;
    get(cache.current, key).then(
      (data) => {
        if (current) setResponse({ key, data });
      },
      () => {
        if (current) setResponse({ key, error: true });
      },
    );
    return () => {
      current = false;
    };
  }, [key, isInitial, retry]);
  const rankings = isInitial
    ? initial
    : response?.key === key
      ? response.data
      : null;
  const teams = new Map(report.teams.map((t) => [t.id, t]));
  const fixtures = report.fixtures.filter(
    (f) => state.visible(f) &&
      (!team || [f.awayId, f.homeId].includes(team)) &&
      (!division || f.division === division) &&
      (!game || game === f.eventId) &&
      (!conference ||
        [
          teams.get(f.homeId)?.conference,
          teams.get(f.awayId)?.conference,
        ].includes(conference)),
  );
  return (
    <div className={layout.surface}>
      <main className={s.sheet}>
        <a href="/ncaab">← Panel NCAAB</a>
        <header className={s.hero}>
          <p>NCAAB / {report.date}</p>
          <h1>Cheat Sheets</h1>
          <p>
            Equipos, mitades y líneas archivadas · corte {clock(report.readAt)}{" "}
            PR
          </p>
        </header>
        <JornadaControls state={state} games={report.fixtures}/>
        <MatchNav/>

        <div className={s.controls}>
          <FilterGroup
            label="Mercado"
            options={markets}
            value={market}
            onChange={setMarket}
          />
          <FilterGroup
            label="Período"
            options={periods}
            value={period}
            onChange={setPeriod}
          />
          <FilterGroup
            label="Historial"
            options={windows}
            value={window}
            onChange={setWindow}
          />
          <FilterGroup
            label="Cuotas"
            options={bands}
            value={band}
            onChange={setBand}
          />
          <FilterGroup label="Ordenar por" options={sorts} value={sort} onChange={setSort} />
          <label>
            Equipo{" "}
            <select aria-label="Equipo" value={team} onChange={(e) => setTeam(e.target.value)}>
              <option value="">Todos</option>
              {report.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            División{" "}
            <select
              aria-label="División"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              <option value="">Todas</option>
              {Object.entries(divisions).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label style={{ minWidth: 0, maxWidth: "100%" }}>
            Partido{" "}
            <select
              style={{ maxWidth: "100%", colorScheme: "dark" }}
              aria-label="Partido"
              value={game}
              onChange={(e) => setGame(e.target.value)}
            >
              <option value="">Todos</option>
              {report.fixtures.map((f) => (
                <option key={f.eventId} value={f.eventId}>
                  {f.awayName} @ {f.homeName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Conferencia{" "}
            <select
              style={{ maxWidth: "100%", colorScheme: "dark" }}
              aria-label="Conferencia"
              value={conference}
              onChange={(e) => setConference(e.target.value)}
            >
              <option value="">Todas</option>
              {[
                ...new Set(
                  report.teams.map((t) => t.conference).filter(Boolean),
                ),
              ]
                .sort()
                .map((c) => (
                  <option key={c}>{c}</option>
                ))}
            </select>
          </label>
        </div>
        {(band === "both" ? ["standard", "heavy"] : [band]).map((b) => {
          if (!rankings)
            return (
              <p key={b} role="status">
                {response?.key === key && response.error ? (
                  <button
                    onClick={() => {
                      setResponse(null);
                      setRetry(retry + 1);
                    }}
                  >
                    Lectura fallida · reintentar
                  </button>
                ) : (
                  "Cargando ranking…"
                )}
              </p>
            );
          const rank = rankings[b].filter(r=>state.visible(r.f) && eligible(r.f,state.now) && [r.f.markets?.expiresAt,r.q.expiresAt,r.side.expiresAt].every(v=>v==null || Date.parse(v)>state.now));
          return (
            <section key={b}>
              <h2 className={s.heading}>
                Top 10 · {markets[market]} · {bands[b]}
              </h2>
              <p>
                {sorts[sort]} · {rank.length}{" "}
                referencias
              </p>
              <div className={s.grid}>
                {rank.map(({ f, q, side, team, form, frequency, conditions, gap, percent, alternatives, matchup }, i) => {
                  const rivalLabel = q.market === "TOTAL" ? "Entre ambos equipos" :
                    "Contra " + (side.side === "AWAY" ? f.homeName : f.awayName);
                  const evaluated = conditions.filter((c) => c.ok !== null);
                  return (
                    <SheetCard
                      key={[f.eventId, q.market, q.sportsbook, side.side].join(
                        "|",
                      )}
                    >
                      <header>
                        #{i + 1} · {f.awayName} @ {f.homeName}
                      </header>
                      <h2>
                        {q.market === "TOTAL"
                          ? side.side === "OVER"
                            ? "Más de"
                            : "Menos de"
                          : team.name}{" "}
                        {displayLine(q.market,side.line)}
                      </h2>
                      <p className={s.line}>{markets[q.market]} · Brecha {fmt(gap)} puntos{percent != null ? " (" + fmt(percent) + "%)" : ""}</p>
                      <div className={s.score}>
                        <b>
                          {frequency.wins}/{frequency.n}
                        </b>{" "}
                        juegos favorables · {windows[window]} · {Math.round(100*frequency.rate)}%
                      </div>
                      <div className={s.footer}>
                        {q.sportsbook} {side.americanOdds > 0 ? "+" : ""}
                        {side.americanOdds} · {clock(f.markets.capturedAt)} PR
                      </div>
                      <div className={s.footer}>
                        <strong>{q.market === "MONEYLINE" ? "Victorias del equipo" : "Cumplimiento de la línea actual"}</strong>
                        {q.market === "TOTAL" && <div>Partidos únicos de ambos equipos</div>}
                        {[["L5", "Últimos 5"], ["L10", "Últimos 10"], ["H10", rivalLabel]].map(([key, label]) => {
                          const record = form?.[key];
                          if (key === "H10" && form && !record) {
                            return <div key={key}>{label} · 0 partidos archivados esta temporada</div>;
                          }
                          return <div key={key}>{label} · {record ? Math.round(100*record.rate)+"% ("+record.wins + "/" + record.n+")" : "Sin muestra verificable"}{key === "H10" && record && " (hasta 10 esta temporada)"}</div>;
                        })}
                      </div>
                      <RivalEvidence rows={collegeRivalEvidence(form,matchup,q.market,side)} note="Los cruces de temporadas anteriores son un archivo parcial y no modifican el ranking ni las condiciones de la temporada actual."/>
                      <CardMatchup matchup={matchup}/>
                      <Alternatives rows={alternatives} now={state.now}/>
                      <details className={s.analysis}>
                        <summary>
                          Condiciones · {evaluated.filter((c) => c.ok).length}/
                          {evaluated.length}
                        </summary>
                        {conditions.map((c) => (
                          <p key={c.label}>
                            {c.label} ·{" "}
                            {c.ok === null
                              ? "Sin evidencia"
                              : c.ok
                                ? "Cumple"
                                : "No cumple"}{" "}
                            (n={c.n})
                          </p>
                        ))}
                      </details>
                      <p className={s.limits}>
                        Reglas de liquidación y prórroga pendientes.
                      </p>
                    </SheetCard>
                  );
                })}
              </div>
              {!rank.length && (
                <p className={s.empty}>
                  {period !== "FT" || market === "TEAM"
                    ? "Sin líneas y cuotas pareadas para este mercado y período."
                    : "Sin referencias prepartido con cuota y muestra suficientes."}
                </p>
              )}
            </section>
          );
        })}
        <h2 className={s.heading}>Comparativas · {fixtures.length} partidos</h2>
        <div className={s.grid}>
          {fixtures.slice(0, limit).map((f) => (
            <Game
              key={base+f.eventId}
              f={{...f,phaseLabel:labels[phase(f,state.now)]}}
              window={window}
              period={period}
              base={base}
              cache={cache.current}
            />
          ))}
        </div>
        {fixtures.length > limit && (
          <button onClick={() => setLimit(limit + 8)}>
            Ver más partidos ({fixtures.length - limit})
          </button>
        )}
        <details className={s.method}>
          <summary>Cobertura del archivo</summary>
          <p>
            {report.coverage.archivedFinals} finales ·{" "}
            {report.coverage.excludedEvents} eventos excluidos ·{" "}
            {report.source.missingDates.length} fechas sin captura. H2H usa
            enfrentamientos observados de esta temporada.
          </p>
          <p>L10 de los equipos de la jornada · {report.l10Audit.COMPLETE_TEN ?? 0} completas · {report.l10Audit.SEASON_UNDER_TEN ?? 0} con temporada verificada de menos de diez · {report.l10Audit.PARTIAL ?? 0} parciales · {report.l10Audit.NO_HISTORY ?? 0} sin historial.</p>
          {report.warnings.map((w) => (
            <p key={w}>{w}</p>
          ))}
        </details>
      </main>
    </div>
  );
}
