import {edition, privateSheetUrl} from "@/lib/cheat-sheets/jornada.mjs";
import {headers} from 'next/headers';
import {redirect,notFound} from 'next/navigation';
import {nbaManualAccess} from '@/lib/nba/manual-access.mjs';
import Link from 'next/link';
import {readNbaDecisionBoard} from '@/services/nba-decision-board.service';
import {milestoneHistory} from '@/lib/nba/cheat-menu-coverage.mjs';
import Sheet from './sheet';
import {projectionRows} from '@/lib/nba/cheat-projections.mjs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export default async function Page({searchParams}){
  const h=await headers(), canonical=process.env.VERCEL_URL;
  const filters=await searchParams;
  const target=privateSheetUrl('nba',h.get('host'),filters);
  if(target) redirect(target);
  if(nbaManualAccess(new Request('https://'+(canonical??'preview.vercel.app')+'/nba-cheat-sheets',{headers:h})))notFound();
  const day=edition(filters.date,Date.now(),filters.snapshot);if(!day)notFound();
  const category=['teams','matches'].includes(filters.category)?filters.category:'props';
  let board;
  try {board=await readNbaDecisionBoard({now:new Date(day.cutoff),forDisplay:true,withCheatSheets:true,withTeamSheets:category!=='props'});}
  catch {return <main className="p-6"><h1>Cheat Sheets NBA</h1><p>No se pudo leer el archivo de hoy. Vuelve a cargar la página.</p><Link href="/nba-decision-board">Volver al Decision Board</Link></main>;}
  const projections=projectionRows(board.rows.props,board.projectionHistories);
  return <Sheet category={category} teams={board.teamSheets??[]} frozen={day.frozen} fixtures={board.displayFixtures} milestones={milestoneHistory(board.sheetMilestones??[],projections)} coverage={board.menuCoverage} projections={projections} showReference={process.env.VERCEL_ENV==='preview'} cards={board.cheatSheets} day={board.day} asOf={board.asOf}/>;
}
