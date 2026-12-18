import json,sys,statistics as S
d=json.load(open(sys.argv[1]))
def m(a,k):
    v=[x[k] for x in a if x.get(k) is not None];return round(S.mean(v),1) if v else None
def md(a,k):
    v=[x[k] for x in a if x.get(k) is not None];return round(S.median(v),1) if v else None
print('By act (avg over floors): clear kpm / clear life%/s / boss TTK median / boss deaths / boss fail%')
for act in range(5):
    lo,hi=act*5+1,act*5+5
    row=[]
    for c in ['warrior','rogue','mage','guardian']:
        cl=[x for x in d if lo<=x['f']<=hi and x['cls']==c and x['mode']=='clear']
        bo=[x for x in d if lo<=x['f']<=hi and x['cls']==c and x['mode']=='boss']
        fail=round(100*sum(1 for x in bo if x['bossT'] is None)/max(1,len(bo)))
        row.append(f"{c[:4]} {m(cl,'kpm')}/{m(cl,'lifePct')}/{md(bo,'bossT')}s/{m(bo,'deaths')}/{fail}%")
    print(f'act{act+1}', ' | '.join(row))
print()
print('Boss and mini floors, TTK median by class (fail% in brackets)')
for f in sorted(set(x['f'] for x in d if x['mode']=='boss')):
    row=[]
    for c in ['warrior','rogue','mage','guardian']:
        bo=[x for x in d if x['f']==f and x['cls']==c]
        fail=round(100*sum(1 for x in bo if x['bossT'] is None)/max(1,len(bo)))
        row.append(f"{c[:4]} {md(bo,'bossT')}s d{m(bo,'deaths')} [{fail}%]")
    print(f'f{f:2}', ' | '.join(row))
print()
sk={}
for x in d:
    if x['mode']!='boss' or not x.get('sk'):continue
    sk.setdefault((x['cls'],x['sk']),[]).append(x)
print('Main skill on boss fights: n, median TTK relative to that floor median, fail%')
fm={f:S.median([x['bossT'] or 150 for x in d if x['f']==f and x['mode']=='boss']) for f in set(x['f'] for x in d if x['mode']=='boss')}
rows=[]
for (c,n),a in sk.items():
    if len(a)<3:continue
    rel=S.median([(x['bossT'] or 150)/fm[x['f']] for x in a]);fail=round(100*sum(1 for x in a if x['bossT'] is None)/len(a))
    rows.append((rel,c,n,len(a),fail))
for r in sorted(rows):print(f'{r[1]:9}{r[2]:18} n{r[3]:3} rel {r[0]:.2f} fail {r[4]}%')
