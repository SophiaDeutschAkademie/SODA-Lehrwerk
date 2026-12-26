#!/usr/bin/env python3
"""SODA Formentrainer 데이터 만들기.

이 파일에 적은 명사·형용사·문장 틀·동사 목록으로 화면이 쓰는 assets/data.js 를 만듭니다.
  - 동사 변화형(현재·과거·명령형·접속법 II·현재완료·수동)은 규칙과 예외로 만들어 data.js 에 모두 풀어 적습니다.
    화면은 규칙을 다시 계산하지 않고 이 표만 씁니다.
  - 관사·형용사 어미는 표(약변화·혼합변화·강변화)가 정하므로 engine.js 가 문장을 만들 때 고릅니다.
  - engine.js 의 DRILLS 에 cur: 1 이 붙은 연습의 문항은 문장을 하나씩 적어 둔 tools/a1b1.py(A1–B1)와 tools/b2c1.py(B2 · C1)가
    모두 만들고, 여기서 data.js 의 cur 에 넣습니다. 이 연습들의 문장을 고치려면 그 두 파일을 고치세요.

실행: python3 formentrainer/tools/build.py   (끝에 tools/stamp.py 로 index.html 의 ?v= 값도 바꿉니다)
확인: python3 formentrainer/tools/verify_lex.py   동사·명사 형태를 UniMorph 사전과 대조
      node formentrainer/tools/dump.js 60 1 > /tmp/ft-items.json && python3 formentrainer/tools/verify.py /tmp/ft-items.json
                                                 만들어지는 문항을 칸마다 모아 엔진과 따로 짠 표로 다시 채점
"""
import collections
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)

# ───────────────────────── 명사 ─────────────────────────
# (단어, 성 m/f/n/p(복수만), 복수, 2격 단수, 범주, 이 명사와 쓰는 형용사, 뜻, n-변화 단수 형태)
#   범주: person 사람 · family 가족 · animal 동물 · thing 물건 · carry 들고 다니는 것 · clothes 옷 · furniture 가구
#         vehicle 탈것 · building 건물 · place 장소 · walk 걸어서 지나가는 곳 · food 음식(셀 수 있음) · mass 물질명사
#         drink 마실 것 · event 일·행사 · weather 날씨 · school 성적 · media 책·영화
N = [
    ('Mann', 'm', 'Männer', 'Mannes', 'person', 'nett jung alt freundlich', '남자'),
    ('Frau', 'f', 'Frauen', 'Frau', 'person', 'nett jung alt freundlich', '여자'),
    ('Kind', 'n', 'Kinder', 'Kindes', 'person', 'klein lustig süß', '아이'),
    ('Freund', 'm', 'Freunde', 'Freundes', 'person', 'gut alt neu nett', '친구'),
    ('Freundin', 'f', 'Freundinnen', 'Freundin', 'person', 'gut alt neu nett', '친구(여자)'),
    ('Lehrer', 'm', 'Lehrer', 'Lehrers', 'person', 'neu nett streng jung', '선생님'),
    ('Lehrerin', 'f', 'Lehrerinnen', 'Lehrerin', 'person', 'neu nett streng jung', '선생님(여자)'),
    ('Arzt', 'm', 'Ärzte', 'Arztes', 'person', 'neu gut jung freundlich', '의사'),
    ('Ärztin', 'f', 'Ärztinnen', 'Ärztin', 'person', 'neu gut jung freundlich', '의사(여자)'),
    ('Bruder', 'm', 'Brüder', 'Bruders', 'person family', 'klein jung', '형제'),
    ('Schwester', 'f', 'Schwestern', 'Schwester', 'person family', 'klein jung', '자매'),
    ('Sohn', 'm', 'Söhne', 'Sohnes', 'person family', 'klein jung', '아들'),
    ('Tochter', 'f', 'Töchter', 'Tochter', 'person family', 'klein jung', '딸'),
    ('Vater', 'm', 'Väter', 'Vaters', 'person family', '', '아버지'),
    ('Mutter', 'f', 'Mütter', 'Mutter', 'person family', '', '어머니'),
    ('Kollege', 'm', 'Kollegen', 'Kollegen', 'person', 'neu nett freundlich jung', '동료', 'Kollegen'),
    ('Kollegin', 'f', 'Kolleginnen', 'Kollegin', 'person', 'neu nett freundlich jung', '동료(여자)'),
    ('Student', 'm', 'Studenten', 'Studenten', 'person', 'neu jung fleißig', '대학생', 'Studenten'),
    ('Nachbar', 'm', 'Nachbarn', 'Nachbarn', 'person', 'neu nett alt laut', '이웃', 'Nachbarn'),
    ('Nachbarin', 'f', 'Nachbarinnen', 'Nachbarin', 'person', 'neu nett alt laut', '이웃(여자)'),
    ('Junge', 'm', 'Jungen', 'Jungen', 'person', 'klein nett lustig', '소년', 'Jungen'),
    ('Mädchen', 'n', 'Mädchen', 'Mädchens', 'person', 'klein nett lustig', '소녀'),
    ('Kunde', 'm', 'Kunden', 'Kunden', 'person', 'neu freundlich', '고객', 'Kunden'),
    ('Herr', 'm', 'Herren', 'Herrn', 'person', 'alt freundlich', '신사', 'Herrn'),
    ('Chef', 'm', 'Chefs', 'Chefs', 'person', 'neu streng freundlich', '상사'),
    ('Eltern', 'p', 'Eltern', '', 'person family', '', '부모님'),
    ('Leute', 'p', 'Leute', '', 'person', 'nett jung freundlich', '사람들'),
    ('Hund', 'm', 'Hunde', 'Hundes', 'animal', 'klein groß süß schwarz alt', '개'),
    ('Katze', 'f', 'Katzen', 'Katze', 'animal', 'klein süß schwarz weiß alt', '고양이'),
    ('Pferd', 'n', 'Pferde', 'Pferdes', 'animal', 'groß schön schnell weiß', '말'),
    ('Vogel', 'm', 'Vögel', 'Vogels', 'animal', 'klein bunt schön', '새'),
    ('Tisch', 'm', 'Tische', 'Tisches', 'thing furniture', 'neu alt groß klein rund', '탁자'),
    ('Stuhl', 'm', 'Stühle', 'Stuhls', 'thing furniture', 'neu alt bequem klein', '의자'),
    ('Schrank', 'm', 'Schränke', 'Schranks', 'thing furniture', 'neu alt groß weiß', '옷장'),
    ('Computer', 'm', 'Computer', 'Computers', 'thing', 'neu alt schnell', '컴퓨터'),
    ('Schlüssel', 'm', 'Schlüssel', 'Schlüssels', 'thing carry', 'neu alt klein', '열쇠'),
    ('Rucksack', 'm', 'Rucksäcke', 'Rucksacks', 'thing carry', 'neu alt groß schwer blau', '배낭'),
    ('Mantel', 'm', 'Mäntel', 'Mantels', 'thing carry clothes', 'neu warm schwarz lang', '외투'),
    ('Pullover', 'm', 'Pullover', 'Pullovers', 'thing clothes', 'neu warm rot blau', '스웨터'),
    ('Lampe', 'f', 'Lampen', 'Lampe', 'thing furniture', 'neu alt hell schön', '램프'),
    ('Tasche', 'f', 'Taschen', 'Tasche', 'thing carry', 'neu schwer schwarz groß klein', '가방'),
    ('Uhr', 'f', 'Uhren', 'Uhr', 'thing carry', 'neu alt schön', '시계'),
    ('Jacke', 'f', 'Jacken', 'Jacke', 'thing carry clothes', 'neu warm schwarz rot blau', '재킷'),
    ('Brille', 'f', 'Brillen', 'Brille', 'thing carry', 'neu alt schwarz rund', '안경'),
    ('Tür', 'f', 'Türen', 'Tür', 'thing', 'alt neu weiß rot', '문'),
    ('Kamera', 'f', 'Kameras', 'Kamera', 'thing carry', 'neu alt gut klein', '카메라'),
    ('Buch', 'n', 'Bücher', 'Buches', 'thing carry media', 'neu alt dick interessant spannend', '책'),
    ('Handy', 'n', 'Handys', 'Handys', 'thing carry', 'neu alt klein', '휴대폰'),
    ('Fahrrad', 'n', 'Fahrräder', 'Fahrrads', 'thing vehicle', 'neu alt rot schnell schwarz', '자전거'),
    ('Bild', 'n', 'Bilder', 'Bildes', 'thing', 'schön alt neu groß', '그림'),
    ('Sofa', 'n', 'Sofas', 'Sofas', 'thing furniture', 'neu alt bequem groß rot', '소파'),
    ('Bett', 'n', 'Betten', 'Bettes', 'thing furniture', 'neu alt bequem groß', '침대'),
    ('Kleid', 'n', 'Kleider', 'Kleides', 'thing clothes', 'neu schön rot schwarz lang', '원피스'),
    ('Hemd', 'n', 'Hemden', 'Hemdes', 'thing clothes', 'neu weiß blau', '셔츠'),
    ('Fenster', 'n', 'Fenster', 'Fensters', 'thing', 'groß klein offen', '창문'),
    ('Auto', 'n', 'Autos', 'Autos', 'vehicle', 'neu alt schnell rot schwarz klein groß', '자동차'),
    ('Bus', 'm', 'Busse', 'Busses', 'vehicle', 'voll leer neu gelb', '버스'),
    ('Zug', 'm', 'Züge', 'Zuges', 'vehicle', 'schnell voll leer pünktlich', '기차'),
    ('Taxi', 'n', 'Taxis', 'Taxis', 'vehicle', 'leer gelb', '택시'),
    ('Straßenbahn', 'f', 'Straßenbahnen', 'Straßenbahn', 'vehicle', 'voll neu leer', '트램'),
    ('U-Bahn', 'f', 'U-Bahnen', 'U-Bahn', 'vehicle', 'voll leer neu', '지하철'),
    ('Haus', 'n', 'Häuser', 'Hauses', 'building place', 'alt neu groß klein schön modern', '집'),
    ('Wohnung', 'f', 'Wohnungen', 'Wohnung', 'building place', 'neu groß klein hell ruhig schön', '집(아파트)'),
    ('Hotel', 'n', 'Hotels', 'Hotels', 'building place', 'neu gut billig modern ruhig', '호텔'),
    ('Restaurant', 'n', 'Restaurants', 'Restaurants', 'building place', 'neu gut italienisch gemütlich', '식당'),
    ('Bahnhof', 'm', 'Bahnhöfe', 'Bahnhofs', 'building place walk', 'neu groß alt', '기차역'),
    ('Bibliothek', 'f', 'Bibliotheken', 'Bibliothek', 'building place', 'neu groß ruhig modern', '도서관'),
    ('Schule', 'f', 'Schulen', 'Schule', 'building place', 'neu alt groß', '학교'),
    ('Kino', 'n', 'Kinos', 'Kinos', 'building place', 'neu alt klein', '영화관'),
    ('Supermarkt', 'm', 'Supermärkte', 'Supermarkts', 'building place', 'neu groß billig', '슈퍼마켓'),
    ('Café', 'n', 'Cafés', 'Cafés', 'building place', 'neu gemütlich klein', '카페'),
    ('Stadt', 'f', 'Städte', 'Stadt', 'place walk', 'groß klein schön alt', '도시'),
    ('Park', 'm', 'Parks', 'Parks', 'place walk', 'groß schön ruhig', '공원'),
    ('Apfel', 'm', 'Äpfel', 'Apfels', 'food', 'grün rot frisch süß', '사과'),
    ('Kuchen', 'm', 'Kuchen', 'Kuchens', 'food', 'lecker frisch warm süß', '케이크'),
    ('Brötchen', 'n', 'Brötchen', 'Brötchens', 'food', 'frisch warm lecker', '작은 빵'),
    ('Suppe', 'f', 'Suppen', 'Suppe', 'food', 'warm heiß lecker scharf', '수프'),
    ('Tomate', 'f', 'Tomaten', 'Tomate', 'food', 'rot frisch', '토마토'),
    ('Wasser', 'n', '', 'Wassers', 'mass drink', 'kalt warm heiß frisch', '물'),
    ('Kaffee', 'm', '', 'Kaffees', 'mass drink', 'heiß kalt schwarz stark frisch', '커피'),
    ('Tee', 'm', '', 'Tees', 'mass drink', 'heiß grün schwarz kalt', '차'),
    ('Milch', 'f', '', 'Milch', 'mass drink', 'kalt warm frisch', '우유'),
    ('Saft', 'm', '', 'Safts', 'mass drink', 'kalt frisch süß', '주스'),
    ('Brot', 'n', '', 'Brotes', 'mass food', 'frisch lecker warm', '빵'),
    ('Käse', 'm', '', 'Käses', 'mass food', 'frisch französisch lecker', '치즈'),
    ('Obst', 'n', '', 'Obstes', 'mass food', 'frisch süß', '과일'),
    ('Gemüse', 'n', '', 'Gemüses', 'mass food', 'frisch grün', '채소'),
    ('Fleisch', 'n', '', 'Fleisches', 'mass food', 'frisch', '고기'),
    ('Musik', 'f', '', 'Musik', 'mass', 'laut klassisch gut modern', '음악'),
    ('Wetter', 'n', '', 'Wetters', 'weather', 'schlecht gut schön kalt', '날씨'),
    ('Regen', 'm', '', 'Regens', 'weather', 'stark', '비'),
    ('Note', 'f', 'Noten', 'Note', 'school', 'gut schlecht', '성적'),
    ('Unterricht', 'm', '', 'Unterrichts', 'event', 'lang interessant langweilig', '수업'),
    ('Pause', 'f', 'Pausen', 'Pause', 'event', 'kurz lang', '쉬는 시간'),
    ('Prüfung', 'f', 'Prüfungen', 'Prüfung', 'event', 'schwer wichtig lang mündlich', '시험'),
    ('Reise', 'f', 'Reisen', 'Reise', 'event', 'lang kurz schön spannend', '여행'),
    ('Film', 'm', 'Filme', 'Films', 'event media', 'lang spannend langweilig neu interessant', '영화'),
    ('Spiel', 'n', 'Spiele', 'Spiels', 'event', 'spannend wichtig lang', '경기'),
    ('Termin', 'm', 'Termine', 'Termins', 'event', 'wichtig neu', '약속'),
    ('Konzert', 'n', 'Konzerte', 'Konzerts', 'event', 'lang laut', '콘서트'),
    ('Unfall', 'm', 'Unfälle', 'Unfalls', 'event', 'schwer klein', '사고'),
    ('Stau', 'm', 'Staus', 'Staus', 'event', 'lang', '교통 체증'),
    ('Streik', 'm', 'Streiks', 'Streiks', 'event', 'lang', '파업'),
    ('Ferien', 'p', 'Ferien', '', 'event', 'lang schön', '방학'),
]

