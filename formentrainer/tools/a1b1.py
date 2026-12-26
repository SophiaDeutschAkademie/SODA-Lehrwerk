#!/usr/bin/env python3
"""SODA Formentrainer · 문장을 하나씩 적어 둔 A1–B1 연습

tools/build.py 가 b2c1.py 와 함께 불러 assets/data.js 의 'cur'(연습별로 미리 만든 문항 목록)에 넣습니다.
처음에 만든 A1–B1 연습(정관사 · 현재형 …)은 문장 틀에 낱말을 넣어 화면이 그때그때 만들지만(build.py · engine.js),
아래 연습은 문장마다 어울리는 낱말이 달라서 문장을 하나씩 적어 둡니다. 문장을 고치거나 더하려면 아래 표를 고치세요.

연습 (Syntalab 과)
  A1  plural  복수형              L02  das Haus → die Häuser, 3격 복수 -n
      trenn   분리동사            L11  Ich stehe um sieben Uhr auf.
      ord     서수와 날짜          L07  am dritten Mai
  A2  praep   전치사와 관사        L14  mit dem Bus · für den Lehrer · zum Arzt
      wechsel 3 · 4격 전치사       L15  auf dem Tisch · auf den Tisch · im · ins
      dies    dieser · jeder · welcher  L22  (was für ein 포함)
      indef   einer · keiner · meiner   L22 · L08  명사 없이 쓰는 꼴
      komp    비교급과 최상급      L25  schneller · am schnellsten
      dawo    darauf · worauf      L18  사물은 da(r)- · wo(r)-, 사람은 전치사 + 대명사
  B1  ngen    2격과 n-변화 명사    L16  des Kindes · den Studenten
      adjk    비교급 · 최상급의 어미  L25  ein schnellerer Zug · der höchste Berg
      adjn    명사처럼 쓰는 형용사  L24 · L32  ein Deutscher · etwas Neues
      adjp    형용사 · 명사 + 전치사  L34  stolz auf seinen Sohn
      plusq   과거완료            L26  hatte gegessen · abgefahren war
      fut     미래형              L26  werde … anrufen
      zuinf   zu 부정형           L28  zu lernen · aufzustehen
      k2v     접속법 II 과거       L30  hätte … geholfen · gekommen wäre

문항 하나의 꼴은 b2c1.py 맨 위의 설명과 같고, 여기서 더 쓰는 것은
  o 보기(있으면 고르는 문항, 답 하나) · pp 보기 앞에 붙는 말('-') · tb 표 [제목, [[이름, 꼴], …], 맞는 줄]
"""
import re

from b2c1 import (C4, CK, DECL, DECL_KO, DEF, DER_END, EIN, GI, GK, KIND_DECL, NOUN, blanks, cap, de, end_blank, first, gk_of, item, join, ko_of, mk, nform, nom,
                  np_form, pers_table, spec, two_blank)

# ───────── 명사 ─────────
# 이름: (성, 2격 단수(다른 꼴은 |), 복수, n-변화 꼴, 뜻). b2c1.NOUN 에 이미 있는 낱말은 적지 않습니다
MORE = {
    'Freund': ('m', 'Freundes|Freunds', 'Freunde', '', '친구'), 'Stuhl': ('m', 'Stuhls|Stuhles', 'Stühle', '', '의자'),
    'Schuh': ('m', 'Schuhs|Schuhes', 'Schuhe', '', '신발'), 'Baum': ('m', 'Baumes|Baums', 'Bäume', '', '나무'),
    'Platz': ('m', 'Platzes', 'Plätze', '', '자리'), 'Heft': ('n', 'Heftes|Hefts', 'Hefte', '', '공책'), 'Spiel': ('n', 'Spiels|Spieles', 'Spiele', '', '경기'),
    'Problem': ('n', 'Problems', 'Probleme', '', '문제'), 'Hand': ('f', 'Hand', 'Hände', '', '손'), 'Nacht': ('f', 'Nacht', 'Nächte', '', '밤'),
    'Lampe': ('f', 'Lampe', 'Lampen', '', '전등'), 'Tasche': ('f', 'Tasche', 'Taschen', '', '가방'), 'Blume': ('f', 'Blume', 'Blumen', '', '꽃'),
    'Minute': ('f', 'Minute', 'Minuten', '', '분'), 'Frage': ('f', 'Frage', 'Fragen', '', '질문'), 'Zeitung': ('f', 'Zeitung', 'Zeitungen', '', '신문'),
    'Wohnung': ('f', 'Wohnung', 'Wohnungen', '', '집'), 'Übung': ('f', 'Übung', 'Übungen', '', '연습 문제'),
    'Student': ('m', 'Studenten', 'Studenten', 'Studenten', '대학생'), 'Junge': ('m', 'Jungen', 'Jungen', 'Jungen', '소년'),
    'Bett': ('n', 'Bettes|Betts', 'Betten', '', '침대'), 'Ohr': ('n', 'Ohrs|Ohres', 'Ohren', '', '귀'), 'Auge': ('n', 'Auges', 'Augen', '', '눈'),
    'Kartoffel': ('f', 'Kartoffel', 'Kartoffeln', '', '감자'), 'Schwester': ('f', 'Schwester', 'Schwestern', '', '여자 형제'),
    'Tomate': ('f', 'Tomate', 'Tomaten', '', '토마토'), 'Hemd': ('n', 'Hemdes|Hemds', 'Hemden', '', '셔츠'), 'Haus': ('n', 'Hauses', 'Häuser', '', '집'),
    'Bild': ('n', 'Bildes|Bilds', 'Bilder', '', '그림'), 'Glas': ('n', 'Glases', 'Gläser', '', '유리잔'), 'Land': ('n', 'Landes|Lands', 'Länder', '', '나라'),
    'Kleid': ('n', 'Kleides|Kleids', 'Kleider', '', '원피스'), 'Wort': ('n', 'Wortes|Worts', 'Wörter', '', '낱말'),
    'Hotel': ('n', 'Hotels', 'Hotels', '', '호텔'), 'Foto': ('n', 'Fotos', 'Fotos', '', '사진'), 'Handy': ('n', 'Handys', 'Handys', '', '휴대폰'),
    'Café': ('n', 'Cafés', 'Cafés', '', '카페'), 'Kino': ('n', 'Kinos', 'Kinos', '', '영화관'), 'Park': ('m', 'Parks', 'Parks', '', '공원'),
    'Kamera': ('f', 'Kamera', 'Kameras', '', '카메라'), 'Party': ('f', 'Party', 'Partys', '', '파티'), 'Job': ('m', 'Jobs', 'Jobs', '', '일자리'),
    'T-Shirt': ('n', 'T-Shirts', 'T-Shirts', '', '티셔츠'), 'Apfel': ('m', 'Apfels', 'Äpfel', '', '사과'), 'Zimmer': ('n', 'Zimmers', 'Zimmer', '', '방'),
    'Bruder': ('m', 'Bruders', 'Brüder', '', '남자 형제'), 'Mutter': ('f', 'Mutter', 'Mütter', '', '어머니'), 'Tochter': ('f', 'Tochter', 'Töchter', '', '딸'),
    'Koffer': ('m', 'Koffers', 'Koffer', '', '여행 가방'), 'Löffel': ('m', 'Löffels', 'Löffel', '', '숟가락'), 'Brötchen': ('n', 'Brötchens', 'Brötchen', '', '작은 빵'),
    'Computer': ('m', 'Computers', 'Computer', '', '컴퓨터'), 'Garten': ('m', 'Gartens', 'Gärten', '', '정원'), 'Vogel': ('m', 'Vogels', 'Vögel', '', '새'),
    'Kuchen': ('m', 'Kuchens', 'Kuchen', '', '케이크'), 'Messer': ('n', 'Messers', 'Messer', '', '칼'), 'Berg': ('m', 'Berges|Bergs', 'Berge', '', '산'),
    # 전치사 · 3 · 4격 전치사
    'Wald': ('m', 'Waldes|Walds', 'Wälder', '', '숲'), 'Baby': ('n', 'Babys', 'Babys', '', '아기'), 'Nachbarin': ('f', 'Nachbarin', 'Nachbarinnen', '', '이웃(여자)'),
    'Wand': ('f', 'Wand', 'Wände', '', '벽'), 'Mannschaft': ('f', 'Mannschaft', 'Mannschaften', '', '팀'), 'Kopfschmerzen': ('p', '', 'Kopfschmerzen', '', '두통'),
    'Projekt': ('n', 'Projekts|Projektes', 'Projekte', '', '프로젝트'), 'Schmerz': ('m', 'Schmerzes', 'Schmerzen', '', '통증'), 'Brille': ('f', 'Brille', 'Brillen', '', '안경'), 'See': ('m', 'Sees', 'Seen', '', '호수'),
    'Kühlschrank': ('m', 'Kühlschranks|Kühlschrankes', 'Kühlschränke', '', '냉장고'), 'Büro': ('n', 'Büros', 'Büros', '', '사무실'),
    'Schweiz': ('f', 'Schweiz', '', '', '스위스'), 'USA': ('p', '', 'USA', '', '미국'), 'Eltern': ('p', '', 'Eltern', '', '부모님'),
    'Arbeit': ('f', 'Arbeit', 'Arbeiten', '', '일 · 직장'), 'Wochenende': ('n', 'Wochenendes', 'Wochenenden', '', '주말'),
    'Bahnhof': ('m', 'Bahnhofs|Bahnhofes', 'Bahnhöfe', '', '기차역'), 'Post': ('f', 'Post', '', '', '우체국'), 'Rathaus': ('n', 'Rathauses', 'Rathäuser', '', '시청'),
    'Geburtstag': ('m', 'Geburtstags|Geburtstages', 'Geburtstage', '', '생일'), 'Frühstück': ('n', 'Frühstücks|Frühstückes', 'Frühstücke', '', '아침 식사'),
    'Haltestelle': ('f', 'Haltestelle', 'Haltestellen', '', '정류장'), 'Abendessen': ('n', 'Abendessens', 'Abendessen', '', '저녁 식사'),
    'Friseur': ('m', 'Friseurs', 'Friseure', '', '미용사'), 'Großeltern': ('p', '', 'Großeltern', '', '조부모님'), 'Bäcker': ('m', 'Bäckers', 'Bäcker', '', '제빵사 · 빵집'),
    'Polizei': ('f', 'Polizei', '', '', '경찰'), 'Sport': ('m', 'Sports|Sportes', '', '', '운동'), 'Strand': ('m', 'Strandes|Strands', 'Strände', '', '해변'),
    'Flughafen': ('m', 'Flughafens', 'Flughäfen', '', '공항'), 'Schrank': ('m', 'Schrankes|Schranks', 'Schränke', '', '옷장'),
    'Supermarkt': ('m', 'Supermarkts|Supermarktes', 'Supermärkte', '', '슈퍼마켓'), 'Eingang': ('m', 'Eingangs|Einganges', 'Eingänge', '', '입구'),
    'Bank': ('f', 'Bank', 'Banken', '', '은행'), 'Sofa': ('n', 'Sofas', 'Sofas', '', '소파'), 'Straße': ('f', 'Straße', 'Straßen', '', '거리'),
    'Küche': ('f', 'Küche', 'Küchen', '', '부엌'), 'Türkei': ('f', 'Türkei', '', '', '튀르키예'), 'Meer': ('n', 'Meeres|Meers', 'Meere', '', '바다'),
    'Schwimmbad': ('n', 'Schwimmbads|Schwimmbades', 'Schwimmbäder', '', '수영장'), 'Theater': ('n', 'Theaters', 'Theater', '', '극장'),
    'Krankenhaus': ('n', 'Krankenhauses', 'Krankenhäuser', '', '병원'), 'Telefon': ('n', 'Telefons', 'Telefone', '', '전화기'),
    'Restaurant': ('n', 'Restaurants', 'Restaurants', '', '식당'),
    # dieser · welcher
    'Farbe': ('f', 'Farbe', 'Farben', '', '색'), 'Suppe': ('f', 'Suppe', 'Suppen', '', '수프'), 'Schüler': ('m', 'Schülers', 'Schüler', '', '학생'),
    'Pullover': ('m', 'Pullovers', 'Pullover', '', '스웨터'), 'Morgen': ('m', 'Morgens', 'Morgen', '', '아침'), 'Jacke': ('f', 'Jacke', 'Jacken', '', '재킷'),
    'Brot': ('n', 'Brotes|Brots', 'Brote', '', '빵'), 'Sprache': ('f', 'Sprache', 'Sprachen', '', '언어'), 'Fehler': ('m', 'Fehlers', 'Fehler', '', '실수'),
    'Linie': ('f', 'Linie', 'Linien', '', '노선'), 'Musik': ('f', 'Musik', '', '', '음악'), 'Mensch': ('m', 'Menschen', 'Menschen', 'Menschen', '사람'),
    'Firma': ('f', 'Firma', 'Firmen', '', '회사'), 'Stadtteil': ('m', 'Stadtteils|Stadtteiles', 'Stadtteile', '', '동네'),
    # einer · keiner · meiner
    'Stift': ('m', 'Stifts|Stiftes', 'Stifte', '', '펜'), 'Rucksack': ('m', 'Rucksacks|Rucksackes', 'Rucksäcke', '', '배낭'),
    'Apotheke': ('f', 'Apotheke', 'Apotheken', '', '약국'), 'Schirm': ('m', 'Schirms|Schirmes', 'Schirme', '', '우산'), 'Eis': ('n', 'Eises', '', '', '아이스크림'),
    'Geschwister': ('p', '', 'Geschwister', '', '형제자매'), 'Briefmarke': ('f', 'Briefmarke', 'Briefmarken', '', '우표'),
    'Handschuh': ('m', 'Handschuhs|Handschuhes', 'Handschuhe', '', '장갑'),
    # 2격과 n-변화
    'Patient': ('m', 'Patienten', 'Patienten', 'Patienten', '환자'), 'Elefant': ('m', 'Elefanten', 'Elefanten', 'Elefanten', '코끼리'),
    'Polizist': ('m', 'Polizisten', 'Polizisten', 'Polizisten', '경찰관'), 'Kunde': ('m', 'Kunden', 'Kunden', 'Kunden', '고객'),
    'Franzose': ('m', 'Franzosen', 'Franzosen', 'Franzosen', '프랑스인'), 'Name': ('m', 'Namens', 'Namen', 'Namen', '이름'), 'Herr': ('m', 'Herrn', 'Herren', 'Herrn', '~ 씨 · 신사'),
    'Bär': ('m', 'Bären', 'Bären', 'Bären', '곰'), 'Experte': ('m', 'Experten', 'Experten', 'Experten', '전문가'), 'Tourist': ('m', 'Touristen', 'Touristen', 'Touristen', '관광객'),
    'Journalist': ('m', 'Journalisten', 'Journalisten', 'Journalisten', '기자'), 'Automat': ('m', 'Automaten', 'Automaten', 'Automaten', '자동판매기'),
    'Präsident': ('m', 'Präsidenten', 'Präsidenten', 'Präsidenten', '대통령'), 'Praktikant': ('m', 'Praktikanten', 'Praktikanten', 'Praktikanten', '인턴'),
    'Vater': ('m', 'Vaters', 'Väter', '', '아버지'), 'Bibliothek': ('f', 'Bibliothek', 'Bibliotheken', '', '도서관'),
    # 형용사 · 명사 + 전치사
    'Sohn': ('m', 'Sohnes|Sohns', 'Söhne', '', '아들'), 'Geschichte': ('f', 'Geschichte', 'Geschichten', '', '역사'), 'Hausaufgabe': ('f', 'Hausaufgabe', 'Hausaufgaben', '', '숙제'),
    'Nachricht': ('f', 'Nachricht', 'Nachrichten', '', '소식'), 'Wetter': ('n', 'Wetters', '', '', '날씨'), 'Ergebnis': ('n', 'Ergebnisses', 'Ergebnisse', '', '결과'),
    'Erfolg': ('m', 'Erfolgs|Erfolges', 'Erfolge', '', '성공'), 'Vorschlag': ('m', 'Vorschlags|Vorschlages', 'Vorschläge', '', '제안'), 'Dom': ('m', 'Doms|Domes', 'Dome', '', '대성당'),
    'Hilfe': ('f', 'Hilfe', 'Hilfen', '', '도움'), 'Thema': ('n', 'Themas', 'Themen', '', '주제'), 'Entscheidung': ('f', 'Entscheidung', 'Entscheidungen', '', '결정'),
    'Plan': ('m', 'Plans|Planes', 'Pläne', '', '계획'), 'Einladung': ('f', 'Einladung', 'Einladungen', '', '초대'), 'Laune': ('f', 'Laune', 'Launen', '', '기분'),
    'Ende': ('n', 'Endes', 'Enden', '', '끝'), 'Zahnarzt': ('m', 'Zahnarztes', 'Zahnärzte', '', '치과 의사'),
    'Idee': ('f', 'Idee', 'Ideen', '', '생각'), 'Abschied': ('m', 'Abschieds|Abschiedes', 'Abschiede', '', '이별'), 'Umzug': ('m', 'Umzugs|Umzuges', 'Umzüge', '', '이사'),
    'Reise': ('f', 'Reise', 'Reisen', '', '여행'), 'Urlaub': ('m', 'Urlaubs|Urlaubes', 'Urlaube', '', '휴가'), 'Lohn': ('m', 'Lohns|Lohnes', 'Löhne', '', '임금'),
}
for _w, _v in MORE.items():
    assert _w not in NOUN or NOUN[_w][:4] == _v[:4], '같은 명사가 다르게 적혀 있음: ' + _w
    NOUN.setdefault(_w, _v)


# ═════════ A1 · 복수형 (plural) ═════════
# (문장, 명사). 3격 복수는 PLURAL_D
PLURAL = [
    ('Eine Woche hat sieben ___.', 'Tag'), ('Ich habe viele ___ in Berlin.', 'Freund'), ('In der Küche stehen zwei ___.', 'Tisch'),
    ('Wir brauchen noch drei ___.', 'Stuhl'), ('Unsere Nachbarn haben zwei ___.', 'Hund'), ('Heute sind drei ___ gekommen.', 'Brief'),
    ('Die neuen ___ sind sehr bequem.', 'Schuh'), ('Heute haben viele ___ Verspätung.', 'Zug'), ('Im Park stehen viele alte ___.', 'Baum'),
    ('Im Bus sind noch zwei ___ frei.', 'Platz'), ('In diesem Krankenhaus arbeiten viele ___.', 'Arzt'), ('Mein Sohn ist fünf ___ alt.', 'Jahr'),
    ('Ich kaufe zwei ___ und einen Stift.', 'Heft'), ('Am Samstag gibt es zwei ___.', 'Spiel'), ('Wir haben leider ein paar ___.', 'Problem'),
    ('Hamburg und Berlin sind große ___.', 'Stadt'), ('Wasch dir bitte die ___!', 'Hand'), ('Wir bleiben drei ___ im Hotel.', 'Nacht'),
    ('Heute kommen zwölf ___ zum Essen.', 'Gast'),
    ('Im Wohnzimmer hängen zwei ___.', 'Lampe'), ('Sie trägt zwei schwere ___.', 'Tasche'), ('Ich kaufe meiner Mutter ___.', 'Blume'),
    ('Der Kurs dauert vier ___.', 'Woche'), ('Der Film dauert zwei ___.', 'Stunde'), ('Ich warte schon zwanzig ___.', 'Minute'),
    ('Haben Sie noch ___?', 'Frage'), ('Im Kurs sind acht ___ und vier Männer.', 'Frau'), ('Mein Vater liest jeden Tag zwei ___.', 'Zeitung'),
    ('In diesem Haus gibt es zehn ___.', 'Wohnung'), ('Wir machen heute drei ___.', 'Übung'), ('Meine ___ heißen Lisa und Mia.', 'Freundin'),
    ('An unserer Schule arbeiten zwanzig ___.', 'Lehrerin'), ('Im Kurs sind zwölf ___.', 'Student'), ('Die ___ spielen Fußball.', 'Junge'),
    ('Im Zimmer stehen zwei ___.', 'Bett'), ('Unser Hund hat lange ___.', 'Ohr'), ('Das Baby hat blaue ___.', 'Auge'),
    ('Zum Fleisch essen wir ___.', 'Kartoffel'), ('Ich habe zwei ___ und einen Bruder.', 'Schwester'), ('Für die Suppe brauche ich vier ___.', 'Tomate'),
    ('Im Schrank hängen fünf weiße ___.', 'Hemd'),
    ('Familie Weber hat drei ___.', 'Kind'), ('In der Bibliothek gibt es viele ___.', 'Buch'), ('In dieser Straße stehen nur alte ___.', 'Haus'),
    ('An der Wand hängen zwei ___.', 'Bild'), ('Auf dem Tisch stehen vier ___.', 'Glas'), ('In Europa gibt es viele kleine ___.', 'Land'),
    ('Vor der Schule stehen viele ___.', 'Fahrrad'), ('Zum Frühstück esse ich zwei ___.', 'Ei'), ('Im Sommer trage ich gern ___.', 'Kleid'),
    ('Ich lerne jeden Tag zehn neue ___.', 'Wort'), ('Vor dem Haus stehen zwei ___.', 'Mann'), ('In den Bergen gibt es viele kleine ___.', 'Dorf'),
    ('Familie Klein hat zwei ___.', 'Auto'), ('Am Strand gibt es viele ___.', 'Hotel'), ('Im Urlaub mache ich viele ___.', 'Foto'),
    ('Im Unterricht bleiben die ___ in der Tasche.', 'Handy'), ('Im Zentrum gibt es viele ___.', 'Café'), ('In unserer Stadt gibt es drei ___.', 'Kino'),
    ('Berlin hat viele schöne ___.', 'Park'), ('Er hat zwei gute ___.', 'Kamera'), ('Am Wochenende gibt es zwei ___.', 'Party'),
    ('Vor dem Bahnhof warten viele ___.', 'Taxi'), ('Meine Schwester hat zwei ___.', 'Job'), ('Ich packe fünf ___ ein.', 'T-Shirt'),
    ('Ich kaufe ein Kilo ___.', 'Apfel'), ('Unsere Wohnung hat drei ___.', 'Zimmer'), ('Mach bitte die ___ zu! Es ist kalt.', 'Fenster'),
    ('In der Klasse sind zwölf ___ und zehn Jungen.', 'Mädchen'), ('Ich habe zwei ___ und eine Schwester.', 'Bruder'), ('Die ___ warten vor der Schule.', 'Mutter'),
    ('Sie hat zwei ___ und einen Sohn.', 'Tochter'), ('Wir nehmen zwei ___ mit.', 'Koffer'), ('Es fehlen noch vier ___.', 'Löffel'),
    ('Ich hole schnell sechs ___.', 'Brötchen'), ('Im Büro stehen zehn ___.', 'Computer'), ('Die Häuser hier haben große ___.', 'Garten'),
    ('Am Morgen singen die ___.', 'Vogel'), ('Oma backt heute zwei ___.', 'Kuchen'), ('Ich finde meine ___ nicht.', 'Schlüssel'),
    ('An dieser Schule arbeiten dreißig ___.', 'Lehrer'), ('Auf dem Tisch liegen drei ___.', 'Messer'),
]
PLURAL_D = [   # (문장, 명사, 3격인 까닭)
    ('Wir spielen heute mit den ___.', 'Kind', 'mit'), ('Ich fahre mit meinen ___ in den Urlaub.', 'Freund', 'mit'), ('Sie wohnt mit ihren ___ zusammen.', 'Bruder', 'mit'),
    ('Der Kurs beginnt in drei ___.', 'Tag', 'in'), ('Ich lerne seit zwei ___ Deutsch.', 'Jahr', 'seit'), ('Ich wohne seit drei ___ in Köln.', 'Monat', 'seit'),
    ('Zwischen den ___ steht ein Baum.', 'Haus', 'zwischen'), ('Er kommt mit drei ___ aus der Bibliothek.', 'Buch', 'mit'), ('Wir sprechen morgen mit den ___.', 'Lehrer', 'mit'),
    ('Er telefoniert oft mit seinen ___.', 'Tochter', 'mit'), ('Im Sommer wandern wir in den ___.', 'Berg', 'in'), ('Ich backe einen Kuchen mit ___.', 'Apfel', 'mit'),
    ('Das Kind spielt mit seinen ___.', 'Auto', 'mit'), ('Die Schüler spielen mit ihren ___.', 'Handy', 'mit'), ('Lena geht mit ihren ___ ins Kino.', 'Freundin', 'mit'),
    ('In großen ___ sind die Mieten hoch.', 'Stadt', 'in'), ('Mit diesen ___ kann ich nicht laufen.', 'Schuh', 'mit'), ('In allen ___ gibt es WLAN.', 'Zimmer', 'in'),
    ('Zum Frühstück gibt es Brot mit ___.', 'Ei', 'mit'), ('Aus den ___ sehen wir das Meer.', 'Fenster', 'aus'),
]
UML = str.maketrans('äöüÄÖÜ', 'aouAOU')


