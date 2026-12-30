// Offline historical evidence only. A verified box does not establish pregame availability.
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {prepareArchivedPlayerMaterialization} from './archived-player-materializer-core.mjs';
export function originalParticipation(context,schedule,asOf){
 const r=context?.player_stats_original;
 if(r?.version!==1||r.source!=='balldontlie/v1/stats'||!Number.isSafeInteger(r.bytes)||r.bytes<=0||r.bytes>524288||
    typeof r.gzip!=='string'||r.gzip.length>710000||!Number.isFinite(Date.parse(r.receivedAt))||
    Date.parse(r.receivedAt)>Date.parse(asOf))throw Error('ORIGINAL_RECEIPT_MISSING_OR_INVALID');
 const raw=gunzipSync(Buffer.from(r.gzip,'base64'),{maxOutputLength:524288});
 if(raw.length!==r.bytes||createHash('sha256').update(raw).digest('hex')!==r.sha256)throw Error('ORIGINAL_HASH_MISMATCH');
 if(!isDeepStrictEqual(JSON.parse(raw.toString('utf8')),context.player_stats))throw Error('CONTEXT_DIFFERS_FROM_ORIGINAL');
 const result=prepareArchivedPlayerMaterialization({context,schedule,asOf});
 if(result.rows.some(p=>Date.parse(r.receivedAt)<=Date.parse(p.game_datetime)))throw Error('ORIGINAL_TOO_EARLY');
 return result.rows.map(p=>({game:p.provider_game_id,player:p.player_id,minutes:p.minutes_played,
  status:p.minutes_played>0?'VERIFIED_PLAYED':'ZERO_MINUTES',stats:p.minutes_played>0?{pts:p.pts,ast:p.ast,reb:p.reb,fg3m:p.fg3m}:null,
  receivedAt:r.receivedAt,originalHash:r.sha256,finalSnapshot:result.scheduleSnapshotId}));
}
