import {latestUniqueQuotes} from './decision-board-core.mjs';
const fields={points:['pts'],rebounds:['reb'],assists:['ast'],threes:['fg3m'],points_rebounds:['pts','reb'],points_assists:['pts','ast'],rebounds_assists:['reb','ast'],points_rebounds_assists:['pts','reb','ast']};
const time=Date.parse;
const localDay=x=>Math.floor((time(x)-14400000)/86400000);
function group(rows,key){
 const map=new Map();
 for(const row of rows){const id=row[key]; if(!map.has(id))map.set(id,[]);map.get(id).push(row);}
 return map;
}
function sample(rows,stats,q){
 let n=0,hits=0;
 for(const r of rows){
  if(!stats.every(k=>Number.isInteger(r[k])&&r[k]>=0))continue;
  const v=stats.reduce((s,k)=>s+r[k],0);
  n++;if(q.side==='under'?v<q.line:q.side==='yes'?v>=q.line:v>q.line)hits++;
 }
 return {hits,n};
}
export function conditions(samples,conditional){
 const votes=samples.filter(([s,min])=>s.n>=min);
 if(conditional)return 'Condicionadas';
 if(votes.length<2)return 'Evidencia limitada';
 let pos=0,neg=0;
 for(const [s,,w] of votes){const rate=s.hits/s.n;if(rate>=0.6)pos+=w;if(rate<=0.4)neg+=w;}
 return pos>=3&&!neg?'Favorables':neg>=3&&!pos?'Desfavorables':'Mixtas';
}
export function score(samples,label){
 return 100*(samples.reduce((s,r)=>s+(r.n?r.hits/r.n:0),0)+Number(label==='Favorables'))/6;
}
async function pages(make){
 const rows=[];
 for(let i=0;;i+=500){const {data,error}=await make().range(i,i+499);if(error)throw Error('Lectura incompleta del archivo NBA');rows.push(...data);if(data.length<500)return rows;}
}
function defender(rows,starters){
 const totals=new Map(),principal=new Map();
 for(const [game,match] of group(rows,'provider_game_id')){
  if(!game||new Set(match.map(r=>r.defender_player_id)).size!==match.length)continue;
  const sorted=match.filter(r=>r.matchup_seconds>0).sort((a,b)=>b.matchup_seconds-a.matchup_seconds);
  if(sorted.length&&sorted[0].matchup_seconds!==sorted[1]?.matchup_seconds)principal.set(game,sorted[0].defender_player_id);
  for(const r of sorted){if(!starters.has(r.defender_player_id))continue;
   const t=totals.get(r.defender_player_id)??{seconds:0,n:0,id:r.defender_player_id,name:r.defender_player_name,rows:[]};
   t.seconds+=Number(r.matchup_seconds);t.n+=Number(principal.get(game)===t.id);t.rows.push(r);totals.set(t.id,t);}
 }
 const [best,next]=[...totals.values()].sort((a,b)=>b.n-a.n||b.seconds-a.seconds);
 if(!best||(next&&best.n===next.n&&best.seconds===next.seconds))return null;
 return {...best,primary:new Set([...principal].filter(([,id])=>id===best.id).map(([g])=>g))};
}
export async function playerMatches(input,menus,boardRows,db){
 const out=[],asOf=input.asOf, games=input.scheduleGames.filter(g=>g.status_state==='scheduled'&&!g.postponed&&time(g.datetime)>time(asOf));
 const quotes=latestUniqueQuotes(menus.flatMap(m=>m.matchMenu??[]),q=>[q.game_id,q.player_id,q.statistic,q.period,q.side,q.line].join('|')).filter(q=>fields[q.statistic]&&!q.ambiguousPrice&&q.freshness==='RECENT'&&q.sportsbook==='FanDuel'&&Number.isInteger(q.american_odds)&&Math.abs(q.american_odds)>=100&&q.american_odds>=-650&&Number.isFinite(q.line)&&q.line>=0&&['FULL_GAME_INCLUDING_OT','FULL_GAME_LABEL_OT_UNVERIFIED'].includes(q.period)&&({over:'STRICT_GREATER_THAN',under:'STRICT_LESS_THAN',yes:'PROVIDER_MILESTONE_UNVERIFIED'})[q.side]===q.contract);
 if(!quotes.length||!games.length)return out;
 const season=games[0].season;
 const ids=[...new Set([...quotes.map(q=>q.player_id),...input.pregame.flatMap(p=>(p.injuries?.data??[]).map(i=>i.player?.id))].filter(Number.isSafeInteger))];
 const boxes=[],duels=[];
 for(let i=0;i<ids.length;i+=60){
  const batch=ids.slice(i,i+60);
  const b=await pages(()=>db.from('nba_goat_player_game_research_v1').select('season,provider_game_id,player_id,team_id,opponent_team_id,game_datetime,minutes_played,pts,reb,ast,fg3m').in('player_id',batch).in('season',[season-1,season]).lt('game_datetime',asOf).lte('source_captured_at',asOf).lte('materialized_at',asOf).order('game_datetime',{ascending:false}).order('provider_game_id').order('player_id'));
  boxes.push(...b);
 }
 const opponents=new Map();
 for(const q of quotes){
  const g=games.find(g=>g.id===q.game_id);
  if(!g)continue;
  if(!opponents.has(q.player_id))opponents.set(q.player_id,new Set());
  opponents.get(q.player_id).add(g.home_team.id);
  opponents.get(q.player_id).add(g.visitor_team.id);
 }
 const relevant=[...new Set(boxes.filter(b=>opponents.get(b.player_id)?.has(b.opponent_team_id)).map(b=>b.provider_game_id))];
 for(let i=0;i<relevant.length;i+=8){
  const {data,error}=await db.from('nba_matchup_context_v3').select('provider_game_id,matchups').in('provider_game_id',relevant.slice(i,i+8)).lte('matchups_captured_at',asOf);
  if(error)throw Error('Lectura incompleta de marcajes');
  for(const game of data)for(const r of game.matchups?.data??[]){
   if(r.game_id!==game.provider_game_id||!opponents.has(r.player_id))continue;
   duels.push({provider_game_id:r.game_id,offensive_player_id:r.player_id,defender_player_id:r.opponent_player_id,defender_player_name:input.playerNames[r.opponent_player_id]??('Jugador '+r.opponent_player_id),matchup_seconds:r.stats?.matchup_seconds,player_points:r.stats?.player_points,assists:r.stats?.matchup_assists,threes:r.stats?.matchup_three_pointers_made});
  }
 }
 const histories=group(boxes,'player_id'), encounters=group(duels,'offensive_player_id'),primary=new Set(boardRows.map(r=>r.quoteId));
 for(const g of games){
  const pre=input.pregame.find(p=>p.game_ids?.includes(g.id)), sides=[g.home_team,g.visitor_team];
  const lineup=(pre?.projected_lineups?.data??[]).filter(l=>l.game_id===g.id);
  const injuries=(pre?.injuries?.data??[]).filter(i=>sides.some(t=>t.id===i.player?.team_id)&&(i.game_id==null||i.game_id===g.id));
  const outs=injuries.filter(i=>/^out$/i.test(i.status)).map(i=>{
   const history=(histories.get(i.player.id)??[]).filter(b=>b.team_id===i.player.team_id&&b.minutes_played>0).slice(0,10);
   return {...i,avg:history.length?history.reduce((s,b)=>s+Number(b.minutes_played),0)/history.length:0};
  }).filter(i=>i.avg>=18).sort((a,b)=>b.avg-a.avg);
  const finals=input.calendar.games.map(x=>x.game).filter(x=>x.status_state==='final'&&time(x.datetime)<time(asOf)).sort((a,b)=>time(b.datetime)-time(a.datetime));
  for(const [id,lines] of group(quotes.filter(q=>q.game_id===g.id),'player_id')){
   const all=histories.get(id)??[], history=all.filter(b=>b.minutes_played>0);
   const teamId=lineup.find(l=>l.lineup?.some(x=>x.player?.id===id))?.team_id??history[0]?.team_id;
   const team=sides.find(t=>t.id===teamId),opp=sides.find(t=>t.id!==teamId);
   if(!team||!opp||!history.length||new Set(all.map(b=>b.provider_game_id)).size!==all.length)continue;
   const status=injuries.find(i=>i.player.id===id)?.status;if(/^out$/i.test(status??''))continue;
   const h2h=history.filter(b=>b.opponent_team_id===opp.id), gameIds=new Set(h2h.map(b=>b.provider_game_id));
   const def=defender((encounters.get(id)??[]).filter(d=>gameIds.has(d.provider_game_id)),new Set(lineup.filter(l=>l.team_id===opp.id).flatMap(l=>l.lineup.map(p=>p.player?.id))));
   const absent=outs.find(i=>i.player.team_id===team.id)??outs[0];
   const last20=absent?new Set(finals.filter(x=>[x.home_team.id,x.visitor_team.id].includes(absent.player.team_id)).slice(0,20).map(x=>x.id)):new Set();
   const inactive=new Set((histories.get(absent?.player.id)??[]).filter(b=>b.team_id===absent.player.team_id&&last20.has(b.provider_game_id)&&Number(b.minutes_played)===0&&b.minutes_played!=null).map(b=>b.provider_game_id));
   for(const q of lines){
    const expires=Math.min(time(g.datetime)-600000,time(q.provider_updated_at)+10800000,time(q.source_received_at)+10800000);
    if(!(expires>time(asOf))||time(q.provider_updated_at)>time(q.source_received_at))continue;
    const stats=fields[q.statistic], directFields=stats.map(k=>({pts:'player_points',ast:'assists',fg3m:'threes'})[k]);
    const samples=[sample(h2h,stats,q),sample(h2h.filter(b=>b.season===season),stats,q),sample(history.slice(0,10),stats,q),sample(h2h.filter(b=>def?.primary.has(b.provider_game_id)),stats,q),sample(directFields.every(Boolean)?def?.rows??[]:[],directFields,q)];
    const absence=sample(history.filter(b=>inactive.has(b.provider_game_id)),stats,q);
    let label=conditions([[samples[0],3,2],[samples[2],5,2],[samples[3],3,1],[absence,4,1]],false);
    if(/questionable|doubtful/i.test(status??'')||(label==='Favorables'&&injuries.some(i=>i.player.id===def?.id&&/questionable|doubtful/i.test(i.status))))label='Condicionadas';
    out.push({id:q.quote_id,playerId:id,gameId:g.id,h2hWindows:[{label:'Temporada actual · apariciones',stats:samples[1]},{label:'H2H L5 · apariciones',stats:sample(h2h.slice(0,5),stats,q)},{label:'H2H L10 · apariciones',stats:sample(h2h.slice(0,10),stats,q)}],start:g.datetime,expires:new Date(expires).toISOString(),captured:q.source_received_at,player:input.playerNames[id]??('Jugador '+id),team:team.abbreviation,game:g.visitor_team.abbreviation+' @ '+g.home_team.abbreviation,market:q.statistic,side:q.side,line:q.line,odds:q.american_odds,samples,label,score:score(samples,label),coverage:samples.filter(s=>s.n).length,def:def?.name,status:status??(pre?.injuries?.data?'Sin baja publicada':'Sin informe'),origin:primary.has(q.quote_id)?'Tarjeta de Pick':'Menú adicional',absence,absent:absent&&[absent.player.first_name,absent.player.last_name].join(' '),context:sides.map(t=>{
     const prev=finals.find(x=>[x.home_team.id,x.visitor_team.id].includes(t.id));
     return {team:t.abbreviation,rest:prev?localDay(g.datetime)-localDay(prev.datetime)-1:null,outs:outs.filter(i=>i.player.team_id===t.id).map(i=>[i.player.first_name,i.player.last_name].join(' ')),report:Array.isArray(pre?.injuries?.data)};
    })});
   }
  }
 }
 return out.sort((a,b)=>b.score-a.score||b.coverage-a.coverage||b.samples[0].n-a.samples[0].n||a.id.localeCompare(b.id));
}
