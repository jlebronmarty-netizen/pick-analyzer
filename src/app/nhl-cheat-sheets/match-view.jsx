"use client";
import Matches from "@/components/cheat-sheets/matches";
import {RivalEvidence} from "@/components/cheat-sheets/market-evidence";
import {QuickMatch,AlternativeMarkets} from "./sheet";
import {rivalEvidence,quoteVisibleAt} from "./windows.mjs";
export default function NhlMatchView({details,...props}) {
 return <Matches {...props} renderDetails={(row,now)=>{
  const d=details?.[row.fixture.id],q=row.quote;
  if(!d||!q)return null;
  return <><RivalEvidence rows={rivalEvidence(d.game,q)} note="Temporada actual y hasta 10 cruces archivados, incluidas temporadas anteriores. Una muestra inferior a cinco no entra en el índice H2H."/>
  <details><summary>Resumen del partido y enfrentamientos</summary><QuickMatch game={d.game} quote={q} reference={d.prices.find(p=>p.market==="total"&&Number.isFinite(p.line)&&quoteVisibleAt(p,now))}/></details>
  <AlternativeMarkets game={d.game} quote={q} prices={d.prices} now={now}/></>;
 }}/>;
}
