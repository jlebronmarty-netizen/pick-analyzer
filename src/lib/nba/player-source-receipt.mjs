import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';

// Capture only the sports response body. A previously parsed JSON object cannot
// recreate the original bytes or the time at which those bytes were received.
export async function readPlayerSourceResponse(response){
 const limit=512*1024;
 if(Number(response.headers.get('content-length'))>limit||!response.body)throw Error('PLAYER_SOURCE_BODY_LIMIT');
 const reader=response.body.getReader(),parts=[];
 let total=0;
 try{
  for(;;){
   const {value,done}=await reader.read();if(done)break;
   total+=value.byteLength;
   if(total>limit){await reader.cancel();throw Error('PLAYER_SOURCE_BODY_LIMIT');}
   parts.push(value);
  }
 }finally{reader.releaseLock();}
 const raw=Buffer.concat(parts),payload=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
 const compressed=gzipSync(raw);
 return {payload,receipt:{version:1,source:'balldontlie/v1/stats',receivedAt:new Date().toISOString(),
  bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex'),gzip:compressed.toString('base64')}};
}
