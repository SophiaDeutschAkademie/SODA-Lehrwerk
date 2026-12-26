"""Fertige Aufnahmen in den Prüfungsbildschirm übernehmen: python3 einsetzen.py 4 5   (nach bau.py und pruef.py)

kopiert fertig/N/*.mp3 nach testdaf/audio/N/ und trägt in data/mtN.json ein: Dauer und Zeiten der Texte, Pausen vor dem Hörtext,
Einleitung und Frage der Sprechaufgaben; entfernt meta.ohne_audio. Danach build-digital.py und build-index.py ausführen."""
import json, os, shutil, sys
from bau import APP, LESEN, NACH
from segmente import EINLEITUNG, FRAGE

for n in map(int, sys.argv[1:]):
    p = f'{APP}/digital-src/data/mt{n}.json'; d = json.load(open(p, encoding='utf-8')); Z = json.load(open(f'fertig/zeiten{n}.json', encoding='utf-8')); o = f'{APP}/audio/{n}'; os.makedirs(o, exist_ok=True)
    for t in d['hoeren']:
        h = t['id']; assert t['nach'] == NACH[h], (h, t['nach']); t['lesen'] = LESEN[h]; t['narrDur'] = Z[f'N-{h}']['dauer']; t['audioDur'] = Z[h]['dauer']; S = Z[h]['stellen']; assert len(S) == len(t['transkript']), h
        for q, (i, a, b) in enumerate(S): assert int(i.split('_')[1]) == q + 1, i; t['transkript'][q]['start'], t['transkript'][q]['end'] = a, b
    for q, t in enumerate(d['sprechen']):
        k = t['id']; s = k.replace('SP', 'S'); t['narrDur'] = Z[f'N-{s}']['dauer']; wer, satz = FRAGE[n][k]
        if t.get('beitrag_audio'): t['beitrag_dur'] = Z[f'{s}-B']['dauer']
        ph = [x for x in t['phasen'] if x[0] != 'frage']; assert ph[-1][0] == 'sprechen'; ph.insert(len(ph) - 1, ['frage', Z[f'{s}-F']['dauer']])
        neu = {}   # die neuen Felder stehen bei der Aufgabe, nicht am Ende
        for a, b in t.items():
            if a in ('einleitung', 'frage', 'frage_sprecher', 'frage_audio'): continue
            if a == 'situation': neu['einleitung'] = EINLEITUNG[k]
            neu[a] = ph if a == 'phasen' else b
            if a == 'phasen': neu.update(frage=satz, frage_sprecher=wer, frage_audio=f'{s}-F')
        d['sprechen'][q] = neu
    d['meta'].pop('ohne_audio', None)
    for f in Z: shutil.copyfile(f'fertig/{n}/{f}.mp3', f'{o}/{f}.mp3')
    open(p, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
    print(n, len(Z), 'Dateien', round(sum(os.path.getsize(f'{o}/{f}.mp3') for f in Z) / 1048576, 1), 'MB; Hören', round(sum(t['narrDur'] + t['lesen'] + t['audioDur'] + t['nach'] + 2 for t in d['hoeren']) / 60, 1), 'min; Sprechen', round(sum(t['narrDur'] + sum(t['beitrag_dur'] if x[0] == 'hoeren' else x[1] for x in t['phasen']) + 4 for t in d['sprechen']) / 60, 1), 'min')