# 형용사 뜻(풀이 화면에 씁니다). 어간이 바뀌는 형용사(hoch→hoh-, dunkel→dunkl-, teuer→teur-)는 어미 연습에서 뺐습니다.
ADJ = {
    'neu': '새', 'alt': '오래된·늙은', 'jung': '젊은', 'klein': '작은', 'groß': '큰', 'schön': '아름다운', 'gut': '좋은',
    'nett': '친절한', 'freundlich': '상냥한', 'lustig': '재미있는', 'süß': '귀여운·단', 'streng': '엄격한',
    'fleißig': '부지런한', 'laut': '시끄러운', 'schwarz': '검은', 'weiß': '흰', 'rot': '빨간', 'blau': '파란', 'grün': '초록색의',
    'gelb': '노란', 'bunt': '알록달록한', 'braun': '갈색의', 'rund': '둥근', 'bequem': '편안한', 'schnell': '빠른', 'schwer': '무거운·어려운',
    'warm': '따뜻한', 'lang': '긴', 'hell': '밝은', 'dick': '두꺼운', 'interessant': '흥미로운', 'spannend': '긴장감 있는',
    'offen': '열린', 'voll': '가득 찬', 'leer': '빈', 'pünktlich': '제시간의', 'modern': '현대적인', 'ruhig': '조용한',
    'billig': '싼', 'italienisch': '이탈리아의', 'gemütlich': '아늑한', 'frisch': '신선한', 'lecker': '맛있는', 'heiß': '뜨거운',
    'scharf': '매운', 'kalt': '차가운', 'stark': '강한·진한', 'französisch': '프랑스의', 'klassisch': '고전의', 'schlecht': '나쁜',
    'kurz': '짧은', 'wichtig': '중요한', 'mündlich': '말로 하는', 'langweilig': '지루한',
}

