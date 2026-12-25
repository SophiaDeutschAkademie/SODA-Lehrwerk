"""roh/<k>.mp3 -> sauber/<k>.wav: Tiefenrumpeln weg, −20 LUFS, bei verrauschten Aufnahmen Entrauschen. python3 sauber.py [k …]"""
import json,os,subprocess,sys
import numpy as np
from hoer import SR,ff,lies,rahmen
from lautheit import lufs
S={s['id']:s for s in json.load(open('segmente.json',encoding='utf-8'))}; os.makedirs('sauber',exist_ok=True)
RAUSCHT={'4_HerrBrückner':(110,14),'5_HerrKaya':(110,14),'4_FrauLindner':(90,12),'5_AnsageApotheke':(90,12),'4_Frau2':(80,10),'4_ModeratorVerkehr':(80,10),'5_Nachrichtensprecherin':(80,10),'4_ModeratorinWetter':(80,10),'4_Frau1':(80,10),
 '4_Mann1':(75,8),'3_ModeratorVerkehr':(75,8),'3_ModeratorWetter':(75,8),'4_DurchsageFlughafen':(75,8),'3_Mutter1':(75,6),'4_Mann2':(75,6),
 '2_Lieferservice':(90,10),'1_Lehrerin':(80,10),'1_Mutter':(80,8),'1_AnsageFonvia':(80,8),'1_HerrTesfaye':(75,6),'2_FrauMendes':(75,6),'1_FrauAhmadi':(75,6)}   # k -> (Hochpass, Rauschminderung in dB)
def boden(x):
    e,_=rahmen(x,20); return round(float(np.percentile(e,3)-np.percentile(e,95)),1)
def mach(k):
    x=lies(f'roh/{k}.mp3'); h,nr=RAUSCHT.get(k,(65,0)); y=ff(x,f'highpass=f={h}:p=2' + (f',highpass=f={h}:p=2' if h>=90 else '')); y=y*10**((-20-lufs(y))/20)
    if nr:
        # Rauschpegel aus den leisesten Stellen schätzen, damit afftdn weiß, was Rauschen ist
        e,_=rahmen(y,20); nf=float(np.clip(np.percentile(e,4),-75,-30)); y=ff(y,f'afftdn=nr={nr}:nf={nf:.0f}:tn=1:gs=6'); y=y*10**((-20-lufs(y))/20)
    sp=np.abs(y).max(); y=y if sp<0.99 else y*0.99/sp
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','pcm_s24le',f'sauber/{k}.wav'],input=y.astype(np.float32).tobytes(),check=True); return boden(x),boden(y)
if __name__=='__main__':
    for k in sys.argv[1:] or S:
        a,b=mach(k)
        if k in RAUSCHT or b>-44: print(f'{k:28s} Ruhe {a} -> {b} dB unter der Sprache')
