'use client';
import {useState} from 'react';
import {useJornada,JornadaControls,ContextLink} from '@/components/cheat-sheets/jornada';
import {eligible} from '@/lib/cheat-sheets/jornada.mjs';
import {SheetCard} from '@/components/cheat-sheets/presentation';
import {RivalEvidence} from '@/components/cheat-sheets/market-evidence';
import Rival from '../rival';
import styles from '@/components/cheat-sheets/sheet.module.css';
import {marketLabels} from '@/lib/nba/sheet-lab/rank.mjs';

const labels=['Contra el rival','Contra el rival esta temporada','Últimas 10 apariciones','Con él como defensor principal','Durante su marcaje'];
const frequency=s=>s.n?(100*s.hits/s.n).toFixed(1)+'% · '+s.hits+'/'+s.n:'Sin evidencia';
function explanation(row){
 const [rival,,recent,principal,direct]=row.samples;
 const opponent=row.context.find(t=>t.team!==row.team)?.team;
 const against=opponent?'ante '+opponent:'ante el rival';
 const count=s=>s.hits+' de '+s.n;
 const parts=[rival.n?'Cumplió esta línea en '+count(rival)+' partidos '+against+'.':'Falta historial comparable '+against+'.'];
 if(recent.n)parts.push('En sus apariciones recientes la cumplió en '+count(recent)+'.');
 if(row.def&&principal.n)parts.push('Con '+row.def+' como defensor principal, la cumplió en '+count(principal)+' partidos completos.');
 if(row.def&&direct.n)parts.push('Al contar solo la producción durante su marcaje, la cumplió en '+count(direct)+'.');
 if(row.absent&&row.absence.n>=2)parts.push('Sin '+row.absent+', la cumplió en '+count(row.absence)+'.');
 return parts.join(' ');
}
export default function Cards({rows,fixtures,day,asOf,frozen}){
 const state=useJornada(day,asOf,[...fixtures.map(g=>g.start),...rows.map(r=>r.expires)],frozen);
 const games=new Map(fixtures.map(g=>[g.id,g])),counts=new Map();
 const visible=rows.filter(r=>eligible(games.get(String(r.gameId)),state.now,r.expires)&&state.visible(games.get(String(r.gameId))));
 const [selected,setSelected]=useState('');
 const options=fixtures.filter(g=>state.visible(g));
 const gameId=options.some(g=>String(g.id)===selected)?selected:'';
 const totals=new Map();
 for(const row of visible){
  const id=String(row.gameId);
  totals.set(id,(totals.get(id)??0)+1);
 }
 const ranked=visible.map((r,i)=>{const rank=(counts.get(r.market)??0)+1;counts.set(r.market,rank);return {...r,rank,global:i+1};});
 const filtered=gameId?ranked.filter(r=>String(r.gameId)===gameId):ranked;
 const top=filtered.slice(0,20);
 return <main className={styles.sheet}><ContextLink href="/nba-cheat-sheets">← NBA Cheat Sheets</ContextLink>
 <header className={styles.hero}><p>NBA · {day}</p><h1>% de coincidencia Jugadores</h1></header>
 <JornadaControls state={state} games={fixtures} list/>
 <nav className={styles.controls} aria-label="Categoría"><ContextLink href="/nba-cheat-sheets?category=props">Player Props</ContextLink><ContextLink href="/nba-cheat-sheets?category=teams">Mercados de equipos</ContextLink><ContextLink href="/nba-cheat-sheets?category=matches">% de coincidencias mercados</ContextLink></nav>
 <label>Partido <select value={gameId} onChange={event=>setSelected(event.target.value)}>
  <option value="">Todos ({visible.length} elegibles)</option>
  {options.map(g=><option key={g.id} value={String(g.id)}>{g.name} ({totals.get(String(g.id))??0} elegibles)</option>)}
 </select></label>
 <p>{top.length} jugadas de {filtered.length} elegibles · Partido completo · FanDuel</p>
 <p>El porcentaje resume cinco historiales y las condiciones de hoy con igual peso. Cada historial sin evidencia aporta cero. Las muestras pueden coincidir. La probabilidad de ganar requiere una estimación independiente.</p>
 <div className={styles.grid}>{top.map((r,i)=><SheetCard key={r.id}><header>{gameId&&<>#{i+1} del partido · </>}#{r.global} global · #{r.rank} en {marketLabels[r.market]} · {r.game}</header>
 <h2>{r.player} · {r.team}</h2><p className={styles.line}>{r.side==='yes'?r.line+'+':(r.side==='under'?'Menos de ':'Más de ')+r.line} {marketLabels[r.market]} · {r.odds>0?'+':''}{r.odds}</p>
 <div className={styles.score}><b>{r.score.toFixed(1)}%</b> coincidencia</div>
 <p>{r.label} · Cumple favorable {r.label==='Favorables'?'100%':'0%'} · Cobertura {r.coverage}/5</p>
 <section><h3>Por qué</h3><p>{explanation(r)}</p></section>
 <p>Defensor estimado · {r.def??'Sin evidencia'}</p>
 <dl>{r.samples.map((s,i)=><div key={i}><dt>{labels[i]}</dt><dd>{frequency(s)}</dd></div>)}</dl>
 <RivalEvidence rows={r.h2hWindows} note="Apariciones verificadas en el archivo de coincidencias. Las tarjetas principales pueden aplicar filtros de participación y cobertura distintos; este detalle no cambia el índice."/>
 {['points','rebounds','assists','threes'].includes(r.market)&&r.playerId!=null&&<Rival row={{gameId:r.gameId,playerId:r.playerId,name:r.player,market:r.market,line:r.line,side:r.side,threshold:r.side==='yes'?r.line:null}} asOf={asOf}/>}
 <p>{r.status} · {r.origin}</p>{r.absent&&<p>Sin {r.absent} · {frequency(r.absence)}</p>}
 {r.context.map(t=><p key={t.team}>{t.team} · Bajas de rotación: {t.outs.join(', ')||(t.report?'ninguna identificada con ≥18 min':'sin reporte')} · Descanso: {t.rest==null?'sin evidencia':t.rest+' día(s)'}</p>)}
 <small>Cuota archivada {new Date(r.captured).toLocaleString('es-PR',{timeZone:'America/Puerto_Rico'})} PR</small></SheetCard>)}</div>
 {!top.length&&<p>Sin jugadas prepartido vigentes con historial verificable para este corte.</p>}</main>;
}