# ───────────────────────── 문장 틀 ─────────────────────────
# c: 격 N 1격 · A 4격 · D 3격 · G 2격
# sg / pl: 단수·복수 문장({NP} 자리에 관사·형용사·명사가 들어갑니다). pl 이 없으면 단수만.
# cats: 넣을 수 있는 명사 범주.  arts: 쓸 수 있는 관사 — def 정관사 · dies dieser류 · ein 부정관사 · kein · poss 소유관사 · none 관사 없음(복수·물질명사·수량사)
#   def가 없는 틀은 zu·bei·von·in처럼 정관사와 줄어드는 전치사(zum·beim·vom·im)라서 정관사를 쓰지 않습니다.
# why: 이 격을 쓰는 까닭(풀이에 그대로 나옵니다)
T = [
    dict(id='n-das', c='N', sg='Das ist {NP}.', pl='Das sind {NP}.', cats='*', arts='def ein kein poss none', why='Das ist 뒤의 명사는 1격이에요.'),
    dict(id='n-wo', c='N', sg='Wo ist {NP}?', pl='Wo sind {NP}?', cats='person animal thing vehicle', arts='def poss', why='주어는 1격이에요.'),
    dict(id='n-kommt', c='N', sg='{NP} kommt gleich.', pl='{NP} kommen gleich.', cats='person vehicle', arts='def ein poss', why='주어는 1격이에요.', no='Auto Fahrrad'),
    dict(id='n-gefaellt', c='N', sg='{NP} gefällt mir.', pl='{NP} gefallen mir.', cats='thing vehicle building place animal', arts='def dies poss none', why='gefallen의 주어는 1격이에요. mir가 3격이에요.', also='Musik', jed='1', all='1', adjno='voll leer schwer offen pünktlich'),
    dict(id='n-wohnt', c='N', sg='Hier wohnt {NP}.', pl='Hier wohnen {NP}.', cats='person', arts='def ein poss none', why='주어는 1격이에요.'),
    dict(id='n-schmeckt', c='N', sg='{NP} schmeckt gut.', pl='{NP} schmecken gut.', cats='food drink', arts='def poss none', why='schmecken의 주어는 1격이에요.'),
    dict(id='a-sehe', c='A', sg='Ich sehe {NP}.', pl='Ich sehe {NP}.', cats='person animal thing vehicle building place', arts='def dies ein poss none', why='sehen은 4격 목적어와 써요.', all='1'),
    dict(id='a-suche', c='A', sg='Ich suche {NP}.', pl='Ich suche {NP}.', cats='person animal carry', arts='def ein poss none', why='suchen은 4격 목적어와 써요.'),
    dict(id='a-suche2', c='A', sg='Ich suche {NP}.', pl='', cats='building', arts='def ein', why='suchen은 4격 목적어와 써요.', only='Supermarkt Hotel Bibliothek Café Restaurant Kino'),
    dict(id='a-kaufe', c='A', sg='Ich kaufe {NP}.', pl='Ich kaufe {NP}.', cats='thing vehicle food', arts='def dies ein kein none', why='kaufen은 4격 목적어와 써요.', no='Bus Zug Taxi Straßenbahn U-Bahn Tür Fenster', all='1'),
    dict(id='a-brauchen', c='A', sg='Wir brauchen {NP}.', pl='Wir brauchen {NP}.', cats='thing', arts='def ein kein none', why='brauchen은 4격 목적어와 써요.', also='Auto Taxi Haus Wohnung Hotel', no='Tür Fenster Bild'),
    dict(id='a-gibt', c='A', sg='Hier gibt es {NP}.', pl='Hier gibt es {NP}.', cats='building', arts='ein kein none', why='es gibt 뒤의 명사는 4격이에요.', also='Brot Käse Obst Gemüse Fleisch'),
    dict(id='a-habe', c='A', sg='Ich habe {NP}.', pl='Ich habe {NP}.', cats='family animal thing vehicle', arts='ein kein none', why='haben은 4격 목적어와 써요.', no='Vater Mutter Eltern Vogel Bus Zug Taxi Straßenbahn U-Bahn Tür Fenster'),
    dict(id='a-besuche', c='A', sg='Ich besuche {NP}.', pl='Ich besuche {NP}.', cats='person', arts='def ein poss none', why='besuchen은 4격 목적어와 써요.'),
    dict(id='a-fuer', c='A', sg='Das Geschenk ist für {NP}.', pl='Das Geschenk ist für {NP}.', cats='person', arts='def ein poss none', why='für 뒤에는 4격이 와요.'),
    dict(id='a-ohne', c='A', sg='Ich gehe nie ohne {NP} aus dem Haus.', pl='', cats='carry', arts='def poss', why='ohne 뒤에는 4격이 와요.', own='ich'),
    dict(id='a-durch', c='A', sg='Wir gehen durch {NP}.', pl='', cats='walk', arts='def', why='durch 뒤에는 4격이 와요.'),
    dict(id='a-trinke', c='A', sg='Ich trinke gern {NP}.', pl='', cats='drink', arts='none', why='trinken은 4격 목적어와 써요.'),
    dict(id='a-hoere', c='A', sg='Ich höre gern {NP}.', pl='', cats='mass', arts='none', why='hören은 4격 목적어와 써요.', only='Musik', adj='laut klassisch modern'),
    dict(id='a-esse', c='A', sg='Ich esse gern {NP}.', pl='Ich esse gern {NP}.', cats='food', arts='none', why='essen은 4격 목적어와 써요.', no='Kuchen'),
    dict(id='d-helfe', c='D', sg='Ich helfe {NP}.', pl='Ich helfe {NP}.', cats='person', arts='def dies ein poss none', why='helfen은 3격 목적어와 써요.', jed='1', all='1'),
    dict(id='d-gehoert', c='D', sg='Das gehört {NP}.', pl='Das gehört {NP}.', cats='person', arts='def ein poss', why='gehören은 3격 목적어와 써요.'),
    dict(id='d-danke', c='D', sg='Ich danke {NP}.', pl='Ich danke {NP}.', cats='person', arts='def poss', why='danken은 3격 목적어와 써요.'),
    dict(id='d-spreche', c='D', sg='Ich spreche mit {NP}.', pl='Ich spreche mit {NP}.', cats='person', arts='def dies ein poss none', why='mit 뒤에는 3격이 와요.', jed='1', all='1'),
    dict(id='d-fahre', c='D', sg='Ich fahre mit {NP}.', pl='', cats='vehicle', arts='def dies', why='mit 뒤에는 3격이 와요.'),
    dict(id='d-fahre2', c='D', sg='Ich fahre mit {NP} zur Arbeit.', pl='', cats='vehicle', arts='poss', why='mit 뒤에는 3격이 와요.', only='Auto Fahrrad', own='ich wir du'),
    dict(id='d-was', c='D', sg='Was ist mit {NP}?', pl='Was ist mit {NP}?', cats='person animal thing vehicle building', arts='def poss', why='mit 뒤에는 3격이 와요.'),
    dict(id='d-spiele', c='D', sg='Ich spiele mit {NP}.', pl='Ich spiele mit {NP}.', cats='animal', arts='def poss none', why='mit 뒤에는 3격이 와요.', also='Kind Kinder'),
    dict(id='d-bei', c='D', sg='Ich wohne bei {NP}.', pl='Ich wohne bei {NP}.', cats='person', arts='ein poss none', why='bei 뒤에는 3격이 와요.', only='Freund Freundin Bruder Schwester Sohn Tochter Eltern Kollege Kollegin'),
    dict(id='d-von', c='D', sg='Das Paket ist von {NP}.', pl='Das Paket ist von {NP}.', cats='person', arts='ein poss none', why='von 뒤에는 3격이 와요.'),
    dict(id='d-zu', c='D', sg='Ich gehe zu {NP}.', pl='Ich gehe zu {NP}.', cats='person', arts='ein poss none', why='zu 뒤에는 3격이 와요.', only='Arzt Ärztin Freund Freundin Eltern Bruder Schwester Lehrer Lehrerin Nachbar Nachbarin Kollege Kollegin Chef'),
    dict(id='d-aus', c='D', sg='Ich komme aus {NP}.', pl='', cats='building', arts='def', why='aus 뒤에는 3격이 와요.'),
    dict(id='d-aus2', c='D', sg='Ich komme aus {NP}.', pl='', cats='building place', arts='ein', why='aus 뒤에는 3격이 와요.', only='Haus Wohnung Stadt'),
    dict(id='d-in', c='D', sg='Ich wohne in {NP}.', pl='', cats='building place', arts='ein poss', why='위치(Wo?)를 말하는 in 뒤에는 3격이 와요.', only='Haus Wohnung Stadt Hotel'),
    dict(id='d-nach', c='D', sg='Wir treffen uns nach {NP}.', pl='', cats='event', arts='def', why='nach 뒤에는 3격이 와요.', only='Unterricht Film Spiel Konzert Pause Prüfung'),
    dict(id='d-tag', c='D', sg='Ich fange den Tag mit {NP} an.', pl='', cats='drink', arts='none', why='mit 뒤에는 3격이 와요.', only='Kaffee Tee', adj='heiß stark schwarz grün'),
    dict(id='d-kaese', c='D', sg='Ich esse gern Brot mit {NP}.', pl='', cats='food', arts='none', why='mit 뒤에는 3격이 와요.', only='Käse', adj='französisch frisch'),
    dict(id='d-koche', c='D', sg='Ich koche Tee mit {NP}.', pl='', cats='drink', arts='none', why='mit 뒤에는 3격이 와요.', only='Wasser Milch', adj='heiß frisch warm'),
    dict(id='g-zimmer', c='G', sg='Das ist das Zimmer {NP}.', pl='Das ist das Zimmer {NP}.', cats='person', arts='def ein poss', why='명사 뒤에서 「~의」를 말할 때는 2격이에요.'),
    dict(id='g-farbe', c='G', sg='Die Farbe {NP} gefällt mir.', pl='Die Farbe {NP} gefällt mir.', cats='thing vehicle', arts='def dies poss', why='명사 뒤에서 「~의」를 말할 때는 2격이에요.', also='Haus', adjno='voll leer schwer offen pünktlich ruhig rot blau schwarz weiß gelb grün bunt braun'),
    dict(id='g-name', c='G', sg='Wie ist der Name {NP}?', pl='', cats='animal', arts='def poss', why='명사 뒤에서 「~의」를 말할 때는 2격이에요.', also='Hotel Restaurant Café Kino Schule Bibliothek'),
    dict(id='g-wegen', c='G', sg='Wegen {NP} komme ich zu spät.', pl='Wegen {NP} komme ich zu spät.', cats='event weather', arts='def ein none', why='wegen 뒤에는 2격이 와요.', only='Stau Streik Unfall Termin Prüfung Wetter Regen', adj='schlecht kalt stark lang schwer wichtig mündlich klein'),
    dict(id='g-trotz', c='G', sg='Trotz {NP} gehen wir spazieren.', pl='', cats='weather', arts='def none', why='trotz 뒤에는 2격이 와요.', adj='schlecht kalt stark'),
    dict(id='g-waehrend', c='G', sg='Während {NP} schaue ich nicht aufs Handy.', pl='Während {NP} schaue ich nicht aufs Handy.', cats='event', arts='def ein', why='während 뒤에는 2격이 와요.', only='Unterricht Film Konzert Reise Spiel Ferien'),
    dict(id='g-musik', c='G', sg='Wegen {NP} kann ich nicht schlafen.', pl='', cats='mass', arts='def dies none', why='wegen 뒤에는 2격이 와요.', only='Musik', adj='laut'),
    dict(id='g-noten', c='G', sg='', pl='Trotz {NP} ist er traurig.', cats='school', arts='none', why='trotz 뒤에는 2격이 와요.', adj='gut'),
]

# 관사 없이(강변화) 쓰는 수량사: 복수 앞에서만
QUANT = ['zwei', 'drei', 'viele', 'einige']

