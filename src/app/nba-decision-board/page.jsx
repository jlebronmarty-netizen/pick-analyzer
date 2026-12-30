import {notFound,redirect} from 'next/navigation';
import Link from 'next/link';
import {headers} from 'next/headers';
import DashboardShell from '@/components/dashboard/DashboardShell';
import DecisionBoard from './decision-board';
export const dynamic='force-dynamic';
export default async function Page(){
  if(process.env.VERCEL_ENV==='production'){
    if(process.env.NBA_DECISION_BOARD_ENABLED!=='true')notFound();
    const host=process.env.VERCEL_URL;
    if(!host||!/^[a-z0-9-]+\.vercel\.app$/.test(host))notFound();
    if((await headers()).get('host')!==host)redirect('https://'+host+'/nba-decision-board');
  }else if(process.env.VERCEL_ENV!=='preview')notFound();
  return <DashboardShell><div className="mb-3 flex flex-wrap gap-2">{process.env.VERCEL_ENV!=='preview'&&<Link prefetch={false} href="/nba-cheat-sheets" className="pa-resource inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-4 font-semibold text-teal-200">Cheat Sheets NBA →</Link>}<Link href="/nba-manual" className="inline-flex min-h-11 items-center rounded-lg border border-slate-600 px-3 text-sm font-medium text-teal-200">Datos compartidos NBA · análisis manual →</Link></div><DecisionBoard/></DashboardShell>;
}

