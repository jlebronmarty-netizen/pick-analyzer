"use client";
import {MatchNav} from "@/components/cheat-sheets/matches";
import {useJornada,JornadaControls,useSheetFilter} from "@/components/cheat-sheets/jornada";
import {eligible,labels,phase} from "@/lib/cheat-sheets/jornada.mjs";
import { meetings, teamWindow, inBand, rankThresholds, alternativeMarkets, displayLine, quoteVisibleAt } from "./windows.mjs";
import { GoalieComparison, PlayerCard } from "./players";
import { useState } from "react";
import {
  FilterGroup,
  SheetCard,
  TrendBars,
} from "@/components/cheat-sheets/presentation";
import s from "@/components/cheat-sheets/sheet.module.css";


const markets = {
  ml: "Moneyline",
  spread: "Puck line",
  total: "Total",
  periodML: "Moneyline por período",
  periodSpread: "Puck line por período",
  periodTotal: "Total por período",
  team: "Total de equipo",
  skater: "Props de jugador",
  goalie: "Props de portero",
};
const bands = {
  all: "Ambos rangos",
  standard: "−250 o mejor",
  heavy: "−251 a −650",
};
const na = "Sin evidencia";
function prTime(value, withDate = false) {
  const local = new Date(new Date(value).getTime() - 4 * 3600000);
  const h = local.getUTCHours(),
    m = String(local.getUTCMinutes()).padStart(2, "0");
  return (
    (withDate ? local.toISOString().slice(0, 10) + " · " : "") +
    (h % 12 || 12) +
    ":" +
    m +
    " " +
    (h >= 12 ? "p. m." : "a. m.")
  );
}
function percentage(n) {
  return Number.isFinite(n) && n >= 0 && n <= 1
    ? (100 * n).toFixed(1) + "%"
    : na;
}
function Analysis({ label, children, className }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className={className}
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary>{label}</summary>
      {open ? children : null}
    </details>
  );
}
function Team({ team: t, window, opponent, opponentGoalie }) {
  const games = teamWindow(t, window, opponent).reverse();
  const mean = (key) =>
    games.length && games.every((g) => Number.isFinite(g[key]))
      ? (games.reduce((sum, g) => sum + g[key], 0) / games.length).toFixed(1)
      : na;
  const periodGames = games.filter((g) => g.periods?.length === 3);
  const wins = games.filter((g) => g.score > g.against).length;
  const overtimeLosses = games.filter(
    (g) => g.score < g.against && g.finish !== "REG",
  ).length;
  const starts = games.flatMap((g) =>
    g.goalies.filter((p) => p.id === t.goalieId),
  );
  const total = (k) => starts.reduce((a, p) => a + p[k], 0);
  return (
    <section>
      <h3>{t.abbrev}</h3>
      <p>
        Temporada {t.season.record ?? na} · Posición {t.rank ?? na} · Local{" "}
        {t.homeRecord ?? na} · Visitante {t.awayRecord ?? na}
      </p>
      <p>
        {t.alignment?.division ?? na} · {t.alignment?.conference ?? na} ·
        Temporada: {t.season.games ?? na} PJ · {t.season.points ?? na} pts ·
        GF/GC por juego {t.season.goalsForPerGame ?? na}/
        {t.season.goalsAgainstPerGame ?? na}
      </p>
      {t.divisionRank && (
        <p>
          Posición en división {t.divisionRank} · Conferencia {t.conferenceRank}
        </p>
      )}
      {t.injuries && (
        <p>
          Parte parcial V13 ·{" "}
          {t.injuries.length
            ? t.injuries
                .map(
                  (r) =>
                    r.player +
                    " (" +
                    r.status +
                    (r.availability_status
                      ? " · " + r.availability_status
                      : "") +
                    ")",
                )
                .join(", ")
            : "Sin bajas documentadas en este parte"}
        </p>
      )}
      {games.length ? (
        <>
          <p>
            Récord {wins}–{games.length - wins - overtimeLosses}–
            {overtimeLosses} · Marcador final a favor · {games.length} juegos ·
            incluye desempate SO
          </p>
          <TrendBars
            bars={games.map((g) => ({
              id: g.id,
              value: g.score,
              title: g.opp + " · " + g.score + "–" + g.against + " " + g.finish,
              label: g.opp + " " + g.score,
            }))}
            scale={Math.max(1, ...games.map((g) => g.score))}
          />
          <p>
            Diferencial {games.reduce((a, g) => a + g.score - g.against, 0)} ·
            Goles a favor/en contra {mean("goals")} / {mean("allowed")} · Tiros
            a favor/en contra {mean("shots")} / {mean("shotsAgainst")} por juego
          </p>
        </>
      ) : (
        <p>
          Sin serie comparable. Partidos con box verificable en la ventana
          general: {t.history.filter(Boolean).length}/
          {t.last10.recentEventIds.length}.
        </p>
      )}
      <p>
        Portero {t.goalie.name ?? na} · {t.goalie.status}
      </p>
      <p>
        Portero observado en la ventana · {starts.length} apariciones · Atajadas
        por aparición{" "}
        {starts.length ? (total("saves") / starts.length).toFixed(1) : na} · SV%{" "}
        {percentage(total("sa") ? total("saves") / total("sa") : null)} · GAA{" "}
        {total("seconds")
          ? ((3600 * total("ga")) / total("seconds")).toFixed(2)
          : na}
      </p>
      {games.length > 0 && (
        <Analysis label="Jugadores y cruces observados">
          <PlayerCard games={games} opponentGoalie={opponentGoalie} />
          {games.map((g) => (
            <details key={g.id}>
              <summary>
                {g.id} · vs {g.opp} · {g.finish}
              </summary>
              <p>
                Goles {g.goals ?? "—"}–{g.allowed ?? "—"} · Tiros{" "}
                {g.shots ?? "—"}–{g.shotsAgainst ?? "—"}
              </p>
              <table>
                <thead>
                  <tr>
                    <th>Jugador</th>
                    <th>Tiros</th>
                    <th>G</th>
                    <th>A</th>
                  </tr>
                </thead>
                <tbody>
                  {g.skaters.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.s ?? "—"}</td>
                      <td>{p.g ?? "—"}</td>
                      <td>{p.a ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {g.meetings.map((m) => (
                <p key={m.shooterId + "-" + m.goalieId}>
                  {m.shooter} vs portero {m.goalie} · {m.s} tiros · {m.g} goles
                </p>
              ))}
            </details>
          ))}
        </Analysis>
      )}
      <p>
        PP{" "}
        {percentage(
          t.specialTeams.currentGamesMatch ? t.specialTeams.powerPlayPct : null,
        )}{" "}
        · PK{" "}
        {percentage(
          t.specialTeams.currentGamesMatch
            ? t.specialTeams.penaltyKillPct
            : null,
        )}
      </p>
      <p>
        Descanso {t.rest.verified ? (t.rest.daysOff ?? na) : na} días · B2B{" "}
        {t.rest.verified && typeof t.rest.backToBack === "boolean"
          ? t.rest.backToBack
            ? "Sí"
            : "No"
          : na}
      </p>
      {periodGames.length ? (
        <p>
          Goles por período a favor/en contra · {periodGames.length}/
          {games.length} juegos con acta conciliada ·{" "}
          {[0, 1, 2]
            .map(
              (i) =>
                "P" +
                (i + 1) +
                " " +
                [0, 1]
                  .map((side) =>
                    (
                      periodGames.reduce(
                        (acc, g) => acc + g.periods[i][side],
                        0,
                      ) / periodGames.length
                    ).toFixed(1),
                  )
                  .join("/"),
            )
            .join(" · ")}
        </p>
      ) : t.last10.periods.length > 0 &&
        t.last10.complete &&
        t.last10.sequenceVerified ? (
        <p>
          Goles a favor/en contra por período (L10) ·{" "}
          {t.last10.periods
            .map(
              (p) =>
                "P" +
                p.period +
                " " +
                (p.goalsForPerGame ?? "—") +
                "/" +
                (p.goalsAgainstPerGame ?? "—") +
                " (n=" +
                p.goalsCoverage +
                ")",
            )
            .join(" · ")}
        </p>
      ) : (
        <p>Períodos P1–P3 · sin serie conciliada.</p>
      )}
    </section>
  );
}
export default function Sheet({ date, cutoff, frozen, data }) {
  const [market, M] = useSheetFilter("nhl","market","ml"),
    [band, B] = useSheetFilter("nhl","band","all"),
    [window, W] = useSheetFilter("nhl","window","10"),
    [game, G] = useState("all"),
    [order, O] = useState("frequency");
  const state=useJornada(date,cutoff,[...(data?.games??[]).map(g=>g.time),...(data?.prices??[]).map(p=>p.expiresAt)],frozen);
  const visible =
    data?.games.filter((g) => state.visible(g) && (game === "all" || game === g.id)) ?? [];
  const ranks = [band].map((b) => ({
    band: b,
    entries: rankThresholds(
      visible.filter(g=>eligible(g,state.now)),
      (data?.prices??[]).filter(p=>quoteVisibleAt(p,state.now)),
      market,
      b,
      window,
      order,
      true,
    ),
  }));
  return (
    <main className={s.sheet}>
      <a href="/nhl">← Panel NHL</a>
      <JornadaControls state={state} games={data?.games??[]}/>
        <MatchNav/>
      <header className={s.hero}>
        <b>NHL · {date}</b>
        <h1>Cheat Sheets</h1>
        <p>Comparativas y cuotas archivadas.</p>
      </header>

      <div className={s.controls}>
        <FilterGroup
          label="Mercado"
          options={markets}
          value={market}
          onChange={M}
        />
        <FilterGroup
          label="Historial"
          options={{
            5: "Últimos 5",
            10: "Últimos 10",
            direct5: "H2H · últimos 5",
            direct10: "H2H · últimos 10",
          }}
          value={window}
          onChange={W}
        />
        <FilterGroup
          label="Orden"
          options={{
            frequency: "Frecuencia histórica",
            conditions: "Condiciones favorables",
          }}
          value={order}
          onChange={O}
        />
        <FilterGroup label="Cuotas" options={bands} value={band} onChange={B} />
      </div>
      <label>
        Partido{" "}
        <select value={game} onChange={(e) => G(e.target.value)}>
          <option value="all">Todos</option>
          {data?.games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.away} @ {g.home}
            </option>
          ))}
        </select>
      </label>
      {data &&
        ranks.map((r) => (
          <section key={r.band}>
            <h2 className={s.heading}>
              Top 10 histórico · {markets[market]} · {bands[r.band]}
            </h2>
            {r.entries.length ? (
              <div className={s.grid}>
                {r.entries.map(
                  ({ game: g, quote: q, hits, n, ties, conditions, sharedLead }, i) => (
                    <SheetCard key={g.id + q.side}>
                      <header>
                        <span>
                          {g.away} @ {g.home}
                        </span>
                        <span>{prTime(g.time)} PR</span>
                      </header>
                      <h2>
                        {
                          {
                            home: g.home,
                            away: g.away,
                            over: "Más de",
                            under: "Menos de",
                          }[q.side]
                        }{" "}
                        {displayLine(q)}
                      </h2>
                      <div className={s.score}>
                        <b>
                          {hits}/{n}
                        </b>
                        <span style={{minWidth:0,whiteSpace:"normal",lineHeight:1.4}}>
                          {Math.round(100*hits/n)}% de cumplimiento histórico
                          <br/><RivalRate game={g} quote={q}/>
                        </span>
                        <i>#{i + 1}</i>
                      </div>
                      <div className={s.footer}>
                        <span>
                          Circa {q.price > 0 ? "+" : ""}
                          {q.price}
                        </span>
                        <span>
                          {ties} empates · {prTime(q.captured)} PR
                        </span>
                      </div>
                      {sharedLead && <p>Empate entre lados según el orden elegido. Sin ventaja clara.</p>}<Signals tests={conditions}/>
                      <AlternativeMarkets game={g} quote={q} prices={data.prices} now={state.now}/>
                      <QuickMatch game={g} quote={q} reference={data.prices.find(p=>p.id===g.id && p.market==="total" && Number.isFinite(p.line) && (p.expiresAt==null || Date.parse(p.expiresAt)>state.now))}/>
                      <Analysis
                        label={
                          "Condiciones favorables · " +
                          conditions.filter((c) => c.pass === true).length +
                          "/" +
                          conditions.filter((c) => c.pass !== null).length +
                          " evaluables"
                        }
                      >
                        {conditions.map((c) => (
                          <p key={c.name}>
                            {c.name} ·{" "}
                            {c.pass === null
                              ? "Sin evidencia"
                              : c.pass
                                ? "Cumple"
                                : "No cumple"}
                          </p>
                        ))}
                      </Analysis>
                      <Analysis
                        className={s.analysis}
                        label={window.startsWith("direct") ? "Detalle de la temporada actual · solo actas disponibles" : "Historial del mercado"}
                      >
                        {(market === "total" ? ["away", "home"] : [q.side]).map(
                          (side) => (
                            <Team
                              key={side}
                              team={g.fixture.teams[side]}
                              opponentGoalie={{
                                id: g.fixture.teams[
                                  side === "home" ? "away" : "home"
                                ].goalieId,
                                name: g.fixture.teams[
                                  side === "home" ? "away" : "home"
                                ].goalie.name,
                              }}
                              window={window}
                              opponent={
                                g.fixture.teams[
                                  side === "home" ? "away" : "home"
                                ].abbrev
                              }
                            />
                          ),
                        )}
                      </Analysis>
                    </SheetCard>
                  ),
                )}
              </div>
            ) : (
              <p>
                Sin cuotas y muestras comparables de al menos cinco partidos.
              </p>
            )}
          </section>
        ))}
      <p className={s.note}>
        Frecuencia histórica sobre marcadores finales con desempate. En totales
        se combinan los partidos únicos de ambos equipos. Cuotas descriptivas de
        Circa. Reglas de reglamentario, prórroga y shootout pendientes de
        verificación.
      </p>
      {!data ? (
        <p>Lectura incompleta. Revisa la fecha o vuelve a intentar.</p>
      ) : !data.games.length ? (
        <p>Sin partidos archivados para esta jornada.</p>
      ) : (
        <div className={s.grid}>
          {visible
            .map((g) => {
              const prices = data.prices.filter(
                (p) =>
                  p.id === g.id && p.market === market && inBand(p.price, band),
              );
              return (
                <SheetCard key={g.id}>
                  <header>
                    <small>{prTime(g.time)} PR · {labels[phase(g,state.now)]} · Cuotas prepartido archivadas</small>
                    <h2>
                      {g.away} @ {g.home}
                    </h2>
                  </header>
                  <div className={s.score}>{markets[market]}</div>
                  <div className={s.analysis}>
                    {prices.length ? (
                      prices.map((p) => (
                        <p key={p.side}>
                          {
                            {
                              away: g.away,
                              home: g.home,
                              over: "Más de",
                              under: "Menos de",
                            }[p.side]
                          }{" "}
                          {displayLine(p)} · Circa {p.price > 0 ? "+" : ""}
                          {p.price} · {prTime(p.captured)} PR
                        </p>
                      ))
                    ) : (
                      <p>Sin cuota comparable en este rango.</p>
                    )}
                    <QuickMatch game={g}/><Analysis label="Análisis del partido">
                      {g.fixture && (
                        <GoalieComparison
                          teams={g.fixture.teams}
                          window={window}
                        />
                      )}
                      {g.fixture && (
                        <p>
                          {g.fixture.native
                            ? "Archivo de Pick disponible hasta"
                            : "Corte prepartido en Pick"}{" "}
                          · {prTime(g.fixture.availableAsOf, true)} PR
                        </p>
                      )}
                      {g.fixture ? (
                        Object.entries(g.fixture.teams).map(([side, t]) => (
                          <Team
                            key={side}
                            team={t}
                            opponentGoalie={{
                              id: g.fixture.teams[
                                side === "home" ? "away" : "home"
                              ].goalieId,
                              name: g.fixture.teams[
                                side === "home" ? "away" : "home"
                              ].goalie.name,
                            }}
                            window={window}
                            opponent={
                              g.fixture.teams[side === "home" ? "away" : "home"]
                                .abbrev
                            }
                          />
                        ))
                      ) : (
                        <p>
                          Sin corte prepartido de equipos y porteros para este
                          partido.
                        </p>
                      )}
                      <p>Alineación completa · Sin confirmar en este corte.</p>
                    </Analysis>
                  </div>
                </SheetCard>
              );
            })}
        </div>
      )}
    </main>
  );
}

