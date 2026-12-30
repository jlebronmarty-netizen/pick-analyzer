import {test} from 'node:test';import assert from 'node:assert/strict';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {readPlayerSourceResponse} from '../../src/lib/nba/player-source-receipt.mjs';
test('round trip preserves whitespace and body only',async()=>{
 const raw=' { "data": [], "meta": {"next_cursor":null} }\n';
 const {receipt,payload}=await readPlayerSourceResponse(new Response(raw,{headers:{'x-test':'header-is-excluded'}}));
 assert.deepEqual(payload.data,[]);assert.equal(gunzipSync(Buffer.from(receipt.gzip,'base64')).toString(),raw);
 assert.equal(receipt.sha256,createHash('sha256').update(raw).digest('hex'));assert.ok(!JSON.stringify(receipt).includes('header-is-excluded'));
});
test('oversized chunked body fails closed',async()=>assert.rejects(readPlayerSourceResponse(new Response('x'.repeat(524289))),/LIMIT/));
test('invalid JSON is not archived',async()=>assert.rejects(readPlayerSourceResponse(new Response('bad'))));
