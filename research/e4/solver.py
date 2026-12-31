import math, json, sys, hashlib
def ridge(rows,targets,penalties,prior=None,tolerance=1e-7):
    """Sparse coordinate descent; verify normal equations instead of silent truncation."""
    n=len(penalties);prior=prior or [0.]*n;beta=list(prior);columns=[[] for _ in range(n)]
    residual=list(targets)
    for i,row in enumerate(rows):
        for j,x in row.items():columns[j].append((i,x));residual[i]-=x*beta[j]
    for iteration in range(2000):
        change=0.
        for j,col in enumerate(columns):
            denominator=penalties[j]+sum(x*x for _,x in col)
            if not denominator:continue
            delta=(sum(x*residual[i] for i,x in col)+penalties[j]*(prior[j]-beta[j]))/denominator
            beta[j]+=delta;change=max(change,abs(delta))
            for i,x in col:residual[i]-=x*delta
        if change<tolerance:break
    gradient=max((abs(sum(x*residual[i] for i,x in col)+penalties[j]*(prior[j]-beta[j]))/(1+sum(x*x for _,x in col)) for j,col in enumerate(columns)),default=0)
    if gradient>1e-5:raise ArithmeticError('RIDGE_NOT_CONVERGED '+str(gradient))
    return beta,{'sweeps':iteration+1,'normalized_normal_equation_residual':gradient,'observations':len(rows),'parameters':n}

def adjusted(visible,season):
    data=[g for g in visible if 0<=season-g['season']<=2]
    if not data:return None
    weight=lambda g:.6**(season-g['season'])
    base=sum(weight(g)*(g['home_score']+g['away_score']) for g in data)/(2*sum(weight(g) for g in data))
    keys=set()
    def names(g,side):
        other='away' if side=='home' else 'home'
        result=['O:'+g[side+'_id'],'D:'+g[other+'_id']]
        for prefix,s in (('CO:',side),('CD:',other)):
            if g.get(s+'_conference'):result.append(prefix+g[s+'_conference'])
        return result
    for g in data:
        for side in ('home','away'):keys.update(names(g,side))
    keys=sorted(keys)+['SITE'];index={k:i for i,k in enumerate(keys)};rows=[];ys=[]
    for g in data:
        sw=math.sqrt(weight(g))
        for side in ('home','away'):
            row={index[k]:sw for k in names(g,side)}
            row[index['SITE']]=0 if g['neutral_site'] else sw*(1 if side=='home' else -1)
            rows.append(row);ys.append(sw*(g[side+'_score']-base))
    penalties=[100 if k=='SITE' else 32 if k.startswith(('CO:','CD:')) else 8 for k in keys]
    priors=[1.25 if k=='SITE' else 0. for k in keys];beta,receipt=ridge(rows,ys,penalties,priors)
    return {'base':base,'effects':dict(zip(keys,beta)),'fit':receipt,'training_events':[g['event_id'] for g in data]}

rows=json.load(open(sys.argv[1]))
p=adjusted(rows,2026)
assert p==adjusted(rows,2026)
print(json.dumps(p,sort_keys=True,separators=(',',':'),allow_nan=False))

