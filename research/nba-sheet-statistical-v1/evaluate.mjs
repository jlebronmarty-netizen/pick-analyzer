import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {evaluate,summarize} from '../../src/lib/nba/sheet-lab/statistical-v1.mjs';
export {evaluate,summarize,observation,unitResult} from '../../src/lib/nba/sheet-lab/statistical-v1.mjs';
function groups(rows,fields){
 const buckets=new Map();
 for(const row of rows){
  const k=JSON.stringify(fields.map(f=>row[f]));
  if(!buckets.has(k))buckets.set(k,[]);
  buckets.get(k).push(row);
 }
 return [...buckets.entries()].map(([k,items])=>[Object.fromEntries(fields.map((f,i)=>[f,JSON.parse(k)[i]])),items]);
}
export function reports(rows){
 const ranked=[],headline=[];
 for(const [strategy,items] of groups(rows,['scenario','methodology','scope','band'])){
  const subsets=[[{market:'TODOS',period:'TODOS'},items],...groups(items,['market','period'])];
  for(const [selection,members] of subsets){
   const summary=(type,rank_n,subset)=>ranked.push({...strategy,...selection,type,rank_n,...summarize(subset)});
   for(let n=1;n<=10;n++)summary('posicion',n,members.filter(r=>r.position===n));
   for(const n of [1,3,5,7,10])summary('top',n,members.filter(r=>r.position<=n));
  }
 }
 for(const [family,members] of groups(rows.filter(r=>r.scope===r.market&&r.band===-250),['scenario','methodology'])){
  headline.push({...family,...summarize(members)});
 }
 return {ranked,headline};
}
function csv(rows){
 const keys=Object.keys(rows[0]);
 const esc=v=>v==null?'':'"'+String(v).replaceAll('"','""')+'"';
 return [keys.join(','),...rows.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\n')+'\n';
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [file,dest]=process.argv.slice(2);
 const inputs=JSON.parse(gunzipSync(readFileSync(file)));
 const rows=evaluate(inputs);
 const {ranked,headline}=reports(rows);
 mkdirSync(dest,{recursive:true});
 for(const [name,data] of Object.entries({inscripciones:rows,clasificaciones:ranked,resumen:headline})){
  writeFileSync(join(dest,name+'.csv'),csv(data));
 }
 console.log(JSON.stringify(headline.filter(r=>r.scenario==='FINAL_CON_OT')));
}
