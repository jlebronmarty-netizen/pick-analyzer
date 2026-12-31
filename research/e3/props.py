"""Pregame rolling forecasts for played-game targets. Input arrays from extract.sql."""
import json,glob,sys,math,random,statistics as st
from collections import defaultdict
from datetime import datetime,timezone
fields={'PTS':[7],'REB':[8],'AST':[9],'3PM':[10],'PRA':[7,8,9],'PR':[7,8],'PA':[7,9],'RA':[8,9]}
rows=sorted((r for f in glob.glob(sys.argv[1]+'/*.json') for r in json.load(open(f))),key=lambda r:(r[4],r[3],r[0]))
assert len({(r[0],r[3],r[2]) for r in rows})==len(rows)
prior=defaultdict(list);scores=defaultdict(list);paired=defaultdict(dict)
cut=datetime(2026,12,1,tzinfo=timezone.utc).timestamp()
for r in rows:
    history=prior[r[0],r[1],r[2]]
    if r[4]>=cut and r[6] and r[6]>0:
        for label,eligible_only in [('eligible',True),('experimental_archive',False)]:
            h=[a for a in history if a[5]<r[4] and a[4]<r[4] and (a[11] or not eligible_only)]
            for market,cols in fields.items():
                good=[a for a in h if all(a[j] is not None for j in cols)][-20:]
                if len(good)<10 or any(r[j] is None for j in cols):continue
                vals=[sum(a[j] for j in cols) for a in good]
                y=sum(r[j] for j in cols)
                estimates={'L5':st.mean(vals[-5:]),'L10':st.mean(vals[-10:]),'weighted10':sum(i*x for i,x in enumerate(vals[-10:],1))/55}
                estimates['minutes_rate10']=st.mean(a[6] for a in good[-5:])*sum(vals[-10:])/sum(a[6] for a in good[-10:])
                if len(vals)==20:estimates['L20']=st.mean(vals)
                for model,x in estimates.items():
                    scores[label,market,model].append((r[3],x-y))
                    if model=='L10':paired[market,r[3],r[0]][label]=x-y
    if r[6] and r[6]>0:history.append(r)
for (market,game,player),errors in paired.items():
    if len(errors)==2:
        for label,err in errors.items(): scores['common_'+label,market,'L10'].append((game,err))
intervals={}
for market in fields:
    grouped=defaultdict(list)
    for (m,game,player),e in paired.items():
        if m==market and len(e)==2:grouped[game].append(abs(e['experimental_archive'])-abs(e['eligible']))
    if grouped:
        groups=[(sum(v),len(v)) for v in grouped.values()];rng=random.Random(27);values=[]
        for _ in range(2000):
            sample=rng.choices(groups,k=len(groups))
            values.append(sum(z[0] for z in sample)/sum(z[1] for z in sample))
        values.sort();intervals[market]=[round(values[49],4),round(values[1949],4)]
print(json.dumps([dict(cohort=k[0],market=k[1],model=k[2],paired_delta_mae_ci95=intervals.get(k[1]) if k[0]=="common_experimental_archive" else None,n=len(v),games=len(set(g for g,_ in v)),mae=round(st.mean(abs(e) for _,e in v),4),rmse=round(math.sqrt(st.mean(e*e for _,e in v)),4)) for k,v in sorted(scores.items())],indent=2))
