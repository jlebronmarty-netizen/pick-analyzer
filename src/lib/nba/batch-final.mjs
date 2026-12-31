import {verifiedGameSlice} from './batch-participation.mjs';
import {prepareArchivedPlayerMaterialization} from './archived-player-materializer-core.mjs';
import {isDeepStrictEqual} from 'node:util';
// Postgame evidence for later analysis. Never establishes pregame availability.
export function validateBatchFinal(receipt,context,schedule,asOf){
 const capture=Date.parse(receipt.received_at);
 if(!(capture<=Date.parse(context.player_stats_captured_at)&&Date.parse(context.player_stats_captured_at)<=Date.parse(asOf)))throw Error('CAPTURE_CLOCK');
 const rows=verifiedGameSlice(receipt,context.provider_game_id);
 if(!rows.length||!isDeepStrictEqual(rows,context.player_stats?.data))throw Error('GAME_SLICE_DIFFERS');
 const evidence=prepareArchivedPlayerMaterialization({context,schedule,asOf});
 if(evidence.rows.some(r=>!(Date.parse(r.game_datetime)<capture)))throw Error('PREMATURE_FINAL');
 return {sourceHash:receipt.hash,finalSnapshot:evidence.scheduleSnapshotId,players:evidence.rows.map(r=>({
  player:r.player_id,minutes:r.minutes_played,status:r.minutes_played>0?'VERIFIED_PLAYED':'ZERO_MINUTES',
  stats:r.minutes_played>0?{points:r.pts,rebounds:r.reb,assists:r.ast,threes:r.fg3m}:null
 }))};
}
