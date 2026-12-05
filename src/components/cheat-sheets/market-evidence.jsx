import s from './sheet.module.css';
export function rateText(stats) {
 if(!stats)return "Sin muestra";
 const n=stats.n,hits=stats.hits??stats.wins??0;
 if(!n)return stats.ties?"Sin decisiones · "+stats.ties+" iguales":"Sin muestra";
 return Math.round(100*hits/n)+"% ("+hits+"/"+n+")"+(stats.incomplete?" · parcial":"");
}
export function RivalEvidence({rows,note}) {
 if(!rows?.length)return null;
 return <section className={s.analysis}><h3>Historial contra el rival</h3>
 <div style={{overflowX:"auto"}}><table><thead><tr><th>Ventana</th><th>Cumplimiento</th><th>Lectura</th></tr></thead>
 <tbody>{rows.map(({label,stats},i)=><tr key={i}><th scope="row">{label}</th><td>{rateText(stats)}</td><td>{!stats?.n?"Sin muestra comparable":stats.incomplete?"Archivo parcial":stats.n<5?"Muestra pequeña":"Muestra observada"}{stats?.ties>0?" · "+stats.ties+" iguales a la línea":""}</td></tr>)}</tbody></table></div>{note&&<small>{note}</small>}</section>;
}
