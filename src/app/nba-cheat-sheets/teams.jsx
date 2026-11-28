'use client';
import {useState} from 'react';
import Link from 'next/link';
import {FilterGroup,SheetCard} from '@/components/cheat-sheets/presentation';
import styles from '@/components/cheat-sheets/sheet.module.css';
import {oddsBands} from '@/lib/nba/cheat-ranking.mjs';
import {markets,periods,methods,assess,score,valueOf,reference,original,ranking,summarizeTeam} from '@/lib/nba/team-sheets/analysis.mjs';
const fmt=v=>v==null?'—':Number(v).toLocaleString('es-PR',{maximumFractionDigits:2});
const wlabels={5:'L5',10:'L10',h5:'H2H 5',h10:'H2H 10',prior5:'H2H anterior 5',prior10:'H2H anterior 10'};
const labels={reb:'Rebotes',ast:'Asistencias',stl:'Robos',blk:'Bloqueos',turnover:'Pérdidas',fg:'FG %',three:'3P %',ft:'FT %',off:'Rating ofensivo estimado',def:'Rating defensivo estimado',net:'Net Rating estimado',pace:'Pace estimado'};
const grade={win:'Cumplió',loss:'Falló',push:'Empate'};
const local=v=>new Date(v).toLocaleString('es-PR',{timeZone:'America/Puerto_Rico',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
const selection=(q,f)=>q.side==='home'?f.homeName:q.side==='away'?f.awayName:q.side==='over'?'Más de':'Menos de';
function Compare({f,win,p,market,names}){
 const [chosen,select]=useState(''),meeting=g=>[g.home,g.away].includes(f.home)&&[g.home,g.away].includes(f.away);
 const source=win.startsWith('prior')?f.previous:f.history,limit=Number(win.replace(/\D/g,'')),h2h=isNaN(Number(win));
 const mem=id=>source.filter(g=>(!h2h||meeting(g))&&[g.home,g.away].includes(id)).slice(0,limit);
 const [left,right]=[f.away,f.home].map(id=>summarizeTeam(mem(id),id,p));
 const render=(title,a,b)=><tr key={title}><th scope="row">{title}</th><td>{a}</td><td>{b}</td></tr>;
 const choices=f.quotes.filter(q=>q.market===market&&q.period===p);
 const q=choices.find(x=>x.id===chosen)??choices[0];
 const record=(id,venue)=>{const gs=f.history.filter(g=>venue==='home'?g.home===id:venue==='away'?g.away===id:[g.home,g.away].includes(id));const r=summarizeTeam(gs,id);return r.w+'–'+r.l+' ('+gs.length+')';};
 return <SheetCard><header>{local(f.start)} PR</header><h2>{f.awayName} @ {f.homeName}</h2><p>{wlabels[win]} · {periods[p]} · {win.startsWith('prior')?'2025–26':'temporada del partido'}</p>
 <div style={{overflowX:'auto'}}><table><thead><tr><th>Comparativa</th><th>{f.awayName}</th><th>{f.homeName}</th></tr></thead><tbody>
 {render('Partidos observados',left.n,right.n)}{render('Puntos a favor',fmt(left.pf),fmt(right.pf))}{render('Puntos permitidos',fmt(left.pa),fmt(right.pa))}{render('Diferencial',fmt(left.diff),fmt(right.diff))}
 {['all','home','away'].map((s,i)=>render(['Récord observado','Como local','Como visitante'][i],record(f.away,s),record(f.home,s)))}
 {render('Días libres antes del partido',fmt(f.rest[f.away]),fmt(f.rest[f.home]))}</tbody></table></div>
 <details><summary>Estadísticas, disponibilidad e historial</summary>
 <p>0 días libres indica partidos en días consecutivos. Los récords corresponden a la temporada del encuentro.</p>
 <table><thead><tr><th>Por partido · muestra</th><th>Visitante</th><th>Local</th></tr></thead><tbody>{Object.entries(labels).map(([k,v])=>render(v,...[left,right].map(r=>fmt(r.values[k]?.[0])+' ('+(r.values[k]?.[1]??0)+')')))}</tbody></table>
 <p>Lesiones archivadas · {f.availability.injuries?.map(x=>x.name+' ('+x.status+')').join(', ')??'cobertura sin confirmar'}{f.availability.injuries?.length===0?'sin ausencias informadas en el corte':''}</p>
 <p>Alineaciones · {f.availability.lineups?.map(x=>x.status+' · '+x.players.join(', ')).join(' / ')||'sin alineación verificable'}</p>
 {choices.length>0&&<label>Línea de referencia <select value={q.id} onChange={e=>select(e.target.value)}>{choices.map(c=><option key={c.id} value={c.id}>{selection(c,f)} {fmt(c.line)} · {c.source}</option>)}</select></label>}
 {[f.away,f.home].map(id=><details key={id}><summary>{names[id]} · {mem(id).length} partidos</summary>{mem(id).map(g=>{
 const s=score(g,p),opp=g.home===id?g.away:g.home,arch=q&&original(g,id,q);
 return <p key={g.id}>{local(g.start)} PR · {names[opp]??('Equipo '+opp)} · {s[g.home===id?0:1]}–{s[g.home===id?1:0]}
 {q&&<> · Referencia actual para este equipo {grade[reference(valueOf(g,id,q),q)]}</>}{q&&['spread','total'].includes(q.market)&&<> · Línea original {arch?fmt(arch.line)+' · '+grade[arch.result]:'sin recibo comparable'}</>}</p>;
 })}</details>)}</details></SheetCard>;
}
export default function TeamSheet({fixtures,state,floor,setFloor}){
 const [market,m]=useState('moneyline'),[period,p]=useState('ft'),[method,s]=useState('rate'),[win,w]=useState('10');
 const visible=fixtures.filter(f=>state.visible({...f,state:f.state})),bands=floor==='both'?[-250,-650]:[Number(floor)];
 const names=Object.assign({},...fixtures.map(f=>({[f.home]:f.homeName,[f.away]:f.awayName})),...fixtures.map(f=>f.names));
 return <><div className={styles.controls}><FilterGroup label="Mercado" options={markets} value={market} onChange={m}/><FilterGroup label="Período" options={periods} value={period} onChange={p}/><FilterGroup label="Orden" options={methods} value={method} onChange={s}/><FilterGroup label="Rango de cuotas" options={{both:'Ambos rangos',...oddsBands}} value={floor} onChange={setFloor}/></div>
 {['upcoming','all'].includes(state.view)&&bands.map(b=>{const top=ranking(visible,market,period,method,b,state.now);
 return <section key={b}><h2>Top 10 · {markets[market]} · {oddsBands[b]}</h2>{!top.length?<p className={styles.empty}>Sin contratos vigentes con muestra comparable para este mercado, período y metodología.</p>:<div className={styles.grid}>{top.map(({f,q,a},i)=><SheetCard key={q.id}><header>#{i+1} · {f.awayName} @ {f.homeName}</header><h2>{selection(q,f)} {q.line!=null?fmt(q.line):''}</h2><div className={styles.score}><b>{q.odds>0?'+':''}{q.odds}</b><span>{markets[q.market]} · {periods[q.period]}<small>{q.book} · {q.source}{q.decimal?' · decimal original '+q.decimal:''}</small></span></div>
 <div className={styles.stats}><div><small>Frecuencia</small>{a.rate==null?'—':fmt(100*a.rate)+' %'}</div><div><small>Muestra</small>{a.n}</div><div><small>Proyección L10</small>{fmt(a.l10)}</div></div>
 <div className={styles.footer}>Captura {local(q.captured)} PR · Referencia prepartido</div><details><summary>Condiciones favorables</summary><p>{a.ev} criterios con evidencia · brecha {fmt(a.gap)} puntos</p>{Object.entries(a.conditions).map(([k,v])=><p key={k}>{k} · {v==null?'Sin evidencia':v?'Cumple':'No cumple'}</p>)}</details></SheetCard>)}</div>}</section>;})}
 <h2>Comparativas de equipos</h2><FilterGroup label="Historial" options={wlabels} value={win} onChange={w}/>
 <div className={styles.grid}>{visible.map(f=><Compare key={f.id} f={{...f,quotes:['upcoming','all'].includes(state.view)&&Date.parse(f.start)>state.now?f.quotes.filter(q=>Date.parse(q.expires)>state.now):[]}} win={win} p={period} market={market} names={names}/>)}</div>
 <p className={styles.note}>Las frecuencias usan la línea actual. El ATS y el Over/Under original requieren el recibo de aquel partido. La segunda mitad descriptiva comprende Q3 y Q4. La certificación regional sigue pendiente.</p>
 <Link href="/nba-cheat-sheets/tracker?category=teams">Seguimiento de mercados de equipos →</Link></>;
}
