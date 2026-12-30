import {notFound} from 'next/navigation';
import {headers} from 'next/headers';
import {getNcaabDailyReport} from '@/services/ncaab-daily.service';
import Pilot from './pilot';
import {prDay} from './rule.mjs';
export const dynamic='force-dynamic';
export default async function Page({searchParams}){
 const h=await headers();
 if(process.env.VERCEL_ENV!=='preview'||!h.get('x-vercel-oidc-token'))notFound();
 const {fecha}=await searchParams,today=prDay(Date.now()),day=fecha??today;
 if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day+'T12:00Z'))||prDay(day+'T12:00Z')!==day||day>today)notFound();
 const report=await getNcaabDailyReport();
 const available=report.status==='AVAILABLE'&&report.data.connection==='DAILY_FREE_PIPELINE';
 const rows=available?report.data.observations:[];
 const dates=rows.filter(r=>r.state==='FORECAST').map(r=>prDay(r.scheduled_at)).sort();
 return <Pilot rows={rows} day={day} today={today} latestDay={dates.at(-1)} run={report.status==='AVAILABLE'?report.data.lastRun?.status:null} available={available}/>;
}