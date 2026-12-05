import Link from 'next/link';
import {headers} from 'next/headers';
import {notFound,redirect} from 'next/navigation';
import {privateSheetUrl} from '@/lib/cheat-sheets/jornada.mjs';
import {nbaManualAccess} from '@/lib/nba/manual-access.mjs';
import {sorts,marketLabels} from '@/lib/nba/sheet-lab/rank.mjs';
import {oddsBands} from '@/lib/nba/cheat-ranking.mjs';
import {describe} from '@/lib/nba/sheet-lab/statistical-report.mjs';
import {markets as teamMarkets,periods as teamPeriods} from '@/lib/nba/team-sheets/analysis.mjs';
import {observations} from './source';
import styles from '@/components/cheat-sheets/sheet.module.css';
import filters from '../analisis/lab.module.css';
export const dynamic='force-dynamic';
const ranks=['Top 1','Top 3','Top 5','Top 7','Top 10',...Array.from({length:10},(_,i)=>'Posición '+(i+1))];
const options={method:['Metodología',{...sorts,projection_five:'Proyección L5',projection_ten:'Proyección L10'}],
 scope:['Ranking original',{general:'General',...marketLabels}],band:['Cuotas',oddsBands],grain:['Ventana',{all:'Acumulada',day:'Diaria',week:'Semanal',month:'Mensual'}],
 market:['Mercado',{'':'Todos',...marketLabels}],period:['Período',{'':'Todos',FT:'Partido completo',Q1:'Primer cuarto'}],side:['Lado',{'':'Ambos',over:'Over',under:'Under'}],
 scenario:['Escenario',{FINAL_CON_OT:'Con prórroga',SIN_OT:'Sin prórroga'}],rank:['Serie de evolución',Object.fromEntries(ranks.map(r=>[r,r]))]};