# ───────────────────────── 인칭대명사 ─────────────────────────
# 대상: [화면에 보이는 단서, 뜻, 1격, 4격, 3격]
PRON = {
    'ich': ['ich', '나', 'ich', 'mich', 'mir'],
    'du': ['du', '너', 'du', 'dich', 'dir'],
    'er': ['er', '그', 'er', 'ihn', 'ihm'],
    'sie3': ['sie', '그녀', 'sie', 'sie', 'ihr'],
    'es': ['es', '그것·아이', 'es', 'es', 'ihm'],
    'wir': ['wir', '우리', 'wir', 'uns', 'uns'],
    'ihr': ['ihr', '너희', 'ihr', 'euch', 'euch'],
    'sie6': ['sie', '그들', 'sie', 'sie', 'ihnen'],
    'Sie': ['Sie', '존칭', 'Sie', 'Sie', 'Ihnen'],
}
# (격, 문장, 넣지 않는 대상, 까닭) — {P} 자리에 대명사. es는 사람(das Kind)을 가리킬 때만, 전치사 뒤에는 넣지 않습니다.
PRON_T = [
    ('A', 'Ich besuche {P} morgen.', 'ich wir es', 'besuchen은 4격 목적어와 써요.'),
    ('A', 'Kennst du {P}?', 'du ihr Sie', 'kennen은 4격 목적어와 써요.'),
    ('A', 'Der Lehrer fragt {P}.', '', 'fragen은 4격 목적어와 써요.'),
    ('A', 'Ich vermisse {P}.', 'ich wir', 'vermissen은 4격 목적어와 써요.'),
    ('A', 'Das Geschenk ist für {P}.', 'es', 'für 뒤에는 4격이 와요.'),
    ('A', 'Wir warten auf {P}.', 'wir ich es', 'warten auf 뒤에는 4격이 와요.'),
    ('A', 'Ohne {P} fahre ich nicht.', 'ich wir es', 'ohne 뒤에는 4격이 와요.'),
    ('A', 'Ich rufe {P} heute an.', 'ich wir es', 'anrufen은 4격 목적어와 써요.'),
    ('A', 'Meine Eltern laden {P} zum Essen ein.', 'es sie6', 'einladen은 4격 목적어와 써요.'),
    ('A', 'Der Hund mag {P}.', '', 'mögen은 4격 목적어와 써요.'),
    ('A', 'Ich habe {P} gestern im Park gesehen.', 'ich wir', 'sehen은 4격 목적어와 써요.'),
    ('A', 'Wir holen {P} vom Bahnhof ab.', 'ich wir', 'abholen은 4격 목적어와 써요.'),
    ('A', 'Tom denkt oft an {P}.', 'er es', 'denken an 뒤에는 4격이 와요.'),
    ('A', 'Alle sprechen über {P}.', 'es', 'sprechen über 뒤에는 4격이 와요.'),
    ('D', 'Kannst du {P} helfen?', 'du ihr Sie', 'helfen은 3격 목적어와 써요.'),
    ('D', 'Das Buch gehört {P}.', '', 'gehören은 3격 목적어와 써요.'),
    ('D', 'Ich danke {P}.', 'ich wir', 'danken은 3격 목적어와 써요.'),
    ('D', 'Wie geht es {P}?', 'ich wir es', 'Wie geht es …? 에는 3격이 와요.'),
    ('D', 'Der Film gefällt {P}.', '', 'gefallen은 3격으로 「누구에게」를 말해요.'),
    ('D', 'Ich komme mit {P}.', 'ich wir es', 'mit 뒤에는 3격이 와요.'),
    ('D', 'Ich gebe {P} das Buch.', 'ich wir', 'geben에서 받는 사람은 3격이에요.'),
    ('D', 'Die Suppe schmeckt {P} nicht.', '', 'schmecken은 3격으로 「누구에게」를 말해요.'),
    ('D', 'Meine Oma schreibt {P} einen Brief.', 'es sie3', 'schreiben에서 받는 사람은 3격이에요.'),
    ('D', 'Ich zeige {P} die Stadt.', 'ich wir es', 'zeigen에서 보는 사람은 3격이에요.'),
    ('D', 'Die Farbe steht {P} gut.', 'es', 'stehen(어울리다)은 3격으로 「누구에게」를 말해요.'),
    ('D', 'Kommst du zu {P}?', 'du ihr Sie es', 'zu 뒤에는 3격이 와요.'),
    ('D', 'Der Brief ist von {P}.', 'es', 'von 뒤에는 3격이 와요.'),
    ('D', 'Ich wohne bei {P}.', 'ich wir es', 'bei 뒤에는 3격이 와요.'),
    ('D', 'Der Lehrer antwortet {P} sofort.', 'er es', 'antworten은 3격 목적어와 써요.'),
]

# ───────────────────────── 재귀대명사 ─────────────────────────
# (동사, 격, 문장) — {S} 주어 · {V} 동사 · {R} 재귀대명사 · {P} 분리 전철(문장 끝)
REFL_T = [
    ('freuen', 'A', '{S} {V} {R} auf die Ferien.'),
    ('beeilen', 'A', '{S} {V} {R} am Morgen.'),
    ('ärgern', 'A', '{S} {V} {R} über den Lärm.'),
    ('interessieren', 'A', '{S} {V} {R} für Musik.'),
    ('erinnern', 'A', '{S} {V} {R} gern an den Urlaub.'),
    ('duschen', 'A', '{S} {V} {R} jeden Morgen.'),
    ('setzen', 'A', '{S} {V} {R} auf das Sofa.'),
    ('waschen', 'A', '{S} {V} {R} am Abend.'),
    ('ausruhen', 'A', '{S} {V} {R} am Wochenende {P}.'),
    ('vorstellen', 'A', '{S} {V} {R} kurz {P}.'),
    ('anziehen', 'A', '{S} {V} {R} schnell {P}.'),
    ('waschen', 'D', '{S} {V} {R} die Hände.'),
    ('kämmen', 'D', '{S} {V} {R} die Haare.'),
    ('putzen', 'D', '{S} {V} {R} die Zähne.'),
    ('anziehen', 'D', '{S} {V} {R} eine Jacke {P}.'),
    ('vorstellen', 'D', '{S} {V} {R} das Leben in Berlin {P}.'),
    ('wünschen', 'D', '{S} {V} {R} ein Fahrrad.'),
    ('merken', 'D', '{S} {V} {R} die Telefonnummer.'),
    ('ansehen', 'D', '{S} {V} {R} den Film {P}.'),
    ('kaufen', 'D', '{S} {V} {R} ein neues Handy.'),
    ('freuen', 'A', '{S} {V} {R} über das Geschenk.'),
    ('ärgern', 'A', '{S} {V} {R} oft über das Wetter.'),
    ('interessieren', 'A', '{S} {V} {R} für Kunst.'),
    ('erinnern', 'A', '{S} {V} {R} gut an die Schulzeit.'),
    ('duschen', 'A', '{S} {V} {R} nach dem Sport.'),
    ('setzen', 'A', '{S} {V} {R} ans Fenster.'),
    ('treffen', 'A', '{S} {V} {R} mit Freunden.'),
    ('waschen', 'A', '{S} {V} {R} mit kaltem Wasser.'),
    ('kochen', 'D', '{S} {V} {R} einen Tee.'),
    ('machen', 'D', '{S} {V} {R} einen Kaffee.'),
    ('nehmen', 'D', '{S} {V} {R} ein Stück Kuchen.'),
    ('suchen', 'D', '{S} {V} {R} einen Platz.'),
    ('waschen', 'D', '{S} {V} {R} das Gesicht.'),
    ('putzen', 'D', '{S} {V} {R} die Nase.'),
    ('merken', 'D', '{S} {V} {R} den Namen.'),
    ('anziehen', 'D', '{S} {V} {R} die Schuhe {P}.'),
    ('ansehen', 'D', '{S} {V} {R} die Fotos {P}.'),
    ('kaufen', 'D', '{S} {V} {R} eine Fahrkarte.'),
]
REFL_WHY = {
    'freuen': 'sich freuen은 재귀대명사를 4격으로 써요.', 'beeilen': 'sich beeilen은 재귀대명사를 4격으로 써요.',
    'ärgern': 'sich ärgern은 재귀대명사를 4격으로 써요.', 'interessieren': 'sich interessieren은 재귀대명사를 4격으로 써요.',
    'erinnern': 'sich erinnern은 재귀대명사를 4격으로 써요.', 'duschen': '다른 목적어가 없으면 재귀대명사는 4격이에요.',
    'setzen': 'sich setzen은 재귀대명사를 4격으로 써요.', 'ausruhen': 'sich ausruhen은 재귀대명사를 4격으로 써요.',
    'treffen': 'sich treffen은 재귀대명사를 4격으로 써요.',
    'vorstellen': '', 'anziehen': '', 'waschen': '', 'kämmen': '', 'putzen': '', 'wünschen': '', 'merken': '', 'ansehen': '', 'kaufen': '',
}

