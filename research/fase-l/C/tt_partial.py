"""Grade separate markets after a unique verified match identity and a normal final."""
def evaluate(*,verified,final,score,sets=None):
 if not verified or not final or not isinstance(score,(list,tuple)) or len(score)!=2:return {}
 a,b=score
 if any(type(v)!=int or v<0 for v in score) or max(a,b)!=3 or min(a,b)>2:return {}
 out={'MONEYLINE':'A' if a>b else 'B','SETS_ODD_EVEN':'ODD' if (a+b)%2 else 'EVEN'}
 if not sets or len(sets)!=a+b:return out
 wins=[0,0];points=0
 for x,y in sets:
  if any(type(v)!=int or v<0 for v in (x,y)) or max(wins)==3:return out
  if max(x,y)<11 or abs(x-y)<2 or (max(x,y)>11 and abs(x-y)!=2):return out
  wins[int(y>x)]+=1;points+=x+y
 if wins==list(score):out['TOTAL_POINTS']=points
 return out
