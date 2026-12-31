with cuts(k) as (values(1),(3),(5),(7),(10),(25),(50),(2147483647)),
s as (select r.scope,r.method,r.pos,json_extract(q.body,'$.player') player,json_extract(q.body,'$.market') market,
json_extract(q.body,'$.odds') odds,json_extract(g.body,'$.grade') grade,json_extract(g.body,'$.u') u
from ranks r join quotes q using(id) join grades g using(id))
select scope,method,k,market,player,case when odds>=-200 then 200 when odds>=-250 then 250 when odds>=-300 then 300 when odds>=-400 then 400 when odds>=-500 then 500 else 650 end band,
count(*) n,sum(grade='W') wins,sum(grade='L') losses,sum(grade='PUSH') pushes,sum(grade='PENDING') pending,
1.0*sum(grade='W')/nullif(sum(grade in ('W','L')),0) accuracy,sum(u) sim_units,avg(u) sim_roi
from s join cuts on pos<=k group by scope,method,k,market,player,band order by 1,2,3,4,5,6
