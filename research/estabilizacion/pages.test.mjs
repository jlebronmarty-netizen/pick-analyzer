import test from 'node:test';
import assert from 'node:assert/strict';
import {pages} from '../../src/lib/archive-keyset.mjs';
for(const n of [2000,2001,5000,10000,50000,100000]){
 test('Complete unique ordered read '+n,async()=>{
  let next=1,calls=0;
  for await(const rows of pages(async(after,size)=>{
   calls++;const begin=Number(after)+1;
   return {data:Array.from({length:Math.max(0,Math.min(size,371,n-begin+1))},(_,i)=>({id:String(begin+i).padStart(8,'0')}))};
  },500,Infinity)){
   for(const row of rows)assert.equal(Number(row.id),next++);
  }
  assert.equal(next,n+1);assert.equal(calls,Math.ceil(n/371)+1);
 });
}
test('Invalid repeated key and time budget are observable',async()=>{
 async function consume(fn,end){for await(const _ of pages(fn,500,end)){}}
 await assert.rejects(consume(async()=>({data:[{id:'1'},{id:'1'}]}),Infinity),/CURSOR/);
 await assert.rejects(consume(()=>assert.fail(),0),/BUDGET/);
});
