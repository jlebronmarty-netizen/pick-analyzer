import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import {PICK_SPORTS} from '@/components/dashboard/SportDecisionNavigation';
import {getNcaabDailyReport} from '@/services/ncaab-daily.service';
import {prDay} from '@/lib/cheat-sheets/jornada.mjs';
import {SportTools} from '@/components/dashboard/SportNavigation';
import Portada from './portada';
import './portada.css';

export const dynamic='force-dynamic';
export const maxDuration=90;

async function readFixtures(day, at) {
  const {supabaseAdmin}=await import('@/lib/supabase-admin');
  const {data,error}=await supabaseAdmin.from('nba_market_schedules_v1').select('payload')
    .eq('date_local',day).lte('recorded_at',at).lte('source_received_at',at)
    .order('source_received_at',{ascending:false}).limit(1).maybeSingle().abortSignal(AbortSignal.timeout(10000));
  const games=data?.payload?.data?.games;
  if(error || !Array.isArray(games)) return null;
  return games.map(g=>({id:String(g.id),start:g.datetime,name:[g.visitor_team?.abbreviation,g.home_team?.abbreviation].join(' @ ')}));
}

export default async function Page() {
  if (process.env.VERCEL_ENV!=='preview' || !(await headers()).get('x-vercel-oidc-token')) notFound();
  const now=new Date();
  const [college,basketball]=await Promise.allSettled([
    getNcaabDailyReport(),
    readFixtures(prDay(now.getTime()),now.toISOString())
  ]);
  const report=college.status==='fulfilled' && college.value.status==='AVAILABLE' ? college.value.data : null;
  const rows=report?.connection==='DAILY_FREE_PIPELINE' ? report.observations.filter(r=>r.pilot?.rule_id==='NCAAB_ML_75_V1') : null;
  const board=basketball.status==='fulfilled'?basketball.value:null;
  return <Portada day={prDay(now.getTime())} tools={<SportTools/>} sports={PICK_SPORTS} rows={rows} fixtures={board}/>;
}
