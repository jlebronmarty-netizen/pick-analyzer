import {headers} from "next/headers";
import {nbaManualAccess} from "@/lib/nba/manual-access.mjs";
import {nhlSheetAccess} from "@/app/nhl-cheat-sheets/access.mjs";
import {allowed} from "@/app/ncaab-cheat-sheets/access.mjs";
import {Navigation} from "./jornada";
export default async function PrivateNav({sport,children}) {
  const h=await headers(),url="https://"+(process.env.VERCEL_URL||"preview.vercel.app");
  const enabled=[...(!nbaManualAccess(new Request(url,{headers:h}))?["nba"]:[]),...(nhlSheetAccess(h)?["nhl"]:[]),...(allowed(h)?["ncaab"]:[])];
  const version=/^[0-9a-f]{7,40}$/i.test(process.env.VERCEL_GIT_COMMIT_SHA??"")?process.env.VERCEL_GIT_COMMIT_SHA.slice(0,8):null;
  return <>{enabled.includes(sport)&&<Navigation sport={sport} enabled={enabled} stable={process.env.VERCEL_ENV==="production"} version={version}/>}{children}</>;
}
