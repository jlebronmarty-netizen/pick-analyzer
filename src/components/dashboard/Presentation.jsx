'use client';
import {createContext,useContext,Suspense} from 'react';
import {usePathname,useSearchParams} from 'next/navigation';
import {PICK_SPORTS} from './SportDecisionNavigation';
const Context=createContext(false);
export const usePresentation=()=>useContext(Context);
const names={NBA:'Baloncesto profesional',NHL:'Hockey sobre hielo',NCAAB:'Baloncesto universitario',NCAAF:'Fútbol americano universitario',NFL:'Fútbol americano profesional',MLB:'Béisbol',BSN:'Baloncesto Superior Nacional',UFC:'Artes marciales mixtas',TENNIS:'Circuitos ATP y WTA',TABLE_TENNIS:'Partidos individuales',SOCCER:'Ligas y competiciones'};
const markets={NBA:'Ganador, hándicap, totales y jugadores',NHL:'Ganador del partido',NCAAB:'Ganador del partido',NCAAF:'Ganador del partido',NFL:'Ganador del partido',MLB:'Selecciones por modelo',BSN:'Ganador del partido',UFC:'Ganador del combate',TENNIS:'Ganador del partido',TABLE_TENNIS:'Ganador del partido',SOCCER:'Resultado 1X2'};
function findSport(path){
 const segment=path.split('/').filter(Boolean);
 return PICK_SPORTS.find(s=>{
  const slug=s.href.split('/').at(-1);
  return segment.some(part=>part===slug||part.startsWith(slug+'-')||(s.id==='NBA'&&(part==='nba'||part.startsWith('nba-'))));
 });
}
export default function Presentation({children}){
 const path=usePathname()||'/';
 if(path==='/portada')return children;
 if(path==='/edge-lab')return <Suspense fallback={<Desk path={path}>{children}</Desk>}><EdgeDesk path={path}>{children}</EdgeDesk></Suspense>;
 return <Desk path={path} sport={findSport(path)}>{children}</Desk>;
}
function EdgeDesk({children,path}){
 const query=useSearchParams();
 const code=query.get('sport')?.toUpperCase();
 const sport=PICK_SPORTS.find(s=>s.id===(code==='TT'?'TABLE_TENNIS':code));
 return <Desk path={path} sport={sport}>{children}</Desk>;
}
function Desk({children,path,sport}){
 return <Context.Provider value={true}><div className="pa-desk">
  <a className="pa-skip" href="#pa-work">Saltar al análisis</a>
  <header className="pa-mast"><a className="pa-brand" href="/portada">Pick Analyzer</a><nav aria-label="Menú general"><a href="/portada#deportes">Deportes</a><a href="/portada#resultados">Resultados</a></nav></header>
  {sport&&<section className="pa-heading"><p>{names[sport.id]}</p><h1>{sport.label}</h1><div className="pa-market">{markets[sport.id]} · Análisis prepartido</div>
   <nav aria-label={'Secciones de '+sport.label}><a href={sport.href} aria-current={path===sport.href?'page':undefined}>Jornada</a>
   {['NBA','NHL','NCAAB'].includes(sport.id)&&<a href={'/'+sport.id.toLowerCase()+'-cheat-sheets'} aria-current={path.startsWith('/'+sport.id.toLowerCase()+'-cheat-sheets')?'page':undefined}>Cheat Sheets</a>}
   <a href="/dashboard">Certificación e historial</a></nav>
   </section>}
  <div className="pa-work" id="pa-work" tabIndex={-1}>{children}</div>
  <footer className="pa-foot"><a href="/portada#deportes">Todos los deportes</a><a href="/settings">Configuración</a></footer>
 </div></Context.Provider>
}
