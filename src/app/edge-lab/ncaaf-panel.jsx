'use client';
import {useEffect,useRef,useState} from 'react';
import {useLedgerView} from './ledger-filters';
import SportRecommendationCard from '@/components/dashboard/SportRecommendationCard';
import SportDecisionBoard from '@/components/dashboard/SportDecisionBoard';
import {collegeNumericEvaluation} from '@/lib/college-numeric-evaluation.mjs';
const box={border:'1px solid #334155',borderRadius:12,padding:18,marginTop:16},date=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('es-PR',{timeZone:'America/Puerto_Rico'}):'No disponible',pct=v=>typeof v==='number'?(v*100).toFixed(1)+'%':'N/A',num=v=>typeof v==='number'?v.toFixed(2):'N/A';
const market={MONEYLINE:'Ganador',POINT_MARGIN:'Margen de puntos',TOTAL_POINTS:'Total de puntos'};
export default function NcaafPanel(){
 const [data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),active=useRef(null);
 async function refresh(){if(active.current)return;const c=new AbortController();active.current=c;setBusy(true);const timeout=setTimeout(()=>c.abort(),25000);try{const r=await fetch('/api/edge-lab/ncaaf',{cache:'no-store',signal:c.signal}),b=await r.json();if(!r.ok)throw Error(b.status??'Error de lectura');if(active.current===c){setData(b);setError('');}}catch(e){if(active.current!==c)return;setError(e.name==='AbortError'?'Consulta excedida o cancelada':e.message);}finally{clearTimeout(timeout);if(active.current===c){active.current=null;setBusy(false);}}}
 useEffect(()=>{refresh();const id=setInterval(()=>{if(!document.hidden)refresh();},300000);return()=>{clearInterval(id);const previous=active.current;active.current=null;previous?.abort();};},[]);
 const ledgerView=useLedgerView(data?.rows??[]);
 const decisionRows=ledgerView.rows.filter(r=>r.status==='FORECAST'||r.status==='PROJECTION').flatMap(r=>{
  const matchup=r.participant_b+' @ '+r.participant_a;
  const common={id:String(r.id),matchup,status:'EXPERIMENTAL',startsAt:r.scheduled_at,
   capturedAt:r.emitted_at??null,odds:null,line:null,gap:null,eligible:false,probability:null};
  if(r.market==='MONEYLINE'&&r.status==='FORECAST'&&['HOME','AWAY'].includes(r.selection)&&typeof r.probability==='number'){
   return [{...common,market:'ml',probability:r.probability,
    selection:(r.selection==='HOME'?r.participant_a:r.participant_b)+' · ganador proyectado',
    projection:null,evidence:'PPG sin cuota Moneyline verificable. No es recomendación.',
    note:'Probabilidad experimental sin calibración certificada; el pronóstico original queda congelado.'}];
  }
  if(r.market==='POINT_MARGIN'&&r.status==='PROJECTION'&&typeof r.projection==='number'&&Number.isFinite(r.projection)){
   return [{...common,market:'spread',selection:'Margen local proyectado · no spread',
    projection:r.projection.toFixed(2)+' pts',
    evidence:'Estimación numérica de puntos. No hay línea de spread ni precio verificable.',
    note:'Positivo indica ventaja de local; negativo indica ventaja visitante. Se evalúa por MAE.'}];
  }
  if(r.market==='TOTAL_POINTS'&&r.status==='PROJECTION'&&typeof r.projection==='number'&&Number.isFinite(r.projection)){
   return [{...common,market:'total',selection:'Total de puntos proyectado · no Over/Under',
    projection:r.projection.toFixed(2)+' pts',
    evidence:'Estimación numérica. No hay línea de total ni cuota verificable.',
    note:'No es una selección Over/Under. Se evalúa por MAE y no por win/loss de apuestas.'}];
  }
  return [];
 });
 const latest=data?.runs?.[0],coverage=latest?.summary?.coverage;
 return <>
 <SportDecisionBoard markets={['ml','spread','total']} sport="NCAAF" rows={decisionRows} marketNotes={{spread:"PPG genera margen numérico, no una recomendación spread; falta una línea con precio verificable.",total:"PPG genera total numérico, no apuesta Over/Under; falta línea de una casa y validación del contrato.",props:"Sin props universitarios con datos y modelos certificados.",periods:"Sin pronósticos congelados por cuartos o mitades y sin línea de mercado."}} description="Moneyline proyectado PPG; las estimaciones de puntos y total sin línea verificable no se presentan como apuestas. Sin edge o cuotas, el Top queda vacío." />
 <section style={box}><h2>NCAAF · PPG experimental</h2><p>Estado: <strong>{data?.status??'Comprobando…'}</strong> · Último ciclo: {date(latest?.started_at)} · Próximo habilitado: {date(data?.next_due)}.</p><p>Conserva las ecuaciones PPG originales en una versión adaptada a Pick. Usa hasta seis finales anteriores, mínimo tres, y distingue cancha neutral. No está ajustado por rivales, quarterback, lesiones o clima. Confianza original: baja y sin calibración.</p><p><strong>Ridge no está activo:</strong> falta un perfil congelado válido para la semana actual. PPG no se presenta como Ridge.</p><p>Fuente: ESPN, calendarios de equipos FBS de la temporada regular. Frecuencia: cada 12 horas mediante el proceso existente. Actualizar esta pantalla no consulta al proveedor.</p><button onClick={refresh} disabled={busy} style={{padding:10,border:'1px solid #64748b',borderRadius:8}}>{busy?'Consultando…':'Actualizar NCAAF'}</button>
 {error&&<p role="alert" style={{color:'#fda4af'}}>{error}. Los datos anteriores no se certifican como actuales.</p>}
 {coverage&&<p>Cobertura: {coverage.successful_teams}/{coverage.expected_teams} calendarios de equipos; {coverage.unique_events} eventos únicos de la temporada. {coverage.complete?'Universo de la fuente reconciliado.':'COBERTURA PARCIAL: revisa las incidencias.'}</p>}
 {latest?.summary?.errors?.length>0&&<p role="alert">{JSON.stringify(latest.summary.errors)}</p>}
 </section>
 <section style={box}><h2>Accuracy y error numérico</h2><p>Una selección de ganador se evalúa como W/L. Margen y total son proyecciones numéricas: MAE, no apuestas spread/Over/Under ni porcentaje de aciertos. Sin cuotas verificadas no hay ROI.</p><p>Cohorte cargada completa · todas las fechas. Los filtros de las tarjetas no cambian estas métricas. El MAE solo incluye resultados NUMERIC con error válido; disputas y errores ausentes se excluyen.</p><div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',borderSpacing:10}}><thead><tr>{['Objetivo','W','L','Evaluados W/L','Accuracy','Evaluados MAE','Pendientes','PASAR','Disputas','No verificables','MAE'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{data?.metrics?.map(m=>{
  const isNumeric=m.market==='POINT_MARGIN'||m.market==='TOTAL_POINTS';
  const numeric=isNumeric?collegeNumericEvaluation((data.rows??[]).filter(r=>r.model_version===m.model_version&&r.phase===m.phase),m.market,{source:'ledger'}):null;
  return <tr key={[m.market,m.model_version,m.phase].join(':')}><td>{market[m.market]??m.market}</td><td>{isNumeric?'—':m.wins}</td><td>{isNumeric?'—':m.losses}</td><td>{isNumeric?'—':m.evaluable}</td><td>{isNumeric?'—':pct(m.accuracy)}</td><td>{numeric?.n??'—'}</td><td>{m.pending}</td><td>{m.abstentions}</td><td>{m.disputes}</td><td>{m.not_verifiable??0}</td><td>{numeric?num(numeric.mae):'—'}</td></tr>;
 })}</tbody></table></div>{data&&!data.metrics.length&&<p>N/A: no hay registros en esta cohorte. El estado del ciclo indica si todavía no se ha ejecutado o si existe una incidencia.</p>}</section>
 <section id="selecciones" style={box}><h2>Selecciones PPG y emisiones originales</h2>{ledgerView.controls}<p>Cohorte: {data?.cohort??'Pendiente de lectura'}. Las emisiones de esta etapa no se mezclan con los backtests anteriores.</p><div className="mt-4 grid gap-4 md:grid-cols-2">{ledgerView.rows.filter(r=>r.status!=="ABSTAIN").map(r=><SportRecommendationCard key={'card-'+r.id}
 eyebrow={'Selección del modelo · SHADOW · '+(market[r.market]??r.market)}
 title={r.selection==='HOME'?r.participant_a:r.selection==='AWAY'?r.participant_b:r.status==='PROJECTION'?'Proyección numérica':'Sin selección'}
 matchup={r.participant_b+' @ '+r.participant_a}
 lines={[typeof r.probability==='number'?'Probabilidad: '+pct(r.probability):typeof r.projection==='number'?'Proyección: '+num(r.projection):'Sin probabilidad registrada']}
 timeLine={'Inicio: '+date(r.scheduled_at)+' PR'}
 warning={r.outcome?'Resultado registrado: '+r.outcome.status:'Snapshot prepartido · verificar oferta actual'}
 result={r.outcome?.status??'PENDIENTE'}
 />)}</div><details className="mt-5"><summary>Ver historial técnico</summary><div style={{overflowX:'auto'}}><table style={{width:'100%',textAlign:'left',borderSpacing:10}}><thead><tr>{['Inicio PR','Partido','Objetivo','Estado','Selección','Probabilidad','Proyección','Resultado'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{ledgerView.rows.map(r=><tr key={r.id}><td>{date(r.scheduled_at)}</td><td>{r.participant_b} @ {r.participant_a}</td><td>{market[r.market]??r.market}</td><td title={r.reason}>{r.status}</td><td>{r.selection==='HOME'?r.participant_a:r.selection==='AWAY'?r.participant_b:r.status==='PROJECTION'?'Numérica':'PASAR'}</td><td>{pct(r.probability)}</td><td>{num(r.projection)}</td><td>{r.outcome?.status??(r.status==='ABSTAIN'?'FUERA DE ACCURACY':'PENDIENTE')}</td></tr>)}</tbody></table></div></details></section>
 <section style={box}><h2>Diario y ejecuciones</h2>{data?.daily?.map(d=><p key={d.date+d.market}>{d.date} · {market[d.market]}: {d.wins}W / {d.losses}L · {pct(d.accuracy)} · MAE {num(d.mae)}.</p>)}{data?.runs?.map(r=><details key={r.id}><summary>{date(r.started_at)} · {r.status}</summary><pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{JSON.stringify(r.summary,null,2)}</pre></details>)}</section>
 </>;
}
