"""Discrete pregame research distributions. Win probabilities conditional on action."""
import math
import numpy as np
from scipy.special import ndtr,pdtr,betainc
def decimal(odds):
 if not math.isfinite(odds) or abs(odds)<100:raise ValueError('invalid American price')
 return 1+(odds/100 if odds>0 else -100/odds)
def settlement(win,push,odds,pplay=1):
 if not 0<=pplay<=1 or win<0 or push<0 or win+push>1+1e-10:raise ValueError('probability mass')
 loss=max(0,1-win-push);p=win/(win+loss) if win+loss>0 else None;d=decimal(odds)
 return p,(1/p if p else None),(p-1/d if p is not None else None),pplay*(win*(d-1)-loss)
def novig(a,b):
 x,y=1/decimal(a),1/decimal(b);return x/(x+y)
def counts_cdf(method,k,x,minutes):
 if k<0:return 0.
 mu=np.mean(x);var=np.var(x,ddof=1);mu=max(mu,1e-8)
 if method=='normal':return float(ndtr((k+.5-mu)/max(math.sqrt(var),.5)))
 if method=='poisson':return float(pdtr(k,mu))
 if method=='neg_binomial':
  if var<=mu:return float(pdtr(k,mu))
  shape=mu*mu/(var-mu);return float(betainc(shape,k+1,shape/(shape+mu)))
 if method=='empirica':return float((sum(x<=k)+pdtr(k,mu))/(len(x)+1))
 if method=='gamma_poisson':
  shape=1+sum(x);rate=.5+len(x);return float(betainc(shape,k+1,rate/(rate+1)))
 if method=='mezcla_minutos':
  rate=sum(x)/sum(minutes);return float(np.mean(pdtr(k,np.maximum(.000001,minutes*rate))))
 raise ValueError(method)
def masses(cdf,line):
 lo=cdf(math.ceil(line)-1);hi=cdf(math.floor(line));return max(0.,1-hi),max(0.,hi-lo),max(0.,lo)