# ───────────────────────── 관계대명사 ─────────────────────────
# (격, 범주, 단수 문장, 복수 문장, 이 낱말만) — {ANT} 앞 명사(정관사 1격) · {R} 관계대명사
REL_T = [
    ('N', 'person', 'Das ist {ANT}, {R} neben uns wohnt.', 'Das sind {ANT}, {R} neben uns wohnen.', ''),
    ('N', 'thing vehicle building', 'Das ist {ANT}, {R} mir so gut gefällt.', 'Das sind {ANT}, {R} mir so gut gefallen.', ''),
    ('A', 'person', 'Das ist {ANT}, {R} ich gestern getroffen habe.', 'Das sind {ANT}, {R} ich gestern getroffen habe.', ''),
    ('A', 'thing vehicle', 'Das ist {ANT}, {R} ich gestern gekauft habe.', 'Das sind {ANT}, {R} ich gestern gekauft habe.', ''),
    ('A', 'building', 'Das ist {ANT}, {R} ich dir empfehlen kann.', 'Das sind {ANT}, {R} ich dir empfehlen kann.', 'Hotel Restaurant Café Kino Supermarkt Bibliothek'),
    ('D', 'person', 'Das ist {ANT}, {R} ich oft helfe.', 'Das sind {ANT}, {R} ich oft helfe.', ''),
    ('D', 'person', 'Das ist {ANT}, mit {R} ich gern spreche.', 'Das sind {ANT}, mit {R} ich gern spreche.', ''),
    ('D', 'building place', 'Das ist {ANT}, in {R} ich wohne.', '', 'Haus Wohnung Stadt Hotel'),
    ('D', 'vehicle', 'Das ist {ANT}, mit {R} ich zur Arbeit fahre.', '', 'Auto Bus Zug Fahrrad Straßenbahn U-Bahn'),
    ('G', 'person', 'Das ist {ANT}, {R} Auto vor der Tür steht.', 'Das sind {ANT}, {R} Auto vor der Tür steht.', 'Nachbar Nachbarin Lehrer Lehrerin Arzt Ärztin Kollege Kollegin Chef Kunde Freund Freundin Mann Frau Herr'),
    ('G', 'building vehicle', 'Das ist {ANT}, {R} Tür kaputt ist.', '', 'Haus Auto Wohnung Schule Kino'),
    ('N', 'person', 'Das ist {ANT}, {R} so gut kochen kann.', 'Das sind {ANT}, {R} so gut kochen können.', ''),
    ('N', 'animal', 'Das ist {ANT}, {R} nachts so laut ist.', 'Das sind {ANT}, {R} nachts so laut sind.', ''),
    ('A', 'person', 'Das ist {ANT}, {R} ich morgen besuche.', 'Das sind {ANT}, {R} ich morgen besuche.', ''),
    ('A', 'person', 'Das ist {ANT}, auf {R} wir schon lange warten.', 'Das sind {ANT}, auf {R} wir schon lange warten.', ''),
    ('A', 'person', 'Das ist {ANT}, für {R} ich das Geschenk gekauft habe.', 'Das sind {ANT}, für {R} ich das Geschenk gekauft habe.', ''),
    ('A', 'thing vehicle', 'Das ist {ANT}, {R} ich schon lange suche.', 'Das sind {ANT}, {R} ich schon lange suche.', ''),
    ('D', 'person', 'Das ist {ANT}, von {R} ich dir erzählt habe.', 'Das sind {ANT}, von {R} ich dir erzählt habe.', ''),
    ('D', 'person', 'Das ist {ANT}, {R} das Fahrrad gehört.', 'Das sind {ANT}, {R} das Fahrrad gehört.', ''),
    ('D', 'person', 'Das ist {ANT}, {R} ich das Buch gegeben habe.', 'Das sind {ANT}, {R} ich das Buch gegeben habe.', ''),
    ('D', 'building', 'Das ist {ANT}, in {R} wir oft essen.', 'Das sind {ANT}, in {R} wir oft essen.', 'Restaurant Café Hotel'),
    ('G', 'person', 'Das ist {ANT}, {R} Namen ich immer vergesse.', 'Das sind {ANT}, {R} Namen ich immer vergesse.', 'Nachbar Nachbarin Lehrer Lehrerin Arzt Ärztin Kollege Kollegin Chef Kunde Freund Freundin Mann Frau Herr'),
    ('G', 'person', 'Das ist {ANT}, {R} Sohn Medizin studiert.', 'Das sind {ANT}, {R} Sohn Medizin studiert.', 'Nachbar Nachbarin Lehrer Lehrerin Arzt Ärztin Kollege Kollegin Chef Kunde Freund Freundin Mann Frau Herr'),
    ('G', 'building', 'Das ist {ANT}, {R} Fenster neu sind.', 'Das sind {ANT}, {R} Fenster neu sind.', 'Haus Wohnung Schule'),
]

# ───────────────────────── 인칭 ─────────────────────────
PERS = ['ich', 'du', 'er', 'wir', 'ihr', 'sie']   # er = er·sie·es, sie = sie(복수)·Sie

# ───────────────────────── 동사 ─────────────────────────
# 동사 하나에 적는 것
#   ko 뜻 · cls 종류(reg 규칙 · str 불규칙 · mix 혼합 · irr sein/haben/werden/tun/wissen · mod 화법조동사)
#   du/er: 현재형에서 모음이 바뀌는 형태 · pr: 강변화·혼합 동사의 과거형(ich) · pp: 과거분사 · aux: h(haben)·s(sein)
#   ctx: 현재형·과거형 문장의 나머지 · pctx: 현재완료 문장의 가운데 · q: 「Wie ▢ du?」처럼 동사가 앞에 오는 문장
#   sep: 분리 전철 · imp: du 명령형(규칙과 다를 때) · p2: 과거형 du·ihr를 묻지 않음(las·aß처럼 어미가 어색한 형태)
#   use: 이 동사를 쓰는 연습 — praes 현재형 · praet 과거형 · perf 현재완료 · imp 명령형 · refl 재귀 · pass 수동 · k2 접속법 II
V = {}


def verb(inf, ko, **kw):
    kw['inf'] = inf
    kw['ko'] = ko
    kw.setdefault('cls', 'reg')
    kw['use'] = kw.get('use', 'praes praet perf').split()
    V[inf] = kw


# 규칙 동사
verb('machen', '하다·만들다', ctx='die Hausaufgaben', pctx='die Hausaufgaben', pp='gemacht', aux='h', k2ctx='das gern', use='praes praet perf imp k2')
verb('lernen', '배우다', ctx='Deutsch', pctx='Deutsch', pp='gelernt', aux='h', k2ctx='gern Spanisch', use='praes praet perf imp k2')
verb('wohnen', '살다', ctx='in Seoul', pctx='in Seoul', pp='gewohnt', aux='h', k2ctx='gern am Meer', use='praes praet perf k2')
verb('spielen', '놀다·경기하다', ctx='Fußball', pctx='Fußball', pp='gespielt', aux='h', use='praes praet perf')
verb('kaufen', '사다', ctx='Brot', pctx='Brot', pp='gekauft', aux='h', k2ctx='gern ein Auto', use='praes praet perf k2')
verb('kochen', '요리하다', ctx='Nudeln', pctx='Nudeln', pp='gekocht', aux='h', use='praes praet perf pass')
verb('sagen', '말하다', ctx='die Wahrheit', pctx='die Wahrheit', pp='gesagt', aux='h', use='praes praet perf imp')
verb('fragen', '묻다', ctx='den Lehrer', pctx='den Lehrer', pp='gefragt', aux='h', use='praes praet perf imp')
verb('hören', '듣다', ctx='Musik', pctx='Musik', pp='gehört', aux='h')
verb('brauchen', '필요하다', ctx='Hilfe', pctx='Hilfe', pp='gebraucht', aux='h')
verb('suchen', '찾다', ctx='den Schlüssel', pctx='den Schlüssel', pp='gesucht', aux='h')
verb('zeigen', '보여 주다', ctx='mir den Weg', pctx='mir den Weg', pp='gezeigt', aux='h')
verb('glauben', '믿다', ctx='das nicht', pctx='das nicht', pp='geglaubt', aux='h')
verb('leben', '살다', ctx='gesund', pctx='gesund', pp='gelebt', aux='h')
verb('besuchen', '방문하다', ctx='die Oma', pctx='die Oma', pp='besucht', aux='h', insep=1)
verb('bezahlen', '지불하다', ctx='die Rechnung', pctx='die Rechnung', pp='bezahlt', aux='h', insep=1, use='praes praet perf pass')
verb('erzählen', '이야기하다', ctx='eine Geschichte', pctx='eine Geschichte', pp='erzählt', aux='h', insep=1)
verb('studieren', '대학에서 공부하다', ctx='Medizin', pctx='Medizin', pp='studiert', aux='h', ieren=1)
verb('telefonieren', '통화하다', ctx='mit Anna', pctx='mit Anna', pp='telefoniert', aux='h', ieren=1)
verb('reparieren', '고치다', ctx='das Fahrrad', pctx='das Fahrrad', pp='repariert', aux='h', ieren=1, use='praes praet perf pass')
verb('renovieren', '수리하다', pp='renoviert', aux='h', ieren=1, use='pass')
verb('organisieren', '준비하다', pp='organisiert', aux='h', ieren=1, use='pass')
verb('erklären', '설명하다', pp='erklärt', aux='h', insep=1, use='pass')
verb('verkaufen', '팔다', pp='verkauft', aux='h', insep=1, use='pass')
verb('übersetzen', '번역하다', pp='übersetzt', aux='h', insep=1, s=1, use='pass')
verb('bauen', '짓다', pp='gebaut', aux='h', use='pass')
verb('arbeiten', '일하다', ctx='viel', pctx='viel', pp='gearbeitet', aux='h', t=1, k2ctx='gern weniger', use='praes praet perf imp k2')
verb('warten', '기다리다', ctx='auf den Bus', pctx='auf den Bus', pp='gewartet', aux='h', t=1, use='praes praet perf imp')
verb('antworten', '대답하다', ctx='schnell', pctx='schnell', pp='geantwortet', aux='h', t=1, use='praes praet perf imp')
verb('öffnen', '열다', ctx='das Fenster', pctx='das Fenster', pp='geöffnet', aux='h', t=1, use='praes praet perf imp pass')
verb('rechnen', '계산하다', ctx='schnell', pctx='schnell', pp='gerechnet', aux='h', t=1)
verb('heiraten', '결혼하다', ctx='im Mai', pctx='im Mai', pp='geheiratet', aux='h', t=1)
verb('baden', '목욕하다', ctx='am Abend', pctx='am Abend', pp='gebadet', aux='h', t=1)
verb('mieten', '빌리다', ctx='eine Wohnung', pctx='eine Wohnung', pp='gemietet', aux='h', t=1)
verb('reisen', '여행하다', ctx='gern', pctx='nach Italien', pp='gereist', aux='s', s=1, k2ctx='gern nach Japan', use='praes praet perf k2')
verb('tanzen', '춤추다', ctx='gut', pctx='gut', pp='getanzt', aux='h', s=1, use='praes praet perf imp')
verb('grüßen', '인사하다', ctx='die Nachbarn', pctx='die Nachbarn', pp='gegrüßt', aux='h', s=1)
verb('putzen', '청소하다', ctx='das Bad', pctx='das Bad', pp='geputzt', aux='h', s=1, use='praes praet perf pass')
verb('entschuldigen', '사과하다·용서하다', pp='entschuldigt', aux='h', insep=1, use='imp')
verb('einkaufen', '장을 보다', sep='ein', pctx='im Supermarkt', pp='eingekauft', aux='h', use='perf')
verb('aufräumen', '정리하다', sep='auf', pctx='das Zimmer', pp='aufgeräumt', aux='h', use='perf imp')
verb('abholen', '데리러 가다', sep='ab', pctx='die Kinder', pp='abgeholt', aux='h', use='perf pass')
verb('aufhören', '그만두다', sep='auf', pctx='mit dem Rauchen', pp='aufgehört', aux='h', use='perf')
verb('aufwachen', '잠에서 깨다', sep='auf', pctx='um sechs Uhr', pp='aufgewacht', aux='s', use='perf')

