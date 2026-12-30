const dayOf=t=>new Date(Date.parse(t)-14400000).toISOString().slice(0,10);
const date=t=>new Intl.DateTimeFormat('es-PR',{day:'numeric',month:'long',timeZone:'America/Puerto_Rico'}).format(new Date(t));
const clock=t=>new Intl.DateTimeFormat('es-PR',{hour:'numeric',minute:'2-digit',timeZone:'America/Puerto_Rico'}).format(new Date(t));
function Game({r}) {
  const home=r.home_id===r.predicted_winner;
  const quote=r.pilot.quote?.[home?'home':'away'];
  const outcome=r.review_required?'En revisión':r.settlement?.outcome==='WIN'?'Acierto':r.settlement?.outcome==='LOSS'?'Fallo':'Pendiente';
  return <details className="pa-game"><summary><span><small>NCAAB · Ganador</small><strong>{home?r.home_name:r.away_name}</strong><span>{r.away_name} en {r.home_name}</span></span><b>{outcome}</b></summary>
    <div className="pa-info">Pronóstico del {date(r.created_at)}, {clock(r.created_at)} PR · Inicio {clock(r.scheduled_at)} PR.<br/>
    Probabilidad del modelo {((home?r.home_win_probability:r.away_win_probability)*100).toFixed(2)}% · {quote?'DraftKings '+(quote>0?'+':'')+quote:'Sin cuota registrada'}.
    {r.settlement&&!r.review_required&&<p>Final · {r.away_name} {r.settlement.away_score} – {r.home_name} {r.settlement.home_score}</p>}</div></details>;
}
export default function Portada({day,sports,rows,fixtures,tools}) {
  const evaluated=(rows??[]).filter(r=>dayOf(r.scheduled_at)===day);
  const selected=(rows??[]).filter(r=>r.pilot.selected===true).sort((a,b)=>Date.parse(b.scheduled_at)-Date.parse(a.scheduled_at));
  const today=selected.filter(r=>dayOf(r.scheduled_at)===day);
  const latest=selected.find(r=>dayOf(r.scheduled_at)<day&&r.settlement&&!r.review_required);
  const history=latest?selected.filter(r=>dayOf(r.scheduled_at)===dayOf(latest.scheduled_at)&&r.settlement&&!r.review_required):[];
  const games=(fixtures??[]).filter(g=>g.id&&g.start&&Number.isFinite(Date.parse(g.start))&&dayOf(g.start)===day);
  return <main className="pa-home"><div className="pa-frame">
    <header><a href="#jornada">Pick Analyzer</a><nav><a href="#deportes">Deportes</a><a href="#resultados">Resultados</a></nav></header>
    <section className="pa-lead" id="jornada"><small>{date(day+'T12:00Z')} · Puerto Rico</small><h1>Jornada de hoy</h1><p><a className="pa-cert" href="/dashboard">Consultar estrategias certificadas y su evidencia →</a></p></section>
    <div className="pa-grid"><div>
    <section><small>NCAAB · Ganador del partido</small><h2>Selecciones en investigación</h2>
    {rows!==null && evaluated.length>0 && <p><strong>{today.length} {today.length===1?'selección':'selecciones'}</strong> de {evaluated.length} {evaluated.length===1?'partido evaluado':'partidos evaluados'}</p>}
    {today.map(r=><Game key={r.event_id} r={r}/>)}{!today.length&&<div className="pa-note">{rows===null?'No se pudieron consultar los pronósticos.':evaluated.length?'Ningún equipo alcanzó el 75% de probabilidad estimada por el modelo.':'Aún no hay pronósticos registrados para esta jornada.'}</div>}</section>
    <section id="resultados"><h2>Últimos resultados</h2>{latest&&<p>{date(latest.scheduled_at)} · Selecciones en investigación</p>}{history.map(r=><Game key={r.event_id} r={r}/>)}{!history.length&&<p>{rows===null?'Resultados pendientes de lectura.':'Aún no hay una jornada anterior con resultados conciliados.'}</p>}</section>
    <section><h2>Cheat Sheets NBA</h2>{games.length?<><p>Abre el análisis con el partido seleccionado.</p>{games.map(g=><a className="pa-link" key={g.id} href={'/nba-cheat-sheets/analisis?date='+day+'&game='+encodeURIComponent(g.id)}>{g.name} · {clock(g.start)} PR ↗</a>)}</>:<p>{fixtures===null?'La cartelera NBA no respondió.':'Sin partidos archivados para esta fecha.'}</p>}<a className="pa-link" href="/nba-cheat-sheets">Explorar Cheat Sheets NBA →</a></section>
    </div><section id="deportes"><h2>Explorar deportes</h2><p>Abre la jornada y el historial de cada deporte.</p>{sports.map(s=><a className="pa-sport" key={s.id} href={s.href}><strong>{s.label}</strong><span aria-hidden="true">→</span></a>)}</section></div>{tools}</div></main>;
}
