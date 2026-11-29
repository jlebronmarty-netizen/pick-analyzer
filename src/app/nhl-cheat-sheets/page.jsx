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
  return <div className={layout.surface}><Sheet frozen={day.frozen} cutoff={cutoff} date={typeof date === "string" ? date : ""} data={data} /></div>;
}