function Signals({tests}) {
  const known = tests.filter(x => typeof x.pass === "boolean");
  const yes = known.filter(x => x.pass);
  const pct = known.length ? Math.round(100 * yes.length / known.length) : null;
  return <section style={{padding:"1rem",background:"rgba(127,145,135,.12)",borderRadius:12}}>
    <strong>{pct == null ? "Sin coincidencia evaluable" : pct+"% de coincidencia de condiciones"}</strong>
    <div style={{display:"flex",gap:4,margin:"10px 0"}} aria-hidden="true">
      {tests.map(x=><span key={x.name} style={{flex:1,height:8,borderRadius:5,background:x.pass===true?"#24996b":x.pass===false?"#d59c38":"#939ca5"}}/>)}
    </div>
    <div>{yes.length} favorables · {known.length-yes.length} no cumplen · {tests.length-known.length} sin datos</div>
    <small>Igual peso entre condiciones evaluables. No estima la probabilidad de ganar.</small>
    {yes.length>0 && <p>A favor · {yes.map(x=>x.name).join(", ")}</p>}
    {known.length>yes.length && <p>Revisar · {known.filter(x=>!x.pass).map(x=>x.name).join(", ")}</p>}
  </section>
}

function QuickMatch({game,quote,reference}) {
  const [limit,setLimit]=useState(5);
  const teams=game.fixture?.teams;
  if(!teams?.away || !teams.home) return <p>Sin comparativa archivada.</p>;
  const pair=[teams.away,teams.home];
  const valid=r=>Number.isFinite(r.score)&&Number.isFinite(r.against);
  const direct=meetings(pair[0],limit).filter(valid);
  const totals=direct.map(r=>r.score+r.against);
  const totalQuote=quote?.market==="total"?quote:reference;
  const line=totalQuote?.line??null;
  const win=n=>(quote?.market==="total" && quote.side==="under")?n<line:n>line;
  const max=Math.max(1,line??0,...totals);
  function record(rows){
    if(!rows.length || !rows.every(valid) || rows.some(r=>r.score===r.against)) return "—";
    const w=rows.filter(r=>r.score>r.against).length;
    return w+"–"+(rows.length-w);
  }
  function average(t,key){
    const rows=teamWindow(t,"10");
    return rows.length && rows.every(r=>Number.isFinite(r[key])) ?
      (rows.reduce((a,r)=>a+r[key],0)/rows.length).toFixed(2):"—";
  }
  const rows=[
    ["Temporada",t=>t.season?.record],
    ["Visitante / local",(t,i)=>i?t.homeRecord:t.awayRecord],
    ["Últimos 5",t=>record(teamWindow(t,"5"))],
    ["Últimos 10",t=>record(teamWindow(t,"10"))],
    ["Entre ambos",(t,i)=>record(i?direct.map(r=>({score:r.against,against:r.score})):direct)],
    ["Anota / juego · L10",t=>average(t,"goals")],
    ["Permite / juego · L10",t=>average(t,"allowed")],
    ["Portero",t=>t.goalie?.name],
    ["Estado",t=>t.goalie?.status],
    ["Días libres",t=>t.rest?.verified?t.rest.daysOff:null]
  ];
  return <section style={{padding:"1rem 0",overflowWrap:"anywhere"}}>
    <table style={{width:"100%",tableLayout:"fixed",textAlign:"center",lineHeight:1.6}}>
      <thead><tr><th>Comparativa</th><th>{game.away}</th><th>{game.home}</th></tr></thead>
      <tbody>{rows.map(([label,get])=><tr key={label}><th scope="row" style={{textAlign:"left",fontWeight:400}}>{label}</th>{pair.map((t,i)=><td key={i}>{get(t,i)??"—"}</td>)}</tr>)}</tbody>
    </table>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12,marginTop:18}}>
      <select aria-label="Últimos enfrentamientos directos" value={limit} onChange={e=>setLimit(Number(e.target.value))} style={{minHeight:42,padding:"6px 12px"}}>
        <option value={5}>L5</option><option value={10}>L10</option>
      </select>
      <strong aria-live="polite" title={totals.length+" enfrentamientos disponibles"}>Promedio de goles {totals.length?(totals.reduce((a,b)=>a+b,0)/totals.length).toFixed(1):"—"}</strong>
    </div>
    {totals.length>0 && <>
      <div style={{display:"flex",position:"relative",height:115,gap:8,marginTop:28,alignItems:"end"}}>
        {totals.map((n,i)=><div key={i} style={{flex:1,textAlign:"center",height:(100*n/max)+"%",background:line===null?"#64899b":n===line?"#dab052":win(n)?"#26996b":"#949da7",borderRadius:5}}><b style={{position:"relative",top:-24}}>{n}</b></div>)}
        {line!==null && <div style={{position:"absolute",width:"100%",bottom:(100*line/max)+"%",borderTop:"2px dashed #cb781b"}}/>}
      </div>
      <div style={{display:"flex",gap:8}}>{direct.map((r,i)=><small key={i} style={{flex:1,textAlign:"center"}}>{r.score}–{r.against}</small>)}</div>
      <small>Más reciente primero · {game.away}–{game.home} · marcador final con desempate. Referencia de partido completo.</small>
      <details><summary>Fechas y marcadores</summary>{direct.map(r=><p key={r.id}>{r.date??"Fecha no disponible"} · {game.away} {r.score}–{r.against} {game.home} {r.ending??""}</p>)}</details>
    </>}
    <h4>Lesiones y bajas al momento de la captura</h4>
    {pair.map((t,i)=><div key={i}><strong>{i?game.home:game.away}</strong> · {!t.injuries?"Sin reporte disponible. No se puede confirmar si hay bajas.":!t.injuries.length?"Sin bajas registradas en el parte parcial":t.injuries.map((r,j)=>{
      const pos=String(r.position??"").toUpperCase();
      const impact=pos==="G"?"cambiaría la referencia de atajadas del titular":pos==="D"?"podría afectar la defensa y el control de tiros":["C","LW","RW","F"].includes(pos)?"podría reducir la producción ofensiva de su línea":"impacto sin cuantificar por falta de rol verificado";
      return <p key={j}>{r.player} · {[r.status,r.availability_status].filter(Boolean).join(" / ")||"Estado sin confirmar"} · Si falta, {impact}.</p>
    })}</div>)}
  </section>
}

