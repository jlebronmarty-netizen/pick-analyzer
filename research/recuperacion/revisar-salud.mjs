// Consume one JSON array of scheduler/calendar summaries from stdin.
// Run locally or as a post-processing step of an existing job.
import {readFileSync} from 'node:fs';
import {evaluate} from './salud.mjs';
const receipts=JSON.parse(readFileSync(0,'utf8'));
if(!Array.isArray(receipts))throw Error('Se esperaba una lista de recibos');
const seen=new Set();
const results=receipts.map(receipt=>{
 const key=[receipt.sport,receipt.market,receipt.version,receipt.slot];
 if(!key.every(v=>typeof v==='string'&&v.length))throw Error('Falta la identidad del recibo');
 const id=JSON.stringify(key);if(seen.has(id))throw Error('Recibo duplicado');seen.add(id);
 return {sport:receipt.sport,market:receipt.market,version:receipt.version,slot:receipt.slot,...evaluate(receipt)};
});
console.log(JSON.stringify(results,null,2));
if(results.some(row=>row.state==='ALERT'))process.exitCode=2;
