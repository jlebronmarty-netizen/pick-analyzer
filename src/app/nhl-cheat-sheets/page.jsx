import NhlMatchView from "./match-view";
import {hockeyMatches,hockeyMarketDetails} from "./matches.mjs";
import {edition, privateSheetUrl} from "@/lib/cheat-sheets/jornada.mjs";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import {nhlSheetAccess} from "./access.mjs";
import { nhlManualFeatureDate } from "@/lib/nhl-manual-features.mjs";
import { readSheet } from "./archive";
import Sheet from "./sheet";
import layout from "./layout.module.css";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export default async function Page({ searchParams }) {
  const h=await headers();
  const filters=await searchParams;
  const target=privateSheetUrl('nhl',h.get('host'),filters);
  if(target) redirect(target);
  if (!nhlSheetAccess(h)) notFound();
  const day=edition(filters.date,Date.now(),filters.snapshot);if(!day)notFound();
  const {date,cutoff}=day;
  let data;
  try {
    data = await readSheet(date,cutoff);
  } catch {}
  if(!data&&['players','matches'].includes(filters.category))return <div className={layout.surface}><NhlMatchView sport="NHL" mode={filters.category} date={date} cutoff={cutoff} frozen={day.frozen} games={[]} rows={[]} coverage="Lectura del archivo no disponible; vuelve a consultar la jornada."/></div>;
  if(data&&['players','matches'].includes(filters.category))return <div className={layout.surface}><NhlMatchView details={filters.category==='matches'?hockeyMarketDetails(data):null} sport="NHL" mode={filters.category} date={date} cutoff={cutoff} frozen={day.frozen} games={data.games.map(({fixture,...g})=>g)} rows={hockeyMatches(data,filters.category)} coverage={filters.category==='players'?'Umbrales descriptivos de tiros, goles, asistencias y atajadas. Jugadores observados en el último partido archivado, con cinco apariciones válidas como mínimo en L10. Participación futura y cuotas individuales pendientes.':'Moneyline, puck line y total sobre el marcador final con desempate. Las condiciones incluyen goles, tiros, descanso, porteros y PP/PK cuando hay evidencia. Los empates no suman aciertos. Cuotas por período pendientes.'}/></div>;
  return <div className={layout.surface}><Sheet frozen={day.frozen} cutoff={cutoff} date={typeof date === "string" ? date : ""} data={data} /></div>;
}