function RivalRate({game,quote}) {
  const total=quote.market==="total";
  const team=game.fixture?.teams?.[total?"away":quote.side];
  const rows=meetings(team);
  if(!rows.length || rows.some(r=>!Number.isFinite(r.score)||!Number.isFinite(r.against)) ||
    (quote.market!=="ml"&&!Number.isFinite(quote.line))) return <>Vs. rival · sin muestra comparable</>;
  const margins=rows.map(r=>total
    ? (r.score+r.against-quote.line)*(quote.side==="under"?-1:1)
    : r.score-r.against+(quote.market==="spread"?quote.line:0));
  const hits=margins.filter(x=>x>0).length;
  const ties=margins.filter(x=>x===0).length;
  return <>Vs. rival · últimos 5 · {hits}/{rows.length} ({Math.round(100*hits/rows.length)}%)
    {ties>0 && " · Iguales a la línea: "+ties}
    {rows.length<5 && " · Muestra pequeña"}</>;
}

function AlternativeMarkets({game,quote,prices,now}) {
  const rows=alternativeMarkets(game,quote,prices,now);
  if (!rows.length) return null;
  return <Analysis label="Mercados alternativos">
    <p>Frecuencia histórica descriptiva · no es una probabilidad predictiva. Sin cuota = referencia estadística, no disponibilidad confirmada dentro del rango mostrado. En totales, L5/L10 combina los partidos únicos de ambos equipos. H2H: hasta 10 cruces; los iguales a la línea no suman aciertos.</p>
    {rows.length===1 && <p>Sin otras líneas comparables con cuota vigente en este corte.</p>}
    <div style={{overflowX:"auto"}}><table style={{width:"100%",textAlign:"center"}}>
      <thead><tr><th>Mercado</th><th>L5</th><th>L10</th><th>H2H L10</th><th>Circa</th></tr></thead>
      <tbody>{rows.map(({quote:q,windows},i)=><tr key={[q.market,q.line,q.side].join("|")}>
        <td>{i===0?"Actual · ":""}{q.market==="ml"?"ML":q.market==="spread"?"Puck line "+displayLine(q):(q.side==="over"?"Over ":"Under ")+displayLine(q)}</td>
        {windows.map((w,j)=><td key={j}>{w?Math.round(100*w.hits/w.n)+"% ("+w.hits+"/"+w.n+")":"—"}</td>)}
        <td>{q.price==null?"Sin cuota":(q.price>0?"+":"")+q.price}</td>
      </tr>)}</tbody>
    </table></div>
  </Analysis>;
}