# 현재형에서 모음이 바뀌는 불규칙 동사
verb('sprechen', '말하다', cls='str', du='sprichst', er='spricht', pr='sprach', ctx='Deutsch', pctx='mit dem Lehrer', pp='gesprochen', aux='h', imp='sprich', use='praes praet perf imp')
verb('helfen', '돕다', cls='str', du='hilfst', er='hilft', pr='half', ctx='gern', pctx='gern', pp='geholfen', aux='h', imp='hilf', k2ctx='gern', use='praes praet perf imp k2')
verb('geben', '주다', cls='str', du='gibst', er='gibt', pr='gab', ctx='Unterricht', pctx='Unterricht', pp='gegeben', aux='h', imp='gib', use='praes praet perf imp')
verb('nehmen', '잡다·타다', cls='str', du='nimmst', er='nimmt', pr='nahm', ctx='den Bus', pctx='den Bus', pp='genommen', aux='h', imp='nimm', use='praes praet perf imp')
verb('essen', '먹다', cls='str', du='isst', er='isst', pr='aß', ctx='Fleisch', pctx='Fleisch', pp='gegessen', aux='h', imp='iss', p2=1, use='praes praet perf imp')
verb('treffen', '만나다', cls='str', du='triffst', er='trifft', pr='traf', ctx='Freunde', pctx='Freunde', pp='getroffen', aux='h', imp='triff', use='praes praet perf imp')
verb('vergessen', '잊다', cls='str', du='vergisst', er='vergisst', pr='vergaß', ctx='den Termin', pctx='den Termin', pp='vergessen', aux='h', imp='vergiss', p2=1, insep=1, use='praes praet perf imp')
verb('werfen', '던지다', cls='str', du='wirfst', er='wirft', pr='warf', ctx='den Ball', pctx='den Ball', pp='geworfen', aux='h', imp='wirf', use='praes praet perf imp')
verb('lesen', '읽다', cls='str', du='liest', er='liest', pr='las', ctx='die Zeitung', pctx='die Zeitung', pp='gelesen', aux='h', imp='lies', p2=1, use='praes praet perf imp')
verb('sehen', '보다', cls='str', du='siehst', er='sieht', pr='sah', ctx='den Film', pctx='den Film', pp='gesehen', aux='h', imp='sieh', use='praes praet perf imp')
verb('empfehlen', '추천하다', cls='str', du='empfiehlst', er='empfiehlt', pr='empfahl', ctx='das Restaurant', pctx='das Restaurant', pp='empfohlen', aux='h', insep=1, use='praes praet perf')
verb('fahren', '타고 가다', cls='str', du='fährst', er='fährt', pr='fuhr', ctx='nach Berlin', pctx='nach Berlin', pp='gefahren', aux='s', imp='fahr', k2ctx='gern ans Meer', use='praes praet perf imp k2')
verb('schlafen', '자다', cls='str', du='schläfst', er='schläft', pr='schlief', ctx='lange', pctx='lange', pp='geschlafen', aux='h', imp='schlaf', use='praes praet perf imp')
verb('tragen', '나르다·입다', cls='str', du='trägst', er='trägt', pr='trug', ctx='eine Brille', pctx='eine Brille', pp='getragen', aux='h', use='praes praet perf')
verb('waschen', '씻다', cls='str', du='wäschst', er='wäscht', pr='wusch', ctx='das Auto', pctx='das Auto', pp='gewaschen', aux='h', p2=1, use='praes praet perf pass refl')
verb('fallen', '떨어지다·넘어지다', cls='str', du='fällst', er='fällt', pr='fiel', ctx='oft vom Fahrrad', pctx='vom Fahrrad', pp='gefallen', aux='s')
verb('laufen', '달리다', cls='str', du='läufst', er='läuft', pr='lief', ctx='schnell', pctx='schnell', pp='gelaufen', aux='s', imp='lauf', use='praes praet perf imp')
verb('halten', '붙잡다·들고 있다', cls='str', du='hältst', er='hält', pr='hielt', ctx='den Schirm', pctx='den Schirm', pp='gehalten', aux='h', t=1, p2=1)
verb('lassen', '두다·놓아두다', cls='str', du='lässt', er='lässt', pr='ließ', ctx='das Handy zu Hause', pctx='das Handy zu Hause', pp='gelassen', aux='h', p2=1)

# 현재형은 규칙대로, 과거형·과거분사가 불규칙인 동사
verb('gehen', '가다', cls='str', pr='ging', ctx='ins Kino', pctx='ins Kino', pp='gegangen', aux='s', imp='geh', k2='ginge', k2ctx='gern ins Kino', k2p='ich er wir sie', use='praes praet perf imp k2')
verb('kommen', '오다', cls='str', pr='kam', ctx='spät nach Hause', pctx='spät nach Hause', pp='gekommen', aux='s', imp='komm', k2='käme', k2ctx='gern zur Party', k2p='ich er wir sie', use='praes praet perf imp k2')
verb('bleiben', '머물다', cls='str', pr='blieb', ctx='zu Hause', pctx='zu Hause', pp='geblieben', aux='s', imp='bleib', k2ctx='gern noch hier', use='praes praet perf imp k2')
verb('schreiben', '쓰다', cls='str', pr='schrieb', ctx='eine E-Mail', pctx='eine E-Mail', pp='geschrieben', aux='h', imp='schreib', use='praes praet perf imp pass')
verb('trinken', '마시다', cls='str', pr='trank', ctx='Kaffee', pctx='Kaffee', pp='getrunken', aux='h', imp='trink', use='praes praet perf imp')
verb('finden', '찾다·생각하다', cls='str', pr='fand', ctx='den Weg', pctx='den Weg', pp='gefunden', aux='h', t=1, p2=1, k2='fände', k2ctx='das gut', k2p='ich er wir sie', use='praes praet perf pass k2')
verb('singen', '노래하다', cls='str', pr='sang', ctx='ein Lied', pctx='ein Lied', pp='gesungen', aux='h')
verb('fliegen', '날아가다', cls='str', pr='flog', ctx='nach Paris', pctx='nach Paris', pp='geflogen', aux='s', use='praes praet perf')
verb('rufen', '부르다', cls='str', pr='rief', ctx='den Arzt', pctx='den Arzt', pp='gerufen', aux='h')
verb('verlieren', '잃다', cls='str', pr='verlor', ctx='oft das Handy', pctx='das Handy', pp='verloren', aux='h', insep=1)
verb('beginnen', '시작하다', cls='str', pr='begann', ctx='um acht', pctx='um acht', pp='begonnen', aux='h', insep=1)
verb('gewinnen', '이기다', cls='str', pr='gewann', ctx='das Spiel', pctx='das Spiel', pp='gewonnen', aux='h', insep=1)
verb('verstehen', '이해하다', cls='str', pr='verstand', ctx='die Frage', pctx='die Frage', pp='verstanden', aux='h', insep=1, p2=1)
verb('bekommen', '받다', cls='str', pr='bekam', ctx='eine Nachricht', pctx='eine Nachricht', pp='bekommen', aux='h', insep=1)
verb('bitten', '부탁하다', cls='str', pr='bat', ctx='um Hilfe', pctx='um Hilfe', pp='gebeten', aux='h', t=1, p2=1)
verb('schließen', '닫다', cls='str', pr='schloss', ctx='die Tür', pctx='die Tür', pp='geschlossen', aux='h', s=1, p2=1, use='praes praet perf pass')
verb('liegen', '누워 있다', cls='str', pr='lag', ctx='im Bett', pp='gelegen', use='praes praet')
verb('sitzen', '앉아 있다', cls='str', pr='saß', ctx='im Garten', pp='gesessen', s=1, p2=1, use='praes praet')
verb('stehen', '서 있다', cls='str', pr='stand', ctx='an der Haltestelle', pp='gestanden', p2=1, use='praes praet')
verb('schwimmen', '수영하다', cls='str', pr='schwamm', ctx='im See', pp='geschwommen', use='praes praet')
verb('aufstehen', '일어나다', cls='str', sep='auf', pctx='früh', pp='aufgestanden', aux='s', imp='steh', use='perf imp')
verb('einschlafen', '잠들다', cls='str', sep='ein', du='schläfst', er='schläft', pctx='spät', pp='eingeschlafen', aux='s', use='perf')
verb('anrufen', '전화하다', cls='str', sep='an', pctx='meine Mutter', pp='angerufen', aux='h', imp='ruf', use='perf imp')
verb('ankommen', '도착하다', cls='str', sep='an', pctx='in Frankfurt', pp='angekommen', aux='s', use='perf')
verb('abfahren', '출발하다', cls='str', sep='ab', du='fährst', er='fährt', pctx='um acht', pp='abgefahren', aux='s', use='perf')
verb('einladen', '초대하다', cls='str', sep='ein', du='lädst', er='lädt', t=1, pctx='meine Freunde', pp='eingeladen', aux='h', use='perf pass')
verb('fernsehen', 'TV를 보다', cls='str', sep='fern', du='siehst', er='sieht', pctx='am Abend', pp='ferngesehen', aux='h', use='perf')
verb('anfangen', '시작하다', cls='str', sep='an', du='fängst', er='fängt', pctx='mit dem Kurs', pp='angefangen', aux='h', use='perf')
verb('aussteigen', '내리다', cls='str', sep='aus', pctx='am Bahnhof', pp='ausgestiegen', aux='s', use='perf')
verb('einsteigen', '타다', cls='str', sep='ein', pctx='in den Bus', pp='eingestiegen', aux='s', use='perf')
verb('umziehen', '이사하다', cls='str', sep='um', pctx='nach Hamburg', pp='umgezogen', aux='s', use='perf')
verb('zurückkommen', '돌아오다', cls='str', sep='zurück', pctx='aus dem Urlaub', pp='zurückgekommen', aux='s', use='perf')
verb('mitkommen', '함께 가다', cls='str', sep='mit', pp='mitgekommen', aux='s', imp='komm', use='imp')

