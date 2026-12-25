"""Vorschau: Tempo je Aufnahme nach verlängerten Satz- und Kommapausen und Dehnung. python3 tempo.py"""
import json,re
from hoer import silben
S={s['id']:s for s in json.load(open('segmente.json'))}; Q=json.load(open('messung.json'))
SATZ={'1':0.85,'2':0.80,'3':0.55,'4':0.66,'m':0.70}; KOMMA={'1':0.34,'2':0.32,'3':0.26,'4':0.28,'m':0.28}; ZIEL={'1':225,'2':238,'3':250,'4':250,'m':238}; MAXF=1.12
def art(k):
    i=S[k]['teile'][0]; return 'm' if i.endswith('mod') else i[2]
if __name__=='__main__':
    for k,s in S.items():
        if k.startswith('A') or k not in Q: continue
        q=Q[k]; t=art(k); txt=' '.join(re.sub(r'\[.*?\]\s*','',p) for p in s['t'].split('\n\n')); syl=silben(txt)
        d=sum(b-a for a,b in zip(q['von'],q['bis'])); plus=sum(max(0,SATZ[t]-(b-a)) for _,a,b in q['satz'])
        W=q['woerter']; kom=0;n=0
        for (w,a,b),(w2,a2,b2) in zip(W,W[1:]):
            if w.endswith(',') and a is not None and a2 is not None: n+=1; kom+=0.12
        f=max(1.0,min(MAXF,syl/(d+plus+kom)*60/ZIEL[t])); r=syl/((d+plus+kom)*f)*60
        print(f"{k:28s}{t} roh {syl/d*60:4.0f}  mit Pausen {syl/(d+plus+kom)*60:4.0f}  Faktor {f:.3f}  Ergebnis {r:4.0f} {'  <<<' if r>ZIEL[t]*1.04 else ''}")
