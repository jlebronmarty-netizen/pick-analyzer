'use client';
import {useJornada,JornadaControls,ContextLink} from '@/components/cheat-sheets/jornada';
import {eligible} from '@/lib/cheat-sheets/jornada.mjs';
import {SheetCard} from '@/components/cheat-sheets/presentation';
import styles from '@/components/cheat-sheets/sheet.module.css';
import {marketLabels} from '@/lib/nba/sheet-lab/rank.mjs';

const labels=['Contra el rival','Contra el rival esta temporada','Últimas 10 apariciones','Con él como defensor principal','Durante su marcaje'];
const frequency=s=>s.n?(100*s.hits/s.n).toFixed(1)+'% · '+s.hits+'/'+s.n:'Sin evidencia';
export default function Cards({rows,fixtures,day,asOf,frozen}){
 const state=useJornada(day,asOf,[...fixtures.map(g=>g.start),...rows.map(r=>r.expires)],frozen);
 const games=new Map(fixtures.map(g=>[g.id,g])),counts=new Map();
 const visible=rows.filter(r=>eligible(games.get(String(r.gameId)),state.now,r.expires)&&state.visible(games.get(String(r.gameId))));
 const top=visible.map((r,i)=>{const rank=(counts.get(r.market)??0)+1;counts.set(r.market,rank);return {...r,rank,global:i+1};}).slice(0,20);
 return <main className={styles.sheet}><ContextLink href="/nba-cheat-sheets">← NBA Cheat Sheets</ContextLink>
 <header className={styles.hero}><p>NBA · {day}</p><h1>% de coincidencia Jugadores</h1></header>
 <JornadaControls state={state} games={fixtures} list/>
 <p>{top.length} jugadas de {visible.length} elegibles · Partido completo · FanDuel</p>
 <p>El porcentaje resume cinco historiales y las condiciones de hoy con igual peso. Cada historial sin evidencia aporta cero. Las muestras pueden coincidir. La probabilidad de ganar requiere una estimación independiente.</p>
 <div className={styles.grid}>{top.map(r=><SheetCard key={r.id}><header>#{r.global} global · #{r.rank} en {marketLabels[r.market]} · {r.game}</header>
 <h2>{r.player} · {r.team}</h2><p className={styles.line}>{r.side==='yes'?r.line+'+':(r.side==='under'?'Menos de ':'Más de ')+r.line} {marketLabels[r.market]} · {r.odds>0?'+':''}{r.odds}</p>
 <div className={styles.score}><b>{r.score.toFixed(1)}%</b> coincidencia</div>
 <p>{r.label} · Cumple favorable {r.label==='Favorables'?'100%':'0%'} · Cobertura {r.coverage}/5</p>
 <p>Defensor estimado · {r.def??'Sin evidencia'}</p>
 <dl>{r.samples.map((s,i)=><div key={i}><dt>{labels[i]}</dt><dd>{frequency(s)}</dd></div>)}</dl>
 <p>{r.status} · {r.origin}</p>{r.absent&&<p>Sin {r.absent} · {frequency(r.absence)}</p>}
 {r.context.map(t=><p key={t.team}>{t.team} · Bajas de rotación: {t.outs.join(', ')||(t.report?'ninguna identificada con ≥18 min':'sin reporte')} · Descanso: {t.rest==null?'sin evidencia':t.rest+' día(s)'}</p>)}
 <small>Cuota archivada {new Date(r.captured).toLocaleString('es-PR',{timeZone:'America/Puerto_Rico'})} PR</small></SheetCard>)}</div>
 {!top.length&&<p>Sin jugadas prepartido vigentes con historial verificable para este corte.</p>}</main>;
}
