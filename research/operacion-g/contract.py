"""Development grading only. A scoped archived rule and an individual contract are required."""
from datetime import date
def grade(f,score):
 if f.get('book')!='FanDuel' or f.get('region')!='PR' or not f.get('terms_receipt') or f.get('override')!='checked' or f['effective']>f['decision_date']:return 'PENDING_RULE'
 if score.get('status')!='FINAL' or not score.get('period_complete'):return 'PENDING_RESULT' if not score.get('void_confirmed') else 'VOID'
 if f['market'] in ('assists','rebounds'):
  if score.get('played') is False:return 'VOID'
  if not score.get('played') or score.get('value') is None:return 'PENDING_RESULT'
  v=(score['value']-f['line'])*(1 if f['side']=='over' else -1)
 else:
  if f['period']!='h2' or not score.get('ot_verified'):return 'PENDING_RESULT'
  h,a=score['h2_including_ot'];m=f['market']
  if m=='moneyline' and h==a:return 'VOID' if f.get('ways')==2 else 'WIN' if f.get('ways')==3 and f['side']=='draw' else 'LOSS' if f.get('ways')==3 else 'PENDING_RULE'
  if m=='moneyline' and f['side']=='draw':return 'LOSS'
  if m in ('moneyline','spread'):v=(h-a)*(1 if f['side']=='home' else -1)+(f['line'] if m=='spread' else 0)
  elif m=='total':v=(h+a-f['line'])*(1 if f['side']=='over' else -1)
  else:return 'PENDING_RULE'
 return 'WIN' if v>0 else 'LOSS' if v<0 else 'PUSH'
if __name__=='__main__':
 f=dict(book='FanDuel',region='PR',terms_receipt='test-only',override='checked',effective='2026-07-30',decision_date='2026-12-01',market='moneyline',period='h2',side='home',ways=2)
 s=dict(status='FINAL',period_complete=True,ot_verified=True,h2_including_ot=[55,55])
 for fp,sp,result in [({}, {},'VOID'),({'ways':3,'side':'draw'},{},'WIN'),({'market':'spread','line':2},{},'WIN'),({'market':'total','side':'over','line':110},{},'PUSH'),({}, dict(ot_verified=False),'PENDING_RESULT'),({},dict(status='SUSPENDED'),'PENDING_RESULT'),({},dict(status='SUSPENDED',void_confirmed=True),'VOID'),({'book':'HoopsAPI'},{},'PENDING_RULE'),({'market':'assists'},{'played':False},'VOID'),({'decision_date':'2026-06-01'},{},'PENDING_RULE')]:assert grade(f|fp,s|sp)==result
 print('PASS ten scoped rule scenarios')
