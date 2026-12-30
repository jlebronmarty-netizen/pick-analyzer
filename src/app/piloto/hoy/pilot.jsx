import styles from './pilot.module.css';
import {candidate,cohort,prDay,rule} from './rule.mjs';
const clock=t=>new Intl.DateTimeFormat('es-PR',{timeZone:'America/Puerto_Rico',hour:'numeric',minute:'2-digit'}).format(new Date(t));
const date=t=>new Intl.DateTimeFormat('es-PR',{timeZone:'America/Puerto_Rico',day:'numeric',month:'long',year:'numeric'}).format(new Date(t+'T12:00:00Z'));
const percent=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
export default function Pilot({rows,day,today,latestDay,run,available}){
 const forecasts=rows.filter(r=>r.state==='FORECAST'), current=forecasts.filter(r=>prDay(r.scheduled_at)===day);
 const picks=current.filter(r=>r.pilot?.rule_id===rule.id?r.pilot.selected:day<today&&candidate(r)).sort((a,b)=>Date.parse(a.scheduled_at)-Date.parse(b.scheduled_at)||a.event_id.localeCompare(b.event_id));
 const historical=day<today;const archive=forecasts.filter(r=>!r.pilot);const all=cohort(forecasts),sample=cohort(archive.filter(candidate));
 const receipts=forecasts.filter(r=>r.pilot?.rule_id===rule.id);const selected=receipts.filter(r=>r.pilot.selected), prospective=cohort(selected);
 return <main className={styles.pilot}>
  <header><strong>Pick Analyzer</strong><nav aria-label="Piloto"><a href="?">Hoy</a><a href="/ncaab">Deporte</a><a href="#resultados">Resultados</a></nav></header>
  <div className={styles.wrap}><div className={styles.intro}><small>BALONCESTO UNIVERSITARIO · NCAAB</small><h1>{historical?'Archivo de jornada':'Hoy'}</h1><p>{date(day)} · Puerto Rico</p></div>
  <section className={styles.notice}><strong>Selecciones certificadas</strong><span>Ninguna estrategia NCAAB certificada.</span></section>
  <section><h2>{historical?'Seguimiento histórico':'En seguimiento'}</h2><p>{available?(historical?'Selecciones de la jornada. Los partidos anteriores al piloto se muestran como referencia histórica.':current.length?'Pronósticos archivados de la jornada que cumplen el filtro experimental.':'Sin pronósticos archivados para esta jornada. El calendario real puede tener partidos.'):'El archivo de NCAAB no respondió.'}</p>
  {available&&<p className={styles.tally}>{picks.length} con el filtro de 75% · {current.length} partidos con pronóstico</p>}
  {picks.map(r=>{const home=r.predicted_winner===r.home_id;const prob=home?r.home_win_probability:r.away_win_probability;
   return <article key={r.event_id} id={r.event_id.replace(':','-')}><small>{clock(r.scheduled_at)} PR · Ganador del partido</small><h3>{r.away_name} @ {r.home_name}</h3><p>Selección del modelo <b>{home?r.home_name:r.away_name}</b></p><p>Probabilidad estimada por el modelo: {percent(prob,1)}. Umbral del piloto: 75%.</p>
   <details><summary>Ver pronóstico original y resultado</summary><p>Pronóstico registrado el {date(prDay(r.created_at))}, {clock(r.created_at)} PR · {rule.model}.</p><p>{r.review_required?'En revisión':r.settlement?'Final: '+r.away_name+' '+r.settlement.away_score+' · '+r.home_name+' '+r.settlement.home_score+' · '+(r.settlement.outcome==='WIN'?'Acierto':'Fallo'):'Pendiente de resultado verificable'}</p><p>{r.pilot?.rule_id===rule.id?'Registro prospectivo':'Filtro retrospectivo'} · Evento {r.event_id} · {r.pilot?.quote ? 'DraftKings ML '+(home?r.pilot.quote.home:r.pilot.quote.away)+' · captura '+clock(r.pilot.quote.captured_at)+' PR' : 'Sin cuota prepartido verificada.'}</p></details></article>})}
  {available&&current.length===0&&<p>Última jornada con pronósticos: {latestDay?date(latestDay):'sin registro'}. Última ejecución registrada: {run??'sin registro'}.</p>}
  <div className={styles.actions}><a href="?fecha=2026-12-12">Explorar la jornada del 12 de diciembre</a>{historical&&<a href="?">Volver a hoy</a>}</div></section>
  <section id="resultados"><h2>Resultados del piloto</h2><p>Archivo de PRESEASON V1 · Ganador del partido. Comparación con elegir al equipo designado local en los mismos partidos decididos.</p>
  {available&&<div className={styles.metrics}>{[['Modelo completo',all],['Filtro histórico ≥75%',sample]].map(([name,c])=><div key={name}><small>{name}</small><h3>{percent(c.wins,c.decided)}</h3><p>{c.wins} aciertos · {c.losses} fallos</p><p>Referencia local: {c.local} de {c.decided}</p></div>)}</div>}
  {available&&<p>Seguimiento prospectivo: {receipts.length} pronósticos registrados · {selected.length} selecciones · {prospective.wins} aciertos y {prospective.losses} fallos · {selected.filter(r=>r.pilot.quote).length} selecciones con cuota.</p>}
  <p>FREE SCORE V1.1 carece de muestra propia en este registro. El ROI requiere cuotas prepartido vinculadas.</p></section>
  </div></main>
}