def ptype(sg, pl):
    """(종류, 움라우트가 새로 붙는가)"""
    um = sum(c in 'äöüÄÖÜ' for c in pl) > sum(c in 'äöüÄÖÜ' for c in sg)
    base, s0 = pl.translate(UML), sg.translate(UML)
    if base == s0:
        return '0', um
    if base == s0 + 'er':
        return 'er', um
    if base == s0 + 'e':
        return 'e', um
    if base in (s0 + 'n', s0 + 'en', s0 + 'nen'):
        return 'n', um
    if base == s0 + 's':
        return 's', um
    raise ValueError(sg + ' → ' + pl)


def build_plural():
    out = []
    for text, w in PLURAL:
        g, pl = NOUN[w][0], NOUN[w][2]
        ty, um = ptype(w, pl)
        arrow = de('die ' + w if g == 'f' else DEF['N'][GI[g]] + ' ' + w) + ' → ' + de('die ' + pl)
        if ty == 'e':
            r = ('여성 명사지만 예외로 -e와 움라우트가 붙어요. 따로 외워요' if g == 'f' else '남성 · 중성에 많은 복수: 끝에 -e' + (' + 움라우트' if um else ''))
        elif ty == 'n':
            r = ('-in으로 끝나는 여성형은 n을 하나 더 써서 -innen' if w.endswith('in') else '여성 명사는 거의 다 -(e)n' if g == 'f' else
                 'n-변화 명사의 복수는 -(e)n' if NOUN[w][3] else '중성 가운데 몇 개는 -(e)n. 따로 외워요')
        elif ty == 'er':
            r = ('남성 가운데 몇 개는 -er' if g == 'm' else '한 음절 중성에 많은 복수: 끝에 -er') + (' + 움라우트' if um else '')
        elif ty == 's':
            r = '외래어나 모음으로 끝나는 명사는 -s' + (' (-y도 그대로 두고 -s)' if w.endswith('y') else '')
        else:
            r = ('여성 명사지만 예외로 움라우트만 붙어요. 따로 외워요' if g == 'f' else '-er · -el · -en · -chen으로 끝나는 남성 · 중성은 어미를 붙이지 않아요' + (' (움라우트만)' if um else ''))
        why = [arrow, r + '.']
        out.append(item(ty, text, [pl], [pl], why, ch=[[nom(w), ko_of(w)]],
                        tb=['복수 · ' + w, [['단수', nom(w)], ['복수', 'die ' + pl], ['3격 복수', 'den ' + nform(w, 'D', 'p')]], 1],
                        m={'k': 'plural', 'n': w, 'g': g, 'case': 'NA', 'type': ty}))
    for text, w, prep in PLURAL_D:
        g, pl, dp = NOUN[w][0], NOUN[w][2], nform(w, 'D', 'p')
        why = ['전치사 ' + de(prep) + ' + 3격 → 복수 3격', '복수형 → ' + de('die ' + pl),
               '3격 복수에는 명사 끝에 -n을 더해요 → ' + de(dp) if dp != pl else
               ('-s로 끝나는 복수에는 -n을 더하지 않아요 → ' + de(dp) if pl.endswith('s') else '이미 -n으로 끝나는 복수에는 더 붙이지 않아요 → ' + de(dp))]
        out.append(item('dat', text, [dp], [dp], why, ch=[[nom(w), ko_of(w)]],
                        tb=['복수 · ' + w, [['단수', nom(w)], ['복수', 'die ' + pl], ['3격 복수', 'den ' + dp]], 2],
                        m={'k': 'plural', 'n': w, 'g': g, 'case': 'D', 'prep': prep}))
    return out


# ═════════ A1 · 분리동사 (trenn) ═════════
# 이름: (접두어, 뜻, 현재 du, 현재 er) — 모음이 바뀌지 않으면 비움. 어간이 -t · -d로 끝나는 동사는 T
SEP = {
    'aufstehen': ('auf', '일어나다'), 'einkaufen': ('ein', '장을 보다'), 'anrufen': ('an', '전화하다'), 'abholen': ('ab', '데리러 가다'), 'ankommen': ('an', '도착하다'),
    'aufhören': ('auf', '끝나다 · 그만두다'), 'aufräumen': ('auf', '정리하다'), 'aussteigen': ('aus', '내리다'), 'einsteigen': ('ein', '타다'), 'umsteigen': ('um', '갈아타다'),
    'mitkommen': ('mit', '함께 가다'), 'mitbringen': ('mit', '가져오다'), 'aufmachen': ('auf', '열다'), 'zumachen': ('zu', '닫다'), 'ausmachen': ('aus', '끄다'), 'ausgehen': ('aus', '외출하다'),
    'zurückkommen': ('zurück', '돌아오다'), 'kennenlernen': ('kennen', '알게 되다'), 'stattfinden': ('statt', '열리다'), 'aufwachen': ('auf', '잠에서 깨다'), 'zuhören': ('zu', '귀 기울여 듣다'),
    'ausfüllen': ('aus', '작성하다'), 'anprobieren': ('an', '입어 보다'), 'einpacken': ('ein', '짐에 넣다'), 'anziehen': ('an', '입다 · 신다'), 'wegfahren': ('weg', '떠나다', 'fährst', 'fährt'),
    'fernsehen': ('fern', 'TV를 보다', 'siehst', 'sieht'), 'abfahren': ('ab', '출발하다', 'fährst', 'fährt'), 'anfangen': ('an', '시작하다', 'fängst', 'fängt'),
    'einladen': ('ein', '초대하다', 'lädst', 'lädt'), 'mitnehmen': ('mit', '가지고 가다', 'nimmst', 'nimmt'), 'aussehen': ('aus', '~해 보이다', 'siehst', 'sieht'),
    'einschlafen': ('ein', '잠들다', 'schläfst', 'schläft'), 'vorlesen': ('vor', '읽어 주다', 'liest', 'liest'), 'abgeben': ('ab', '제출하다', 'gibst', 'gibt'),
    'teilnehmen': ('teil', '참가하다', 'nimmst', 'nimmt'), 'losfahren': ('los', '출발하다', 'fährst', 'fährt'), 'zurückgeben': ('zurück', '돌려주다', 'gibst', 'gibt'),
    'ausgeben': ('aus', '(돈을) 쓰다', 'gibst', 'gibt'), 'vorbereiten': ('vor', '준비하다'), 'abschließen': ('ab', '잠그다'), 'weggehen': ('weg', '떠나다'),
}
T_STEM = ('stattfinden', 'vorbereiten')
VC = {'sehen': 'e→ie', 'lesen': 'e→ie', 'fahren': 'a→ä', 'fangen': 'a→ä', 'laden': 'a→ä', 'schlafen': 'a→ä', 'nehmen': 'e→i', 'geben': 'e→i'}
# (문장, 동사, 인칭 번호 0 ich … 5 sie · Sie, 종류 h 평서문 · f 의문문)
TRENN = [
    ('Ich ___ jeden Tag um sieben Uhr ___.', 'aufstehen', 0, 'h'), ('Am Sonntag ___ wir spät ___.', 'aufstehen', 3, 'h'), ('Wir ___ am Samstag im Supermarkt ___.', 'einkaufen', 3, 'h'),
    ('Mein Vater ___ immer am Freitag ___.', 'einkaufen', 2, 'h'), ('Ich ___ dich heute Abend ___.', 'anrufen', 0, 'h'), ('Anna ___ jeden Tag ihre Mutter ___.', 'anrufen', 2, 'h'),
    ('Mein Mann ___ die Kinder um vier Uhr ___.', 'abholen', 2, 'h'), ('Ich ___ dich vom Bahnhof ___.', 'abholen', 0, 'h'), ('Der Zug ___ um 14 Uhr in Köln ___.', 'ankommen', 2, 'h'),
    ('Wir ___ heute Abend in Berlin ___.', 'ankommen', 3, 'h'), ('Der Unterricht ___ um ein Uhr ___.', 'aufhören', 2, 'h'), ('Die Kinder ___ ihr Zimmer ___.', 'aufräumen', 5, 'h'),
    ('Du ___ dein Zimmer nie ___!', 'aufräumen', 1, 'h'), ('Wir ___ an der nächsten Haltestelle ___.', 'aussteigen', 3, 'h'), ('Die Leute ___ schnell in den Bus ___.', 'einsteigen', 5, 'h'),
    ('Ich ___ in Frankfurt ___.', 'umsteigen', 0, 'h'), ('Mein Bruder ___ heute auch ___.', 'mitkommen', 2, 'h'), ('Ich ___ einen Kuchen ___.', 'mitbringen', 0, 'h'),
    ('Die Gäste ___ Blumen ___.', 'mitbringen', 5, 'h'), ('Ich ___ das Fenster ___.', 'aufmachen', 0, 'h'), ('Er ___ das Licht ___.', 'ausmachen', 2, 'h'),
    ('Am Wochenende ___ wir gern ___.', 'ausgehen', 3, 'h'), ('Meine Eltern ___ morgen aus dem Urlaub ___.', 'zurückkommen', 5, 'h'), ('Im Kurs ___ ich viele Leute ___.', 'kennenlernen', 0, 'h'),
    ('Das Konzert ___ am Freitag ___.', 'stattfinden', 2, 'h'), ('Das Baby ___ jede Nacht zweimal ___.', 'aufwachen', 2, 'h'), ('Die Schüler ___ dem Lehrer ___.', 'zuhören', 5, 'h'),
    ('Ich ___ das Formular ___.', 'ausfüllen', 0, 'h'), ('Lisa ___ das rote Kleid ___.', 'anprobieren', 2, 'h'), ('Ich ___ noch einen Pullover ___.', 'einpacken', 0, 'h'),
    ('Das Kind ___ die Schuhe ___.', 'anziehen', 2, 'h'), ('Der Supermarkt ___ um acht Uhr ___.', 'zumachen', 2, 'h'), ('Das Café ___ um neun Uhr ___.', 'aufmachen', 2, 'h'),
    ('Ihr ___ morgen sehr früh ___.', 'aufstehen', 4, 'h'), ('Ihr ___ einen Salat ___.', 'mitbringen', 4, 'h'),
    ('Mein Opa ___ jeden Abend ___.', 'fernsehen', 2, 'h'), ('Du ___ zu viel ___!', 'fernsehen', 1, 'h'), ('Der Bus ___ um acht Uhr ___.', 'abfahren', 2, 'h'),
    ('Der Film ___ um acht Uhr ___.', 'anfangen', 2, 'h'), ('Die Schule ___ im September ___.', 'anfangen', 2, 'h'), ('Lena ___ ihre Freunde zur Party ___.', 'einladen', 2, 'h'),
    ('Er ___ mich zum Essen ___.', 'einladen', 2, 'h'), ('Er ___ immer einen Schirm ___.', 'mitnehmen', 2, 'h'), ('Mia ___ ihren Laptop ___.', 'mitnehmen', 2, 'h'),
    ('Du ___ heute müde ___.', 'aussehen', 1, 'h'), ('Das Kleid ___ sehr schön ___.', 'aussehen', 2, 'h'), ('Das Kind ___ immer schnell ___.', 'einschlafen', 2, 'h'),
    ('Die Oma ___ den Kindern eine Geschichte ___.', 'vorlesen', 2, 'h'), ('Er ___ das Formular morgen ___.', 'abgeben', 2, 'h'), ('Frau Klein ___ an einem Deutschkurs ___.', 'teilnehmen', 2, 'h'),
    ('Der Zug ___ gleich ___.', 'losfahren', 2, 'h'), ('Tom ___ mir das Buch morgen ___.', 'zurückgeben', 2, 'h'), ('Lena ___ viel Geld für Kleidung ___.', 'ausgeben', 2, 'h'),
    ('Ihr ___ zu viel ___!', 'fernsehen', 4, 'h'), ('Wir ___ um neun Uhr ___.', 'losfahren', 3, 'h'), ('Ich ___ heute meine Eltern zum Essen ___.', 'einladen', 0, 'h'),
    ('Wann ___ der Zug ___?', 'abfahren', 2, 'f'), ('Wann ___ du morgens ___?', 'aufstehen', 1, 'f'), ('___ du heute Abend ___?', 'mitkommen', 1, 'f'),
    ('Wann ___ der Unterricht ___?', 'anfangen', 2, 'f'), ('___ du mich morgen ___?', 'anrufen', 1, 'f'), ('Wo ___ wir ___?', 'umsteigen', 3, 'f'),
    ('___ Sie hier ___?', 'aussteigen', 5, 'f'), ('Wen ___ ihr zur Party ___?', 'einladen', 4, 'f'), ('Wann ___ ihr aus dem Urlaub ___?', 'zurückkommen', 4, 'f'),
    ('___ du bitte das Fenster ___?', 'zumachen', 1, 'f'), ('Was ___ du zur Party ___?', 'mitbringen', 1, 'f'), ('Wo ___ das Fest ___?', 'stattfinden', 2, 'f'),
    ('___ ihr gern ___?', 'fernsehen', 4, 'f'), ('Warum ___ du so traurig ___?', 'aussehen', 1, 'f'), ('Wann ___ die Geschäfte ___?', 'zumachen', 5, 'f'),
    ('___ du die Kinder heute ___?', 'abholen', 1, 'f'), ('Wann ___ du morgen ___?', 'losfahren', 1, 'f'), ('___ du den Hund ___?', 'mitnehmen', 1, 'f'),
]
TRENN_M = [   # 화법조동사와 함께: (문장, 동사, 조동사 꼴)
    ('Ich muss morgen früh ___.', 'aufstehen', 'muss'), ('Kannst du mich vom Bahnhof ___?', 'abholen', 'kannst'), ('Wir wollen am Samstag in der Stadt ___.', 'einkaufen', 'wollen'),
    ('Darf ich das Fenster ___?', 'aufmachen', 'darf'), ('Du musst dein Zimmer ___.', 'aufräumen', 'musst'), ('Wir müssen in Köln ___.', 'umsteigen', 'müssen'),
    ('Möchtest du heute Abend ___?', 'mitkommen', 'möchtest'), ('Die Kinder dürfen heute eine Stunde ___.', 'fernsehen', 'dürfen'), ('Ich kann dich später ___.', 'anrufen', 'kann'),
    ('Sie müssen dieses Formular ___.', 'ausfüllen', 'müssen'), ('Wir möchten am Freitag ___.', 'ausgehen', 'möchten'), ('Du sollst das Licht ___.', 'ausmachen', 'sollst'),
]


def sep_forms(inf):
    """현재형 여섯 꼴(접두어를 뺀 동사 부분)"""
    v = SEP[inf]
    b = inf[len(v[0]):]
    st = b[:-2] if b.endswith('en') else b[:-1]
    t = inf in T_STEM
    f = [st + 'e', st + ('est' if t else 't' if st[-1] in 'sßz' else 'st'), st + ('et' if t else 't'), b, st + ('et' if t or st[-1] in 'td' else 't'), b]
    if len(v) > 2:
        f[1], f[2] = v[2], v[3]
    return f


def build_trenn():
    out = []
    for text, inf, i, kind in TRENN:
        v = SEP[inf]
        pre, base = v[0], inf[len(v[0]):]
        F = sep_forms(inf)
        q = kind == 'f'
        w0 = text.split()[0]
        where = ('의문사가 있는 의문문: 동사 부분은 둘째 자리' if w0[0] == 'W' else 'Ja/Nein 의문문: 동사 부분이 첫 자리') if q else '평서문: 동사 부분은 둘째 자리'
        why = ['분리동사 ' + de(inf) + ' → 접두어 ' + de(pre) + ' + ' + de(base), where + ', 접두어는 문장 끝 → ' + de(F[i] + ' … ' + pre)]
        if len(v) > 2:
            why.append(de(base) + ': du · er에서만 모음이 바뀌어요(' + VC[base] + ') → ' + de('du ' + F[1]) + ' · ' + de('er ' + F[2]))
        cell = 'f' if q else 'vc' if len(v) > 2 else 'h'
        ch = [[inf, v[1]]]
        if re.search(r'^___ Sie |^Sie ', text):
            ch.append(['', '주어 Sie = 존칭'])
        out.append(item(cell, text, [F[i], pre], [F[i] + ' ' + pre], why, ch=ch, tb=pers_table(inf + ' · 현재', [x + ' … ' + pre for x in F], i),
                        m={'k': 'trenn', 'verb': inf, 'i': i, 'pre': pre, 'kind': kind}))
    for text, inf, mod in TRENN_M:
        v = SEP[inf]
        why = ['화법조동사(' + de(mod) + ')와 함께 쓰면 분리동사를 나누지 않아요.', '원형 그대로 문장 끝에 와요 → ' + de(inf)]
        out.append(item('m', text, [inf], [inf], why, ch=[[inf, v[1]]], m={'k': 'trenn', 'verb': inf, 'kind': 'm', 'mod': mod}))
    return out


# ═════════ A1 · 서수와 날짜 (ord) ═════════
CARD = {1: 'eins', 2: 'zwei', 3: 'drei', 4: 'vier', 5: 'fünf', 6: 'sechs', 7: 'sieben', 8: 'acht', 9: 'neun', 10: 'zehn', 11: 'elf', 12: 'zwölf', 16: 'sechzehn', 17: 'siebzehn'}
ORD = [   # (문장, 수, 격, 성)
    ('Heute ist der ___ Mai.', 3, 'N', 'm'), ('Morgen ist der ___ Juli.', 7, 'N', 'm'), ('Gestern war der ___ April.', 12, 'N', 'm'), ('Der ___ Januar ist ein Feiertag.', 1, 'N', 'm'),
    ('Der ___ Oktober ist in Deutschland ein Feiertag.', 3, 'N', 'm'), ('Heute ist der ___ November.', 11, 'N', 'm'), ('Heute ist Montag, der ___ März.', 8, 'N', 'm'),
    ('Übermorgen ist der ___ August.', 20, 'N', 'm'), ('Heute ist der ___ Juni.', 21, 'N', 'm'), ('Der ___ Dezember ist der letzte Tag im Jahr.', 31, 'N', 'm'),
    ('Morgen ist der ___ September.', 16, 'N', 'm'), ('Heute ist der ___ Februar.', 28, 'N', 'm'), ('Heute ist schon der ___ März.', 25, 'N', 'm'), ('Morgen ist der ___ Mai.', 1, 'N', 'm'),
    ('Nehmen Sie die ___ Straße links.', 2, 'A', 'f'), ('Nehmen Sie die ___ Straße rechts.', 3, 'A', 'f'), ('Mein Sohn geht in die ___ Klasse.', 4, 'A', 'f'),
    ('Das ___ Haus links ist unser Haus.', 5, 'N', 'n'), ('Das ___ Kapitel ist schwer.', 9, 'N', 'n'), ('Die ___ Stunde beginnt um acht Uhr.', 1, 'N', 'f'), ('Das ist schon die ___ Woche im Kurs.', 6, 'N', 'f'),
    ('Ich habe am ___ Mai Geburtstag.', 3, 'D', 'm'), ('Der Kurs beginnt am ___ September.', 15, 'D', 'm'), ('Am ___ Dezember ist Heiligabend.', 24, 'D', 'm'),
    ('Am ___ Dezember kommt der Nikolaus.', 6, 'D', 'm'), ('Am ___ Februar ist Valentinstag.', 14, 'D', 'm'), ('Wir heiraten am ___ August.', 8, 'D', 'm'),
    ('Die Ferien gehen bis zum ___ Januar.', 7, 'D', 'm'), ('Meine Wohnung ist im ___ Stock.', 4, 'D', 'm'), ('Das Büro ist im ___ Stock.', 3, 'D', 'm'),
    ('Wir steigen an der ___ Haltestelle aus.', 5, 'D', 'f'), ('Sie sitzen in der ___ Reihe.', 8, 'D', 'f'), ('Ich bin zum ___ Mal in Wien.', 2, 'D', 'n'), ('Am ___ Tag waren alle müde.', 1, 'D', 'm'),
    ('Ab dem ___ Juli bin ich im Urlaub.', 10, 'D', 'm'), ('Die Prüfung ist am ___ Juni.', 17, 'D', 'm'), ('Er kommt am ___ März zurück.', 30, 'D', 'm'), ('Am ___ Oktober ziehen wir um.', 1, 'D', 'm'),
    ('Unser Flug geht am ___ November.', 19, 'D', 'm'), ('Das Konzert ist am ___ April.', 22, 'D', 'm'), ('Ich wohne im ___ Stock.', 7, 'D', 'm'), ('Das Geschäft schließt am ___ März.', 31, 'D', 'm'),
    ('Am ___ Januar beginnt die Schule wieder.', 9, 'D', 'm'), ('Das Fest ist am ___ Juli.', 26, 'D', 'm'), ('Am ___ Oktober fahren wir nach Hause.', 23, 'D', 'm'),
]
TENS = {2: 'zwanzig', 3: 'dreißig'}


