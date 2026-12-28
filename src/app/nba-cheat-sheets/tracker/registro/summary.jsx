import styles from './summary.module.css';
export default function Summary({row}){
 if(!row)return null;
 const format=n=>Number(n).toLocaleString('en-US');
 const metrics=[
  ['Contratos',row.contracts],['Pendientes',row.pending],
  ['Decididos (W + L)',row.decided],['DNP',row.dnp]
 ];
 return <section className={styles.panel} aria-labelledby="cohort-summary">
  <h2 id="cohort-summary">Resumen del Top 10</h2>
  <p>Incluye las posiciones 1 a 10 de la estrategia y los filtros seleccionados.</p>
  <dl>{metrics.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{format(value)}</dd></div>)}</dl>
  <p>{row.decided===0?'Todavía no hay victorias ni derrotas para calcular accuracy.':`Récord: ${format(row.wins)} victorias y ${format(row.losses)} derrotas.`} {row.pushes>0||row.voids>0?`Empates: ${format(row.pushes)} · Anulaciones: ${format(row.voids)}.`:null}</p>
 </section>;
}
