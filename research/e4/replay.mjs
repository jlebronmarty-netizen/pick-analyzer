import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ncaafForecastRows,ncaafOutcome} from '../../src/lib/edge-lab/ncaaf-ppg.mjs';
const db=new DatabaseSync(':memory:');
db.exec('create table freeze(id text primary key,body text not null); create table settlement(id text primary key,body text not null)');
for(const row of JSON.parse(readFileSync(process.argv[2]))){
 const t=new Date(row.emitted_at).toISOString();
 const batch=ncaafForecastRows([row.game],row.history,t,row.source_id);
 assert.equal(batch.rows.length,3);
 for(const f of batch.rows){
  const ref=row.registered.find(r=>r.market===f.market);
  assert.ok(Math.abs(f.projection-ref.projection)<1e-8);
  assert.equal(f.selection,ref.selection);
  const freeze=db.prepare('insert or ignore into freeze values(?,?)');
  assert.equal(freeze.run(f.id,JSON.stringify(f)).changes,1);
  assert.equal(freeze.run(f.id,JSON.stringify(f)).changes,0);
  const stored=JSON.parse(db.prepare('select body from freeze where id=?').get(f.id).body);
  assert.equal(ncaafOutcome(stored,row.game).status,'PENDING');
  const outcome=ncaafOutcome(stored,row.final);
  assert.equal(outcome.status,ref.outcome);
  assert.equal(outcome.actual??null,ref.actual);
  db.prepare('insert into settlement values(?,?)').run(f.id,JSON.stringify(outcome));
  console.log(row.event_id,f.market,f.projection,outcome.status,outcome.absolute_error??'');
 }
}
