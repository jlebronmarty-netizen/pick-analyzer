// Isolated SQLite ledger for replay. Scope is regulation periods only.
import {DatabaseSync} from 'node:sqlite';
const periods=new Set(['q1','q2','q3','q4','h1','h2']);
const number=x=>typeof x==='number'&&Number.isFinite(x);
export function periodLedger(path){
 const db=new DatabaseSync(path);
 db.exec('CREATE TABLE IF NOT EXISTS originals(id TEXT PRIMARY KEY,payload TEXT NOT NULL);CREATE TABLE IF NOT EXISTS grades(id TEXT PRIMARY KEY REFERENCES originals(id),payload TEXT NOT NULL)');
 function once(table,id,record){
  const body=JSON.stringify(record);
  db.prepare('INSERT INTO '+table+' VALUES (?,?) ON CONFLICT(id) DO NOTHING').run(id,body);
  if(db.prepare('SELECT payload FROM '+table+' WHERE id=?').get(id).payload!==body)throw Error('CONFLICT');
 }
 function freeze(f){
  const times=[f.quoteAt,f.at,f.tip].map(Date.parse);
  if(!f.id||!f.game||!f.version||!f.book||!periods.has(f.period)||!times.every(Number.isFinite)||times[0]>times[1]||times[1]>=times[2]||!number(f.odds)||Math.abs(f.odds)<100||!number(f.projection))throw Error('INCOMPLETE_OR_LATE');
  const margin=['moneyline','spread'].includes(f.market);
  if(f.period==='h2'&&!['INCLUDE','EXCLUDE'].includes(f.overtime))throw Error('OVERTIME_RULE_REQUIRED');
  if(!(margin?['home','away']:['over','under']).includes(f.side)||!['moneyline','spread','total','team_total_home','team_total_away'].includes(f.market)||(f.market!=='moneyline'&&!number(f.line)))throw Error('INVALID_CONTRACT');
  once('originals',f.id,f);
 }
 function settle(id,result){
  const row=db.prepare('SELECT payload FROM originals WHERE id=?').get(id);
  if(!row)throw Error('MISSING_ORIGINAL');
  const f=JSON.parse(row.payload);
  if(result.game!==f.game||Date.parse(result.tip)!==Date.parse(f.tip)||!(Date.parse(result.at)>=Date.parse(f.tip)))throw Error('IDENTITY_OR_TIME');
  if(!result.source)throw Error('MISSING_SOURCE');
  if(result.status!=='FINAL')return 'PENDING';
  const q=result.regulation;
  if(!Array.isArray(q)||q.length!==4||!q.every(x=>Array.isArray(x)&&x.length===2&&x.every(n=>Number.isSafeInteger(n)&&n>=0)))return 'PENDING';
  const slice=f.period[0]==='q'?[q[Number(f.period[1])-1]]:f.period==='h1'?q.slice(0,2):q.slice(2);
  if(f.period==='h2'&&f.overtime==='INCLUDE'){
   if(!Array.isArray(result.ot)||!result.ot.every(x=>Array.isArray(x)&&x.length===2&&x.every(n=>Number.isSafeInteger(n)&&n>=0)))return 'PENDING';
   slice.push(...result.ot);
  }
  const [home,away]=slice.reduce(([h,a],x)=>[h+x[0],a+x[1]],[0,0]);
  const margin=(home-away)*(f.side==='away'?-1:1);
  const value=f.market==='moneyline'?margin:f.market==='spread'?margin+f.line:
   ((f.market==='total'?home+away:f.market==='team_total_home'?home:away)-f.line)*(f.side==='under'?-1:1);
  if(value===0&&f.market==='moneyline'&&f.tieRule!=='PUSH')return 'RULE_REQUIRED';
  const outcome=value>0?'WIN':value<0?'LOSS':'PUSH';
  once('grades',id,{game:f.game,source:result.source,period:f.period,home,away,outcome,units:value>0?(f.odds>0?f.odds/100:100/-f.odds):value<0?-1:0});
  return outcome;
 }
 return {freeze,settle,close:()=>db.close()};
}
