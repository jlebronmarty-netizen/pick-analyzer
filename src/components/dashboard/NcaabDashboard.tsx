'use client';
import {useState} from 'react';
import Link from 'next/link';
import SportDecisionBoard, {type SportDecisionRow} from '@/components/dashboard/SportDecisionBoard';
import type {NcaabReport} from '@/lib/ncaab-checkpoint';
import {ncaabDate} from '@/lib/ncaab-checkpoint';
import {ncaabTeamName} from '@/lib/ncaab-team-display';
import NcaabForecastSummary from './NcaabForecastSummary';
import NcaabArchivedEvidence from './NcaabArchivedEvidence';
import {collegeScoreAccuracy} from '@/lib/college-score-accuracy.mjs';
const pct=(n:number|null)=>n===null?'—':(n*100).toFixed(2)+'%';
const bias=(n:number|null)=>n===null?'—':(n>0?'+':'')+n.toFixed(2)+' pts';
const time=(iso:string)=>new Intl.DateTimeFormat('es',{timeZone:'America/Puerto_Rico',dateStyle:'medium',timeStyle:'short'}).format(new Date(iso));
const reasons:Record<string,string>={UNVERIFIED_TIP:'Horario sin verificar',MISSING_TEAM_HISTORY:'Sin historial de equipo',INSUFFICIENT_PREVIOUS_SEASON_HISTORY:'Historial previo insuficiente'};
export default function NcaabDashboard({report}:{report:NcaabReport}){
 const [model,setModel]=useState('NCAAB_PRESEASON_V1'),[state,setState]=useState('FORECAST'),[date,setDate]=useState(()=>report.status==='AVAILABLE'&&report.data.continuousSync?ncaabDate(new Date().toISOString()):'ALL');
 if(report.status==='UNAVAILABLE')return <section className="mlb-ui space-y-5 p-6"><h1 className="text-3xl font-bold">NCAAB</h1><p role="alert" className="mt-5 text-amber-300">{report.warning}</p><Link href="/today">Volver al dashboard</Link><NcaabManualDataPanel/></section>;
 const global=report.data.models.reduce((a,m)=>({w:a.w+m.wins,l:a.l+(m.losses??m.winnerDenominator-m.wins)}),{w:0,l:0});
 const numeric=collegeScoreAccuracy(report.data.observations);
 const s=report.data,m=s.models.find(m=>m.id===model)!,rows=model==='NCAAB_PRESEASON_V1'?s.observations.filter(r=>(state==='ALL'||r.state===state)&&(date==='ALL'||ncaabDate(r.scheduled_at)===date)).sort((a,b)=>Date.parse(a.scheduled_at)-Date.parse(b.scheduled_at)||a.event_id.localeCompare(b.event_id)):[];
 const decisionRows:SportDecisionRow[]=rows.filter(r=>r.state==='FORECAST'&&r.predicted_winner!==null)
  .flatMap(r=>{
   const home=r.predicted_winner===r.home_id;
   const matchup=ncaabTeamName(r.away_id,r.away_name)+' @ '+ncaabTeamName(r.home_id,r.home_name);
   const common={matchup,status:'EXPERIMENTAL' as const,startsAt:r.scheduled_at,capturedAt:r.created_at,
    odds:null,line:null,gap:null,eligible:false};
   const result:SportDecisionRow[]=[{...common,id:r.event_id+':winner',market:'ml',
    selection:ncaabTeamName(home?r.home_id:r.away_id,home?r.home_name:r.away_name)+' · ganador proyectado',
    probability:home?r.home_win_probability:r.away_win_probability,
    projection:r.away_score!=null&&r.home_score!=null?r.away_score.toFixed(1)+' – '+r.home_score.toFixed(1):null,
    evidence:'Proyección experimental; las referencias archivadas se muestran en el detalle y no certifican un precio de ejecución.',
    note:'Margen '+(r.projected_margin?.toFixed(2)??'—')+'; total '+(r.projected_total?.toFixed(2)??'—')+'. Sin EV verificable.'
   }];
   if(typeof r.projected_margin==='number'&&Number.isFinite(r.projected_margin))result.push({...common,
    id:r.event_id+':margin',market:'spread',
    selection:'Margen estimado del local (no spread de casa)',projection:r.projected_margin.toFixed(2)+' pts',
    probability:null,evidence:'Proyección numérica para medir MAE. Sin contrato spread certificado para calcular EV.',
    note:'Valor positivo favorece al local. Valor negativo favorece al visitante. Requiere línea exacta y reglas para evaluar una apuesta.'
   });
   if(typeof r.projected_total==='number'&&Number.isFinite(r.projected_total))result.push({...common,
    id:r.event_id+':total',market:'total',
    selection:'Total de puntos estimado (no Over/Under)',projection:r.projected_total.toFixed(2)+' pts',
    probability:null,evidence:'Proyección numérica para medir MAE. Sin contrato Over/Under certificado para calcular EV.',
    note:'No confundir un total estimado con una selección Over o Under; falta el precio del contrato.'
   });
   return result;
  });
 return <div className="mlb-ui space-y-6 p-4 sm:p-6">
  <SportDecisionBoard markets={['ml','spread','total']} sport="NCAAB" rows={decisionRows} marketNotes={{spread:"Existe margen numérico proyectado, pero no una línea spread con cuota y reglas verificadas para comparar.",total:"Existe total de puntos proyectado, pero sin línea Over/Under de sportsbook no hay brecha ni EV verificables.",props:"No existe un pipeline de player props validado para este modelo.",periods:"No existen contratos de cuartos o mitades certificados para NCAAB."}} description="Ganador y puntuación estimada del modelo experimental. Las cuotas archivadas se distinguen de los precios de ejecución. Sin contrato y probabilidad validados no hay recomendaciones; las proyecciones permanecen informativas."/>
  <p className="text-xs text-slate-400">Captura: {time(s.generatedAt)} PR · Selecciones en investigación</p>
  {s.warning&&<p role="status">{s.warning}</p>}
  <div role="group" aria-label="Modelo NCAAB" className="flex flex-wrap gap-3">{s.models.map(x=><button key={x.id} type="button" aria-pressed={model===x.id} onClick={()=>setModel(x.id)} className={`min-h-11 break-all rounded-xl border p-4 text-left ${model===x.id?'border-teal-300 bg-teal-400/10':'border-slate-700'}`}><span className="block font-semibold">{x.id}</span><span className="mt-2 block text-xs text-slate-400">Accuracy {pct(x.accuracy)} · {x.forecasts} pronósticos · {x.settled} liquidados</span></button>)}</div>
  <section aria-label="Pronósticos NCAAB" className="space-y-4"><h2 className="text-2xl font-bold">Proyecciones publicadas</h2><p className="text-sm text-slate-400">Ordenadas por hora de inicio · Puerto Rico · de más temprano a más tarde.</p><div className="flex flex-wrap gap-4"><label className="text-sm">Estado<select aria-label="Estado de observación" value={state} onChange={e=>setState(e.target.value)} className="ml-3 rounded border border-slate-600 bg-slate-900 p-3"><option value="FORECAST">Pronósticos</option><option value="ABSTAIN">Abstenciones</option><option value="ALL">Todos</option></select></label><label className="text-sm">Fecha PR<select aria-label="Fecha de observación" value={date} onChange={e=>setDate(e.target.value)} className="ml-3 rounded border border-slate-600 bg-slate-900 p-3"><option value="ALL">Todas</option>{[...new Set(s.observations.map(r=>ncaabDate(r.scheduled_at)))].sort().map(d=><option key={d} value={d}>{d}</option>)}</select></label></div><p role="status" className="text-sm text-slate-400">{rows.length} observaciones · {m.id}</p>
   <div className="grid gap-4 lg:grid-cols-2">{rows.map(r=><article key={r.event_id} className="min-w-0 rounded-xl border border-slate-700 bg-slate-900 p-5"><p className="text-xs text-teal-300">{r.state==='FORECAST'?'Pronóstico experimental':'Abstención'}</p><h3 title={(r.away_name??r.away_id)+' @ '+(r.home_name??r.home_id)} className="mt-3 text-lg font-bold">{ncaabTeamName(r.away_id,r.away_name)} @ {ncaabTeamName(r.home_id,r.home_name)}</h3><p className="mt-2 text-xs text-slate-400">{r.reason==='UNVERIFIED_TIP'?'Horario sin verificar; fecha anunciada '+ncaabDate(r.scheduled_at):time(r.scheduled_at)+' PR'}</p>{r.state==='FORECAST'?<><NcaabForecastSummary row={r}/>{s.archivedEvidence&&<NcaabArchivedEvidence evidence={s.archivedEvidence.events[r.event_id]}/>}<p className="mt-2 text-xs text-slate-400">Emitido {time(r.created_at!)} PR · {r.review_required?'REVIEW_REQUIRED':r.settlement?(r.settlement.outcome??'SIN GANADOR ELEGIDO'):r.source_lifecycle&&['POSTPONED','RESCHEDULED','CANCELLED','REVIEW_IDENTITY','REVIEW_SOURCE'].includes(r.source_lifecycle)?r.source_lifecycle:'OPEN'}</p>{r.settlement&&<p className="mt-3 font-semibold">Final: {ncaabTeamName(r.away_id,r.away_name)} {r.settlement.away_score} – {ncaabTeamName(r.home_id,r.home_name)} {r.settlement.home_score}</p>}{r.review_required&&<p className="mt-3 text-amber-300">Cambio de identidad, horario o resultado; excluido del accuracy hasta revisión.</p>}
   {!r.settlement&&r.source_lifecycle==='POSTPONED'&&<p className="mt-3 text-amber-300">Partido aplazado según el último registro recibido. No se cuenta como derrota ni como resultado final.</p>}
   {!r.settlement&&r.source_lifecycle==='RESCHEDULED'&&<p className="mt-3 text-amber-300">Cambio de horario detectado; requiere conciliación del evento original. Nueva hora informada: {r.source_lifecycle_scheduled_at?time(r.source_lifecycle_scheduled_at):'por verificar'}.</p>}
   {!r.settlement&&r.source_lifecycle==='CANCELLED'&&<p className="mt-3 text-amber-300">Partido cancelado según la fuente; sin resultado para el accuracy.</p>}
   {!r.settlement&&['REVIEW_IDENTITY','REVIEW_SOURCE'].includes(r.source_lifecycle??'')&&<p className="mt-3 text-amber-300">Información del proveedor en revisión; no hay resultado liquidado.</p>}</>:<p className="mt-4 text-sm text-amber-200">{reasons[r.reason!]??r.reason}</p>}<p className="mt-3 text-xs text-slate-500">{r.event_id}</p></article>)}</div>{!rows.length&&<p className="rounded-xl border border-slate-700 p-5 text-sm">Sin observaciones publicadas para este modelo y filtro.</p>}
  </section>
  <section aria-label="Settlement NCAAB" className="rounded-xl border border-slate-700 p-5"><h2 className="text-xl font-bold">Resultados · ganadas y perdidas</h2><p className="mt-3 text-sm text-slate-400">{m.wins} WIN / {m.losses??m.winnerDenominator-m.wins} LOSS / {m.review??0} en revisión. Accuracy = WIN / (WIN + LOSS). {m.settled===0?'No hay resultados liquidados.':''} Las revisiones no se cuentan como aciertos ni pérdidas.</p></section>
  <details><summary>Rendimiento y cobertura</summary>
  <section aria-label="Exactitud numérica NCAAB" className="rounded-xl border border-slate-700 bg-slate-900 p-4">
   <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Error de proyecciones numéricas</h2><p className="text-xs text-amber-200">Solo finales válidos · Sin líneas de apuestas</p></div>
   <p className="mt-2 text-xs text-slate-400">Cohorte cargada completa · todas las fechas. Los filtros de las tarjetas no cambian este resumen.</p>
   <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
    {[['Partidos evaluados',numeric.games],['MAE margen',numeric.marginMae===null?'—':numeric.marginMae.toFixed(2)+' pts'],['MAE total',numeric.totalMae===null?'—':numeric.totalMae.toFixed(2)+' pts'],['Sesgo margen',bias(numeric.marginBias)],['Sesgo total',bias(numeric.totalBias)]].map(([k,v])=><div key={k} className="rounded-lg bg-slate-950 p-3"><p className="text-xs text-slate-400">{k}</p><p className="mt-1 text-xl font-semibold">{v}</p></div>)}
   </div>
   <p className="mt-2 text-xs text-slate-400">Promedio del error absoluto en las proyecciones prepartido que ya tienen resultado válido y no requieren revisión. Se excluyen PASAR, resultados conflictivos y eventos sin liquidación. No mide desempeño contra cuotas de sportsbook.</p>
   <p className="mt-2 text-xs text-slate-400">Sesgo = proyección menos resultado real. Un valor negativo indica que el modelo subestimó el margen local o el total; uno positivo indica sobreestimación.</p>
   <details className="mt-3 text-xs text-slate-400"><summary>Composición de la muestra: {numeric.games} de {numeric.audit.uniqueEvents} eventos únicos</summary><p className="mt-2">{numeric.audit.loadedRows} filas cargadas · {numeric.audit.duplicateRows} copias duplicadas · {numeric.audit.invalidIdentityRows} filas sin identidad válida.</p><p className="mt-2">Excluidos: {numeric.audit.excluded.nonForecast} sin pronóstico · {numeric.audit.excluded.reviewRequired} en revisión · {numeric.audit.excluded.pending} sin final · {numeric.audit.excluded.invalidTiming} con tiempo inválido · {numeric.audit.excluded.invalidNumeric} con puntuación o proyección inválida · {numeric.audit.excluded.conflictingDuplicates} con copias en conflicto.</p></details>
  </section>
  {s.archivedEvidence&&<section aria-label="Cobertura de evidencia archivada" className="rounded-xl border border-slate-700 p-5 text-sm text-slate-300"><h2 className="font-semibold">Cuotas y contexto archivados</h2><p className="mt-2">Ventana de fechas PR: {s.archivedEvidence.dates.join(' · ')}. {s.archivedEvidence.quotedEvents} eventos con pares de precios de referencia; {s.archivedEvidence.sourceCount} fechas con recibo. Lectura al {time(s.archivedEvidence.asOf)} PR.</p><p className="mt-2">El detalle de cada pronóstico identifica operador, sede y hora de captura. Una cuota archivada no acredita que hoy pueda ejecutarse ni que estuviera disponible al emitirse el modelo.</p>{s.archivedEvidence.status!=='AVAILABLE'&&<p role="alert" className="mt-2 text-amber-200">Cobertura {s.archivedEvidence.status==='UNAVAILABLE'?'no disponible':'parcial'} en esta ventana. Los precios ausentes no se sustituyen por cuotas anteriores.</p>}</section>}
  <aside role="status" className="rounded-xl border border-amber-400/30 p-5 text-sm leading-6 text-amber-200">Los modelos conservan su estado experimental. El modelo de pretemporada usa historial previo congelado: no incorpora lesiones, quintetos ni forma reciente del día. Roster, transferencias y cambios de entrenador sin verificar; probabilidades e intervalos sin calibración confirmada. La vigencia de las cuotas, el edge, el ROI y las recomendaciones oficiales no están certificados. El historial retrospectivo no aporta al accuracy prospectivo.</aside>
  <section aria-label="Métricas del modelo" className="rounded-xl border border-slate-700 bg-slate-900 p-5"><h2 className="break-all text-xl font-bold">{m.id}</h2><dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">{[['Accuracy W/L',pct(m.accuracy)],['Pronósticos',m.forecasts],['Abstenciones',m.abstentions],['Liquidados',m.settled],['Ganadas',m.wins],['Perdidas',m.losses??m.winnerDenominator-m.wins],['En revisión',m.review??0]].map(([k,v])=><div key={k}><dt className="text-xs text-slate-400">{k}</dt><dd className="mt-2 text-2xl font-bold">{v}</dd></div>)}</dl><p className="mt-4 text-sm text-slate-400">{model==='NCAAB_PRESEASON_V1'?'Pretemporada basada en historial previo congelado. Selecciones nuevas antes del inicio; resultados finales y revisiones se guardan por separado.':'Modelo de temporada: necesita 5 partidos previos distintos de ambos equipos en la temporada actual. En calentamiento; cero pronósticos publicados.'}</p></section>
  </details>
 </div>;
}

