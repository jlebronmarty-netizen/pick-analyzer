"use client";
import Matches from "@/components/cheat-sheets/matches";
import {RivalEvidence} from "@/components/cheat-sheets/market-evidence";
import {CardMatchup,Alternatives} from "./sheet";
export default function NcaabMatchView({details,...props}) {
 return <Matches {...props} renderDetails={(row,now)=>row.evidence?<><RivalEvidence rows={row.evidence} note="Los cruces de temporadas anteriores son un archivo parcial y no modifican el ranking ni las condiciones de la temporada actual."/><CardMatchup matchup={details?.[row.fixture.eventId]}/><Alternatives rows={row.alternatives} now={now}/></>:null}/>;
}
