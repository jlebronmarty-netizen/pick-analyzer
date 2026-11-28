import past from './season-2025.json' with {type:'json'};
import {matchHoopsCapture} from '../decision-board-core.mjs';
import {boxTotals,historicalRow,validWindows} from './analysis.mjs';
const ms=Date.parse;
const dayIndex=t=>Math.floor((ms(t)-4*3600000)/86400000);
const closings=new Map();
async function originalLine(g,reader){
 const key=g.id+'|'+g.datetime+'|'+g.home_team.id+'|'+g.visitor_team.id;
 if(closings.has(key))return closings.get(key);
 const cut=new Date(ms(g.datetime)-1).toISOString();
 let receipt;
 try{receipt=await reader(g,cut);}catch{return null;}
 const quote=(market,side)=>{
  const opts=receipt.quotes.filter(q=>q.side===side&&q.market===market&&q.sportsbook==='FanDuel'&&q.phase==='PREGAME'&&
   q.period==='FULL_GAME_LABEL_OT_UNVERIFIED'&&q.contract===(market==='spread'?'SIGNED_HANDICAP':'STRICT_GREATER_THAN')&&Number.isFinite(q.line)&&
   ms(q.provider_updated_at)<=ms(q.source_received_at)&&ms(q.source_received_at)<ms(g.datetime)&&ms(g.datetime)-ms(q.provider_updated_at)<=3*3600000);
  return opts.length===1?opts[0]:null;
 };
 const spread=quote('spread','home'),total=quote('total','over');
 if(!spread&&!total)return null;
 const value=[spread?.line??null,total?.line??null,(spread??total).source_received_at];
 if(closings.size>=1000)closings.clear();
 closings.set(key,value);return value;
}
function roster(input,g,limit){
 const p=input.pregame.find(p=>p.game_ids?.includes(g.id)&&ms(p.captured_at)<=limit&&limit-ms(p.captured_at)<=3*3600000);
 if(!p)return {injuries:null,lineups:null};
 const ids=[g.home_team.id,g.visitor_team.id];
 const name=x=>x?.first_name&&x?.last_name?x.first_name+' '+x.last_name:'Jugador '+x?.id;
 return {injuries:Array.isArray(p.injuries?.data)&&p.coverage?.injuriesComplete?p.injuries.data.filter(x=>ids.includes(x.player?.team_id)&&(!x.game_id||x.game_id===g.id)).map(x=>({team:x.player.team_id,name:name(x.player),status:x.status})):null,
 lineups:Array.isArray(p.projected_lineups?.data)&&p.coverage?.projectedLineupsComplete?p.projected_lineups.data.filter(x=>x.game_id===g.id&&ids.includes(x.team_id)&&ms(x.updated_at)<=limit).map(x=>({team:x.team_id,status:x.status,players:(x.lineup??[]).map(p=>name(p.player))})):null};
}
export async function buildTeamSheets(input,board,readOriginal){
 const now=ms(input.asOf),raw=input.scheduleGames,archive=input.calendar.games;
 const boxMap=new Map();
 for(const c of input.contexts)if(ms(c.player_stats_captured_at)<=now)boxMap.set(c.provider_game_id,boxMap.has(c.provider_game_id)?null:c);
 const records=archive.filter(r=>ms(r.capturedAt)<=now&&ms(r.game.datetime)<ms(r.capturedAt)&&r.game.status_state==='final').map(r=>{
  const box=boxMap.get(r.game.id);
  const row=historicalRow(r.game,box?boxTotals(r.game,box):null,null);
  return row?{...row,evidence:r.capturedAt,boxAt:box?.player_stats_captured_at,raw:r.game}:null;
 }).filter(Boolean).sort((a,b)=>ms(b.start)-ms(a.start));
 const hoop=input.hoopsCapture?.normalized??{},mapped=matchHoopsCapture(raw,hoop).mapped;
 const quotesById=new Map([...input.goatMainQuotes,...(hoop.quotes??[]).filter(q=>mapped.has(String(q.provider_game_id)))].map(q=>[q.quote_id,q]));
 const names=Object.fromEntries(archive.flatMap(({game:g})=>[g.home_team,g.visitor_team].filter(Boolean).map(t=>[t.id,t.abbreviation])));
 const fixtures=raw.map(g=>{
  const limit=Math.min(now,ms(g.datetime)-1),home=g.home_team.id,away=g.visitor_team.id;
  const same=r=>[r.home,r.away].some(t=>t===home||t===away);
  const hist=records.filter(r=>r.season===g.season&&Boolean(r.postseason)===Boolean(g.postseason)&&ms(r.start)<limit&&ms(r.evidence)<=limit&&same(r)).map(r=>({...r,box:ms(r.boxAt)<=limit?r.box:null}));
  const teams=[home,away],rest=Object.fromEntries(teams.map(id=>{const last=hist.find(r=>r.home===id||r.away===id);return [id,last?Math.max(0,dayIndex(g.datetime)-dayIndex(last.start)-1):null];}));
  const previous=ms(past.availableFrom)<=limit?past.games.filter(r=>teams.includes(r[2])&&teams.includes(r[3])).map(([id,start,h,a,postseason,hp,ap,original])=>({id,start,home:h,away:a,postseason,h:hp,a:ap,season:past.season,original})).sort((a,b)=>ms(b.start)-ms(a.start)):[];
  const quotes=[];
  for(const r of [...board.rows.ml,...board.rows.spread,...board.rows.total,...board.rows.periods]){
   if(r.gameId!==g.id)continue;
   const q=quotesById.get(r.quoteId),quality=r.dataQuality;
   if(!q||r.quoteFreshness!=='RECENT'||!(ms(quality?.expiresAt)>now)||quality.issues.some(x=>!['OVERTIME_RULE_UNVERIFIED'].includes(x.reason)&&!['INCOMPLETE_HISTORY','INSUFFICIENT_SAMPLE','SOURCE_UNAVAILABLE','PARTIAL'].includes(x.status)))continue;
   if(q.provider==='hoopsapi'&&mapped.get(String(q.provider_game_id))?.id!==g.id)continue;
   quotes.push({id:q.quote_id,gameId:g.id,market:r.market,period:r.period,side:q.side,line:r.line,odds:r.odds,decimal:q.decimal_odds??null,source:r.source,
    book:quality.book,expires:quality.expiresAt,captured:r.capturedAt,updated:q.provider_updated_at,ot:q.overtime_rule??'NOT_VERIFIED'});
  }
  const audit=board.historyEvidence[[g.id,'teams','all'].join('|')];
  const valid=validWindows(audit)&&teams.every((id,i)=>hist.filter(r=>[r.home,r.away].includes(id)).slice(0,10).map(r=>r.id).join()===audit[i?'away':'home'].included.map(x=>x.id).join());
  return {id:g.id,names,start:g.datetime,state:g.postponed?'postponed':g.status_state,home,away,homeName:g.home_team.full_name,awayName:g.visitor_team.full_name,
   rest,valid,history:hist,previous,quotes,availability:roster(input,g,limit)};
 });
 const needed=new Map();
 for(const f of fixtures)for(const id of [f.home,f.away])for(const r of f.history.filter(g=>[g.home,g.away].includes(id)).slice(0,10))needed.set(r.id,r.raw);
 const originals=new Map(),games=[...needed.values()];
 for(let i=0;i<games.length;i+=8)await Promise.all(games.slice(i,i+8).map(async g=>originals.set(g.id,await originalLine(g,readOriginal))));
 for(const f of fixtures)f.history=f.history.map(({raw,boxAt,evidence,...r})=>({...r,original:originals.get(r.id)??null}));
 return fixtures;
}