const fmt=(v,p=false)=>v==null?'—':(v*(p?100:1)).toLocaleString('es-PR',{maximumFractionDigits:2})+(p?' %':'');
function Curve({series,metric,label}){
 const points=series.filter(r=>r[metric]!=null);
 if(!points.length)return null;
 const vs=points.map(r=>r[metric]),lo=Math.min(0,...vs),hi=Math.max(0,...vs);
 const x=i=>10+300*i/Math.max(1,points.length-1),y=v=>8+64*(hi-v)/(hi-lo||1);
 return <figure><figcaption>{label} · {fmt(vs.at(-1),metric==='roi')}</figcaption><svg role="img" aria-label={label} viewBox="0 0 320 85" width="100%" style={{maxWidth:560}}><line x1="8" x2="312" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".3"/><polyline points={vs.map((v,i)=>x(i)+','+y(v)).join(' ')} fill="none" stroke="#65c998" strokeWidth="3"/>{points.map((p,i)=><circle key={p.day} cx={x(i)} cy={y(p[metric])} r="3" fill="#65c998"><title>{p.day} · {fmt(p[metric],metric==='roi')}</title></circle>)}</svg><small>{points[0].day} — {points.at(-1).day}</small></figure>;
}
export default async function Page({searchParams}){
 const h=await headers(),host=h.get('host'),raw=await searchParams;
 const target=privateSheetUrl('nba',host,raw,process.env,'/tracker');if(target)redirect(target);
 if(nbaManualAccess(new Request('https://'+host+'/nba-cheat-sheets/tracker',{headers:h})))notFound();
 const category=raw.category==='teams'?'teams':'props';
 const controls=category==='teams'?{...options,scope:['Ranking por mercado',teamMarkets],market:['Mercado',{'':'Del ranking'}],period:['Período',teamPeriods],side:['Lado',{'':'Todos',home:'Local',away:'Visitante',over:'Over',under:'Under'}]}:options;
 const q=Object.fromEntries(Object.entries(controls).map(([k,[,choices]])=>[k,Object.hasOwn(choices,raw[k])?raw[k]:k==='rank'?'Top 10':Object.keys(choices)[0]]));
 q.category=category;
 q.tab=raw.tab==='certificada'?'certificada':'experimental';
 const date=/^\d{4}-\d{2}-\d{2}$/.test(raw.date??'')&&Number.isFinite(Date.parse(raw.date+'T12:00Z'))?raw.date:new Intl.DateTimeFormat('en-CA',{timeZone:'America/Puerto_Rico'}).format(new Date());
 const {rows,source}=await observations(q,date).catch(()=>({rows:[],source:'Error de lectura del archivo. Cobertura desconocida.'}));
 const selected=r=>ranks.map(label=>{const n=Number(label.split(' ')[1]);return {label,...describe(r.filter(e=>label.startsWith('Top')?e.position<=n:e.position===n))}});
 const results=selected(rows),a=results.find(r=>r.label===q.rank);
 return <main className={styles.sheet}><Link href="/nba-cheat-sheets">← NBA Cheat Sheets</Link>
 <header className={styles.hero}><p>NBA / {category==='teams'?'Mercados de equipos':'Player Props'}</p><h1>Tracker</h1></header>
 <nav className={styles.controls} aria-label="Categoría"><Link href="?category=props">Player Props</Link><Link href="?category=teams">Mercados de equipos</Link></nav>
 <nav className={styles.controls} aria-label="Evaluación">{[['experimental','Evaluación experimental'],['certificada','Evaluación contractual certificada']].map(([tab,label])=><Link key={tab} aria-current={q.tab===tab?'page':undefined} href={'?'+new URLSearchParams({...q,date,tab})}>{q.tab===tab?<strong>{label}</strong>:label}</Link>)}</nav>
 <p>{q.tab==='experimental'?'Política estadística V1 · Cuotas y resultados hipotéticos. Las liquidaciones certificadas de FanDuel Puerto Rico se consultan por separado.':'La certificación regional está pendiente en el PR #419. Las inscripciones conservan su estado pendiente de certificación.'}</p>
 <p>{source}</p><form className={styles.controls+' '+filters.filters}><input type="hidden" name="category" value={category}/><input type="hidden" name="tab" value={q.tab}/>{Object.entries(controls).filter(([k])=>q.tab==='experimental'||k!=='scenario').map(([k,[label,choices]])=><label key={k}>{label}<select name={k} defaultValue={q[k]}>{Object.entries(choices).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>)}<label>Jornada PR<input name="date" type="date" defaultValue={date}/></label><button>Ver resultados</button></form>
 {rows.length?<><h2>{a.label} · {options.method[1][q.method]}</h2><p>{a.unique} contratos únicos · {a.entries} inscripciones · cobertura {fmt(a.coverage,true)} · {a.decided} decisiones</p>
 <p>{a.games} partidos · mayor concentración {fmt(a.gameShare,true)}. {category==='props'&&<>{a.players} jugadores · mayor concentración {fmt(a.playerShare,true)}.</>}</p>
 <p>{a.accuracyCI?'Intervalo aproximado del 95 % para accuracy '+a.accuracyCI.map(v=>fmt(v,true)).join(' a '):'Muestra insuficiente para un intervalo de accuracy por partido y jugador.'} {a.roiCI?'Intervalo de ROI '+a.roiCI.map(v=>fmt(v,true)).join(' a '):'ROI sin intervalo estimable.'}</p>
 <Curve series={a.series} metric="net" label="Unidades netas acumuladas"/><Curve series={a.series} metric="roi" label="ROI acumulado"/>
 <div className={styles.grid}>{results.map(r=><article key={r.label} className={styles.card}><header>{r.label}</header><div className={styles.score}><b>{fmt(r.accuracy,true)}</b><span>Accuracy<small>{r.wins} aciertos · {r.losses} fallos</small></span></div><div className={styles.stats}><div><small>ROI</small>{fmt(r.roi,true)}</div><div><small>Neto</small>{fmt(r.net)} u</div><div><small>Liquidadas</small>{r.stake} u</div></div><div className={styles.footer}>Ganadas {fmt(r.won)} u · Perdidas {fmt(r.lost)} u</div><details><summary>Muestra y cobertura</summary><p>{r.entries} inscripciones · {r.unique} contratos · {fmt(r.coverage,true)} evaluado</p><p>{r.pending} pendientes · {r.push} pushes · {r.dnp} DNP · {r.void} anulaciones</p></details></article>)}</div></>:<p className={styles.empty}>Sin observaciones disponibles para estos filtros.</p>}
 <p className={styles.note}>La posición corresponde al primer ingreso. Los Tops se solapan. Cada vista usa una metodología, ranking de origen y banda. Las semanas comienzan el lunes en Puerto Rico.</p>
 <Link href="/nba-cheat-sheets/tracker/registro">Registro original y comparación con Pick →</Link></main>;
}