def ordinal(n):
    """서수의 어간(어미 -e를 뺀 꼴): 3 → dritt, 21 → einundzwanzigst"""
    irr = {1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht'}
    if n in irr:
        return irr[n]
    if n < 13:
        return CARD[n] + 't'
    if n < 20:
        return CARD.get(n, CARD[n - 10] + 'zehn') + 't'
    one, ten = n % 10, TENS[n // 10]
    return ((('ein' if one == 1 else CARD[one]) + 'und') if one else '') + ten + 'st'


def build_ord():
    out = []
    for text, n, c, g in ORD:
        st = ordinal(n)
        e = 'e' if c == 'N' or g != 'm' and c == 'A' else 'en'
        irr = n in (1, 3, 7, 8)
        w = st + e
        why = [('불규칙이에요(1 · 3 · 7 · 8은 따로 외워요)' if irr else '20부터는 수 + -ste' if n > 19 else '19까지는 수 + -te') + ' → ' + de(st + 'e')]
        t = text.split()
        k = t.index('___')
        before = t[k - 1].lower() if k else ''
        if c == 'D':
            why.append({'am': 'am = an + dem', 'im': 'im = in + dem', 'zum': 'zum = zu + dem'}.get(before, '전치사 뒤의 ' + before) + ' → 3격 → 서수 끝에 -en → ' + de(w))
        else:
            why.append((before if before else 'der') + ' 뒤 ' + CK[c] + ' → 서수 끝에 -e → ' + de(w))
        if n > 20 and n % 10:
            why.append('일의 자리를 먼저 말하고 한 낱말로 붙여 써요.')
        out.append(item(('irr' if irr else 'ste' if n > 19 else 'te') + '|' + e, text, [w], [w], why, ch=[[str(n) + '.', '서수로']],
                        tb=[str(n) + '.', [['der · die · das …', st + 'e'], ['am · im · zum …', st + 'en']], 0 if e == 'e' else 1],
                        m={'k': 'ord', 'n': n, 'case': c, 'g': g}))
    return out


# ═════════ A2 · 전치사와 관사 (praep) ═════════
PRAEP_KO = {'durch': '~을 지나서 · ~을 통해', 'für': '~을 위해', 'gegen': '~에 부딪혀 · ~에 맞서', 'ohne': '~ 없이', 'um': '~을 둘러', 'aus': '~에서(밖으로 · 출신)', 'mit': '~와 함께 · ~을 타고',
            'nach': '~ 뒤에', 'seit': '~부터 지금까지', 'von': '~에게서 · ~에서', 'gegenüber': '~ 맞은편에', 'außer': '~ 말고는', 'zu': '~에 · ~에게', 'bei': '~에서 · ~할 때'}
PREP_A = ('durch', 'für', 'gegen', 'ohne', 'um')
PRAEP = [
    ('Wir gehen durch ___ Park.', 'durch', 'Park'), ('Der Bus fährt durch ___ Stadt.', 'durch', 'Stadt'), ('Die Katze springt durch ___ Fenster.', 'durch', 'Fenster'),
    ('Am Sonntag wandern wir durch ___ Wald.', 'durch', 'Wald'), ('Das Geschenk ist für ___ Lehrer.', 'für', 'Lehrer'), ('Ich kaufe Milch für ___ Baby.', 'für', 'Baby'),
    ('Die Blumen sind für ___ Nachbarin.', 'für', 'Nachbarin'), ('Heute koche ich für ___ Kinder.', 'für', 'Kind:p'), ('Der Kurs ist für ___ Eltern.', 'für', 'Eltern'), ('Ich kaufe Futter für ___ Hund.', 'für', 'Hund'),
    ('Das Auto ist gegen ___ Baum gefahren.', 'gegen', 'Baum'), ('Er wirft den Ball gegen ___ Wand.', 'gegen', 'Wand'), ('Morgen spielen wir gegen ___ Mannschaft aus Köln.', 'gegen', 'Mannschaft'),
    ('Der Arzt hat mir etwas gegen ___ Schmerzen gegeben.', 'gegen', 'Schmerz:p'), ('Viele Leute sind gegen ___ Projekt.', 'gegen', 'Projekt'), ('Ohne ___ Schlüssel kommen wir nicht ins Haus.', 'ohne', 'Schlüssel'),
    ('Ohne ___ Brille kann ich nichts sehen.', 'ohne', 'Brille'), ('Ohne ___ Handy findet er den Weg nicht.', 'ohne', 'Handy'), ('Dieses Jahr fahren wir ohne ___ Kinder in den Urlaub.', 'ohne', 'Kind:p'),
    ('Wir sitzen um ___ Tisch.', 'um', 'Tisch'), ('Die Kinder laufen um ___ Haus.', 'um', 'Haus'), ('Um ___ See führt ein schöner Weg.', 'um', 'See'), ('Um ___ Stadt führt eine alte Mauer.', 'um', 'Stadt'),
    ('Er nimmt die Milch aus ___ Kühlschrank.', 'aus', 'Kühlschrank'), ('Sie kommt gerade aus ___ Büro.', 'aus', 'Büro'), ('Um eins kommt mein Sohn aus ___ Schule.', 'aus', 'Schule'),
    ('Meine Freundin kommt aus ___ Schweiz.', 'aus', 'Schweiz'), ('Unsere Nachbarn kommen aus ___ USA.', 'aus', 'USA'), ('Ich fahre mit ___ Bus zur Arbeit.', 'mit', 'Bus'),
    ('Fährst du mit ___ U-Bahn?', 'mit', 'U-Bahn'), ('Sie fährt mit ___ Fahrrad.', 'mit', 'Fahrrad'), ('Der Vater spielt mit ___ Kindern.', 'mit', 'Kind:p'),
    ('Er schneidet das Brot mit ___ Messer.', 'mit', 'Messer'), ('Sprich bitte mit ___ Chefin!', 'mit', 'Chefin'), ('Die Lehrerin spricht mit ___ Eltern.', 'mit', 'Eltern'),
    ('Nach ___ Unterricht gehen wir essen.', 'nach', 'Unterricht'), ('Nach ___ Arbeit treffe ich Freunde.', 'nach', 'Arbeit'), ('Nach ___ Essen trinken wir Kaffee.', 'nach', 'Essen'),
    ('Nach ___ Ferien beginnt die Schule wieder.', 'nach', 'Ferien'), ('Seit ___ Unfall fährt er nicht mehr Auto.', 'seit', 'Unfall'), ('Seit ___ Prüfung schläft sie besser.', 'seit', 'Prüfung'),
    ('Seit ___ Wochenende ist mein Handy kaputt.', 'seit', 'Wochenende'), ('Ich komme gerade von ___ Arbeit.', 'von', 'Arbeit'), ('Die Blumen sind von ___ Kollegen.', 'von', 'Kollege:p'),
    ('Das Café ist gegenüber ___ Bahnhof.', 'gegenüber', 'Bahnhof'), ('Die Bank ist gegenüber ___ Post.', 'gegenüber', 'Post'), ('Alle außer ___ Chef sind schon da.', 'außer', 'Chef'),
    ('Außer ___ Lehrerin war niemand da.', 'außer', 'Lehrerin'),
]
PRAEP_K = [   # 줄여 쓰는 꼴: zum · zur · beim · vom
    ('Ich gehe heute ___ Arzt.', 'zu', 'Arzt'), ('Die Kinder gehen ___ Schule.', 'zu', 'Schule'), ('Wie komme ich ___ Bahnhof?', 'zu', 'Bahnhof'), ('Ich muss noch ___ Post.', 'zu', 'Post'),
    ('Dieser Bus fährt ___ Rathaus.', 'zu', 'Rathaus'), ('Ich fahre mit dem Rad ___ Arbeit.', 'zu', 'Arbeit'), ('Herzlichen Glückwunsch ___ Geburtstag!', 'zu', 'Geburtstag'),
    ('Kommst du auch ___ Party?', 'zu', 'Party'), ('___ Frühstück esse ich Müsli.', 'zu', 'Frühstück'), ('Die Katze läuft oft ___ Nachbarn.', 'zu', 'Nachbar:p'), ('Wir laufen schnell ___ Haltestelle.', 'zu', 'Haltestelle'),
    ('Was gibt es heute ___ Abendessen?', 'zu', 'Abendessen'), ('Er geht einmal im Monat ___ Friseur.', 'zu', 'Friseur'),
    ('Ich bin gerade ___ Arzt.', 'bei', 'Arzt'), ('Sie ist heute ___ Friseur.', 'bei', 'Friseur'), ('Er liest ___ Essen die Zeitung.', 'bei', 'Essen'), ('Mein Mann ist noch ___ Arbeit.', 'bei', 'Arbeit'),
    ('Am Wochenende sind wir ___ Großeltern.', 'bei', 'Großeltern'), ('Ich kaufe das Brot ___ Bäcker.', 'bei', 'Bäcker'), ('Sie arbeitet ___ Polizei.', 'bei', 'Polizei'), ('___ Sport höre ich gern Musik.', 'bei', 'Sport'),
    ('Ich komme gerade ___ Arzt.', 'von', 'Arzt'), ('Kannst du mich ___ Bahnhof abholen?', 'von', 'Bahnhof'), ('Ich hole meinen Sohn ___ Schule ab.', 'von', 'Schule'), ('Unser Hotel ist nicht weit ___ Strand.', 'von', 'Strand'),
    ('Der Bus fährt ___ Flughafen ins Zentrum.', 'von', 'Flughafen'), ('Er ist ___ Fahrrad gefallen.', 'von', 'Fahrrad'), ('___ Haltestelle sind es nur fünf Minuten zu Fuß.', 'von', 'Haltestelle'),
    ('Diese Karte ist ___ Kollegen.', 'von', 'Kollege:p'),
]
KURZ = {('zu', 'dem'): 'zum', ('zu', 'der'): 'zur', ('bei', 'dem'): 'beim', ('von', 'dem'): 'vom', ('in', 'dem'): 'im', ('in', 'das'): 'ins', ('an', 'dem'): 'am', ('an', 'das'): 'ans'}
ARTS5 = ['der', 'die', 'das', 'den', 'dem']


def build_praep():
    out = []
    for text, prep, sp in PRAEP:
        w, num = spec(sp)
        g = gk_of(w, num)
        c = 'A' if prep in PREP_A else 'D'
        a = DEF[c][GI[g]]
        noun = nform(w, c, num)
        assert ('___ ' + noun) in text, text
        why = [de(prep) + '(' + PRAEP_KO[prep] + ') → 늘 ' + CK[c], '명사 ' + de(nom(w, num)) + ' → ' + GK[g] + (' (늘 복수로만 써요)' if NOUN[w][0] == 'p' else ''), GK[g] + ' · ' + CK[c] + ' 정관사 → ' + de(a)]
        if c == 'D' and num == 'p' and noun != NOUN[w][2]:
            why.append('3격 복수: 명사 끝에 -n을 더해요 → ' + de(noun))
        out.append(item(c + '|' + g, text, [a], [a], why, o=ARTS5, ch=[[nom(w, num), ko_of(w, num)]], t=['def', g, c],
                        m={'k': 'praep', 'prep': prep, 'n': w, 'num': num, 'g': g, 'case': c}))
    for text, prep, sp in PRAEP_K:
        w, num = spec(sp)
        g = gk_of(w, num)
        a = DEF['D'][GI[g]]
        ans = KURZ.get((prep, a), prep + ' ' + a)
        noun = nform(w, 'D', num)
        assert ('___ ' + noun) in text, text
        opts = {'zu': ['zum', 'zur', 'zu den'], 'bei': ['beim', 'bei der', 'bei den'], 'von': ['vom', 'von der', 'von den']}[prep]
        why = [de(prep) + '(' + PRAEP_KO[prep] + ') → 늘 3격', '명사 ' + de(nom(w, num)) + ' → ' + GK[g] + ' 3격 ' + de(a),
               (de(prep + ' + ' + a) + ' → 줄여서 ' + de(ans)) if ' ' not in ans else de(prep + ' ' + a) + ': 줄여 쓰지 않아요.']
        out.append(item('k|' + prep, text, [ans], [ans], why, o=opts, ch=[[prep + ' + ' + nom(w, num), ko_of(w, num)]], t=['def', g, 'D'],
                        m={'k': 'praep', 'prep': prep, 'n': w, 'num': num, 'g': g, 'case': 'D', 'kurz': 1}))
    return out


# ═════════ A2 · 3 · 4격 전치사 (wechsel) ═════════
WO_KO = {'liegen': '놓여 있다', 'hängen': '걸려 있다', 'schlafen': '자다', 'stehen': '서 있다', 'warten': '기다리다', 'sein': '있다', 'es gibt': '~이 있다', 'sitzen': '앉아 있다', 'spielen': '놀다',
         'arbeiten': '일하다', 'lesen': '읽다', 'sich treffen': '만나다', 'Urlaub machen': '휴가를 보내다'}
WOHIN_KO = {'legen': '눕혀 놓다', 'hängen': '걸다', 'stellen': '세워 놓다', 'gehen': '가다', 'sich setzen': '앉다', 'fahren': '타고 가다', 'rollen': '굴러가다', 'springen': '뛰어오르다',
            'fliegen': '날아가다', 'mitkommen': '함께 가다', 'müssen': '가야 하다'}
WECHSEL = [   # (문장, 전치사, 명사, wo · wohin, 동사)
    ('Das Buch liegt auf ___ Tisch.', 'auf', 'Tisch', 'wo', 'liegen'), ('Unter ___ Stuhl liegt ein Ball.', 'unter', 'Stuhl', 'wo', 'liegen'), ('Der Hund schläft unter ___ Tisch.', 'unter', 'Tisch', 'wo', 'schlafen'),
    ('Das Auto steht vor ___ Supermarkt.', 'vor', 'Supermarkt', 'wo', 'stehen'), ('Wir warten vor ___ Eingang.', 'vor', 'Eingang', 'wo', 'warten'), ('Die Lampe hängt über ___ Tisch.', 'über', 'Tisch', 'wo', 'hängen'),
    ('Neben ___ Bahnhof gibt es ein Café.', 'neben', 'Bahnhof', 'wo', 'es gibt'), ('Das Bild hängt an ___ Wand.', 'an', 'Wand', 'wo', 'hängen'), ('Ich stehe an ___ Haltestelle.', 'an', 'Haltestelle', 'wo', 'stehen'),
    ('Die Kinder sind noch in ___ Schule.', 'in', 'Schule', 'wo', 'sein'), ('Er wartet vor ___ Tür.', 'vor', 'Tür', 'wo', 'warten'), ('Meine Brille liegt auf ___ Zeitung.', 'auf', 'Zeitung', 'wo', 'liegen'),
    ('Die Post ist neben ___ Bank.', 'neben', 'Bank', 'wo', 'sein'), ('Die Katze schläft unter ___ Bett.', 'unter', 'Bett', 'wo', 'schlafen'), ('Das Auto steht hinter ___ Haus.', 'hinter', 'Haus', 'wo', 'stehen'),
    ('Sie sitzt auf ___ Sofa.', 'auf', 'Sofa', 'wo', 'sitzen'), ('Die Tasche steht neben ___ Bett.', 'neben', 'Bett', 'wo', 'stehen'), ('Vor ___ Haus steht ein großer Baum.', 'vor', 'Haus', 'wo', 'stehen'),
    ('Zwischen ___ Häusern steht ein Baum.', 'zwischen', 'Haus:p', 'wo', 'stehen'), ('Letzten Sommer waren wir in ___ Bergen.', 'in', 'Berg:p', 'wo', 'sein'), ('Auf ___ Straßen liegt viel Schnee.', 'auf', 'Straße:p', 'wo', 'liegen'),
    ('Hinter ___ Häusern liegt ein Park.', 'hinter', 'Haus:p', 'wo', 'liegen'), ('Unter ___ Bäumen ist es kühl.', 'unter', 'Baum:p', 'wo', 'sein'),
    ('Ich lege das Buch auf ___ Tisch.', 'auf', 'Tisch', 'wohin', 'legen'), ('Ich hänge den Mantel in ___ Schrank.', 'in', 'Schrank', 'wohin', 'hängen'), ('Stell die Milch bitte in ___ Kühlschrank!', 'in', 'Kühlschrank', 'wohin', 'stellen'),
    ('Wir gehen heute in ___ Park.', 'in', 'Park', 'wohin', 'gehen'), ('Setz dich bitte auf ___ Stuhl!', 'auf', 'Stuhl', 'wohin', 'sich setzen'), ('Er stellt den Koffer neben ___ Schrank.', 'neben', 'Schrank', 'wohin', 'stellen'),
    ('Wir fahren am Wochenende an ___ See.', 'an', 'See', 'wohin', 'fahren'), ('Ich hänge das Bild an ___ Wand.', 'an', 'Wand', 'wohin', 'hängen'), ('Er geht in ___ Küche.', 'in', 'Küche', 'wohin', 'gehen'),
    ('Stell die Schuhe bitte vor ___ Tür!', 'vor', 'Tür', 'wohin', 'stellen'), ('Die Kinder gehen in ___ Schule.', 'in', 'Schule', 'wohin', 'gehen'), ('Im Sommer fahren wir in ___ Türkei.', 'in', 'Türkei', 'wohin', 'fahren'),
    ('Der Ball rollt auf ___ Straße.', 'auf', 'Straße', 'wohin', 'rollen'), ('Die Katze springt auf ___ Sofa.', 'auf', 'Sofa', 'wohin', 'springen'), ('Ich stelle das Fahrrad hinter ___ Haus.', 'hinter', 'Haus', 'wohin', 'stellen'),
    ('Leg die Decke bitte auf ___ Bett!', 'auf', 'Bett', 'wohin', 'legen'), ('Der Ball rollt unter ___ Auto.', 'unter', 'Auto', 'wohin', 'rollen'), ('Stell die Lampe bitte neben ___ Bett!', 'neben', 'Bett', 'wohin', 'stellen'),
    ('Im Winter fahren wir in ___ Berge.', 'in', 'Berg:p', 'wohin', 'fahren'), ('Nächstes Jahr fliegen wir in ___ USA.', 'in', 'USA', 'wohin', 'fliegen'), ('Ich lege die Handtücher auf ___ Betten.', 'auf', 'Bett:p', 'wohin', 'legen'),
    ('Sie stellt den kleinen Tisch zwischen ___ Stühle.', 'zwischen', 'Stuhl:p', 'wohin', 'stellen'),
]
WECHSEL_K = [   # 줄여 쓰는 꼴: im · ins · am · ans
    ('Die Kinder spielen ___ Garten.', 'in', 'Garten', 'wo', 'spielen'), ('Wir sitzen ___ Café.', 'in', 'Café', 'wo', 'sitzen'), ('Mein Vater ist noch ___ Büro.', 'in', 'Büro', 'wo', 'sein'),
    ('Abends lese ich gern ___ Bett.', 'in', 'Bett', 'wo', 'lesen'), ('Die Butter ist ___ Kühlschrank.', 'in', 'Kühlschrank', 'wo', 'sein'), ('Der Mantel hängt ___ Schrank.', 'in', 'Schrank', 'wo', 'hängen'), ('Wir treffen uns ___ Bahnhof.', 'an', 'Bahnhof', 'wo', 'sich treffen'),
    ('Sie sitzt ___ Fenster.', 'an', 'Fenster', 'wo', 'sitzen'), ('Wir machen Urlaub ___ Meer.', 'an', 'Meer', 'wo', 'Urlaub machen'), ('Am Wochenende waren wir ___ Kino.', 'in', 'Kino', 'wo', 'sein'),
    ('___ Supermarkt gibt es frische Erdbeeren.', 'in', 'Supermarkt', 'wo', 'es gibt'),
    ('Heute Abend gehen wir ___ Kino.', 'in', 'Kino', 'wohin', 'gehen'), ('Ich bin müde. Ich gehe jetzt ___ Bett.', 'in', 'Bett', 'wohin', 'gehen'), ('Im Sommer fahren wir ___ Meer.', 'an', 'Meer', 'wohin', 'fahren'),
    ('Kommst du mit ___ Schwimmbad?', 'in', 'Schwimmbad', 'wohin', 'mitkommen'), ('Er geht ___ Fenster und schaut hinaus.', 'an', 'Fenster', 'wohin', 'gehen'), ('Am Samstag gehen wir ___ Theater.', 'in', 'Theater', 'wohin', 'gehen'),
    ('Sie muss heute ___ Krankenhaus.', 'in', 'Krankenhaus', 'wohin', 'müssen'), ('Geh bitte ___ Telefon!', 'an', 'Telefon', 'wohin', 'gehen'), ('Wir gehen heute ___ Restaurant.', 'in', 'Restaurant', 'wohin', 'gehen'),
    ('Setzen Sie sich bitte ___ Fenster!', 'an', 'Fenster', 'wohin', 'sich setzen'),
]


def build_wechsel():
    out = []
    for kurz, rows in ((0, WECHSEL), (1, WECHSEL_K)):
        for text, prep, sp, dirn, verb in rows:
            w, num = spec(sp)
            g = gk_of(w, num)
            c = 'D' if dirn == 'wo' else 'A'
            a = DEF[c][GI[g]]
            noun = nform(w, c, num)
            assert ('___ ' + noun) in text, text
            r = (de(verb) + '(' + WO_KO[verb] + ') → 머무는 위치(Wo?) → 3격') if dirn == 'wo' else (de(verb) + '(' + WOHIN_KO[verb] + ') → 움직여 가는 방향(Wohin?) → 4격')
            why = [r, '명사 ' + de(nom(w, num)) + ' → ' + GK[g] + ' · ' + CK[c] + ' 정관사 ' + de(a)]
            if kurz:
                ans = KURZ[(prep, a)]
                why.append(de(prep + ' + ' + a) + ' → 줄여서 ' + de(ans))
                opts = {'in': ['im', 'ins', 'in den', 'in die', 'in der'], 'an': ['am', 'ans', 'an den', 'an die', 'an der']}[prep]
                ch = [[prep + ' + ' + nom(w, num), ko_of(w, num)]]
            else:
                ans, opts, ch = a, ARTS5, [[nom(w, num), ko_of(w, num)]]
            out.append(item(('k|' if kurz else '') + dirn + ('' if kurz else '|' + g), text, [ans], [ans], why, o=opts, ch=ch, t=['def', g, c],
                            m={'k': 'wechsel', 'prep': prep, 'n': w, 'num': num, 'g': g, 'case': c, 'dir': dirn, 'verb': verb, 'kurz': kurz}))
    return out


# ═════════ A2 · dieser · jeder · welcher (dies) ═════════
DIES_KO = {'dies': ('dieser', '이'), 'jed': ('jeder', '모든 · 매'), 'welch': ('welcher', '어느'), 'all': ('alle', '모든'), 'manch': ('mancher', '몇몇'), 'solch': ('solcher', '그런')}
DIES = [   # (문장, 명사, 격, 격인 까닭)
    ('Welch___ Bus fährt zum Bahnhof?', 'Bus', 'N', '주어'), ('Dies___ Film ist langweilig.', 'Film', 'N', '주어'), ('Jed___ Schüler bekommt ein Buch.', 'Schüler', 'N', '주어'),
    ('Dies___ Platz ist leider besetzt.', 'Platz', 'N', '주어'), ('Welch___ Farbe gefällt dir?', 'Farbe', 'N', '주어'), ('Welch___ Straße führt zum Bahnhof?', 'Straße', 'N', '주어'), ('Dies___ Suppe schmeckt sehr gut.', 'Suppe', 'N', '주어'),
    ('Jed___ Wohnung hat einen Balkon.', 'Wohnung', 'N', '주어'), ('Dies___ Auto gehört meinem Vater.', 'Auto', 'N', '주어'), ('Welch___ Kleid ist neu?', 'Kleid', 'N', '주어'),
    ('Jed___ Kind mag Eis.', 'Kind', 'N', '주어'), ('Dies___ Hotel ist zu teuer.', 'Hotel', 'N', '주어'), ('Dies___ Schuhe sind zu klein.', 'Schuh:p', 'N', '주어'),
    ('All___ Kinder haben gelacht.', 'Kind:p', 'N', '주어'), ('Welch___ Züge fahren nach Köln?', 'Zug:p', 'N', '주어'), ('Manch___ Leute trinken keinen Kaffee.', 'Leute', 'N', '주어'), ('Solch___ Fehler passieren oft.', 'Fehler:p', 'N', '주어'),
    ('Welch___ Film möchtest du sehen?', 'Film', 'A', 'sehen + 4격'), ('Ich nehme dies___ Pullover.', 'Pullover', 'A', 'nehmen + 4격'), ('Er trinkt jed___ Morgen zwei Tassen Kaffee.', 'Morgen', 'A', '시간 표현은 4격'),
    ('Ich gehe jed___ Tag spazieren.', 'Tag', 'A', '시간 표현은 4격'), ('Kennst du dies___ Mann?', 'Mann', 'A', 'kennen + 4격'), ('Welch___ Jacke nimmst du?', 'Jacke', 'A', 'nehmen + 4격'), ('Kennst du dies___ Frau?', 'Frau', 'A', 'kennen + 4격'),
    ('Wir treffen uns jed___ Woche.', 'Woche', 'A', '시간 표현은 4격'), ('Ich verstehe dies___ Frage nicht.', 'Frage', 'A', 'verstehen + 4격'), ('Welch___ Buch liest du gerade?', 'Buch', 'A', 'lesen + 4격'),
    ('Ich kaufe dies___ Brot.', 'Brot', 'A', 'kaufen + 4격'), ('Wir fahren jed___ Jahr ans Meer.', 'Jahr', 'A', '시간 표현은 4격'), ('Sie besucht jed___ Wochenende ihre Oma.', 'Wochenende', 'A', '시간 표현은 4격'),
    ('Ich kenne all___ Leute hier.', 'Leute', 'A', 'kennen + 4격'), ('Welch___ Sprachen sprichst du?', 'Sprache:p', 'A', 'sprechen + 4격'), ('Probier mal dies___ Äpfel!', 'Apfel:p', 'A', 'probieren + 4격'),
    ('Solch___ Fragen mag ich nicht.', 'Frage:p', 'A', 'mögen + 4격'),
    ('Mit welch___ Zug kommst du?', 'Zug', 'D', 'mit + 3격'), ('In dies___ Park spielen viele Kinder.', 'Park', 'D', 'in + 3격(위치)'), ('Zu welch___ Arzt gehst du?', 'Arzt', 'D', 'zu + 3격'), ('An dies___ Tag war das Wetter schön.', 'Tag', 'D', 'an + 3격(때)'),
    ('In welch___ Stadt wohnst du?', 'Stadt', 'D', 'in + 3격(위치)'), ('In dies___ Straße gibt es viele Cafés.', 'Straße', 'D', 'in + 3격(위치)'), ('Mit welch___ Linie fährst du?', 'Linie', 'D', 'mit + 3격'),
    ('Nach jed___ Stunde machen wir eine Pause.', 'Stunde', 'D', 'nach + 3격'), ('In dies___ Haus wohnt meine Tante.', 'Haus', 'D', 'in + 3격(위치)'), ('In welch___ Hotel schlaft ihr?', 'Hotel', 'D', 'in + 3격(위치)'),
    ('In jed___ Zimmer steht ein Fernseher.', 'Zimmer', 'D', 'in + 3격(위치)'), ('Mit dies___ Fahrrad fahre ich zur Arbeit.', 'Fahrrad', 'D', 'mit + 3격'), ('Ich spreche mit all___ Kollegen.', 'Kollege:p', 'D', 'mit + 3격'),
    ('Mit dies___ Schuhen kannst du nicht wandern.', 'Schuh:p', 'D', 'mit + 3격'), ('In welch___ Ländern spricht man Deutsch?', 'Land:p', 'D', 'in + 3격(위치)'),
    ('In manch___ Restaurants kann man nicht mit Karte zahlen.', 'Restaurant:p', 'D', 'in + 3격(위치)'),
]
WASF = [   # was für ein: (문장, 명사, 격, 까닭)
    ('Was für ___ Auto ist das?', 'Auto', 'N', 'Das ist … → 1격'), ('Was für ___ Pullover suchst du?', 'Pullover', 'A', 'suchen + 4격'), ('Was für ___ Wohnung habt ihr?', 'Wohnung', 'A', 'haben + 4격'),
    ('Was für ___ Mensch ist er?', 'Mensch', 'N', 'sein + 1격'), ('Was für ___ Handy hast du?', 'Handy', 'A', 'haben + 4격'), ('Was für ___ Kurs machst du?', 'Kurs', 'A', 'machen + 4격'),
    ('Was für ___ Frage ist das?', 'Frage', 'N', 'Das ist … → 1격'), ('Was für ___ Lehrer ist Herr Klein?', 'Lehrer', 'N', 'sein + 1격'), ('Mit was für ___ Kamera fotografierst du?', 'Kamera', 'D', 'mit + 3격'), ('In was für ___ Firma arbeitet er?', 'Firma', 'D', 'in + 3격(위치)'),
    ('In was für ___ Haus wohnst du?', 'Haus', 'D', 'in + 3격(위치)'), ('In was für ___ Stadtteil wohnst du?', 'Stadtteil', 'D', 'in + 3격(위치)'), ('In was für ___ Hotel wart ihr?', 'Hotel', 'D', 'in + 3격(위치)'),
]


def ko_why(s):
    """까닭 줄: 독일어로 된 앞부분만 독일어 글씨로('sehen + 4격' → <span>sehen</span> + 4격)"""
    m = re.match(r'^([A-Za-zäöüß]+(?: [a-zäöüß]+)*)( .*)$', s)
    return de(m.group(1)) + m.group(2) if m else s


def build_dies():
    out = []
    for text, sp, c, r in DIES:
        w, num = spec(sp)
        g = gk_of(w, num)
        st = re.search(r'(\w+)___', text).group(1)
        lem, ko = DIES_KO[st.lower()]
        e = DER_END[c][GI[g]]
        noun = nform(w, c, num)
        assert ('___ ' + noun) in text, text
        why = [('주어 → 1격' if r == '주어' else ko_why(r) if '시간' not in r else r), '명사 ' + de(nom(w, num)) + ' → ' + GK[g] + ' · ' + CK[c] + ' 정관사 ' + de(DEF[c][GI[g]]),
               '정관사의 끝글자를 그대로 붙여요 → ' + de(st.lower() + e)]
        if st.lower() == 'jed':
            why.append('jeder는 단수 명사와만 써요. 복수는 alle.')
        p = blanks(text)
        out.append(mk(c + '|' + g, p, [e], [e], why, o=['e', 'en', 'em', 'er', 'es'], pp='-', ch=[[lem, ko], [nom(w, num), ko_of(w, num)]],
                      tb=[lem + ' · ' + GK[g], [[CK[k], st.lower() + DER_END[k][GI[g]]] for k in C4], C4.index(c)],
                      m={'k': 'dies', 'st': st.lower(), 'n': w, 'num': num, 'g': g, 'case': c}))
    for text, w, c, r in WASF:
        g = NOUN[w][0]
        a = 'ein' + EIN[c][GI[g]]
        assert ('___ ' + nform(w, c, 'sg')) in text, text
        why = ['was für ein의 für는 여기서 전치사가 아니에요. ein의 격은 문장 속 역할에 따라 달라요.', (r if '→' in r else ko_why(r)), '명사 ' + de(nom(w)) + ' → ' + GK[g] + ' · ' + CK[c] + ' → ' + de(a)]
        out.append(item('wf|' + c, text, [a], [a], why, o=['ein', 'eine', 'einen', 'einem', 'einer'], ch=[['was für ein', '어떤 종류의'], [nom(w), ko_of(w)]], t=['ein', g, c],
                        m={'k': 'dies', 'st': 'ein', 'n': w, 'num': 'sg', 'g': g, 'case': c}))
    return out


# ═════════ A2 · 명사 없이: einer · keiner · meiner (indef) ═════════
IND_KO = {'ein': '하나', 'kein': '하나도 없음', 'mein': '내 것', 'dein': '네 것', 'sein': '그의 것', 'ihr': '그녀의 것', 'unser': '우리 것', 'euer': '너희 것'}
INDEF = [   # (문장, 바탕, 명사, 격)
    ('Ist das dein Stift? – Ja, das ist ___.', 'mein', 'Stift', 'N'), ('Ist hier noch ein Stuhl frei? – Ja, da ist noch ___.', 'ein', 'Stuhl', 'N'), ('Ist das Toms Rucksack? – Ja, das ist ___.', 'sein', 'Rucksack', 'N'),
    ('Ich suche einen Schlüssel. – Auf dem Tisch liegt ___.', 'ein', 'Schlüssel', 'N'), ('Gibt es noch einen Platz? – Nein, hier ist ___ mehr frei.', 'kein', 'Platz', 'N'), ('Mein Kaffee ist kalt. Ist ___ auch kalt?', 'dein', 'Kaffee', 'N'),
    ('Ist das deine Tasche? – Ja, das ist ___.', 'mein', 'Tasche', 'N'), ('Gibt es hier eine Apotheke? – Ja, da vorne ist ___.', 'ein', 'Apotheke', 'N'), ('Ist das Annas Jacke? – Nein, das ist nicht ___.', 'ihr', 'Jacke', 'N'),
    ('Ist noch eine Tomate da? – Nein, es ist ___ mehr da.', 'kein', 'Tomate', 'N'), ('Ist das dein Handy? – Ja, das ist ___.', 'mein', 'Handy', 'N'), ('Gibt es hier ein Café? – Ja, dort ist ___.', 'ein', 'Café', 'N'),
    ('Ist das Pauls Fahrrad? – Ja, das ist ___.', 'sein', 'Fahrrad', 'N'), ('Ist noch ein Brötchen da? – Nein, es ist ___ mehr da.', 'kein', 'Brötchen', 'N'), ('Ist das euer Auto? – Nein, ___ ist blau.', 'unser', 'Auto', 'N'),
    ('Sind das deine Schuhe? – Ja, das sind ___.', 'mein', 'Schuh:p', 'N'), ('Sind noch Äpfel da? – Ja, in der Küche liegen ___.', 'ein', 'Apfel:p', 'N'), ('Sind noch Eier da? – Nein, es sind ___ mehr da.', 'kein', 'Ei:p', 'N'),
    ('Sind das eure Kinder? – Ja, das sind ___.', 'unser', 'Kind:p', 'N'),
    ('Ich brauche einen Stift. Hast du ___?', 'ein', 'Stift', 'A'), ('Hast du einen Schirm? – Nein, ich habe ___.', 'kein', 'Schirm', 'A'), ('Ich finde meinen Schlüssel nicht. Hast du ___ dabei?', 'dein', 'Schlüssel', 'A'),
    ('Möchtest du noch einen Kaffee? – Ja, ich nehme gern noch ___.', 'ein', 'Kaffee', 'A'), ('Mein Koffer ist zu klein. Kann ich ___ nehmen?', 'dein', 'Koffer', 'A'),
    ('Ich habe keine Zeitung. Hast du ___?', 'ein', 'Zeitung', 'A'), ('Brauchst du eine Tasche? – Nein, ich brauche ___.', 'kein', 'Tasche', 'A'), ('Ich finde meine Brille nicht. – Nimm doch ___!', 'mein', 'Brille', 'A'),
    ('Hast du ein Fahrrad? – Nein, ich habe ___.', 'kein', 'Fahrrad', 'A'), ('Ich nehme ein Eis. Möchtest du auch ___?', 'ein', 'Eis', 'A'), ('Mein Handy ist leer. Kann ich ___ benutzen?', 'dein', 'Handy', 'A'),
    ('Ich habe mein Wörterbuch vergessen. – Hier, nimm ___!', 'mein', 'Wörterbuch', 'A'),
    ('Wir brauchen Tomaten. Haben wir noch ___?', 'ein', 'Tomate:p', 'A'), ('Hast du Geschwister? – Nein, ich habe ___.', 'kein', 'Geschwister', 'A'), ('Ich suche Briefmarken. Haben Sie ___?', 'ein', 'Briefmarke:p', 'A'),
    ('Ich finde meine Handschuhe nicht. – Nimm doch ___!', 'mein', 'Handschuh:p', 'A'),
    ('Mein Computer ist kaputt. Kann ich mit ___ arbeiten?', 'dein', 'Computer', 'D'), ('Hast du schon mit einem Arzt gesprochen? – Nein, noch mit ___.', 'kein', 'Arzt', 'D'), ('Er hat drei Brüder, aber er spricht nur mit ___.', 'ein', 'Bruder', 'D'),
    ('Meine Kamera ist kaputt. – Fotografier doch mit ___!', 'mein', 'Kamera', 'D'), ('Hast du mit einer Kollegin gesprochen? – Nein, mit ___.', 'kein', 'Kollegin', 'D'), ('Sie hat zwei Schwestern. Mit ___ telefoniert sie jeden Tag.', 'ein', 'Schwester', 'D'),
    ('Mein Auto ist kaputt. – Fahr doch mit ___!', 'mein', 'Auto', 'D'), ('Fahren wir mit meinem Auto oder mit ___?', 'dein', 'Auto', 'D'), ('In welchem Hotel wart ihr? – In ___ am Meer.', 'ein', 'Hotel', 'D'),
    ('Unsere Kinder spielen gern mit ___.', 'euer', 'Kind:p', 'D'), ('Meine Stifte sind weg. – Schreib doch mit ___!', 'mein', 'Stift:p', 'D'), ('Meine Schuhe sind nass. – Geh doch mit ___!', 'mein', 'Schuh:p', 'D'),
    ('Ich habe keine Stifte dabei. Kann ich mit ___ schreiben?', 'dein', 'Stift:p', 'D'), ('Mein Schirm ist kaputt. – Geh doch mit ___!', 'mein', 'Schirm', 'D'), ('Meine Brille ist weg, und mit ___ kann ich nicht lesen.', 'dein', 'Brille', 'D'),
    ('Mein Handy ist leer. Kann ich mit ___ telefonieren?', 'dein', 'Handy', 'D'), ('Ist das eure Wohnung? – Nein, ___ ist im dritten Stock.', 'unser', 'Wohnung', 'N'), ('Meine Kamera ist kaputt. Darf ich ___ benutzen?', 'dein', 'Kamera', 'A'),
]


def indef_form(base, c, g):
    if base == 'ein' and g == 'p':
        return 'welch' + {'N': 'e', 'A': 'e', 'D': 'en'}[c]
    e = {'N': ('er', 'e', 's', 'e'), 'A': ('en', 'e', 's', 'e'), 'D': ('em', 'er', 'em', 'en')}[c][GI[g]]
    if base in ('unser', 'euer') and e == 's':
        e = 'es'   # unseres · eures(unsers · euers도 맞음)
    if base == 'euer':
        return 'eur' + e
    return base + e


def build_indef():
    out = []
    for text, base, sp, c in INDEF:
        w, num = spec(sp)
        g = gk_of(w, num)
        ans = indef_form(base, c, g)
        opts = []
        for cc, gg in (('N', 'm'), ('N', 'f'), ('N', 'n'), ('A', 'm'), ('D', 'm')):
            x = indef_form(base, cc, gg)
            if x not in opts:
                opts.append(x)
        if base == 'ein' and g == 'p':
            opts = ['welche', 'welchen', 'eine', 'einen', 'eins']
        assert ans in opts, (text, ans, opts)
        why = ['명사 ' + de(nom(w, num)) + ' → ' + GK[g], {'N': '주어나 Das ist · Das sind 뒤 → 1격', 'A': '4격 목적어 → 4격', 'D': '전치사 뒤 → 3격'}[c]]
        if base == 'ein' and g == 'p':
            why.append('ein에는 복수형이 없어서 「몇 개」라고 할 때는 welche를 써요 → ' + de(ans))
        else:
            why.append('뒤에 명사가 없으면 끝으로 성과 격을 나타내요 → ' + de(ans))
            if (c, g) in (('N', 'm'), ('N', 'n'), ('A', 'n')):
                full = {'unser': 'unser', 'euer': 'euer'}.get(base, base)
                why.append('명사 앞에서는 끝이 없지만(' + de(full + ' ' + w) + ') 혼자 쓸 때는 끝을 붙여요.' + (' unsers도 맞아요.' if ans == 'unseres' else ''))
        rows = [[CK[k], indef_form(base, k, g)] for k in ('N', 'D', 'A')]
        out.append(item(c + '|' + g, text, [ans], [ans], why, o=opts, ch=[[base, '몇 개' if base == 'ein' and g == 'p' else IND_KO[base]], [nom(w, num), ko_of(w, num)]],
                        tb=['명사 없이 · ' + GK[g], rows, ('N', 'D', 'A').index(c)], m={'k': 'indef', 'base': base, 'n': w, 'num': num, 'g': g, 'case': c}))
    return out


# ═════════ A2 · 비교급과 최상급 (komp) ═════════
KOMP = {   # 형용사: (뜻, 비교급, 최상급 -(e)sten). 꼴이 둘이면 |
    'schnell': ('빠른', 'schneller', 'schnellsten'), 'klein': ('작은', 'kleiner', 'kleinsten'), 'schön': ('좋은 · 아름다운', 'schöner', 'schönsten'), 'billig': ('싼', 'billiger', 'billigsten'),
    'interessant': ('흥미로운', 'interessanter', 'interessantesten'), 'langsam': ('느린', 'langsamer', 'langsamsten'), 'leicht': ('쉬운 · 가벼운', 'leichter', 'leichtesten'), 'schwer': ('무거운 · 어려운', 'schwerer', 'schwersten'),
    'spät': ('늦은', 'später', 'spätesten'), 'früh': ('이른', 'früher', 'frühesten|frühsten'), 'ruhig': ('조용한', 'ruhiger', 'ruhigsten'), 'wenig': ('적은', 'weniger', 'wenigsten'), 'laut': ('시끄러운', 'lauter', 'lautesten'),
    'bequem': ('편안한', 'bequemer', 'bequemsten'), 'müde': ('피곤한', 'müder', 'müdesten'), 'leise': ('(소리가) 작은', 'leiser', 'leisesten'), 'fleißig': ('부지런한', 'fleißiger', 'fleißigsten'), 'wichtig': ('중요한', 'wichtiger', 'wichtigsten'),
    'schwierig': ('어려운', 'schwieriger', 'schwierigsten'), 'heiß': ('뜨거운 · 더운', 'heißer', 'heißesten'), 'frisch': ('신선한', 'frischer', 'frischesten|frischsten'), 'süß': ('단', 'süßer', 'süßesten'), 'weit': ('먼', 'weiter', 'weitesten'),
    'hell': ('밝은', 'heller', 'hellsten'), 'neu': ('새', 'neuer', 'neuesten|neusten'), 'niedrig': ('낮은', 'niedriger', 'niedrigsten'), 'häufig': ('잦은', 'häufiger', 'häufigsten'), 'langweilig': ('지루한', 'langweiliger', 'langweiligsten'),
    'alt': ('나이 든 · 오래된', 'älter', 'ältesten'), 'jung': ('젊은 · 어린', 'jünger', 'jüngsten'), 'groß': ('큰', 'größer', 'größten'), 'lang': ('긴', 'länger', 'längsten'), 'kurz': ('짧은', 'kürzer', 'kürzesten'),
    'warm': ('따뜻한', 'wärmer', 'wärmsten'), 'kalt': ('추운 · 찬', 'kälter', 'kältesten'), 'stark': ('강한 · 진한', 'stärker', 'stärksten'), 'oft': ('자주', 'öfter', 'öftesten'), 'gesund': ('건강에 좋은', 'gesünder|gesunder', 'gesündesten|gesundesten'),
    'klug': ('똑똑한', 'klüger', 'klügsten'),
    'gut': ('좋은 · 잘', 'besser', 'besten'), 'viel': ('많은', 'mehr', 'meisten'), 'gern': ('즐겨', 'lieber', 'liebsten'), 'hoch': ('높은', 'höher', 'höchsten'), 'nah': ('가까운', 'näher', 'nächsten'),
    'teuer': ('비싼', 'teurer', 'teuersten'), 'dunkel': ('어두운', 'dunkler', 'dunkelsten'), 'sauer': ('신', 'saurer', 'sauersten'),
}
KOMP_IRR = ('gut', 'viel', 'gern', 'hoch', 'nah')
KOMP_K = [
    ('Der Zug ist ___ als der Bus.', 'schnell'), ('Mein Zimmer ist ___ als deins.', 'klein'), ('Heute ist das Wetter ___ als gestern.', 'schön'), ('Im Supermarkt ist das Brot ___ als beim Bäcker.', 'billig'),
    ('Das Buch ist ___ als der Film.', 'interessant'), ('Können Sie bitte ___ sprechen?', 'langsam'), ('Die zweite Übung ist ___ als die erste.', 'leicht'), ('Mein Koffer ist ___ als deiner.', 'schwer'),
    ('Heute komme ich ___ nach Hause als gestern.', 'spät'), ('Morgen müssen wir ___ aufstehen als heute.', 'früh'), ('Auf dem Land ist es ___ als in der Stadt.', 'ruhig'), ('Ich trinke jetzt ___ Kaffee als früher.', 'wenig'),
    ('Die Musik ist heute ___ als gestern.', 'laut'), ('Dieser Stuhl ist ___ als der alte.', 'bequem'), ('Heute bin ich noch ___ als gestern.', 'müde'), ('Das Baby schläft. Kannst du bitte ___ sprechen?', 'leise'),
    ('Anna ist ___ als ihr Bruder.', 'fleißig'), ('Gesundheit ist ___ als Geld.', 'wichtig'),
    ('Mein Bruder ist zwei Jahre ___ als ich.', 'alt'), ('Meine Schwester ist erst zehn. Sie ist ___ als ich.', 'jung'), ('Berlin ist ___ als Hamburg.', 'groß'), ('Im Sommer sind die Tage ___ als im Winter.', 'lang'),
    ('Im Winter sind die Tage ___ als im Sommer.', 'kurz'), ('Im Mai ist es ___ als im März.', 'warm'), ('In der Nacht ist es ___ als am Tag.', 'kalt'), ('Der Kaffee hier ist ___ als zu Hause.', 'stark'),
    ('Im Winter bin ich ___ krank als im Sommer.', 'oft'), ('Obst ist ___ als Schokolade.', 'gesund'), ('Unsere Katze ist ___ als unser Hund.', 'klug'),
    ('Mein Deutsch ist jetzt ___ als vor einem Jahr.', 'gut'), ('Mein Bruder isst ___ als ich.', 'viel'), ('Ich trinke ___ Tee als Kaffee.', 'gern'), ('Die Mieten in München sind ___ als in Leipzig.', 'hoch'),
    ('Die Schule ist ___ als der Bahnhof.', 'nah'), ('Mit der Brille sehe ich ___ als ohne Brille.', 'gut'), ('Du siehst müde aus. Du musst ___ schlafen.', 'viel'), ('Gehst du mit ins Kino oder bleibst du ___ zu Hause?', 'gern'),
    ('Dieser Berg ist noch ___ als die Zugspitze.', 'hoch'),
    ('Das neue Handy ist ___ als das alte.', 'teuer'), ('Dein Zimmer ist ___ als meins.', 'dunkel'), ('Zitronen sind ___ als Orangen.', 'sauer'), ('Im Zentrum sind die Wohnungen ___ als am Stadtrand.', 'teuer'),
]
KOMP_S = [
    ('Mit dem Flugzeug geht es am ___.', 'schnell'), ('Im Frühling ist es hier am ___.', 'schön'), ('Von allen Kindern ist Mia am ___.', 'klein'), ('Mit dem Bus fährt man am ___.', 'billig'),
    ('Am Sonntag ist die Stadt am ___.', 'ruhig'), ('Von uns allen fährt mein Opa am ___.', 'langsam'), ('Am Montag habe ich am ___ Zeit.', 'wenig'), ('Die letzte Aufgabe war am ___.', 'schwierig'), ('Gesundheit ist am ___.', 'wichtig'),
    ('Auf diesem Sofa sitzt man am ___.', 'bequem'),
    ('In der Küche ist es am ___.', 'laut'), ('Im Juli ist es am ___.', 'heiß'), ('Die erste Aufgabe war am ___.', 'leicht'), ('Dieses Museum finde ich am ___.', 'interessant'), ('Am Morgen sind die Brötchen am ___.', 'frisch'),
    ('Diese Erdbeeren schmecken am ___.', 'süß'), ('Tom wohnt am ___ weg.', 'weit'), ('Am Freitag komme ich am ___ nach Hause.', 'spät'),
    ('Mein Opa ist in unserer Familie am ___.', 'alt'), ('Lena ist in der Klasse am ___.', 'jung'), ('Von uns drei Brüdern bin ich am ___.', 'groß'), ('Im August ist es am ___.', 'warm'), ('Im Januar ist es am ___.', 'kalt'),
    ('Am 21. Juni ist der Tag am ___.', 'lang'), ('Im Dezember sind die Tage am ___.', 'kurz'), ('Dieser Kaffee ist am ___.', 'stark'),
    ('Diese Jacke gefällt mir am ___.', 'gut'), ('Ich esse am ___ Nudeln.', 'gern'), ('Am Wochenende schlafe ich am ___.', 'viel'), ('Welcher Berg ist am ___?', 'hoch'), ('Welche Apotheke ist am ___?', 'nah'),
    ('Morgens lerne ich am ___.', 'gut'), ('Was machst du am Wochenende am ___?', 'gern'), ('Welches Handy kostet am ___?', 'viel'),
    ('Im Zentrum sind die Wohnungen am ___.', 'teuer'), ('Im Dezember ist es am ___.', 'dunkel'),
]


def umlaut_new(a, k):
    """비교급에서 움라우트가 새로 붙는가(alt → älter)"""
    return sum(c in 'äöü' for c in k) > sum(c in 'äöü' for c in a)


def komp_class(a, deg):
    k = first(KOMP[a][1])
    if a in KOMP_IRR:
        return 'irr'
    if a in ('teuer', 'dunkel', 'sauer'):
        return 'el' if deg == 'k' else 'reg'
    if umlaut_new(a, k):
        return 'um'
    if deg == 's' and first(KOMP[a][2]).endswith('esten') and not a.endswith('e'):
        return 'est'
    return 'reg'


def komp_why(a, deg, attr=False):
    """비교급 · 최상급을 만드는 까닭 한 줄. attr: 명사 앞에 쓰는 최상급(best- · größt-)"""
    ko, k, s = KOMP[a]
    kc = komp_class(a, 'k')
    K, S = first(k), first(s)
    if deg == 'k':
        if kc == 'irr':
            r = '불규칙이에요. 통째로 외워요'
        elif kc == 'el':
            r = '-el · -er로 끝나는 형용사는 비교급에서 e가 빠져요'
        elif a == 'gesund':
            r = '움라우트 + -er. 움라우트 없이 쓰기도 해요'
        elif kc == 'um':
            r = '한 음절 형용사는 a · o · u에 움라우트가 붙는 경우가 많아요: 움라우트 + -er'
        elif a.endswith('e'):
            r = '-e로 끝나는 형용사에는 -r만 더해요'
        else:
            r = '비교급: 형용사 + -er'
        return r + ' → ' + de(K)
    e = S.endswith('esten') and not a.endswith('e')
    if kc == 'irr':
        r = '불규칙이에요. 통째로 외워요'
    elif a == 'groß':
        r = '움라우트를 붙이고, -ß로 끝나지만 -e-는 넣지 않아요'
    elif e:
        r = ('움라우트를 붙이고, ' if kc == 'um' else '') + '-d · -t · -s · -ß · -sch · -z로 끝나는 형용사에는 -e-를 넣어요'
    else:
        r = ('움라우트를 붙이고 -st-를 더해요' if kc == 'um' else '최상급: 형용사 + -st-')
    return r + ' → ' + de(S[:-2] + '-' if attr else 'am ' + S)


def build_komp():
    out = []
    for deg, rows in (('k', KOMP_K), ('s', KOMP_S)):
        for text, a in rows:
            ko, k, s = KOMP[a]
            al = (k if deg == 'k' else s).split('|')
            why = [komp_why(a, deg)]
            if deg == 'k' and ' als ' in text:
                why.append('차이가 있을 때는 비교급 + als(~보다)')
            elif deg == 's':
                why.append('명사 앞이 아니면 최상급은 am … -sten 꼴이에요.')
            if len(al) > 1:
                why.append('두 꼴 모두 맞아요 → ' + de(' · '.join(('am ' if deg == 's' else '') + x for x in al)))
            why = [x if x.endswith(('.', '>')) else x + '.' for x in why]
            out.append(item(deg + '|' + komp_class(a, deg), text, [al[0]], al, why, ch=[[a, ko], ['', '비교급' if deg == 'k' else '최상급']],
                            tb=[a, [['원급', a], ['비교급', first(k)], ['최상급', 'am ' + first(s)]], 1 if deg == 'k' else 2], m={'k': 'komp', 'a': a, 'deg': deg}))
    return out


# ═════════ A2 · darauf · worauf (dawo) ═════════
# (문장, 동사와 전치사, 전치사, 격, 종류 da · wo · pd · pw, 사람이면 er · sie3 · sie6)
PRO = {'er': {'A': 'ihn', 'D': 'ihm'}, 'sie3': {'A': 'sie', 'D': 'ihr'}, 'sie6': {'A': 'sie', 'D': 'ihnen'}}
DAWO = [
    ('Der Bus kommt nicht. Ich warte schon zwanzig Minuten ___.', 'warten auf', 'auf', 'A', 'da', ''), ('Bald sind Ferien. Ich freue mich sehr ___.', 'sich freuen auf', 'auf', 'A', 'da', ''),
    ('Morgen ist der Test. Denkst du ___?', 'denken an', 'an', 'A', 'da', ''), ('Das ist ein großes Problem. Wir müssen ___ sprechen.', 'sprechen über', 'über', 'A', 'da', ''),
    ('Der Zug hat wieder Verspätung. Ich ärgere mich ___.', 'sich ärgern über', 'über', 'A', 'da', ''), ('Sie möchte am Meer wohnen. Sie träumt schon lange ___.', 'träumen von', 'von', 'D', 'da', ''),
    ('Kunst finde ich langweilig. Ich interessiere mich nicht ___.', 'sich interessieren für', 'für', 'A', 'da', ''), ('Am Samstag gibt es ein Turnier. Nimmst du auch ___ teil?', 'teilnehmen an', 'an', 'D', 'da', ''),
    ('Der Urlaub war schön. Ich erinnere mich gern ___.', 'sich erinnern an', 'an', 'A', 'da', ''), ('Rauchen ist ungesund. Hör doch endlich ___ auf!', 'aufhören mit', 'mit', 'D', 'da', ''),
    ('Die Hausaufgaben sind lang. Wann fängst du ___ an?', 'anfangen mit', 'mit', 'D', 'da', ''), ('Das ist mein Plan. Was hältst du ___?', 'halten von', 'von', 'D', 'da', ''),
    ('Morgen ist die Prüfung. Ich habe Angst ___.', 'Angst haben vor', 'vor', 'D', 'da', ''), ('Die Blumen brauchen Wasser. Kümmerst du dich ___?', 'sich kümmern um', 'um', 'A', 'da', ''),
    ('Er hat mir eine E-Mail geschrieben. Ich habe noch nicht ___ geantwortet.', 'antworten auf', 'auf', 'A', 'da', ''), ('Der Winter hier ist kalt, aber man gewöhnt sich ___.', 'sich gewöhnen an', 'an', 'A', 'da', ''),
    ('Das ist meine neue Wohnung. Ich bin sehr zufrieden ___.', 'zufrieden mit', 'mit', 'D', 'da', ''), ('Du hast die Prüfung bestanden? Ich gratuliere dir ___!', 'gratulieren zu', 'zu', 'D', 'da', ''),
    ('Du hast mir sehr geholfen. Ich danke dir ___.', 'danken für', 'für', 'A', 'da', ''), ('Das ist eine gute Idee. Ich muss noch ___ nachdenken.', 'nachdenken über', 'über', 'A', 'da', ''),
    ('Wir machen ein Grillfest. Ich möchte dich ___ einladen.', 'einladen zu', 'zu', 'D', 'da', ''), ('Vielleicht regnet es morgen. Unser Ausflug hängt ___ ab.', 'abhängen von', 'von', 'D', 'da', ''),
    ('___ wartest du? – Auf den Bus.', 'warten auf', 'auf', 'A', 'wo', ''), ('___ freust du dich? – Auf das Wochenende.', 'sich freuen auf', 'auf', 'A', 'wo', ''), ('___ denkst du? – An die Prüfung.', 'denken an', 'an', 'A', 'wo', ''),
    ('___ sprecht ihr? – Über den Film.', 'sprechen über', 'über', 'A', 'wo', ''), ('___ ärgerst du dich? – Über das Wetter.', 'sich ärgern über', 'über', 'A', 'wo', ''), ('___ träumst du? – Von einem Haus am Meer.', 'träumen von', 'von', 'D', 'wo', ''),
    ('___ interessierst du dich? – Für Musik.', 'sich interessieren für', 'für', 'A', 'wo', ''), ('___ bezahlen Sie? – Mit Karte.', 'bezahlen mit', 'mit', 'D', 'wo', ''), ('___ hast du Angst? – Vor der Prüfung.', 'Angst haben vor', 'vor', 'D', 'wo', ''),
    ('___ geht es in dem Buch? – Um eine Reise.', 'es geht um', 'um', 'A', 'wo', ''), ('___ riecht es hier? – Nach Kaffee.', 'riechen nach', 'nach', 'D', 'wo', ''), ('___ brauchst du das Geld? – Für eine Reise.', 'brauchen für', 'für', 'A', 'wo', ''),
    ('___ erinnerst du dich gern? – An meine Schulzeit.', 'sich erinnern an', 'an', 'A', 'wo', ''), ('___ beginnt der Kurs? – Mit einem Test.', 'beginnen mit', 'mit', 'D', 'wo', ''), ('___ hat er dich gebeten? – Um Hilfe.', 'bitten um', 'um', 'A', 'wo', ''),
    ('___ besteht der Salat? – Aus Tomaten und Gurken.', 'bestehen aus', 'aus', 'D', 'wo', ''), ('___ hängt das ab? – Vom Wetter.', 'abhängen von', 'von', 'D', 'wo', ''), ('___ hast du ihm gratuliert? – Zum Geburtstag.', 'gratulieren zu', 'zu', 'D', 'wo', ''),
    ('___ schreibst du? – Mit dem Kugelschreiber.', 'schreiben mit', 'mit', 'D', 'wo', ''), ('___ lacht ihr? – Über einen Witz.', 'lachen über', 'über', 'A', 'wo', ''),
    ('Wo bleibt Tom? Wir warten schon lange ___.', 'warten auf', 'auf', 'A', 'pd', 'er'), ('Meine Oma wohnt weit weg. Ich denke oft ___.', 'denken an', 'an', 'A', 'pd', 'sie3'), ('Der neue Kollege ist nett. Ich arbeite gern ___ zusammen.', 'zusammenarbeiten mit', 'mit', 'D', 'pd', 'er'),
    ('Unsere Tochter ist krank. Mein Mann kümmert sich heute ___.', 'sich kümmern um', 'um', 'A', 'pd', 'sie3'), ('Unsere Nachbarn sind laut. Ich ärgere mich oft ___.', 'sich ärgern über', 'über', 'A', 'pd', 'sie6'),
    ('Kennst du Frau Klein? Ich habe gestern ___ telefoniert.', 'telefonieren mit', 'mit', 'D', 'pd', 'sie3'), ('Der Chef ist streng. Viele haben Angst ___.', 'Angst haben vor', 'vor', 'D', 'pd', 'er'),
    ('Meine Eltern kommen morgen. Ich freue mich ___.', 'sich freuen auf', 'auf', 'A', 'pd', 'sie6'), ('Die Kinder sind im Garten. Kannst du ___ aufpassen?', 'aufpassen auf', 'auf', 'A', 'pd', 'sie6'), ('Lisa hat gewonnen. Wir sind stolz ___.', 'stolz auf', 'auf', 'A', 'pd', 'sie3'),
    ('Mein Opa war sehr lustig. Ich erinnere mich gern ___.', 'sich erinnern an', 'an', 'A', 'pd', 'er'), ('Herr Weber ist mein Chef. Ich habe gestern ___ gesprochen.', 'sprechen mit', 'mit', 'D', 'pd', 'er'), ('Mein Sohn ist krank. Ich mache mir Sorgen ___.', 'sich Sorgen machen um', 'um', 'A', 'pd', 'er'),
    ('Meine Freunde wohnen in Rom. Ich habe lange nichts ___ gehört.', 'hören von', 'von', 'D', 'pd', 'sie6'),
    ('___ wartest du? – Auf meine Freundin.', 'warten auf', 'auf', 'A', 'pw', ''), ('___ denkst du? – An meinen Bruder.', 'denken an', 'an', 'A', 'pw', ''), ('___ sprichst du? – Mit dem Lehrer.', 'sprechen mit', 'mit', 'D', 'pw', ''),
    ('___ ärgerst du dich? – Über den Nachbarn.', 'sich ärgern über', 'über', 'A', 'pw', ''), ('___ hast du Angst? – Vor dem Chef.', 'Angst haben vor', 'vor', 'D', 'pw', ''), ('___ kümmert sie sich? – Um ihre Oma.', 'sich kümmern um', 'um', 'A', 'pw', ''),
    ('___ träumt er? – Von seiner Freundin.', 'träumen von', 'von', 'D', 'pw', ''), ('___ ist das Geschenk? – Für meine Mutter.', 'ein Geschenk für', 'für', 'A', 'pw', ''), ('___ hast du gestern telefoniert? – Mit Anna.', 'telefonieren mit', 'mit', 'D', 'pw', ''),
    ('___ hast du das Buch bekommen? – Von meinem Onkel.', 'bekommen von', 'von', 'D', 'pw', ''), ('___ verliebt sich die Frau im Film? – In einen Arzt.', 'sich verlieben in', 'in', 'A', 'pw', ''), ('___ fährst du in den Urlaub? – Mit Freunden.', 'fahren mit', 'mit', 'D', 'pw', ''),
    ('___ bist du stolz? – Auf meine Kinder.', 'stolz auf', 'auf', 'A', 'pw', ''),
]


DAWO_KO = {'warten auf': '~을 기다리다', 'sich freuen auf': '~을 기대하다', 'denken an': '~을 생각하다', 'sprechen über': '~에 대해 이야기하다', 'sich ärgern über': '~에 화가 나다', 'träumen von': '~을 꿈꾸다',
           'sich interessieren für': '~에 관심이 있다', 'teilnehmen an': '~에 참가하다', 'sich erinnern an': '~을 기억하다', 'aufhören mit': '~을 그만두다', 'anfangen mit': '~을 시작하다', 'halten von': '~을 어떻게 생각하다',
           'Angst haben vor': '~을 무서워하다', 'sich kümmern um': '~을 돌보다', 'antworten auf': '~에 답하다', 'sich gewöhnen an': '~에 익숙해지다', 'zufrieden mit': '~에 만족한', 'gratulieren zu': '~을 축하하다', 'danken für': '~에 대해 감사하다',
           'nachdenken über': '~에 대해 곰곰이 생각하다', 'einladen zu': '~에 초대하다', 'abhängen von': '~에 달려 있다', 'bezahlen mit': '~으로 계산하다', 'es geht um': '~에 관한 것이다', 'riechen nach': '~ 냄새가 나다', 'brauchen für': '~에 필요하다',
           'beginnen mit': '~으로 시작하다', 'bitten um': '~을 부탁하다', 'bestehen aus': '~으로 이루어지다', 'schreiben mit': '~으로 쓰다', 'lachen über': '~ 때문에 웃다', 'zusammenarbeiten mit': '~와 함께 일하다', 'telefonieren mit': '~와 통화하다',
           'aufpassen auf': '~을 돌보다', 'stolz auf': '~이 자랑스러운', 'sprechen mit': '~와 이야기하다', 'sich Sorgen machen um': '~을 걱정하다', 'hören von': '~에게서 소식을 듣다', 'ein Geschenk für': '~을 위한 선물', 'bekommen von': '~에게서 받다',
           'sich verlieben in': '~와 사랑에 빠지다', 'fahren mit': '~와 함께 가다'}


def dawo_form(prep, kind, c, who):
    if kind in ('da', 'wo'):
        return kind + ('r' if prep[0] in 'aeiouäöü' else '') + prep
    return prep + ' ' + (PRO[who][c] if kind == 'pd' else {'A': 'wen', 'D': 'wem'}[c])


def build_dawo():
    out = []
    for text, vp, prep, c, kind, who in DAWO:
        ans = dawo_form(prep, kind, c, who)
        why = [de(vp) + ' + ' + CK[c]]
        if kind == 'da':
            why.append('앞에서 말한 사물 · 일을 가리켜요 → da(r)- + 전치사 → ' + de(ans))
        elif kind == 'wo':
            why.append('사물 · 일을 물어요 → wo(r)- + 전치사 → ' + de(ans))
        elif kind == 'pd':
            why.append('사람을 가리켜요 → 전치사 + 대명사(' + CK[c] + ') → ' + de(ans))
        else:
            why.append('사람을 물어요 → 전치사 + ' + de('wen' if c == 'A' else 'wem') + '(' + CK[c] + ') → ' + de(ans))
        if kind in ('da', 'wo'):
            why.append(('전치사가 모음으로 시작하면 사이에 r을 넣어요' if prep[0] in 'aeiouäöü' else '전치사가 자음으로 시작하면 r 없이 바로 붙여요') + ' → ' + de(ans))
        x = [dawo_form(prep, k, c, who or 'er') for k in ('da', 'wo', 'pd', 'pw')]
        rows = [['사물', x[0]], ['사물(물을 때)', x[1]], ['사람', x[2] + ' …'], ['사람(물을 때)', x[3]]]
        out.append(item(kind, text, [ans], [ans], why, ch=[[vp, DAWO_KO[vp]]], tb=[vp + ' + ' + CK[c], rows, ('da', 'wo', 'pd', 'pw').index(kind)],
                        m={'k': 'dawo', 'prep': prep, 'case': c, 'kind': kind, 'who': who, 'vp': vp}))
        out[-1].pop('tw', None)   # 낱말 수를 알려 주면 사물인지 사람인지 드러나므로 뺍니다
    return out


# ═════════ B1 · 2격과 n-변화 명사 (ngen) ═════════
NGEN = [   # (문장, 명사[:p], 격, 격인 까닭)
    ('Kennst du den ___?', 'Junge', 'A', 'kennen + 4격'), ('Der Arzt untersucht den ___.', 'Patient', 'A', 'untersuchen + 4격'), ('Im Zoo haben wir einen ___ gesehen.', 'Elefant', 'A', 'sehen + 4격'),
    ('Frag doch den ___!', 'Polizist', 'A', 'fragen + 4격'), ('Ich rufe morgen den ___ an.', 'Kunde', 'A', 'anrufen + 4격'), ('Wir haben einen neuen ___.', 'Kollege', 'A', 'haben + 4격'), ('Sie hat einen ___ geheiratet.', 'Franzose', 'A', 'heiraten + 4격'),
    ('Ich habe deinen ___ vergessen.', 'Name', 'A', 'vergessen + 4격'), ('Kennen Sie ___ Weber?', 'Herr', 'A', 'kennen + 4격'), ('Im Wald haben wir einen ___ gesehen.', 'Bär', 'A', 'sehen + 4격'), ('Für dieses Projekt suchen wir einen ___.', 'Experte', 'A', 'suchen + 4격'),
    ('Der Lehrer lobt den ___.', 'Student', 'A', 'loben + 4격'), ('Ich habe den ganzen Tag keinen ___ gesehen.', 'Mensch', 'A', 'sehen + 4격'),
    ('Ich spreche mit dem ___.', 'Nachbar', 'D', 'mit + 3격'), ('Das Buch gehört dem ___.', 'Student', 'D', 'gehören + 3격'), ('Wir helfen dem ___.', 'Tourist', 'D', 'helfen + 3격'), ('Sie arbeitet mit einem jungen ___ zusammen.', 'Kollege', 'D', 'mit + 3격'),
    ('Der Brief ist von ___ Klein.', 'Herr', 'D', 'von + 3격'), ('Die Verkäuferin hilft dem ___.', 'Kunde', 'D', 'helfen + 3격'), ('Das Fahrrad gehört dem ___ dort.', 'Junge', 'D', 'gehören + 3격'), ('Er hat mit einem ___ über den Unfall gesprochen.', 'Journalist', 'D', 'mit + 3격'),
    ('Wie geht es dem ___?', 'Patient', 'D', 'es geht + 3격'), ('Am ___ kann man Fahrkarten kaufen.', 'Automat', 'D', 'am = an + dem'), ('Der Chef dankt dem ___.', 'Praktikant', 'D', 'danken + 3격'),
    ('Das ist das Auto meines ___.', 'Nachbar', 'G', ''), ('Die Meinung des ___ ist wichtig.', 'Kunde', 'G', ''), ('Das Zimmer des ___ ist sehr klein.', 'Student', 'G', ''), ('Der Name des ___ ist Paul.', 'Junge', 'G', ''),
    ('Die Rede des ___ war kurz.', 'Präsident', 'G', ''), ('Die Arbeit eines ___ ist oft gefährlich.', 'Polizist', 'G', ''), ('Das Büro meines ___ ist im dritten Stock.', 'Kollege', 'G', ''), ('Die Frage des ___ war gut.', 'Journalist', 'G', ''),
    ('Der Körper des ___ braucht viel Wasser.', 'Mensch', 'G', ''), ('Die Bedeutung dieses ___ kenne ich nicht.', 'Name', 'G', ''),
    ('Das ist das Auto meines ___.', 'Vater', 'G', ''), ('Das Ende des ___ war traurig.', 'Film', 'G', ''), ('Die Farbe des ___ gefällt mir.', 'Kleid', 'G', ''), ('Am Anfang des ___ waren alle nervös.', 'Kurs', 'G', ''), ('Die Fenster des ___ sind alt.', 'Haus', 'G', ''),
    ('Der Titel des ___ ist lang.', 'Buch', 'G', ''), ('Die Tür des ___ ist kaputt.', 'Auto', 'G', ''), ('Der Preis des ___ ist zu hoch.', 'Computer', 'G', ''), ('Die Eltern des ___ wohnen in Rom.', 'Kind', 'G', ''), ('Am Ende des ___ gab es Kuchen.', 'Tag', 'G', ''),
    ('Die Größe des ___ ist ideal.', 'Zimmer', 'G', ''), ('Der Chef des ___ ist sehr nett.', 'Hotel', 'G', ''), ('Die Stimme meines ___ klang müde.', 'Bruder', 'G', ''), ('Die Hälfte des ___ ist schon weg.', 'Kuchen', 'G', ''), ('Das Dach des ___ ist rot.', 'Bahnhof', 'G', ''),
    ('Das ist die Tasche meiner ___.', 'Schwester', 'G', ''), ('Am Ende der ___ fahren wir weg.', 'Woche', 'G', ''), ('Die Namen der ___ stehen auf der Liste.', 'Kind:p', 'G', ''), ('Die Öffnungszeiten der ___ haben sich geändert.', 'Bibliothek', 'G', ''),
    ('Die Farbe der ___ gefällt mir nicht.', 'Tür', 'G', ''), ('Das Haus meiner ___ ist hundert Jahre alt.', 'Großeltern', 'G', ''), ('Das Dach der ___ wird repariert.', 'Schule', 'G', ''), ('Die Antworten der ___ waren richtig.', 'Schüler:p', 'G', ''),
]


def build_ngen():
    out = []
    for text, sp, c, r in NGEN:
        w, num = spec(sp)
        g = gk_of(w, num)
        nd = NOUN[w][3] and num == 'sg'
        al = nform(w, c, num).split('|')
        ans = al[0]
        r0 = '명사 뒤에서 「~의」 → 2격' if c == 'G' else (r + ' → 3격' if '=' in r else ko_why(r))
        why = [r0]
        if nd:
            cell = 'n|' + c
            ns = w == 'Name' and c == 'G'
            why.append('n-변화 명사: 1격(' + de('der ' + w) + ')이 아니면 끝에 -(e)n이 붙어요 → ' + de(NOUN[w][3]))
            if ns:
                why.append('Name은 2격에서 -s를 하나 더 붙여요 → ' + de(ans))
            if w == 'Herr':
                why.append('Herr는 단수에서 -n만 붙여요. 복수는 ' + de('Herren') + '.')
        elif num == 'p' or g == 'f':
            cell = 'g|0'
            why.append(GK[g] + ' 명사는 2격에서도 끝이 바뀌지 않아요 → ' + de(ans))
        else:
            cell = 'g|s'
            must = w[-1] in 'sßxz'
            why.append('2격 ' + GK[g] + ': 명사 끝에 -(e)s → ' + de(ans) + (' (' + de(al[1]) + '도 맞아요)' if len(al) > 1 else ''))
            if must:
                why.append('-s · -ß · -x · -z로 끝나면 반드시 -es를 붙여요.')
        if num == 'p':
            rows = [[CK[k], DEF[k][GI['p']] + ' ' + nform(w, k, 'p')] for k in C4]
        else:
            rows = [[CK[k], DEF[k][GI[g]] + ' ' + first(nform(w, k, 'sg'))] for k in C4]
        out.append(item(cell, text, [ans], al, why, ch=[[nom(w, num), ko_of(w, num)]], tb=[nom(w, num), rows, C4.index(c)], m={'k': 'ngen', 'n': w, 'num': num, 'g': g, 'case': c}))
    return out


# ═════════ B1 · 비교급 · 최상급의 어미 (adjk) ═════════
ADJK = [   # (문장, 형용사, k 비교급 · s 최상급, 관사 종류 def · ein · none, 격, 성 · 수)
    ('Gibt es einen ___ Weg zum Bahnhof?', 'kurz', 'k', 'ein', 'A', 'm'), ('Ein ___ Computer kostet mehr.', 'schnell', 'k', 'ein', 'N', 'm'), ('Ich brauche einen ___ Stuhl.', 'bequem', 'k', 'ein', 'A', 'm'), ('Wir suchen einen ___ Tisch.', 'groß', 'k', 'ein', 'A', 'm'),
    ('Haben Sie auch einen ___ Pullover?', 'warm', 'k', 'ein', 'A', 'm'), ('Wir suchen eine ___ Wohnung.', 'billig', 'k', 'ein', 'A', 'f'), ('Hast du eine ___ Idee?', 'gut', 'k', 'ein', 'A', 'f'), ('Meine ___ Schwester heißt Mia.', 'jung', 'k', 'ein', 'N', 'f'),
    ('Ich möchte ein ___ Zimmer.', 'hell', 'k', 'ein', 'A', 'n'), ('Er kauft sich ein ___ Auto.', 'klein', 'k', 'ein', 'A', 'n'), ('Mit einem ___ Auto finden wir leichter einen Parkplatz.', 'klein', 'k', 'ein', 'D', 'n'),
    ('In einer ___ Wohnung haben wir mehr Platz.', 'groß', 'k', 'ein', 'D', 'f'), ('Mit meinem ___ Bruder spiele ich oft Fußball.', 'jung', 'k', 'ein', 'D', 'm'), ('Meine ___ Brüder wohnen in Köln.', 'alt', 'k', 'ein', 'N', 'p'),
    ('Das ist kein ___ Weg, aber er ist schöner.', 'kurz', 'k', 'ein', 'N', 'm'), ('Ein ___ Problem ist das Geld.', 'groß', 'k', 'ein', 'N', 'n'),
    ('___ Wohnungen sind schwer zu finden.', 'billig', 'k', 'none', 'N', 'p'), ('Am Anfang lese ich lieber ___ Texte.', 'kurz', 'k', 'none', 'A', 'p'), ('Für ___ Strecken nehme ich das Fahrrad.', 'kurz', 'k', 'none', 'A', 'p'), ('Bald kommen wieder ___ Tage.', 'warm', 'k', 'none', 'N', 'p'),
    ('Mit ___ Preisen verlieren wir Kunden.', 'hoch', 'k', 'none', 'D', 'p'), ('Hier gibt es ___ Mieten als in der Stadt.', 'niedrig', 'k', 'none', 'A', 'p'),
    ('Ich nehme den ___ Koffer.', 'leicht', 'k', 'def', 'A', 'm'), ('Die ___ Jacke gefällt mir besser.', 'hell', 'k', 'def', 'N', 'f'), ('Das ___ Handy hat die bessere Kamera.', 'teuer', 'k', 'def', 'N', 'n'), ('Der ___ Bruder studiert in Wien.', 'alt', 'k', 'def', 'N', 'm'),
    ('Sie gibt dem ___ Kind den Apfel.', 'klein', 'k', 'def', 'D', 'n'), ('Wir nehmen den ___ Zug.', 'früh', 'k', 'def', 'A', 'm'),
    ('Die Zugspitze ist der ___ Berg in Deutschland.', 'hoch', 's', 'def', 'N', 'm'), ('Berlin ist die ___ Stadt Deutschlands.', 'groß', 's', 'def', 'N', 'f'), ('Das ist das ___ Restaurant in der Stadt.', 'gut', 's', 'def', 'N', 'n'),
    ('Der 21. Juni ist der ___ Tag des Jahres.', 'lang', 's', 'def', 'N', 'm'), ('Sie hat das ___ Zimmer.', 'klein', 's', 'def', 'A', 'n'), ('Ich nehme immer den ___ Weg.', 'kurz', 's', 'def', 'A', 'm'), ('Er kennt die ___ Cafés der Stadt.', 'schön', 's', 'def', 'A', 'p'),
    ('Sie wohnen in der ___ Straße der Stadt.', 'teuer', 's', 'def', 'D', 'f'), ('Mit dem ___ Zug sind wir in drei Stunden da.', 'schnell', 's', 'def', 'D', 'm'), ('Das war der ___ Film des Jahres.', 'langweilig', 's', 'def', 'N', 'm'),
    ('Die ___ Leute haben heute frei.', 'viel', 's', 'def', 'N', 'p'), ('Das ist der ___ Fehler.', 'häufig', 's', 'def', 'N', 'm'), ('An der ___ Haltestelle steigen wir aus.', 'nah', 's', 'def', 'D', 'f'), ('Das war das ___ Jahr meines Lebens.', 'schön', 's', 'def', 'N', 'n'),
    ('Im ___ Zimmer wohnt meine Oma.', 'warm', 's', 'def', 'D', 'n'), ('Wer hat die ___ Punkte?', 'viel', 's', 'def', 'A', 'p'),
    ('Mein ___ Bruder ist schon verheiratet.', 'alt', 's', 'ein', 'N', 'm'), ('Das ist mein ___ Freund.', 'gut', 's', 'ein', 'N', 'm'), ('Ihre ___ Freundin heißt Lea.', 'gut', 's', 'ein', 'N', 'f'), ('Unser ___ Kind ist drei Jahre alt.', 'jung', 's', 'ein', 'N', 'n'),
    ('Ich telefoniere jeden Tag mit meiner ___ Freundin.', 'gut', 's', 'ein', 'D', 'f'), ('Das war sein ___ Fehler.', 'groß', 's', 'ein', 'N', 'm'), ('Zeigst du mir dein ___ Foto?', 'schön', 's', 'ein', 'A', 'n'), ('Wir besuchen unseren ___ Sohn in Wien.', 'alt', 's', 'ein', 'A', 'm'),
    ('Das sind meine ___ Schuhe.', 'bequem', 's', 'ein', 'N', 'p'),
]


def build_adjk():
    out = []
    for text, a, deg, kind, c, g in ADJK:
        ko, k, s = KOMP[a]
        al = k.split('|') if deg == 'k' else [x[:-2] for x in s.split('|')]   # schnellsten → schnellst
        dk = KIND_DECL[kind]
        e = DECL[dk][c][GI[g]]
        forms = [x + e for x in al]
        base = komp_why(a, deg, True)
        why = [base, {'def': '정관사 뒤', 'ein': 'ein · kein · 소유관사 뒤', 'none': '관사 없음'}[kind] + ' → ' + DECL_KO[dk] + ' · ' + GK[g] + ' ' + CK[c] + ' 어미 ' + de('-' + e),
               ('비교급' if deg == 'k' else '최상급') + ' 뒤에 형용사 어미를 한 번 더 붙여요 → ' + de(al[0] + ' + ' + e) + ' → ' + de(forms[0])]
        out.append(item(deg + '|' + dk, text, [forms[0]], forms, why, ch=[[a, ko], ['', '비교급' if deg == 'k' else '최상급']], t=[dk, g, c],
                        m={'k': 'adjk', 'a': a, 'deg': deg, 'kind': kind, 'case': c, 'g': g}))
    return out


# ═════════ B1 · 명사처럼 쓰는 형용사 (adjn) ═════════
ADJN_KO = {'deutsch': '독일의', 'bekannt': '아는', 'erwachsen': '다 자란', 'verwandt': '친척인', 'krank': '아픈', 'jugendlich': '청소년의', 'angestellt': '고용된', 'reisend': '여행하는', 'verletzt': '다친', 'arbeitslos': '일자리가 없는',
           'verlobt': '약혼한', 'studierend': '대학에서 공부하는', 'fremd': '낯선', 'neu': '새로운', 'besonder': '특별한', 'kalt': '찬', 'gut': '좋은', 'interessant': '흥미로운', 'falsch': '잘못된', 'schön': '좋은 · 아름다운',
           'lustig': '재미있는', 'praktisch': '실용적인', 'positiv': '긍정적인', 'lieb': '사랑하는', 'wichtig': '중요한', 'süß': '단'}
ADJN_P = {'deutsch': '독일인', 'bekannt': '아는 사람', 'erwachsen': '어른', 'verwandt': '친척', 'krank': '환자', 'jugendlich': '청소년', 'angestellt': '직원', 'reisend': '여행자', 'verletzt': '부상자', 'arbeitslos': '실업자',
          'verlobt': '약혼자', 'studierend': '대학생', 'fremd': '낯선 사람'}
ADJN = [   # (문장, 형용사, 종류 def · ein · none · etw(etwas · nichts …) · all(alles), 격, 성 · 수)
    ('Der ___ wartet am Gleis.', 'reisend', 'def', 'N', 'm'), ('Die ___ liegt in Zimmer 3.', 'krank', 'def', 'N', 'f'), ('Kennst du den ___ dort?', 'deutsch', 'def', 'A', 'm'), ('Der Arzt spricht mit dem ___.', 'krank', 'def', 'D', 'm'),
    ('Die ___ wurden ins Krankenhaus gebracht.', 'verletzt', 'def', 'N', 'p'), ('Ich habe mit der ___ gesprochen.', 'angestellt', 'def', 'D', 'f'), ('Alle ___ sind herzlich eingeladen.', 'studierend', 'def', 'N', 'p'),
    ('Die ___ müssen ihre Tickets zeigen.', 'reisend', 'def', 'N', 'p'), ('Der Krankenwagen bringt den ___ in die Klinik.', 'verletzt', 'def', 'A', 'm'), ('Mit den ___ spielen wir oft Karten.', 'verwandt', 'def', 'D', 'p'),
    ('Ein ___ von mir wohnt in Wien.', 'bekannt', 'ein', 'N', 'm'), ('Eine ___ hat mir das Zimmer gezeigt.', 'bekannt', 'ein', 'N', 'f'), ('Sie ist mit einem ___ verheiratet.', 'deutsch', 'ein', 'D', 'm'), ('Ich habe einen ___ in der Stadt getroffen.', 'bekannt', 'ein', 'A', 'm'),
    ('Ihr ___ kommt aus Spanien.', 'verlobt', 'ein', 'N', 'm'), ('Am Sonntag besuchen wir unsere ___.', 'verwandt', 'ein', 'A', 'p'), ('Ein ___ hat mir den Weg gezeigt.', 'fremd', 'ein', 'N', 'm'), ('Ein ___ muss dabei sein.', 'erwachsen', 'ein', 'N', 'm'),
    ('Er hat keine ___ in Deutschland.', 'verwandt', 'ein', 'A', 'p'), ('Seine ___ heißt Julia.', 'verlobt', 'ein', 'N', 'f'), ('Ein ___ wartet in der Praxis.', 'krank', 'ein', 'N', 'm'),
    ('Mein Nachbar ist ___.', 'deutsch', 'none', 'N', 'm'), ('Meine Kollegin ist ___.', 'deutsch', 'none', 'N', 'f'), ('Für ___ kostet der Eintritt zehn Euro.', 'erwachsen', 'none', 'A', 'p'), ('___ zahlen nur die Hälfte.', 'jugendlich', 'none', 'N', 'p'),
    ('Er ist ___ bei einer Bank.', 'angestellt', 'none', 'N', 'm'), ('Bei dem Unfall gab es zwei ___.', 'verletzt', 'none', 'A', 'p'), ('Das Programm hilft ___.', 'arbeitslos', 'none', 'D', 'p'), ('Viele ___ machen gern Urlaub in Spanien.', 'deutsch', 'none', 'N', 'p'),
    ('Zur Hochzeit kommen auch ein paar ___ aus Amerika.', 'verwandt', 'none', 'N', 'p'), ('Dieser Film ist nur für ___.', 'erwachsen', 'none', 'A', 'p'),
    ('Gibt es etwas ___?', 'neu', 'etw', 'A', 'n'), ('Heute ist nichts ___ passiert.', 'besonder', 'etw', 'N', 'n'), ('Ich möchte etwas ___ trinken.', 'kalt', 'etw', 'A', 'n'), ('Im Fernsehen kommt nichts ___.', 'interessant', 'etw', 'N', 'n'),
    ('Hast du etwas ___ gegessen?', 'falsch', 'etw', 'A', 'n'), ('Ich habe heute etwas ___ erlebt.', 'schön', 'etw', 'A', 'n'), ('Erzähl mir etwas ___!', 'lustig', 'etw', 'A', 'n'), ('Ich möchte ihm etwas ___ schenken.', 'praktisch', 'etw', 'A', 'n'),
    ('In der Zeitung steht wenig ___.', 'positiv', 'etw', 'N', 'n'), ('Ich muss dir etwas ___ sagen.', 'wichtig', 'etw', 'A', 'n'), ('Zum Kaffee esse ich gern etwas ___.', 'süß', 'etw', 'A', 'n'), ('In diesem Kurs habe ich viel ___ gelernt.', 'neu', 'etw', 'A', 'n'),
    ('Alles ___ zum Geburtstag!', 'gut', 'all', 'N', 'n'), ('Ich wünsche dir alles ___.', 'lieb', 'all', 'A', 'n'), ('Wir haben schon alles ___ besprochen.', 'wichtig', 'all', 'A', 'n'), ('Das ___ an diesem Job ist die Freizeit.', 'gut', 'def', 'N', 'n'),
]


def build_adjn():
    out = []
    for text, a, kind, c, g in ADJN:
        dk = {'def': 'w', 'all': 'w', 'ein': 'm', 'none': 's', 'etw': 's'}[kind]
        e = DECL[dk][c][GI[g]]
        st = cap(a)
        ans = st + e
        if kind == 'etw':
            why = ['etwas · nichts · viel · wenig 뒤의 형용사는 중성 명사처럼 → 강변화 -es → ' + de(ans)]
        elif kind == 'all':
            why = ['alles 뒤의 형용사는 중성 명사처럼 → 약변화 -e → ' + de(ans)]
        else:
            q = '숫자 · viele · ein paar 뒤나 관사 없이' if kind == 'none' else {'def': '정관사 · alle 뒤', 'ein': 'ein · kein · 소유관사 뒤'}[kind]
            why = [q + ' → ' + DECL_KO[dk] + ' · ' + GK[g] + ' ' + CK[c] + ' 어미 ' + de('-' + e) + ' → ' + de(ans)]
        why.append('형용사를 명사처럼 쓰면 첫 글자를 대문자로 쓰고 형용사 어미를 그대로 붙여요.')
        ch = [[a if a != 'besonder' else 'besonder-', ADJN_KO[a]]]
        if a in ADJN_P and kind in ('def', 'ein', 'none'):
            ch.append(['', ADJN_P[a] + {'m': ' · 남자', 'f': ' · 여자', 'p': ' · 복수'}[g]])
        cell = {'def': 'w', 'ein': 'm', 'none': 's', 'etw': 'etw', 'all': 'w'}[kind]
        out.append(item(cell, text, [ans], [ans], why, ch=ch, t=[dk, g, c], m={'k': 'adjn', 'a': a, 'kind': kind, 'case': c, 'g': g}))
    return out


# ═════════ B1 · 형용사 · 명사 + 전치사 (adjp) ═════════
ADJP = [   # (문장, 말 + 전치사, 뜻, 격, 명사구)
    ('Er ist sehr stolz auf ___.', 'stolz auf', '자랑스러운', 'A', 'sein- Sohn'), ('Ich bin mit ___ sehr zufrieden.', 'zufrieden mit', '만족한', 'D', 'd- neu Wohnung'), ('Sie ist an ___ interessiert.', 'interessiert an', '관심 있는', 'D', 'd- deutsch Geschichte'),
    ('Wer ist für ___ verantwortlich?', 'verantwortlich für', '책임 있는', 'A', 'd- Fehler'), ('Wir waren von ___ begeistert.', 'begeistert von', '열광한', 'D', 'dies- Konzert'), ('Ich war von ___ enttäuscht.', 'enttäuscht von', '실망한', 'D', 'sein- neu Film'),
    ('Er ist noch von ___ abhängig.', 'abhängig von', '의존하는', 'D', 'sein- Eltern'), ('Sie ist mit ___ verheiratet.', 'verheiratet mit', '결혼한', 'D', 'ein- Arzt'), ('Bist du mit ___ fertig?', 'fertig mit', '끝낸', 'D', 'd- Hausaufgabe:p'),
    ('Wir sind sehr froh über ___.', 'froh über', '기쁜', 'A', 'd- gut Nachricht'), ('Ich bin noch nicht an ___ gewöhnt.', 'gewöhnt an', '익숙한', 'A', 'd- kalt Wetter'), ('Alle sind gespannt auf ___.', 'gespannt auf', '기대되는', 'A', 'd- Ergebnis'),
    ('Bist du noch böse auf ___?', 'böse auf', '화난', 'A', 'dein- Bruder'), ('Viele sind neidisch auf ___.', 'neidisch auf', '부러워하는', 'A', 'sein- Erfolg'), ('Ich bin mit ___ einverstanden.', 'einverstanden mit', '동의하는', 'D', 'dein- Vorschlag'),
    ('Er ist in ___ verliebt.', 'verliebt in', '사랑에 빠진', 'A', 'sein- Kollegin'), ('Sei bitte freundlich zu ___!', 'freundlich zu', '친절한', 'D', 'd- Gast:p'), ('Der Lehrer ist bei ___ sehr beliebt.', 'beliebt bei', '인기 있는', 'D', 'sein- Schüler:p'),
    ('Köln ist für ___ bekannt.', 'bekannt für', '~으로 유명한', 'A', 'sein- groß Dom'), ('Ich bin dir dankbar für ___.', 'dankbar für', '고마운', 'A', 'dein- Hilfe'), ('Wir sind von ___ überzeugt.', 'überzeugt von', '확신하는', 'D', 'dies- Idee'),
    ('Wer ist an ___ schuld?', 'schuld an', '책임이 있는', 'D', 'dies- Unfall'), ('Sie ist traurig über ___.', 'traurig über', '슬픈', 'A', 'd- Abschied'), ('Der Kurs ist für ___ geeignet.', 'geeignet für', '알맞은', 'A', '- klein Kind:p'),
    ('Mit ___ bin ich nicht zufrieden.', 'zufrieden mit', '만족한', 'D', 'mein- alt Computer'), ('Ich bin überrascht von ___.', 'überrascht von', '놀란', 'D', 'dies- niedrig Preis'), ('Sie ist auf ___ angewiesen.', 'angewiesen auf', '필요로 하는', 'A', 'ihr- Brille'),
    ('Das Kind hat Angst vor ___.', 'Angst vor', '두려움', 'D', 'd- groß Hund'), ('Ich habe Lust auf ___.', 'Lust auf', '하고 싶은 마음', 'A', 'ein- Kaffee'), ('Er hat kein Interesse an ___.', 'Interesse an', '관심', 'D', 'dies- Thema'),
    ('Sie hat viel Erfahrung mit ___.', 'Erfahrung mit', '경험', 'D', '- klein Kind:p'), ('Ich warte noch auf eine Antwort auf ___.', 'Antwort auf', '대답', 'A', 'mein- Brief'), ('Was ist der Grund für ___?', 'Grund für', '이유', 'A', 'dein- Entscheidung'),
    ('Es gibt viel Kritik an ___.', 'Kritik an', '비판', 'D', 'sein- neu Plan'), ('Die Suche nach ___ dauert lange.', 'Suche nach', '찾기', 'D', 'ein- Wohnung'), ('Die Teilnahme an ___ ist kostenlos.', 'Teilnahme an', '참가', 'D', 'dies- Kurs'),
    ('Danke für die Einladung zu ___!', 'Einladung zu', '초대', 'D', 'dein- Party'), ('Haben Sie Informationen über ___?', 'Informationen über', '정보', 'A', 'dies- Kurs'), ('Ich habe eine gute Beziehung zu ___.', 'Beziehung zu', '관계', 'D', 'mein- Großeltern'),
    ('Das Wetter hat großen Einfluss auf ___.', 'Einfluss auf', '영향', 'A', 'mein- Laune'), ('Wir haben die Hoffnung auf ___ nicht verloren.', 'Hoffnung auf', '희망', 'A', 'ein- gut Ende'), ('Viele Kinder haben Angst vor ___.', 'Angst vor', '두려움', 'D', 'd- Zahnarzt'),
    ('Ich habe großen Respekt vor ___.', 'Respekt vor', '존중', 'D', 'dein- Arbeit'), ('Das ist ein gutes Beispiel für ___.', 'Beispiel für', '예', 'A', 'dies- Fehler'), ('Es gibt viele Gründe für ___.', 'Gründe für', '이유', 'A', 'ihr- Erfolg'),
    ('Wir hatten keine Probleme mit ___.', 'Probleme mit', '문제', 'D', 'd- Umzug'), ('Hast du noch Kontakt zu ___?', 'Kontakt zu', '연락', 'D', 'dein- alt Freund:p'), ('Meine Freude über ___ war groß.', 'Freude über', '기쁨', 'A', 'd- Brief'),
    ('Er hat eine Frage zu ___.', 'Frage zu', '질문', 'D', 'sein- Vertrag'), ('Ich brauche deine Hilfe bei ___.', 'Hilfe bei', '도움', 'D', 'dies- Übung'),
    ('Bist du mit ___ zufrieden?', 'zufrieden mit', '만족한', 'D', 'dein- neu Fahrrad'), ('Ich habe großes Interesse an ___.', 'Interesse an', '관심', 'D', 'dies- Projekt'), ('Er hat Angst vor ___.', 'Angst vor', '두려움', 'D', 'd- tief Wasser'),
    ('Sie ist verantwortlich für ___.', 'verantwortlich für', '책임 있는', 'A', 'd- neu Projekt'), ('Ich bin gespannt auf ___.', 'gespannt auf', '기대되는', 'A', 'dein- Foto:p'), ('Bist du neidisch auf ___?', 'neidisch auf', '부러워하는', 'A', 'dein- Geschwister'),
    ('Was ist der Grund für ___?', 'Grund für', '이유', 'A', 'sein- Kopfschmerzen'), ('Wir sind stolz auf ___.', 'stolz auf', '자랑스러운', 'A', 'unser- Kind:p'),
]


def build_adjp():
    out = []
    for text, vp, ko, c, sp in ADJP:
        forms, g, w, num, dk = np_form(sp, c)
        base = np_form(sp, 'N')[0][0]
        ans = forms[0]
        prep = vp.split()[-1]
        why = [de(vp) + '(' + ko + ') + ' + CK[c], '1격 ' + de(base) + ' → ' + GK[g] + ' · ' + CK[c] + ' → ' + de(ans)]
        if len(sp.split(' ')) == 3:
            why.append('형용사는 ' + DECL_KO[dk] + ' → ' + de('-' + DECL[dk][c][GI[g]]))
        if c == 'D' and num == 'p' and not NOUN[w][2].endswith(('n', 's')):
            why.append('3격 복수: 명사 끝에 -n을 더해요 → ' + de(nform(w, 'D', 'p')))
        out.append(item(c + '|' + g, text, [ans], forms, why, ch=[[base, ''], [vp, ko]], tb=[base, [[CK[k], first(np_form(sp, k)[0][0])] for k in ('N', 'D', 'A')], ('N', 'D', 'A').index(c)],
                        m={'k': 'adjp', 'prep': prep, 'case': c, 'g': g, 'n': w, 'num': num, 'sp': sp, 'vp': vp}))
    return out


# ═════════ 과거분사와 보조 동사(plusq · k2v · modp) ═════════
VERB = {   # 동사: (뜻, 과거분사, h · s)
    'essen': ('먹다', 'gegessen', 'h'), 'anfangen': ('시작하다', 'angefangen', 'h'), 'sehen': ('보다', 'gesehen', 'h'), 'warten': ('기다리다', 'gewartet', 'h'), 'vergessen': ('잊다', 'vergessen', 'h'), 'lesen': ('읽다', 'gelesen', 'h'),
    'planen': ('계획하다', 'geplant', 'h'), 'studieren': ('대학에서 공부하다', 'studiert', 'h'), 'treffen': ('만나다', 'getroffen', 'h'), 'erledigen': ('끝내다', 'erledigt', 'h'), 'aufräumen': ('정리하다', 'aufgeräumt', 'h'),
    'mitnehmen': ('가지고 가다', 'mitgenommen', 'h'), 'schließen': ('닫다', 'geschlossen', 'h'), 'bestehen': ('합격하다', 'bestanden', 'h'), 'schlafen': ('자다', 'geschlafen', 'h'), 'verlieren': ('잃다', 'verloren', 'h'),
    'machen': ('하다', 'gemacht', 'h'), 'anrufen': ('전화하다', 'angerufen', 'h'), 'besuchen': ('방문하다', 'besucht', 'h'), 'schaffen': ('해내다', 'geschafft', 'h'), 'sagen': ('말하다', 'gesagt', 'h'), 'sprechen': ('이야기하다', 'gesprochen', 'h'),
    'erreichen': ('시간에 맞게 타다', 'erreicht', 'h'), 'denken': ('생각하다', 'gedacht', 'h'), 'helfen': ('돕다', 'geholfen', 'h'), 'kaufen': ('사다', 'gekauft', 'h'), 'spielen': ('놀다', 'gespielt', 'h'), 'wissen': ('알다', 'gewusst', 'h'),
    'lernen': ('공부하다', 'gelernt', 'h'), 'regnen': ('비가 오다', 'geregnet', 'h'), 'haben': ('가지다', 'gehabt', 'h'), 'kennen': ('알다', 'gekannt', 'h'), 'bestellen': ('주문하다', 'bestellt', 'h'), 'hören': ('듣다', 'gehört', 'h'),
    'vorbereiten': ('준비하다', 'vorbereitet', 'h'), 'bekommen': ('받다', 'bekommen', 'h'), 'bezahlen': ('지불하다', 'bezahlt', 'h'), 'einkaufen': ('장을 보다', 'eingekauft', 'h'), 'arbeiten': ('일하다', 'gearbeitet', 'h'), 'fragen': ('묻다', 'gefragt', 'h'),
    'abfahren': ('출발하다', 'abgefahren', 's'), 'gehen': ('가다', 'gegangen', 's'), 'verschwinden': ('사라지다', 'verschwunden', 's'), 'aufwachen': ('잠에서 깨다', 'aufgewacht', 's'), 'aufstehen': ('일어나다', 'aufgestanden', 's'),
    'einschlafen': ('잠들다', 'eingeschlafen', 's'), 'fallen': ('떨어지다 · 내리다', 'gefallen', 's'), 'reisen': ('여행하다', 'gereist', 's'), 'umziehen': ('이사하다', 'umgezogen', 's'), 'werden': ('되다', 'geworden', 's'), 'ankommen': ('도착하다', 'angekommen', 's'),
    'fliegen': ('비행기를 타다', 'geflogen', 's'), 'kommen': ('오다', 'gekommen', 's'), 'bleiben': ('머물다', 'geblieben', 's'), 'fahren': ('타고 가다', 'gefahren', 's'), 'losfahren': ('출발하다', 'losgefahren', 's'), 'sein': ('이다 · 있다', 'gewesen', 's'),
    'weggehen': ('떠나다', 'weggegangen', 's'),
}
HATTE = ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten']
WAR = ['war', 'warst', 'war', 'waren', 'wart', 'waren']
HAETTE = ['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten']
WAERE = ['wäre', 'wärst|wärest', 'wäre', 'wären', 'wärt|wäret', 'wären']


def aux_line(verb):
    if verb in ('sein', 'bleiben'):
        return de(verb) + ' → 보조 동사 ' + de('sein')
    return ('이동이나 상태 변화 → 보조 동사 ' + de('sein')) if VERB[verb][2] == 's' else ('이동 · 상태 변화가 아님 → 보조 동사 ' + de('haben'))


# ═════════ B1 · 과거완료 (plusq) ═════════
PLUSQ = [   # (문장, 동사, 인칭 번호, h 주문장 · n 종속절)
    ('Als ich nach Hause kam, ___ meine Frau schon ___.', 'essen', 2, 'h'), ('Der Film ___ schon ___, als wir ins Kino kamen.', 'anfangen', 2, 'h'), ('Ich ___ den Film schon ___ und ging deshalb nicht mit.', 'sehen', 0, 'h'),
    ('Wir ___ lange auf den Bus ___, aber er kam nicht.', 'warten', 3, 'h'), ('Er ___ seinen Schlüssel ___ und konnte nicht ins Haus.', 'vergessen', 2, 'h'), ('Lisa ___ das Buch schon zweimal ___.', 'lesen', 2, 'h'),
    ('Vor der Reise ___ ich alles genau ___.', 'planen', 0, 'h'), ('Bevor er nach Berlin kam, ___ er in Wien ___.', 'studieren', 2, 'h'), ('Ich ___ ihn vorher noch nie ___.', 'treffen', 0, 'h'), ('Am Abend ___ wir alle Aufgaben ___.', 'erledigen', 3, 'h'),
    ('Als die Gäste kamen, ___ ich die Wohnung schon ___.', 'aufräumen', 0, 'h'), ('Es regnete. Zum Glück ___ du einen Schirm ___.', 'mitnehmen', 1, 'h'), ('Als der Regen begann, ___ ihr die Fenster schon ___.', 'schließen', 4, 'h'),
    ('Als wir ankamen, ___ unsere Freunde schon alles ___.', 'vorbereiten', 5, 'h'), ('Ich war satt, denn ich ___ vorher zu Hause ___.', 'essen', 0, 'h'),
    ('Als ich am Bahnhof ankam, ___ der Zug schon ___.', 'abfahren', 2, 'h'), ('Als wir kamen, ___ die anderen schon ___.', 'gehen', 5, 'h'), ('Der Dieb ___ schon ___, als die Polizei kam.', 'verschwinden', 2, 'h'), ('Als ich anrief, ___ Lisa gerade ___.', 'aufwachen', 2, 'h'),
    ('Wir ___ sehr früh ___ und waren deshalb müde.', 'aufstehen', 3, 'h'), ('Die Kinder ___ schon ___, als der Film zu Ende war.', 'einschlafen', 5, 'h'), ('In der Nacht ___ viel Schnee ___.', 'fallen', 2, 'h'), ('Ich ___ vorher noch nie allein ___.', 'reisen', 0, 'h'),
    ('Meine Eltern ___ damals schon nach Köln ___.', 'umziehen', 5, 'h'), ('Als er endlich kam, ___ der Kaffee schon kalt ___.', 'werden', 2, 'h'), ('Du ___ schon nach Hause ___, als ich kam.', 'gehen', 1, 'h'), ('Als es dunkel wurde, ___ ihr noch nicht ___.', 'ankommen', 4, 'h'),
    ('Nachdem ich ___, ging ich spazieren.', 'essen', 0, 'n'), ('Nachdem er die Prüfung ___, feierte er mit Freunden.', 'bestehen', 2, 'n'), ('Nachdem wir das Zimmer ___, machten wir eine Pause.', 'aufräumen', 3, 'n'), ('Er war müde, weil er schlecht ___.', 'schlafen', 2, 'n'),
    ('Lisa war traurig, weil sie ihr Handy ___.', 'verlieren', 2, 'n'), ('Nachdem die Kinder die Hausaufgaben ___, durften sie spielen.', 'machen', 5, 'n'), ('Nachdem sie den Brief ___, weinte sie.', 'lesen', 2, 'n'), ('Nachdem du ___, wurde ich nervös.', 'anrufen', 1, 'n'),
    ('Ich war froh, dass ich einen Schirm ___.', 'mitnehmen', 0, 'n'), ('Nachdem wir zwei Stunden ___, kam endlich der Arzt.', 'warten', 3, 'n'), ('Er hatte Hunger, weil er den ganzen Tag nichts ___.', 'essen', 2, 'n'), ('Nachdem ihr die Rechnung ___, gingen wir nach Hause.', 'bezahlen', 4, 'n'),
    ('Nachdem der Zug ___, wurde es still.', 'abfahren', 2, 'n'), ('Nachdem wir in Berlin ___, suchten wir das Hotel.', 'ankommen', 3, 'n'), ('Sie war allein, weil alle nach Hause ___.', 'gehen', 5, 'n'), ('Nachdem er nach München ___, fand er schnell Arbeit.', 'umziehen', 2, 'n'),
    ('Nachdem die Kinder ___, sahen wir einen Film.', 'einschlafen', 5, 'n'), ('Er kam zu spät, weil er zu spät ___.', 'aufstehen', 2, 'n'), ('Ich war nervös, weil ich noch nie ___.', 'fliegen', 0, 'n'), ('Nachdem es dunkel ___, gingen wir nach Hause.', 'werden', 2, 'n'),
    ('Nachdem du ___, war es sehr ruhig.', 'weggehen', 1, 'n'),
]


def build_plusq():
    out = []
    for text, verb, i, kind in PLUSQ:
        ko, pp, ax = VERB[verb]
        F = HATTE if ax == 'h' else WAR
        why = ['과거의 어느 때보다 먼저 일어난 일 → 과거완료: ' + de('hatte' if ax == 'h' else 'war') + ' + 과거분사', aux_line(verb) + ' → 과거형 ' + de(F[i]) + ' · 과거분사 ' + de(pp)]
        kw = dict(ch=[[verb, ko]], tb=pers_table(verb + ' · 과거완료', [x + ' … ' + pp for x in F], i), m={'k': 'plusq', 'verb': verb, 'i': i, 'kind': kind})
        if kind == 'h':
            why.append('주문장: 활용된 동사는 둘째 자리, 과거분사는 문장 끝 → ' + de(F[i] + ' … ' + pp))
            out.append(two_blank(ax + '|h', text, F, i, pp, why, **kw))
        else:
            why.append('종속절: 과거분사 다음에 활용된 동사가 맨 끝에 와요 → ' + de(pp + ' ' + F[i]))
            out.append(end_blank(ax + '|n', text, pp, F, i, why, **kw))
    return out


# ═════════ B1 · 미래형 (fut) ═════════
WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden']
FUT = [   # (문장, 동사, 뜻, 인칭 번호, 쓰임 p 계획 · 약속 · v 예측 · 짐작)
    ('Ich ___ dich morgen ___.', 'anrufen', '전화하다', 0, 'p'), ('Ich ___ ab morgen mehr Sport ___.', 'machen', '하다', 0, 'p'), ('Das ___ ich nie ___.', 'vergessen', '잊다', 0, 'p'), ('Ich ___ dir beim Umzug ___.', 'helfen', '돕다', 0, 'p'),
    ('Nächstes Jahr ___ ich in Berlin ___.', 'studieren', '대학에서 공부하다', 0, 'p'), ('Ich ___ pünktlich ___.', 'sein', '이다 · 있다', 0, 'p'), ('Ich ___ nicht mehr ___.', 'rauchen', '담배를 피우다', 0, 'p'),
    ('Du ___ die Prüfung bestimmt ___.', 'schaffen', '해내다', 1, 'v'), ('Du ___ bald gut Deutsch ___.', 'sprechen', '말하다', 1, 'v'), ('Du ___ es nicht ___.', 'glauben', '믿다', 1, 'v'), ('Das ___ du später noch ___.', 'brauchen', '필요하다', 1, 'v'), ('___ du mir ___?', 'schreiben', '써 보내다', 1, 'p'),
    ('Morgen ___ es ___.', 'regnen', '비가 오다', 2, 'v'), ('Am Wochenende ___ es warm ___.', 'werden', '되다', 2, 'v'), ('Er ist nicht da. Er ___ wohl krank ___.', 'sein', '이다 · 있다', 2, 'v'), ('Der Zug ___ pünktlich ___.', 'ankommen', '도착하다', 2, 'v'), ('Anna ___ die Stelle bestimmt ___.', 'bekommen', '받다', 2, 'v'),
    ('Es ist erst fünf Uhr. Frau Weber ___ wohl noch im Büro ___.', 'sein', '이다 · 있다', 2, 'v'), ('Das Konzert ___ zwei Stunden ___.', 'dauern', '(시간이) 걸리다', 2, 'v'), ('In zehn Jahren ___ alles anders ___.', 'sein', '이다 · 있다', 2, 'v'),
    ('Wir ___ uns bald ___.', 'wiedersehen', '다시 만나다', 3, 'p'), ('Im Sommer ___ wir nach Köln ___.', 'umziehen', '이사하다', 3, 'p'), ('Wir ___ euch sehr ___.', 'vermissen', '그리워하다', 3, 'v'), ('Im Juli ___ wir ans Meer ___.', 'fahren', '타고 가다', 3, 'p'), ('Wir ___ das Problem ___.', 'lösen', '풀다', 3, 'p'),
    ('Wir ___ das nächste Spiel ___.', 'gewinnen', '이기다', 3, 'v'),
    ('Ihr ___ viel Spaß ___.', 'haben', '가지다', 4, 'v'), ('Ihr ___ bestimmt ___!', 'staunen', '놀라다', 4, 'v'), ('___ ihr uns in Seoul ___?', 'besuchen', '방문하다', 4, 'p'), ('Ihr ___ die Stadt ___.', 'lieben', '아주 좋아하다', 4, 'v'), ('Ihr ___ dort viele Leute ___.', 'kennenlernen', '알게 되다', 4, 'v'),
    ('Die Preise ___ weiter ___.', 'steigen', '오르다', 5, 'v'), ('Es ist still. Die Kinder ___ wohl schon ___.', 'schlafen', '자다', 5, 'v'), ('Meine Eltern ___ nächstes Jahr ein Haus ___.', 'kaufen', '사다', 5, 'p'), ('Bei dem Wetter ___ viele Leute zu Hause ___.', 'bleiben', '머물다', 5, 'v'), ('Die Gäste ___ gegen acht ___.', 'kommen', '오다', 5, 'v'),
    ('Alle ___ dir ___.', 'helfen', '돕다', 5, 'p'), ('Meine Freunde ___ mich am Flughafen ___.', 'abholen', '데리러 오다', 5, 'p'),
]


def build_fut():
    out = []
    for text, verb, ko, i, use in FUT:
        wohl = ' wohl ' in text
        why = ['미래형: werden + 원형. ' + ('wohl과 함께 쓰면 지금 일을 짐작하는 말이에요.' if wohl else '계획 · 약속을 말해요.' if use == 'p' else '앞으로의 일을 예측해요.'),
               'werden은 주어에 맞게 바꿔요 → ' + de(WERDEN[i])]
        if text.startswith('___'):
            why.append('Ja/Nein 의문문: werden이 첫 자리, 원형은 문장 끝 → ' + de(WERDEN[i] + ' … ' + verb))
        else:
            why.append('werden은 둘째 자리, 원형은 문장 끝 → ' + de(WERDEN[i] + ' … ' + verb))
        out.append(two_blank('fu|' + str(i), text, WERDEN, i, verb, why, ch=[[verb, ko]], tb=pers_table('werden · 현재', WERDEN, i), m={'k': 'fut', 'verb': verb, 'i': i}))
    return out


# ═════════ B1 · zu 부정형 (zuinf) ═════════
ZUV = {   # 분리동사의 접두어(그 밖의 동사는 '')와 뜻
    'anrufen': ('an', '전화하다'), 'aufstehen': ('auf', '일어나다'), 'einkaufen': ('ein', '장을 보다'), 'aufräumen': ('auf', '정리하다'), 'mitkommen': ('mit', '함께 가다'), 'aufhören': ('auf', '그만두다'), 'kennenlernen': ('kennen', '알게 되다'),
    'abschließen': ('ab', '잠그다'), 'ausfüllen': ('aus', '작성하다'), 'teilnehmen': ('teil', '참가하다'), 'zurückgeben': ('zurück', '돌려주다'), 'ausmachen': ('aus', '끄다'), 'anfangen': ('an', '시작하다'), 'umziehen': ('um', '이사하다'), 'einladen': ('ein', '초대하다'),
    'abholen': ('ab', '데리러 오다'), 'fernsehen': ('fern', 'TV를 보다'), 'einschlafen': ('ein', '잠들다'), 'mitbringen': ('mit', '가져오다'), 'ansehen': ('an', '바라보다'), 'ausgeben': ('aus', '(돈을) 쓰다'), 'mitnehmen': ('mit', '가지고 가다'),
    'lernen': ('', '배우다'), 'kommen': ('', '오다'), 'sehen': ('', '보다'), 'arbeiten': ('', '일하다'), 'rauchen': ('', '담배를 피우다'), 'helfen': ('', '돕다'), 'trinken': ('', '마시다'), 'finden': ('', '찾다'), 'fahren': ('', '타고 가다'), 'sprechen': ('', '말하다'),
    'gehen': ('', '가다'), 'sein': ('', '이다 · 있다'), 'bleiben': ('', '머물다'), 'regnen': ('', '비가 오다'), 'kochen': ('', '요리하다'), 'besuchen': ('', '방문하다'), 'verstehen': ('', '이해하다'), 'bezahlen': ('', '지불하다'), 'bestehen': ('', '합격하다'),
    'studieren': ('', '대학에서 공부하다'), 'reparieren': ('', '고치다'), 'bekommen': ('', '받다'), 'verkaufen': ('', '팔다'), 'telefonieren': ('', '통화하다'), 'erklären': ('', '설명하다'), 'bestellen': ('', '주문하다'), 'übersetzen': ('', '번역하다'),
    'sagen': ('', '말하다'), 'verpassen': ('', '놓치다'), 'machen': ('', '하다'), 'vereinbaren': ('', '(약속을) 잡다'), 'fragen': ('', '묻다'), 'erreichen': ('', '이루다'),
}
ZUINF = [   # (문장, 동사, 종류 sep · reg · insep · um)
    ('Ich habe vergessen, dich ___.', 'anrufen', 'sep'), ('Es ist schwer, so früh ___.', 'aufstehen', 'sep'), ('Ich habe heute keine Zeit ___.', 'einkaufen', 'sep'), ('Er hat keine Lust, sein Zimmer ___.', 'aufräumen', 'sep'), ('Hast du Lust ___?', 'mitkommen', 'sep'),
    ('Er versucht, mit dem Rauchen ___.', 'aufhören', 'sep'), ('Es freut mich, Sie ___.', 'kennenlernen', 'sep'), ('Vergiss nicht, die Tür ___!', 'abschließen', 'sep'), ('Bitte denken Sie daran, das Formular ___.', 'ausfüllen', 'sep'), ('Ich habe vor, an dem Kurs ___.', 'teilnehmen', 'sep'),
    ('Vergiss nicht, das Buch ___!', 'zurückgeben', 'sep'), ('Ich habe vergessen, das Licht ___.', 'ausmachen', 'sep'), ('Es ist Zeit, mit der Arbeit ___.', 'anfangen', 'sep'), ('Wir haben vor, nach Köln ___.', 'umziehen', 'sep'), ('Wir haben beschlossen, alle Nachbarn ___.', 'einladen', 'sep'),
    ('Er hat versprochen, mich vom Bahnhof ___.', 'abholen', 'sep'), ('Ich habe heute keine Lust ___.', 'fernsehen', 'sep'), ('Bei dem Lärm ist es schwer ___.', 'einschlafen', 'sep'), ('Ich habe ihn gebeten, einen Salat ___.', 'mitbringen', 'sep'),
    ('Es macht Spaß, Deutsch ___.', 'lernen', 'reg'), ('Ich versuche, pünktlich ___.', 'kommen', 'reg'), ('Ich freue mich, dich ___.', 'sehen', 'reg'), ('Ich habe keine Lust, heute ___.', 'arbeiten', 'reg'), ('Es ist verboten, hier ___.', 'rauchen', 'reg'), ('Hast du Zeit, mir ___?', 'helfen', 'reg'),
    ('Es ist wichtig, genug ___.', 'trinken', 'reg'), ('Es ist schwer, hier eine Wohnung ___.', 'finden', 'reg'), ('Wir haben vor, im Sommer ans Meer ___.', 'fahren', 'reg'), ('Er hat Angst, vor vielen Leuten ___.', 'sprechen', 'reg'), ('Hast du Lust, heute ins Kino ___?', 'gehen', 'reg'), ('Es ist schön, wieder zu Hause ___.', 'sein', 'reg'),
    ('Der Arzt hat mir geraten, im Bett ___.', 'bleiben', 'reg'), ('Es hört nicht auf ___.', 'regnen', 'reg'), ('Heute habe ich keine Lust ___.', 'kochen', 'reg'),
    ('Wir haben vor, unsere Großeltern ___.', 'besuchen', 'insep'), ('Es ist schwer, diesen Text ___.', 'verstehen', 'insep'), ('Ich habe vergessen, die Rechnung ___.', 'bezahlen', 'insep'), ('Sie hofft, die Prüfung ___.', 'bestehen', 'insep'), ('Er hat vor, in Berlin ___.', 'studieren', 'insep'),
    ('Mein Vater versucht, das Fahrrad ___.', 'reparieren', 'insep'), ('Ich hoffe, bald eine Antwort ___.', 'bekommen', 'insep'), ('Sie haben beschlossen, das Haus ___.', 'verkaufen', 'insep'), ('Im Kino ist es verboten ___.', 'telefonieren', 'insep'), ('Können Sie versuchen, mir die Regel ___?', 'erklären', 'insep'),
    ('Es ist möglich, die Karten online ___.', 'bestellen', 'insep'), ('Es ist nicht leicht, diesen Brief ___.', 'übersetzen', 'insep'),
    ('Ich lerne Deutsch, um in Berlin ___.', 'studieren', 'um'), ('Er geht in die Küche, um Kaffee ___.', 'kochen', 'um'), ('Sie ging weg, ohne Tschüss ___.', 'sagen', 'um'), ('Statt ___, spielt er am Computer.', 'lernen', 'um'), ('Ich stehe früh auf, um den Zug nicht ___.', 'verpassen', 'um'),
    ('Wir fahren in die Stadt, um ___.', 'einkaufen', 'um'), ('Er hat das Haus verlassen, ohne die Tür ___.', 'abschließen', 'um'), ('Sie spart Geld, um eine Reise ___.', 'machen', 'um'), ('Er ging an mir vorbei, ohne mich ___.', 'ansehen', 'um'), ('Statt selbst ___, bestellt er Pizza.', 'kochen', 'um'),
    ('Ich rufe an, um einen Termin ___.', 'vereinbaren', 'um'), ('Man kann auch Spaß haben, ohne viel Geld ___.', 'ausgeben', 'um'), ('Um fit ___, geht sie jeden Tag schwimmen.', 'bleiben', 'um'), ('Er ging aus dem Haus, ohne einen Schirm ___.', 'mitnehmen', 'um'), ('Statt mich ___, hat er alles allein entschieden.', 'fragen', 'um'),
    ('Man muss viel üben, um dieses Ziel ___.', 'erreichen', 'um'),
]


def zu_form(inf):
    p = ZUV[inf][0]
    return p + 'zu' + inf[len(p):] if p else 'zu ' + inf


def build_zuinf():
    out = []
    for text, inf, kind in ZUINF:
        p, ko = ZUV[inf]
        z = zu_form(inf)
        if p:
            r = '분리동사: 접두어 + zu + 동사를 한 낱말로 → ' + de(z)
        elif kind == 'insep' or re.match(r'^(be|ver|er|ent|emp|ge|zer|miss)', inf) and inf not in ('gehen',) or inf.endswith('ieren') or inf == 'übersetzen':
            r = ('-ieren 동사' if inf.endswith('ieren') else '비분리동사') + '도 zu + 원형을 띄어 써요 → ' + de(z)
        else:
            r = 'zu + 원형을 띄어 써요 → ' + de(z)
        why = [r]
        if kind == 'um':
            w = re.search(r'\b(um|ohne|statt|Um|Statt)\b(?!.*\b(um|ohne)\b)', text).group(1).lower()
            why.append({'um': 'um … zu: ~하기 위해(목적)', 'ohne': 'ohne … zu: ~하지 않고', 'statt': 'statt … zu: ~하는 대신'}[w] + '. zu 부정형은 그 부분의 맨 끝에 와요.')
        else:
            why.append('zu 부정형은 문장 맨 끝에 와요. 목적어나 부사는 그 앞에 놓아요.')
        if inf == 'übersetzen':
            why.append('「번역하다」의 übersetzen은 나뉘지 않는 동사예요.')
        out.append(item(kind, text, [z], [z], why, ch=[[inf, ko]], m={'k': 'zuinf', 'verb': inf, 'kind': kind}))
        out[-1].pop('tw', None)   # 낱말 수를 알려 주면 한 낱말로 쓰는지 드러나므로 뺍니다
    return out


# ═════════ B1 · 접속법 II 과거 (k2v) ═════════
K2V = [   # (문장, 동사, 인칭 번호, h 주문장 · n wenn 문장)
    ('Ich ___ dich gern ___, aber ich hatte keine Zeit.', 'besuchen', 0, 'h'), ('Ohne deine Hilfe ___ ich das nicht ___.', 'schaffen', 0, 'h'), ('An deiner Stelle ___ ich nichts ___.', 'sagen', 0, 'h'), ('Ich ___ gern mit dir ___, aber du warst nicht da.', 'sprechen', 0, 'h'),
    ('Ohne den Stau ___ wir den Zug noch ___.', 'erreichen', 3, 'h'), ('Fast ___ er die Prüfung nicht ___.', 'bestehen', 2, 'h'), ('Das ___ ich nie ___!', 'denken', 0, 'h'), ('Sie ___ gern Medizin ___, aber sie hatte keinen Studienplatz.', 'studieren', 2, 'h'),
    ('Fast ___ ich den Termin ___.', 'vergessen', 0, 'h'), ('Wenn du mich gefragt hättest, ___ ich dir ___.', 'helfen', 0, 'h'), ('Wenn wir mehr Geld gehabt hätten, ___ wir das Haus ___.', 'kaufen', 3, 'h'), ('Wenn es nicht geregnet hätte, ___ die Kinder draußen ___.', 'spielen', 5, 'h'),
    ('Mit mehr Übung ___ du die Prüfung ___.', 'bestehen', 1, 'h'), ('Ohne den Wecker ___ ihr zu lange ___.', 'schlafen', 4, 'h'),
    ('Ich ___ gern länger ___, aber ich musste nach Hause.', 'bleiben', 0, 'h'), ('Wenn das Wetter schön gewesen wäre, ___ wir ans Meer ___.', 'fahren', 3, 'h'), ('Ohne Navi ___ wir nie ___.', 'ankommen', 3, 'h'), ('Im Kino ___ ich fast ___.', 'einschlafen', 0, 'h'),
    ('Beinahe ___ er vom Fahrrad ___.', 'fallen', 2, 'h'), ('Wenn ich das gewusst hätte, ___ ich früher ___.', 'kommen', 0, 'h'), ('Wir ___ gern zu deiner Party ___, aber wir waren krank.', 'kommen', 3, 'h'), ('Mit dem Flugzeug ___ es schneller ___.', 'gehen', 2, 'h'),
    ('Wenn ihr früher losgefahren wärt, ___ ihr nicht zu spät ___.', 'kommen', 4, 'h'), ('Mit besseren Noten ___ er Arzt ___.', 'werden', 2, 'h'), ('An deiner Stelle ___ ich zu Hause ___.', 'bleiben', 0, 'h'), ('Bei gutem Wetter ___ du bestimmt zu Fuß ___.', 'gehen', 1, 'h'),
    ('Wenn ich das ___, wäre ich gekommen.', 'wissen', 0, 'n'), ('Wenn du mich ___, hätte ich dir geholfen.', 'anrufen', 1, 'n'), ('Wenn wir früher ___, hätten wir den Bus erreicht.', 'losfahren', 3, 'n'), ('Wenn er mehr ___, hätte er die Prüfung bestanden.', 'lernen', 2, 'n'),
    ('Wenn es nicht so viel ___, wären wir wandern gegangen.', 'regnen', 2, 'n'), ('Wenn sie früher ___, hätte sie alle getroffen.', 'kommen', 2, 'n'), ('Wenn ich den Schlüssel nicht ___, wäre ich jetzt zu Hause.', 'verlieren', 0, 'n'), ('Wenn ihr uns ___, hätten wir euch die Stadt gezeigt.', 'besuchen', 4, 'n'),
    ('Wenn du im Bett ___, wärst du schneller gesund geworden.', 'bleiben', 1, 'n'), ('Wenn wir mit dem Auto ___, hätten wir im Stau gestanden.', 'fahren', 3, 'n'), ('Wenn ich nicht krank ___, hätte ich mitgespielt.', 'sein', 0, 'n'), ('Wenn ich mehr Zeit ___, hätte ich dir geschrieben.', 'haben', 0, 'n'),
    ('Wenn du die Regeln ___, hättest du gewonnen.', 'kennen', 1, 'n'), ('Wenn der Zug pünktlich ___, hätten wir den Anschluss bekommen.', 'sein', 2, 'n'), ('Wenn die Kinder früher ___, wären sie jetzt nicht so müde.', 'einschlafen', 5, 'n'), ('Wenn ich nicht so spät ___, hätte ich den Bus bekommen.', 'aufstehen', 0, 'n'),
]


def build_k2v():
    out = []
    for text, verb, i, kind in K2V:
        ko, pp, ax = VERB[verb]
        F = HAETTE if ax == 'h' else WAERE
        why = ['실제로는 그러지 않은 지난 일(~했을 텐데) → ' + de('hätte' if ax == 'h' else 'wäre') + ' + 과거분사. würde는 쓰지 않아요.', aux_line(verb) + ' → ' + de(first(F[i])) + ' · 과거분사 ' + de(pp)]
        kw = dict(ch=[[verb, ko]], tb=pers_table(verb + ' · 접속법 II 과거', [first(x) + ' … ' + pp for x in F], i), m={'k': 'k2v', 'verb': verb, 'i': i, 'kind': kind})
        if kind == 'h':
            why.append('활용된 동사는 둘째 자리(앞에 wenn 문장이 있으면 쉼표 바로 뒤), 과거분사는 문장 끝' if text.startswith('Wenn') else '활용된 동사는 둘째 자리, 과거분사는 문장 끝')
            why[-1] += ' → ' + de(first(F[i]) + ' … ' + pp)
            out.append(two_blank(ax + '|h', text, F, i, pp, why, **kw))
        else:
            why.append('wenn 문장: 과거분사 다음에 활용된 동사가 맨 끝에 와요 → ' + de(pp + ' ' + first(F[i])))
            out.append(end_blank(ax + '|n', text, pp, F, i, why, **kw))
    return out


BUILD = {'plural': build_plural, 'trenn': build_trenn, 'ord': build_ord, 'praep': build_praep, 'wechsel': build_wechsel, 'dies': build_dies, 'indef': build_indef, 'komp': build_komp,
         'dawo': build_dawo, 'ngen': build_ngen, 'adjk': build_adjk, 'adjn': build_adjn, 'adjp': build_adjp, 'plusq': build_plusq, 'fut': build_fut, 'zuinf': build_zuinf, 'k2v': build_k2v}


def build_all():
    return {k: f() for k, f in BUILD.items()}


if __name__ == '__main__':
    import sys
    from collections import Counter
    A = build_all()
    only = sys.argv[1:]
    for k, v in A.items():
        print('%-8s %3d문항 %s' % (k, len(v), dict(Counter(x['c'] for x in v))))
        if k in only:
            for x in v:
                f = x.get('fu', [[x['a'], join(x['p'], x['f'])]])
                print('   ', x['c'], '|', ' / '.join(z[1] for z in f), '|', ' · '.join(x['a']), '|', x.get('ch'))
                for w in x['w']:
                    print('         -', re.sub(r'<[^>]+>', '', w))
