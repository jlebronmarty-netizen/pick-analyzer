import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
const limit=524288;
// Consume the original decoded HTTP entity once. Capture no headers or credentials.
export async function readStatsBatch(response) {
 const reader=response.body.getReader(), chunks=[];let bytes=0;
 try {
  for (;;) {
   const {done,value}=await reader.read();if(done)break;
   bytes+=value.length;
   if(bytes>limit){await reader.cancel();throw Error('STATS_BODY_LIMIT');}
   chunks.push(value);
  }
 } finally {reader.releaseLock();}
 const raw=Buffer.concat(chunks),receivedAt=new Date().toISOString();
 const payload=JSON.parse(raw.toString('utf8'));
 if(!Array.isArray(payload.data))throw Error('INVALID_STATS_BODY');
 const hash=createHash('sha256').update(raw).digest('hex');
 return {payload,receipt:{hash,bytes,received_at:receivedAt,compressed:gzipSync(raw).toString('base64'),
  next_page:payload.meta?.next_cursor!=null}};
}
export function verifiedGameSlice(receipt,gid) {
 if(!Number.isSafeInteger(gid)||gid<=0||!receipt||!Number.isSafeInteger(receipt.bytes)||receipt.bytes>limit||
 !Number.isFinite(Date.parse(receipt.received_at))||typeof receipt.compressed!=='string'||receipt.compressed.length>710000)throw Error('INVALID_RECEIPT');
 const bytes=gunzipSync(Buffer.from(receipt.compressed,'base64'),{maxOutputLength:limit});
 if(bytes.length!==receipt.bytes||createHash('sha256').update(bytes).digest('hex')!==receipt.hash)throw Error('DAMAGED_RECEIPT');
 const {data,meta}=JSON.parse(bytes.toString('utf8'));
 if(!Array.isArray(data)||meta?.next_cursor!=null||receipt.next_page)throw Error('PARTIAL_STATS');
 return data.filter(r=>Number(r.game_id??r.game?.id)===gid);
}
