// Local research journal. Uses SQLite uniqueness; no provider access or periodic job.
import fs from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {teamPoints} from './ncaaf-team-points.mjs';
const db=new DatabaseSync(process.argv[2]);
db.exec('create table if not exists research(id text primary key, frozen_at text not null, receipt text not null)');
const input=JSON.parse(fs.readFileSync(0,'utf8')),stamp=new Date().toISOString();
const insert=db.prepare('insert into research values(?,?,?) on conflict(id) do nothing');
db.exec('begin immediate');
let n=0;
try{for(const game of input.upcoming)for(const r of teamPoints(game,input.history,stamp))n+=Number(insert.run(r.id,stamp,JSON.stringify(r)).changes);
 db.exec('commit');
}catch(e){db.exec('rollback');throw e;}finally{db.close();}
console.log(JSON.stringify({written:n,checkedAt:stamp}));
