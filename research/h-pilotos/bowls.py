"""Grade original frozen team totals after identity, time and final checks."""
import csv,json,sys
from datetime import datetime
def clock(s):return datetime.fromisoformat(s.replace('Z','+00:00'))
def evaluate(original,final):
 if original['event']!=final.get('event') or str(original['team']) not in final.get('score',{}):raise ValueError('different fixture or team')
 if not final.get('official_url') or final.get('status')!='FINAL' or clock(final['received'])<clock(original['game_tip']) or clock(original['challenger_frozen'])>=clock(original['game_tip']):return None
 score=final['score'][str(original['team'])]
 if type(score) is not int or score<0:raise ValueError('invalid score')
 return {**original,'actual':score,'error_rival':abs(float(original['challenger'])-score),'error_L5':abs(float(original['recent_L5'])-score),'error_original':abs(float(original['baseline_projection'])-score) if original.get('baseline_projection') else None,'error_linea_equipo':abs(float(original['team_total'])-score) if original.get('team_total') else None,'fuente':final['official_url'],'recibido':final['received']}
if __name__=='__main__':
 rows=list(csv.DictReader(open(sys.argv[1])));assert len(rows)==8 and len({r['event'] for r in rows})==4
 for r in rows:
  f=dict(event=r['event'],score={r['team']:28},official_url='fixture',status='IN_PROGRESS',received=r['game_tip'])
  assert evaluate(r,f) is None
  z=evaluate(r,{**f,'status':'FINAL'});assert z['error_linea_equipo'] is None and z['challenger_frozen']==r['challenger_frozen']
  try:evaluate(r,{**f,'event':'different'})
  except ValueError:continue
  raise AssertionError('wrong event accepted')
 print('PASS eight originals; separate event, fixture grades, pending official and price rules')
