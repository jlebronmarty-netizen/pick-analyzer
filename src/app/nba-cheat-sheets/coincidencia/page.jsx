import {edition,privateSheetUrl} from "@/lib/cheat-sheets/jornada.mjs";
import {headers} from 'next/headers';
import {notFound,redirect} from 'next/navigation';
import Link from 'next/link';
import {nbaManualAccess} from '@/lib/nba/manual-access.mjs';
import {readNbaDecisionBoard} from '@/services/nba-decision-board.service';
import Cards from './cards';
export const dynamic='force-dynamic';
export const maxDuration=120;
export default async function Page({searchParams}){
 const h=await headers(),host=h.get('host'),query=await searchParams;
 const target=privateSheetUrl('nba',host,query,process.env,'/coincidencia');if(target)redirect(target);
 if(nbaManualAccess(new Request('https://'+host+'/nba-cheat-sheets/coincidencia',{headers:h})))notFound();
 const day=edition(query.date,Date.now(),query.snapshot);if(!day)notFound();
 try{
  const board=await readNbaDecisionBoard({now:new Date(day.cutoff),forDisplay:true,withMatches:true});
  return <Cards frozen={day.frozen} fixtures={board.displayFixtures} rows={board.matches} asOf={board.asOf} day={board.day}/>;
 }catch{return <main><Link href="/nba-cheat-sheets">← Cheat Sheets</Link><p>No se pudo leer la evidencia archivada de esta jornada.</p></main>;}
}
