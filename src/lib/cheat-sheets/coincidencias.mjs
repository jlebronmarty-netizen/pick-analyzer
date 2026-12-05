export function fraction(label,hits,n){return {label,hits,n};}
export function matchIndex(parts){
 return parts.length?100*parts.reduce((sum,p)=>sum+(p.n?p.hits/p.n:0),0)/parts.length:0;
}
// All windows refer to completed games recorded before the edition cutoff.
export function playerRows(fixture,team,recent,direct,thresholds){
 const rows=[];
 const roster=new Map((recent[0]??[]).map(p=>[p.id,p.name]));
 for(const [id,name] of roster)for(const [field,line,label] of thresholds){
  const parts=[['L5',recent.slice(0,5)],['L10',recent.slice(0,10)],['Contra el rival',direct.slice(0,10)]].map(([label,games])=>{
   const values=games.flatMap(game=>{const players=(game??[]).filter(p=>p.id===id);const v=players.length===1?players[0][field]:null;return Number.isInteger(v)&&v>=0?[v]:[];});
   return fraction(label,values.filter(v=>v>=line).length,values.length);
  });
  if(parts[1].n<5)continue;
  const directFive=direct.slice(0,5).flatMap(game=>{const found=(game??[]).filter(p=>p.id===id);const v=found.length===1?found[0][field]:null;return Number.isInteger(v)&&v>=0?[v]:[];});
  const h5={hits:directFive.filter(v=>v>=line).length,n:directFive.length};
  rows.push({fixture,key:[fixture.id??fixture.eventId,team,id,field,line].join('|'),title:name+' · '+line+'+ '+label,context:team+' · referencia estadística por aparición',parts,rival:[{label:'Temporada actual · apariciones',stats:parts[2]},{label:'Hasta 5 cruces archivados',stats:h5},{label:'Hasta 10 cruces archivados',stats:parts[2]}]});
 }
 return rows;
}