# 혼합 동사
verb('denken', '생각하다', cls='mix', pr='dachte', ctx='an die Prüfung', pctx='an die Prüfung', pp='gedacht', aux='h')
verb('bringen', '가져오다', cls='mix', pr='brachte', ctx='Blumen', pctx='Blumen', pp='gebracht', aux='h')
verb('kennen', '알다', cls='mix', pr='kannte', ctx='die Stadt gut', pctx='die Stadt gut', pp='gekannt', aux='h')
verb('mitbringen', '가져오다', cls='mix', sep='mit', pctx='einen Kuchen', pp='mitgebracht', aux='h', use='perf')

# sein · haben · werden · wissen · tun
verb('sein', '이다·있다', cls='irr', prs=['bin', 'bist', 'ist', 'sind', 'seid', 'sind'], prt=['war', 'warst', 'war', 'waren', 'wart', 'waren'],
     ctx='müde', pctx='in Berlin', pp='gewesen', aux='s', impf=['sei', 'seid', 'seien Sie'],
     k2f=['wäre', 'wärst|wärest', 'wäre', 'wären', 'wärt|wäret', 'wären'], k2ctx='jetzt gern am Meer', use='praes praet perf imp k2')
verb('haben', '가지다', cls='irr', prs=['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], prt=['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten'],
     ctx='Zeit', pctx='keine Zeit', pp='gehabt', aux='h', impf=['hab|habe', 'habt', 'haben Sie'],
     k2f=['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten'], k2ctx='gern mehr Zeit', use='praes praet perf imp k2')
verb('werden', '되다', cls='irr', prs=['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden'], prt=['wurde', 'wurdest', 'wurde', 'wurden', 'wurdet', 'wurden'],
     ctx='schnell müde', pctx='Lehrer', pp='geworden', aux='s')
verb('wissen', '알다', cls='irr', prs=['weiß', 'weißt', 'weiß', 'wissen', 'wisst', 'wissen'], prt=['wusste', 'wusstest', 'wusste', 'wussten', 'wusstet', 'wussten'],
     ctx='die Antwort', pctx='die Antwort', pp='gewusst', aux='h',
     k2f=['wüsste', 'wüsstest', 'wüsste', 'wüssten', 'wüsstet', 'wüssten'], k2ctx='gern die Antwort', use='praes praet perf k2')
verb('tun', '하다', cls='irr', prs=['tue', 'tust', 'tut', 'tun', 'tut', 'tun'], prt=['tat', 'tatest', 'tat', 'taten', 'tatet', 'taten'],
     ctx='das gern', pctx='nichts', pp='getan', aux='h', p2=1)

# 화법조동사
verb('können', '할 수 있다', cls='mod', prs=['kann', 'kannst', 'kann', 'können', 'könnt', 'können'], pr='konnte', ctx='gut schwimmen',
     k2f=['könnte', 'könntest', 'könnte', 'könnten', 'könntet', 'könnten'], k2ctx='das morgen machen', use='praes praet k2')
verb('müssen', '해야 하다', cls='mod', prs=['muss', 'musst', 'muss', 'müssen', 'müsst', 'müssen'], pr='musste', ctx='heute arbeiten',
     k2f=['müsste', 'müsstest', 'müsste', 'müssten', 'müsstet', 'müssten'], k2ctx='mehr schlafen', use='praes praet k2')
verb('dürfen', '해도 되다', cls='mod', prs=['darf', 'darfst', 'darf', 'dürfen', 'dürft', 'dürfen'], pr='durfte', ctx='hier parken',
     k2f=['dürfte', 'dürftest', 'dürfte', 'dürften', 'dürftet', 'dürften'], k2ctx='kurz etwas fragen', k2p='ich wir', k2q=1, use='praes praet k2')
verb('sollen', '~해야 하다(남의 뜻)', cls='mod', prs=['soll', 'sollst', 'soll', 'sollen', 'sollt', 'sollen'], pr='sollte', ctx='mehr schlafen',
     k2f=['sollte', 'solltest', 'sollte', 'sollten', 'solltet', 'sollten'], k2ctx='mehr Sport machen', use='praes praet k2')
verb('wollen', '하려고 하다', cls='mod', prs=['will', 'willst', 'will', 'wollen', 'wollt', 'wollen'], pr='wollte', ctx='nach Berlin fahren', use='praes praet')
verb('mögen', '좋아하다', cls='mod', prs=['mag', 'magst', 'mag', 'mögen', 'mögt', 'mögen'], pr='mochte', ctx='Kaffee',
     k2f=['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'], k2ctx='einen Kaffee', use='praes praet k2')
verb('möchten', '하고 싶다(원하다)', cls='mod', prs=['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet', 'möchten'], ctx='einen Kaffee', use='praes')

# 재귀동사(현재형만 씁니다)
verb('freuen', '기뻐하다', use='refl')
verb('beeilen', '서두르다', insep=1, use='refl')
verb('ärgern', '화내다', use='refl')
verb('interessieren', '관심을 갖다', ieren=1, use='refl')
verb('erinnern', '기억하다', insep=1, use='refl')
verb('duschen', '샤워하다', use='refl')
verb('setzen', '앉다', s=1, use='refl')
verb('kämmen', '빗다', use='refl')
verb('wünschen', '바라다', use='refl')
verb('merken', '기억해 두다', use='refl')
verb('ausruhen', '쉬다', sep='aus', use='refl')
verb('vorstellen', '소개하다·상상하다', sep='vor', use='refl')
verb('anziehen', '입다', cls='str', sep='an', use='refl')
verb('ansehen', '자세히 보다', cls='str', sep='an', du='siehst', er='sieht', use='refl')

VOWEL = {  # 현재형 du·er에서 모음이 바뀌는 종류 (칸 이름과 풀이에 씁니다)
    'sprechen': 'e→i', 'helfen': 'e→i', 'geben': 'e→i', 'nehmen': 'e→i', 'essen': 'e→i', 'treffen': 'e→i', 'vergessen': 'e→i', 'werfen': 'e→i',
    'lesen': 'e→ie', 'sehen': 'e→ie', 'empfehlen': 'e→ie', 'ansehen': 'e→ie',
    'fahren': 'a→ä', 'schlafen': 'a→ä', 'tragen': 'a→ä', 'waschen': 'a→ä', 'fallen': 'a→ä', 'halten': 'a→ä', 'lassen': 'a→ä',
    'laufen': 'au→äu',
}


def stem_of(inf, sep=''):
    base = inf[len(sep):] if sep else inf
    if base.endswith('en'):
        return base[:-2]
    if base.endswith('n'):
        return base[:-1]
    raise ValueError(inf)


def present(v):
    if 'prs' in v:
        return list(v['prs'])
    sep = v.get('sep', '')
    st = stem_of(v['inf'], sep)
    base = v['inf'][len(sep):] if sep else v['inf']
    t, s = v.get('t'), v.get('s')
    f = [st + 'e',
         st + ('est' if t else ('t' if s else 'st')),
         st + ('et' if t else 't'),
         base,
         st + ('et' if t else 't'),
         base]
    if 'du' in v:
        f[1] = v['du']
    if 'er' in v:
        f[2] = v['er']
    if sep:
        f = [x + ' ' + sep for x in f]
    return f


def preterite(v):
    if 'prt' in v:
        return list(v['prt'])
    sep = v.get('sep', '')
    if v['cls'] in ('reg',):
        st = stem_of(v['inf'], sep)
        p = st + ('ete' if v.get('t') else 'te')
        f = [p, p + 'st', p, p + 'n', p + 't', p + 'n']
    elif v['cls'] in ('mix', 'mod'):
        p = v['pr']
        f = [p, p + 'st', p, p + 'n', p + 't', p + 'n']
    else:
        p = v['pr']
        if p[-1] in 'td':
            f = [p, p + 'est', p, p + 'en', p + 'et', p + 'en']
        elif p.endswith('ss'):        # schloss: du schlossest/schlosst
            f = [p, p + 'est|' + p + 't', p, p + 'en', p + 't', p + 'en']
        elif p[-1] in 'sßz':          # las · aß · saß · ließ: du last/lasest (둘 다 맞음)
            f = [p, p + 't|' + p + 'est', p, p + 'en', p + 't', p + 'en']
        else:
            f = [p, p + 'st', p, p + 'en', p + 't', p + 'en']
    if sep:
        f = [x + ' ' + sep for x in f]
    return f


AUX = {'h': ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], 's': ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']}
WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden']
WURDE = ['wurde', 'wurdest', 'wurde', 'wurden', 'wurdet', 'wurden']
WUERDE = ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden']


def imperative(v):
    """[du, ihr, Sie]. 형태가 둘이면 'a|b'(앞쪽이 대표 답)."""
    if 'impf' in v:
        return list(v['impf'])
    sep = v.get('sep', '')
    base = v['inf'][len(sep):] if sep else v['inf']
    st = stem_of(v['inf'], sep)
    ihr = present(v)[4]
    if sep:
        ihr = ihr[:-(len(sep) + 1)]
    if 'imp' in v:
        du = v['imp']
        # 모음이 바뀌지 않는 강변화 동사는 -e 붙인 형태도 맞음(komm/komme, geh/gehe …). e→i(e) 동사는 -e 없이만.
        if VOWEL.get(v['inf'], '').startswith('e') or v['inf'] in ('sprechen', 'helfen', 'geben', 'nehmen', 'essen', 'treffen', 'vergessen', 'werfen', 'lesen', 'sehen'):
            pass
        else:
            du = du + '|' + du + 'e'
    elif v.get('t') or base.endswith('igen'):
        du = st + 'e'
    else:
        du = st + '|' + st + 'e'
    out = [du, ihr, base + ' Sie']
    if sep:
        out = ['|'.join(x + ' ' + sep for x in out[0].split('|')), out[1] + ' ' + sep, base + ' Sie ' + sep]
    return out


def k2(v):
    """접속법 II: 고유 형태(k2f, 또는 강변화 k2 어간) 와/또는 würde + 원형."""
    if 'k2f' in v:
        return {'syn': list(v['k2f']), 'wuerde': None}
    w = [x + ' ' + v['inf'] for x in WUERDE]
    if 'k2' in v:
        s = v['k2']
        if s[-2] in 'td':
            syn = [s, s + 'st', s, s + 'n', s[:-1] + 'et', s + 'n']
        else:
            syn = [s, s + 'st|' + s[:-1] + 'st', s, s + 'n', s[:-1] + 'et|' + s[:-1] + 't', s + 'n']
        return {'syn': syn, 'wuerde': w}
    return {'syn': None, 'wuerde': w}


# 명령형 문장에 붙이는 말(분리동사는 동사와 전철 사이에 들어감). du · ihr · Sie 모두에 맞는 말만 씁니다(dein·euer처럼 바뀌는 말은 쓰지 않음)
ICTX = {
    'machen': 'die Hausaufgaben', 'lernen': 'die Wörter', 'sagen': 'die Wahrheit', 'fragen': 'den Lehrer',
    'arbeiten': 'nicht so viel', 'warten': 'hier', 'antworten': 'bitte schnell', 'öffnen': 'das Fenster',
    'tanzen': 'mit mir', 'entschuldigen': 'bitte', 'aufräumen': 'das Zimmer', 'sprechen': 'langsam',
    'helfen': 'mir', 'geben': 'mir das Buch', 'nehmen': 'den Bus', 'essen': 'mehr Gemüse',
    'treffen': 'eine Entscheidung', 'vergessen': 'den Termin nicht', 'werfen': 'den Ball', 'lesen': 'den Text',
    'sehen': 'mal', 'fahren': 'vorsichtig', 'schlafen': 'gut', 'laufen': 'schneller', 'gehen': 'nach Hause',
    'kommen': 'bitte pünktlich', 'bleiben': 'hier', 'schreiben': 'mir bald', 'trinken': 'mehr Wasser',
    'aufstehen': 'jetzt', 'anrufen': 'mich morgen', 'mitkommen': 'doch', 'sein': 'ruhig', 'haben': 'keine Angst',
}


def build_verbs():
    out = {}
    for inf, v in V.items():
        o = {'ko': v['ko'], 'cls': v['cls'], 'use': v['use']}
        for k in ('ctx', 'pctx', 'sep', 'aux', 'pp', 'k2ctx', 'q', 'k2q'):
            if k in v:
                o[k] = v[k]
        if v.get('insep'):
            o['insep'] = 1
        if v.get('ieren'):
            o['ieren'] = 1
        if v.get('t'):
            o['t'] = 1
        if v.get('s'):
            o['s'] = 1
        if v.get('p2'):
            o['p2'] = 1
        if inf in VOWEL:
            o['vc'] = VOWEL[inf]
        o['prs'] = present(v)
        if v['cls'] != 'reg' or 'praet' in v['use'] or 'perf' in v['use']:
            pass
        if any(u in v['use'] for u in ('praet',)):
            o['prt'] = preterite(v)
        if 'imp' in v['use']:
            o['imp'] = imperative(v)
            assert inf in ICTX, '명령형 문장 말 없음: ' + inf
            o['ictx'] = ICTX[inf]
        if 'k2' in v['use']:
            o['k2'] = k2(v)
            if 'k2p' in v:
                o['k2p'] = v['k2p'].split()
        out[inf] = o
    return out


def build_nouns():
    out = []
    for row in N:
        w, g, pl, gen, cats, adj, ko = row[:7]
        nd = row[7] if len(row) > 7 else ''
        o = {'w': w, 'g': g, 'ko': ko, 'cats': cats.split(), 'adj': adj.split() if adj else []}
        for a in o['adj']:
            # 어미 연습은 「형용사 + 빈칸」이라 -e로 끝나는 형용사(müde + es → müdes)와 어간이 바뀌는 형용사(dunkel → dunkle)는 쓰지 않습니다
            assert not a.endswith('e') and a not in ('dunkel', 'teuer', 'hoch', 'sauer', 'edel'), '어미 연습에 못 쓰는 형용사: %s (%s)' % (a, w)
            assert a in ADJ, '뜻이 없는 형용사: %s' % a
        if pl:
            o['pl'] = pl
        if gen:
            o['gen'] = gen
        if nd:
            o['nd'] = nd
        if g == 'p':
            o['pl'] = w
        out.append(o)
    return out


def build_templates():
    out = []
    for t in T:
        o = dict(t)
        o['cats'] = t['cats'].split() if t['cats'] != '*' else ['*']
        o['arts'] = t['arts'].split()
        if 'only' in t:
            o['only'] = t['only'].split()
        if 'also' in t:
            o['also'] = t['also'].split()
        if 'no' in t:
            o['no'] = t['no'].split()
        if 'adj' in t:
            o['adj'] = t['adj'].split()
        if 'own' in t:
            o['own'] = t['own'].split()
        if 'adjno' in t:
            o['adjno'] = t['adjno'].split()
        if t.get('jed'):
            o['jed'] = 1
        if t.get('all'):
            o['all'] = 1
        out.append(o)
    return out


def pack(A):
    """미리 만든 문항을 data.js 에 넣을 꼴로 줄입니다: 되풀이되는 풀이 줄은 wp, 표는 tp 에 모으고 문항에는 번호만.
    풀이의 <span lang="de">…</span> 은 ‹…› 로 적고, 서로 같은 답(a)과 빈칸의 말(f)은 한쪽만 적습니다. engine.js 의 curItem 이 되돌립니다"""
    span = re.compile(r'<span lang="de">(.*?)</span>')
    assert not any('‹' in w or '›' in w for v in A.values() for it in v for w in it['w'])
    n = collections.Counter(w for v in A.values() for it in v for w in it['w'])
    wp = [w for w, k in n.items() if k > 1]
    wi, tp, ti = {w: i for i, w in enumerate(wp)}, [], {}
    out = {}
    for d, v in A.items():
        out[d] = []
        for it in v:
            x = dict(it, w=[wi[w] if w in wi else span.sub(r'‹\1›', w) for w in it['w']])
            if 'tb' in x:
                key = json.dumps(x['tb'][:2], ensure_ascii=False)
                if key not in ti:
                    ti[key] = len(tp)
                    tp.append(x['tb'][:2])
                x['tb'] = [ti[key], x['tb'][2]]
            if len(x['f']) == 1 and x['f'][0] == x['a'][0]:
                del x['f']
            elif len(x['f']) > 1 and x['a'] == [' '.join(x['f'])]:
                del x['a']
            out[d].append(x)
    return out, [span.sub(r'‹\1›', w) for w in wp], tp


def main():
    sys.dont_write_bytecode = True   # tools/__pycache__ 를 만들지 않음
    sys.path.insert(0, HERE)
    import a1b1   # 미리 만든 문항: A1–B1
    import b2c1   # 미리 만든 문항: B2 · C1
    ready = dict(a1b1.build_all(), **b2c1.build_all())
    cur, wp, tp = pack(b2c1.for_data(ready))
    data = {
        'v': 1,
        'nouns': build_nouns(),
        'adj': ADJ,
        'tpl': build_templates(),
        'quant': QUANT,
        'verbs': build_verbs(),
        'aux': AUX, 'werden': WERDEN, 'wurde': WURDE, 'wuerde': WUERDE,
        'pron': PRON,
        'pronT': [{'c': c, 't': t, 'ex': ex.split(), 'why': w} for c, t, ex, w in PRON_T],
        'reflT': [{'v': v, 'c': c, 't': t, 'why': REFL_WHY.get(v, '')} for v, c, t in REFL_T],
        'relT': [{'c': c, 'cats': cats.split(), 'sg': sg, 'pl': pl, 'only': only.split()} for c, cats, sg, pl, only in REL_T],
        'cur': cur, 'wp': wp, 'tp': tp,
    }
    js = ('/* SODA Formentrainer 데이터 — tools/build.py 가 만듭니다. 직접 고치지 말고 build.py 를 고친 뒤 다시 실행하세요. */\n'
          'window.FTD = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(APP, 'assets', 'data.js'), 'w', encoding='utf-8').write(js)
    print('data.js: 명사 %d · 문장 틀 %d · 동사 %d · 미리 만든 문항 %d · %d바이트' % (len(data['nouns']), len(data['tpl']), len(data['verbs']),
                                                               sum(len(v) for v in cur.values()), len(js.encode('utf-8'))))
    import stamp   # index.html 의 ?v= 값 고치기
    stamp.main()


if __name__ == '__main__':
    main()
