"""Read only the local GOAT export. Keep the scores and documented opening lines."""
import datetime, hashlib, json, sys, zipfile
from collections import defaultdict
from pathlib import Path

def instant(text):
    return datetime.datetime.fromisoformat(text.replace('Z', '+00:00'))
def output(source, target):
    offers = defaultdict(list)
    with zipfile.ZipFile(source) as archive:
        data = archive.read('calendario/partidos_finales.json')
        games = json.loads(data)
        for name in archive.namelist():
            if '/opening_odds/' in name:
                for q in json.loads(archive.read(name))['rows']:
                    if q.get('vendor') == 'fanduel' and q.get('opened_at'):
                        offers[q['game_id']].append(q)
        rows = []
        excluded = []
        for g in games:
            assert g['status_state']=='final' and not g['postponed'] and g['season']==2025
            scores = []
            for side, final in [('home','home_team_score'),('visitor','visitor_team_score')]:
                parts=[g[side+'_q'+str(i)] for i in range(1,5)]+[g[side+'_ot'+str(i)] for i in range(1,g['period']-3)]
                if not all(type(n)==int and n>=0 for n in parts) or sum(parts)!=g[final]: break
                scores.append(parts)
            if len(scores)!=2 or len(scores[0])<4:
                excluded.append(g['id'])
                continue
            valid=sorted([q for q in offers[g['id']] if instant(q['opened_at'])<instant(g['datetime'])],key=lambda q:instant(q['opened_at']))
            line=None
            if valid:
                first=[q for q in valid if q['opened_at']==valid[0]['opened_at']]
                vals={(q.get('spread_home_value'),q.get('spread_away_value'),q.get('total_value')) for q in first}
                if len(vals)==1:
                    h,a,t=next(iter(vals));line=[float(h) if h is not None and a is not None and float(h)==-float(a) else None,float(t) if t is not None and float(t)>0 else None,first[0]['opened_at']]
            rows.append([g['id'],g['datetime'],g['home_team']['id'],g['visitor_team']['id'],g['postseason'],*scores,line])
        assert len(rows)==len({g[0] for g in rows}) and len(rows)+len(excluded)==1322
        print('Accepted',len(rows),'quarantined',len(excluded))
        Path(target).write_text(json.dumps(dict(excluded=excluded,season=2025,availableFrom='2026-11-28T00:36:01.301Z',sourceSHA256=hashlib.sha256(data).hexdigest(),games=rows),separators=(',',':'))+'\n')
if __name__=='__main__':
    output(*sys.argv[1:])
