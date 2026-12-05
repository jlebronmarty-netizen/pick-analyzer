'use client';
import {usePathname,useRouter,useSearchParams} from 'next/navigation';
import {FilterGroup,SheetCard} from './presentation';
import {useJornada,JornadaControls} from './jornada';
import {eligible} from '@/lib/cheat-sheets/jornada.mjs';
import {matchIndex} from '@/lib/cheat-sheets/coincidencias.mjs';
import {RivalEvidence} from './market-evidence';
import s from './sheet.module.css';
export function MatchNav({mode='sheet'}){
 const router=useRouter(),path=usePathname(),params=useSearchParams();
 return <div className={s.controls}><FilterGroup label="Categoría" options={{sheet:'Cheat Sheets',players:'% de coincidencia Jugadores',matches:'% de coincidencias mercados'}} value={mode} onChange={v=>{const q=new URLSearchParams(params.toString());if(v==='sheet')q.delete('category');else q.set('category',v);router.push(path+'?'+q,{scroll:false});}}/></div>;
}
export default function Matches({sport,mode,date,cutoff,frozen,games,rows,coverage,renderDetails}){
 const state=useJornada(date,cutoff,[...games.map(g=>g.time??g.scheduledAt),...rows.map(r=>r.expires)].filter(Boolean),frozen);
 const ranked=rows.filter(r=>eligible(r.fixture,state.now)&&state.visible(r.fixture)&&(!r.expires||Date.parse(r.expires)>state.now)).sort((a,b)=>matchIndex(b.parts)-matchIndex(a.parts)||b.parts[1].n-a.parts[1].n||a.key.localeCompare(b.key));
 const seen=new Set(),top=ranked.filter(r=>{if(seen.has(r.key))return false;seen.add(r.key);return true;}).slice(0,20);
 return <main className={s.sheet}><JornadaControls state={state} games={games}/><header className={s.hero}><p>{sport} · {date}</p><h1>Coincidencias de {mode==='players'?'jugadores':'mercados'}</h1></header><MatchNav mode={mode}/><h2>Top 20 de la jornada</h2><p>{coverage}</p><p>Índice descriptivo: promedio de los porcentajes indicados en «Por qué». Cada componente del índice pesa igual y uno sin muestra elegible aporta cero. El historial adicional de cada tarjeta es descriptivo y no modifica el índice.</p>
 {!top.length&&<p>Sin referencias prepartido con muestra suficiente en este corte y estado.</p>}
 <div className={s.grid}>{top.map((r,i)=><SheetCard key={r.key}><header>#{i+1} · {r.fixture.awayName??r.fixture.away} @ {r.fixture.homeName??r.fixture.home}</header><h2>{r.title}</h2><div className={s.score}><b>{matchIndex(r.parts).toFixed(1)} %</b><span>{r.context}</span></div><p><strong>Por qué</strong> · {r.parts.map(p=>p.label+' '+(p.n?p.hits+'/'+p.n+' ('+(100*p.hits/p.n).toFixed(0)+' %)':(p.note??'sin muestra'))).join(' · ')}</p>{r.rival&&<RivalEvidence rows={r.rival} note="Apariciones individuales archivadas de esta temporada; los resultados de equipos no acreditan participación."/>}{renderDetails?.(r,state.now)}{r.conditions&&<details><summary>Condiciones del partido</summary>{r.conditions.map(c=><p key={c.label}>{c.label} · {c.ok==null?'Sin evidencia':c.ok?'Cumple':'No cumple'}</p>)}</details>}</SheetCard>)}</div></main>;
}