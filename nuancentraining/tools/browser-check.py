#!/usr/bin/env python3
"""SODA Nuancentraining 을 핸드폰 크기 화면에서 실제로 눌러 보는 점검.

준비: pip install playwright, 크롬(경로는 환경 변수 CHROME, 없으면 /usr/bin/google-chrome)
실행: python3 nuancentraining/tools/browser-check.py [스크린샷 폴더] [quick]
      NU_ONLY=gehen,geben python3 nuancentraining/tools/browser-check.py   ← 끝까지 푸는 세트를 이것들로만 줄임

하는 일
- 저장소를 http://127.0.0.1:<포트>/SODA-Lehrwerk/ 로 열어 GitHub Pages 와 같은 경로에서 봅니다.
- 바깥으로 가는 요청은 모두 막습니다. 접속 집계와 제출 주소에는 가짜 응답을 주므로,
  이 점검을 돌려도 접속자 수가 늘지 않고 선생님께 메일이 가지 않습니다.
- 세트 선택 화면: 세트가 목록으로 나오는지, 「단어 펼치기」로 세트마다 단어가 단계별로 펼쳐지는지, 새로 고쳐도 펼친 채인지 봅니다.
- 첫 세트는 눌러 가며 끝까지 봅니다: 오답, 다시 풀기, 세트 복습, 기록 저장, 학습 포탈 로그인에 따른 제출 단추,
  제출 창과 보내는 내용, 다크 모드, 목차의 칸, 뒤로 가기, 풀던 단계 이어 풀기(새로 고침·뒤로 갔다 오기).
- 나머지 세트는 모든 단계를 정답으로 끝까지 풉니다(quick 을 주면 건너뜀).
  세트가 많아 한 번에 다 돌리면 오래 걸립니다(세트 하나에 화면 폭마다 5초쯤). 새로 더한 세트만 보려면
  환경 변수 NU_ONLY 에 세트 id 를 쉼표로 적습니다. 첫 세트를 눌러 가며 보는 점검은 그대로 합니다.
- 화면마다 가로 넘침, 화면이나 카드 밖으로 나간 요소, 칸보다 긴 글자를 찾습니다(폭 390·320px, quick 이 아니면 360·430px 도).
끝에 「문제: 없음」이 나오면 통과입니다.
"""
import functools
import http.server
import json
import os
import re
import sys
import threading
from urllib.parse import unquote, urlparse

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = [a for a in sys.argv[1:] if a != "quick"]
quick = "quick" in sys.argv[1:]
shots = args[0] if args else None
if shots:
    os.makedirs(shots, exist_ok=True)
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")
ONLY = [x for x in os.environ.get("NU_ONLY", "").replace(" ", "").split(",") if x]
PREFIX = "/SODA-Lehrwerk/"
SUBMIT_HOST = "script.google.com"
QUIET_HOSTS = ("gc.zgo.at", "sodadeutsch.goatcounter.com", "soda-counter.windschlaf.workers.dev")
ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36"
problems, logs, sent = [], [], []


class Handler(http.server.SimpleHTTPRequestHandler):
    """저장소를 /SODA-Lehrwerk/ 아래에서 내줌. 학습 포탈의 sync.js 자리에는 빈 파일을 줌."""

    def translate_path(self, path):
        p = unquote(urlparse(path).path)
        if p.startswith(PREFIX):
            return os.path.join(ROOT, *[x for x in p[len(PREFIX):].split("/") if x and x not in (".", "..")])
        return os.path.join(ROOT, "__none__")

    def do_GET(self):
        if urlparse(self.path).path == "/SODA-LERNPORTAL/sync.js":
            body = b"/* check stub */"
            self.send_response(200); self.send_header("Content-Type", "application/javascript"); self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
            return
        super().do_GET()

    def log_message(self, *a):
        pass


def plain(s):
    return re.sub(r"<[^>]+>", "", s)


def snap(page, name, full=True):
    if shots:
        page.screenshot(path=os.path.join(shots, name + ".png"), full_page=full)


def overflow(page, where):
    w = page.evaluate("[document.documentElement.scrollWidth, window.innerWidth]")
    if w[0] > w[1] + 1:
        problems.append("가로 넘침 %s: %d > %d" % (where, w[0], w[1]))
    bad = page.evaluate(
        """() => { const out=[]; const vw=window.innerWidth;
        document.querySelectorAll('#app *, #xp *').forEach(e=>{ const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
          if(r.width>0 && cs.visibility!=='hidden' && (r.right>vw+1 || r.left<-1)) out.push(e.className+':'+Math.round(r.left)+'-'+Math.round(r.right)); });
        return out.slice(0,4); }"""
    )
    if bad:
        problems.append("화면 밖 요소 %s: %s" % (where, bad))
    clip = page.evaluate(
        """() => { const out=[];
        document.querySelectorAll('#app button, #xp button, #app .nu-slot, #app .q-kind, #app .nu-tag, #app .chip, #app .nu-map .w').forEach(e=>{
          if(e.scrollWidth>e.clientWidth+1) out.push((e.className||e.tagName)+':'+e.textContent.trim().slice(0,24)); });
        return out.slice(0,4); }"""
    )
    if clip:
        problems.append("칸보다 긴 글자 %s: %s" % (where, clip))
    out = page.evaluate(
        """() => { const out=[];
        document.querySelectorAll('#app article, #app section, #xp .xp-in').forEach(c=>{ const cr=c.getBoundingClientRect();
          if(!cr.width) return;
          c.querySelectorAll('*').forEach(e=>{ const r=e.getBoundingClientRect(); const cs=getComputedStyle(e);
            if(r.width>0 && cs.visibility!=='hidden' && cs.position!=='fixed' && (r.right>cr.right+1 || r.left<cr.left-1))
              out.push((e.className||e.tagName)+':'+e.textContent.trim().slice(0,20)+' '+Math.round(r.left)+'-'+Math.round(r.right)+' / 카드 '+Math.round(cr.left)+'-'+Math.round(cr.right)); }); });
        document.querySelectorAll('#app button, #xp button, #app .nu-slot').forEach(e=>{
          if(e.scrollHeight>e.clientHeight+2) out.push('위아래 넘침 '+(e.className||e.tagName)+':'+e.textContent.trim().slice(0,20)); });
        return out.slice(0,4); }"""
    )
    if out:
        problems.append("카드 밖 요소 %s: %s" % (where, out))


def fixed_overlap(page, where):
    """오른쪽 위에 고정된 집 모양·다크 모드 단추가 화면의 다른 단추나 제목과 겹치지 않는지"""
    bad = page.evaluate(
        """() => { const out=[]; const fx=['#soda-toc-btn','#soda-theme-btn'].map(s=>document.querySelector(s)).filter(Boolean).map(e=>e.getBoundingClientRect());
        document.querySelectorAll('#app button, #app a, #app h1, #app .brand-t, #lprog .lprog-l, #lprog .lprog-n, #lprog .lprog-track').forEach(e=>{
          const r=e.getBoundingClientRect(); if(!r.width||!r.height) return;
          fx.forEach(f=>{ if(r.left<f.right-1 && r.right>f.left+1 && r.top<f.bottom-1 && r.bottom>f.top+1) out.push((e.className||e.tagName)+':'+e.textContent.trim().slice(0,16)); }); });
        return out.slice(0,4); }"""
    )
    if bad:
        problems.append("고정 단추와 겹침 %s: %s" % (where, bad))


def answer(page, q, want_wrong, where):
    """지금 화면의 문제 하나를 풀고 판정을 확인한다."""
    assert page.locator(".nu-foot .btn.pri").is_disabled(), "답하기 전에는 다음 단추가 꺼져 있어야 함 " + where
    if q["type"] == "order":
        order = list(reversed(q["order"])) if want_wrong else q["order"]
        for w in order:
            page.locator(".nu-chipbtn", has_text=re.compile("^" + re.escape(w) + "$")).click()
        page.locator(".nu-foot .btn.pri").click()
    else:
        target = plain(q["opts"][(q["ans"] + 1) % len(q["opts"])] if want_wrong else q["opts"][q["ans"]])
        hit = False
        for o in page.locator(".opt").all():
            if o.locator("span[lang=de]").inner_text().strip() == target:
                o.click(); hit = True; break
        assert hit, "선지를 못 찾음 %s: %s" % (where, target)
    page.wait_for_selector("#fb")
    res = page.locator(".fb-res").inner_text().strip()
    assert res == ("틀렸어요" if want_wrong else "맞았어요"), "판정 %s: %s" % (where, res)
    if q["type"] != "order":
        assert page.locator(".opt.is-ok span[lang=de]").inner_text().strip() == plain(q["opts"][q["ans"]]), "정답 표시 " + where


def run_stage(page, st, li, wrong_q=(), wrong_rw=(), shot=None, check_layout=True):
    """지금 화면이 그 단계의 첫 화면이라고 보고 결과 화면까지 진행한다."""
    lv = st["levels"][li]
    tag = "%s %s" % (st["id"], lv["code"])
    if li > 0:
        page.wait_for_selector(".nu-recap")
        n_prev = sum(len(l["cards"]) for l in st["levels"][:li])
        assert page.locator(".nu-recap .nu-map li").count() == n_prev, "되짚기 단어 수 " + tag
        if check_layout: overflow(page, tag + " 되짚기")
        if shot: snap(page, shot + "-recap")
        page.locator(".nu-foot .btn.pri").click()
    page.wait_for_selector(".nu-card")
    for i, c in enumerate(lv["cards"]):
        assert c["w"] in page.locator(".nu-w").inner_text(), "카드 순서 " + tag
        if check_layout: overflow(page, "%s 카드 %d" % (tag, i + 1))
        if shot and i < 2: snap(page, "%s-card%d" % (shot, i + 1))
        page.locator(".nu-foot .btn.pri").click()
    for i, q in enumerate(lv["qs"]):
        page.wait_for_selector(".q-no")
        assert page.locator(".q-no").inner_text() == str(i + 1), "문제 번호 " + tag
        if check_layout: overflow(page, "%s 문제 %d 풀기 전" % (tag, i + 1))
        answer(page, q, i in wrong_q, "%s 문제 %d" % (tag, i + 1))
        if check_layout: overflow(page, "%s 문제 %d 푼 뒤" % (tag, i + 1))
        if shot: snap(page, "%s-q%d" % (shot, i + 1))
        page.locator(".nu-foot .btn.pri").click()
    for i, w in enumerate(lv["rws"]):
        page.wait_for_selector("#rw-ta")
        if check_layout: overflow(page, "%s 바꿔 쓰기 %d" % (tag, i + 1))
        page.fill("#rw-ta", plain(w["base"]) if i in wrong_rw else plain(w["model"]))
        page.locator(".nu-foot .btn.pri").click()
        page.wait_for_selector("#fb")
        res = page.locator(".fb-res").inner_text().strip()
        want = "목표 단어가 보이지 않아요" if i in wrong_rw else "목표 단어를 썼어요"
        assert res == want, "바꿔 쓰기 판정 %s %d: %s" % (tag, i + 1, res)
        if shot: snap(page, "%s-rw%d" % (shot, i + 1))
        page.locator(".nu-foot .btn.pri").click()
    page.wait_for_selector(".score")
    score = page.locator(".score b").inner_text().strip()
    want = "%d / %d" % (len(lv["qs"]) - len(wrong_q), len(lv["qs"]))
    assert score == want, "점수 %s: %s != %s" % (tag, score, want)
    assert page.evaluate("location.hash") == "#/" + st["id"], "결과 화면에서는 주소가 세트 화면이어야 함 " + tag
    if check_layout: overflow(page, tag + " 결과")
    if shot:
        page.locator(".nu-det summary").click()
        snap(page, shot + "-result")


def find_q(page, st):
    """복습 화면에 나온 문제를 선지로 찾아낸다."""
    if page.locator(".nu-ord").count():
        items = sorted(x.inner_text().strip() for x in page.locator(".nu-chipbtn").all())
        for lv in st["levels"]:
            for q in lv["qs"]:
                if q["type"] == "order" and sorted(q["items"]) == items:
                    return q
    else:
        opts = sorted(o.locator("span[lang=de]").inner_text().strip() for o in page.locator(".opt").all())
        stem = page.locator(".q-t").inner_text().strip() if page.locator(".q-t").count() else None
        cands = []
        for lv in st["levels"]:
            for q in lv["qs"]:
                if q["type"] != "order" and sorted(plain(o) for o in q["opts"]) == opts:
                    cands.append(q)
        if len(cands) > 1 and stem is not None:
            norm = lambda s: re.sub(r"[\s_ ]+", "", plain(s))
            cands = [q for q in cands if q.get("de") and norm(q["de"]) == norm(stem)] or cands
        if cands:
            return cands[0]
    raise AssertionError("복습 문제를 찾지 못함")


def goto_hash(page, h):
    page.evaluate("h => { location.hash = h; }", h)
    page.wait_for_timeout(60)


def portal(page, user):
    """학습 포탈 로그인 정보를 넣거나(user) 지우고(None), 화면으로 돌아온 것처럼 알린다."""
    if user:
        page.evaluate("u => localStorage.setItem('soda-portal:session', JSON.stringify({v:1, sid:'check', k:'check', exp: Date.now()+3600000, id:u}))", user)
    else:
        page.evaluate("localStorage.removeItem('soda-portal:session')")
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    page.wait_for_timeout(50)


def saved(page, set_id):
    return json.loads(page.evaluate("id => localStorage.getItem('soda-nuance:' + id)", set_id) or "{}")


def submit_from_result(page, st, name):
    """결과 화면의 제출 칸: 로그인 전에는 꺼져 있고, 로그인하면 창을 열어 보낼 수 있어야 한다."""
    lv = st["levels"][0]
    sub = page.locator(".nu-sub")
    assert sub.count() == 1, "결과 화면에 제출 칸"
    assert sub.locator('[data-act="submit"]').is_disabled(), "로그인 전에는 제출 단추가 꺼져 있어야 함"
    assert not sub.locator('[data-act="copyrec"]').is_disabled(), "기록 복사는 로그인 없이 됨"
    need = sub.locator(".pl-need a").get_attribute("href")
    assert need.startswith("/SODA-LERNPORTAL/?next=") and unquote(need).endswith("/nuancentraining/#/" + st["id"]), "로그인 뒤 돌아올 주소: " + need
    snap(page, name + "-submit-off")
    portal(page, "점검 학생")
    assert not sub.locator('[data-act="submit"]').is_disabled(), "로그인하면 제출 단추가 켜져야 함"
    assert "점검 학생" in sub.locator(".pl-who").inner_text(), "제출 이름 줄"
    sub.locator('[data-act="copyrec"]').click()
    page.wait_for_selector("#nu-toast")
    assert "복사" in page.locator("#nu-toast").inner_text(), "기록 복사 안내"
    sub.locator('[data-act="submit"]').click()
    page.wait_for_selector("#xp")
    overflow(page, name + " 제출 창")
    assert page.locator("#xp .nu-sum li b").nth(0).inner_text() == "1", "창: 단계 수"
    nq = len(lv["qs"])
    assert page.locator("#xp .nu-sum li b").nth(1).inner_text() == "%d / %d" % (nq, nq), "창: 문제"
    snap(page, name + "-submit-modal", full=False)
    n0 = len(sent)
    page.locator('#xp [data-act="send"]').click()
    page.wait_for_selector("#xp .xp-msg.ok")
    assert len(sent) == n0 + 1, "제출 요청이 한 번 가야 함"
    pl = sent[-1]
    unit = st["word"] + " " + lv["code"]
    assert pl["kind"] == "modelltest" and pl["app"] == "lehrwerk" and pl["appName"] == "Nuancentraining " + unit, "제출 형식: %s" % pl["appName"]
    assert pl["name"] == "점검 학생" and pl["count"] == 1 and pl["module"] == "학습 기록" and pl["speaking"] is None, "제출 이름·개수"
    assert pl["page"].endswith("/SODA-Lehrwerk/nuancentraining/"), "제출 주소 칸: " + pl["page"]
    body = pl["body"]
    for need_s in ("학생: 점검 학생", "앱: SODA-Lehrwerk Nuancentraining", "세트: %s (%s)" % (st["word"], st["ko"]), "==== " + lv["code"], "문제: %d / %d" % (nq, nq), "바꿔 쓰기: 2문장 가운데 2문장에 목표 단어"):
        assert need_s in body, "본문에 없음: " + need_s
    for w in lv["rws"]:
        assert "학생: " + plain(w["model"]) in body and "조건: " + w["cond"] in body, "본문에 바꿔 쓴 문장"
    data = json.loads(pl["data"])
    assert data["app"] == "nuancentraining" and data["set"] == st["id"] and data["stages"][0]["lv"] == "a" and data["stages"][0]["same"] is True, "data 칸"
    rec = saved(page, st["id"])
    assert isinstance(rec["a"].get("m"), (int, float)) and isinstance(rec.get("sent"), (int, float)), "보낸 때 저장"
    page.locator('#xp [data-act="saverec"]').click()
    page.wait_for_timeout(100)
    assert "파일을 저장" in page.locator("#xp .xp-msg").inner_text(), "파일로 저장 안내"
    page.keyboard.press("Escape")
    assert page.locator("#xp").count() == 0, "Esc 로 창 닫기"
    assert "마지막으로 보낸 때" in page.locator("#nu-sent").inner_text(), "보낸 때 표시"
    overflow(page, name + " 결과(보낸 뒤)")


def submit_from_set(page, st, name):
    """세트 화면의 기록 보내기: 끝낸 단계를 한꺼번에 보내고, 틀린 문제와 고른 답이 본문에 들어간다."""
    sub = page.locator(".nu-sub")
    assert sub.count() == 1, "세트 화면에 기록 보내기 칸"
    overflow(page, name + " 세트 화면(기록 보내기 칸)")
    sub.locator('[data-act="submit"]').click()
    page.wait_for_selector("#xp")
    assert page.locator("#xp .nu-sum li b").nth(0).inner_text() == "2", "창: 단계 수 2"
    n0 = len(sent)
    page.locator('#xp [data-act="send"]').click()
    page.wait_for_selector("#xp .xp-msg.ok")
    pl = sent[-1]
    assert len(sent) == n0 + 1 and pl["appName"] == "Nuancentraining " + st["word"] and pl["count"] == 2, "세트 제출 형식"
    body, b1 = pl["body"], st["levels"][1]
    for i in (3, 4):
        q = b1["qs"][i]
        assert "%d번 " % (i + 1) in body, "틀린 문제 번호"
        wrong = " → ".join(reversed(q["order"])) if q["type"] == "order" else plain(q["opts"][(q["ans"] + 1) % len(q["opts"])])
        assert "고른 답: " + wrong in body, "고른 답: " + wrong
    assert "[목표 단어 없음]" in body and "바꿔 쓰기: 2문장 가운데 1문장에 목표 단어" in body, "바꿔 쓰기 판정"
    page.locator('#xp [data-act="xpclose"]').click()
    # 문제를 고친 뒤의 옛 기록: 문제 번호를 새 문제에 잇지 않는다
    page.evaluate("id => { const k='soda-nuance:'+id, o=JSON.parse(localStorage.getItem(k)); o.b1.g='old'; localStorage.setItem(k, JSON.stringify(o)); }", st["id"])
    sub.locator('[data-act="submit"]').click()
    page.wait_for_selector("#xp")
    page.locator('#xp [data-act="send"]').click()
    page.wait_for_selector("#xp .xp-msg.ok")
    assert "그 뒤에 문제가 바뀌어 내용은 적지 않음" in sent[-1]["body"], "옛 기록 표시"
    page.locator('#xp [data-act="xpclose"]').click()
    # 문제를 맨 뒤에 덧붙이기만 한 뒤의 옛 기록(그때의 문제 수 t 가 지금보다 적음): 문제 번호가 그대로 맞으므로 틀린 문제를 그대로 적는다
    n_old = page.evaluate("""id => { const set = window.NU_SETS.find(x => x.id === id), l = set.levels[1], n = l.qs.length - 1;
        const t = JSON.stringify([l.qs.slice(0, n), l.rws]); let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
        const k = 'soda-nuance:' + id, o = JSON.parse(localStorage.getItem(k));
        o.b1.g = (h >>> 0).toString(36); o.b1.t = n; o.b1.s = n - o.b1.w.length; localStorage.setItem(k, JSON.stringify(o)); return n; }""", st["id"])
    sub.locator('[data-act="submit"]').click()
    page.wait_for_selector("#xp")
    page.locator('#xp [data-act="send"]').click()
    page.wait_for_selector("#xp .xp-msg.ok")
    body = sent[-1]["body"]
    assert "그 뒤에 문제가 바뀌어" not in body and "문제: %d / %d" % (n_old - 2, n_old) in body, "문제를 덧붙이기 전의 기록은 그대로 읽어야 함"
    for i in (3, 4):
        q = b1["qs"][i]
        wrong = " → ".join(reversed(q["order"])) if q["type"] == "order" else plain(q["opts"][(q["ans"] + 1) % len(q["opts"])])
        assert "%d번 " % (i + 1) in body and "고른 답: " + wrong in body, "문제를 덧붙이기 전의 기록: 틀린 문제"
    page.locator("#xp").click(position={"x": 4, "y": 4})
    assert page.locator("#xp").count() == 0, "바깥을 눌러 창 닫기"
    portal(page, None)
    assert sub.locator('[data-act="submit"]').is_disabled() and sub.locator(".pl-need").count() == 1, "로그아웃하면 다시 꺼져야 함"
    portal(page, "점검 학생")


def set_list(page, name, sets):
    """세트 선택: 세트가 목록으로 나오고(한 줄에 한 세트), 「단어 펼치기」를 누르면 세트마다 단어가 단계별로 펼쳐진다."""
    read = """() => [...document.querySelectorAll('.sitem')].map(li => ({ go: li.querySelector('.srow').getAttribute('data-go'),
        head: li.querySelector('.srow').innerText, lv: [...li.querySelectorAll('.swords li')].map(x => x.innerText),
        shown: !!li.querySelector('.swords').offsetParent }))"""
    btn = page.locator("#nu-words-btn")
    assert btn.get_attribute("aria-expanded") == "false" and page.locator(".slist.open").count() == 0, "처음에는 단어가 접혀 있어야 함"
    for opened in (False, True):
        if opened:
            btn.click()
            assert btn.get_attribute("aria-expanded") == "true" and btn.inner_text().strip() == "단어 접기", "펼친 뒤의 단추"
        for ti, ps in enumerate(["verb", "noun", "adj"]):
            page.locator(".tab").nth(ti).click()
            mine = [s for s in sets if s["pos"] == ps]
            got = page.evaluate(read)
            assert [g["go"] for g in got] == ["set:" + s["id"] for s in mine], "세트 목록의 줄 " + ps
            nw = sum(len(l["cards"]) for s in mine for l in s["levels"])
            assert page.locator(".sl-n").inner_text().strip() == "세트 %d개 · 단어 %d개" % (len(mine), nw), "세트 수와 단어 수 " + ps
            assert page.locator("#nu-words-btn").get_attribute("aria-expanded") == ("true" if opened else "false"), "탭을 바꿔도 펼침 여부는 그대로"
            for s, g in zip(mine, got):
                n = sum(len(l["cards"]) for l in s["levels"])
                assert s["word"] in g["head"] and s["ko"] in g["head"] and "단어 %d개" % n in g["head"], "줄 내용 " + s["id"]
                assert not s.get("art") or s["art"] + " " in g["head"], "명사 세트는 관사와 함께 " + s["id"]
                assert g["shown"] == opened, "단어 펼침 " + s["id"]
                assert len(g["lv"]) == len(s["levels"]), "단계 줄 수 " + s["id"]
                for l, t in zip(s["levels"], g["lv"]):
                    assert t.startswith(l["code"]) and all(c["w"] in t for c in l["cards"]), "단계의 단어 %s %s" % (s["id"], l["code"])
            overflow(page, "%s 세트 목록%s 탭 %d" % (name, "(단어 펼침)" if opened else "", ti)); fixed_overlap(page, "%s 세트 목록" % name)
            snap(page, "%s-02-sets-%d%s" % (name, ti, "-open" if opened else ""))
    # 펼친 채로 새로 고쳐도 그대로(그 탭에서만 기억). localStorage 에는 쓰지 않는다 — 학습 포탈이 학습 기록처럼 서버로 보내기 때문
    page.reload(); page.wait_for_selector(".slist.open")
    assert page.evaluate("Object.keys(localStorage).filter(k => k.indexOf('words') >= 0).length") == 0, "펼침 여부를 localStorage 에 두면 안 됨"
    # 줄의 어디를 눌러도(단어가 있는 자리도) 그 세트로 간다
    last = [s for s in sets if s["pos"] == "adj"][0]
    page.locator(".sitem").first.locator(".swords").evaluate("e => e.scrollIntoView({ block: 'center' })")   # 작은 화면에서는 단어 자리의 가운데가 화면 밖일 수 있음
    box = page.locator(".sitem").first.locator(".swords").bounding_box()
    page.mouse.click(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
    page.wait_for_selector(".nu-lvs")
    assert page.evaluate("location.hash") == "#/" + last["id"], "단어 자리를 눌러 세트로"
    page.go_back(); page.wait_for_selector(".slist.open")
    btn.click()
    assert btn.get_attribute("aria-expanded") == "false" and btn.inner_text().strip() == "단어 펼치기", "접은 뒤의 단추"
    assert page.locator(".slist.open").count() == 0 and page.evaluate("sessionStorage.getItem('soda-nuance-words')") is None, "접으면 표시도 지움"
    page.locator(".tab").nth(0).click()


def back_button(page, st):
    """뒤로 가기: 결과 화면 → 세트 화면 → 세트 목록. 결과 화면의 주소가 세트 화면과 같아도 같은 화면이 두 번 나오지 않는다."""
    def hop(fn, sel, what):
        fn(); page.wait_for_selector(sel); page.wait_for_timeout(120)
        assert page.locator(sel).count() == 1, "뒤로 가기: " + what
    assert page.locator(".score").count() == 1, "뒤로 가기 점검은 결과 화면에서 시작"
    hop(page.go_back, ".nu-lvs", "결과 화면에서 세트 화면으로")
    assert page.evaluate("location.hash") == "#/" + st["id"] and page.locator(".nu-st").count() == 1, "세트 화면에 끝낸 단계 표시"
    hop(page.go_back, ".tablist", "세트 화면에서 세트 목록으로")
    hop(page.go_forward, ".nu-lvs", "앞으로: 세트 화면")
    page.go_forward(); page.wait_for_timeout(200)                    # 결과 화면이 있던 자리(주소는 세트 화면)
    assert page.locator(".nu-lvs").count() == 1 and page.locator(".score").count() == 0, "앞으로: 세트 화면 그대로"
    hop(page.go_back, ".tablist", "세트 화면에서 한 번에 세트 목록으로")
    assert page.evaluate("location.hash").startswith("#/sets/"), "세트 목록 주소"
    row = page.locator('.srow[data-go="set:%s"]' % st["id"])
    assert row.locator(".steps i.on").count() >= 1 and "완료 " in row.inner_text(), "세트 목록에 끝낸 단계 표시"
    row.click()
    page.wait_for_selector(".nu-lvs")
    page.locator(".nu-lv").nth(0).click()                            # 단계에 들어갔다가 뒤로 → 세트 화면
    page.wait_for_selector(".nu-card")
    hop(page.go_back, ".nu-lvs", "단계에서 세트 화면으로")


def resume_check(page, st, app_url):
    """풀던 단계: 새로 고쳐도, 뒤로 갔다 와도, 세트 화면에 나갔다 와도 풀던 곳에서 이어진다. 끝내면 적어 둔 것이 없어진다."""
    lv = st["levels"][1]
    slot = lambda: json.loads(page.evaluate("sessionStorage.getItem('soda-nuance-run')") or "null")
    opts = lambda: [o.locator("span[lang=de]").inner_text().strip() for o in page.locator(".opt").all()]
    nxt = lambda: page.locator(".nu-foot .btn.pri").click()
    def toast_on():
        page.wait_for_selector("#nu-toast:not([hidden])")
        assert "이어서" in page.locator("#nu-toast").inner_text(), "이어 푼다는 안내"
    page.goto(app_url + "#/" + st["id"]); page.reload(); page.wait_for_selector(".nu-lvs")
    page.locator(".nu-lv").nth(1).click()
    page.wait_for_selector(".nu-recap"); nxt()
    for _ in lv["cards"]:
        page.wait_for_selector(".nu-card"); nxt()
    qi = [i for i, q in enumerate(lv["qs"]) if q["type"] != "order"]
    assert qi[:2] == [0, 1], "이 점검은 B1 첫 두 문제가 고르기 문제라고 봄"
    page.wait_for_selector(".q-no"); answer(page, lv["qs"][0], True, "이어 풀기 1번"); nxt()
    page.wait_for_selector(".q-no"); answer(page, lv["qs"][1], False, "이어 풀기 2번")
    before = opts()
    page.reload(); page.wait_for_selector("#fb")                     # 답한 문제에서 새로 고침
    assert page.locator(".q-no").inner_text() == "2" and page.locator(".fb-res").inner_text().strip() == "맞았어요", "새로 고친 뒤 2번 문제의 판정"
    assert opts() == before, "선지 순서가 그대로"
    toast_on()
    nxt(); page.wait_for_selector(".q-no")
    assert page.locator(".q-no").inner_text() == "3" and page.locator("#fb").count() == 0
    page.reload(); page.wait_for_selector(".q-no")                   # 답하지 않은 문제에서 새로 고침
    assert page.locator(".q-no").inner_text() == "3" and page.locator("#fb").count() == 0 and page.locator(".nu-foot .btn.pri").is_disabled(), "3번 문제는 아직 안 푼 채로"
    page.go_back(); page.wait_for_selector(".nu-lvs")                # 뒤로(세트 화면) 갔다가 그 단계를 다시 누름
    page.locator(".nu-lv").nth(1).click(); page.wait_for_selector(".q-no")
    assert page.locator(".q-no").inner_text() == "3", "세트 화면에 나갔다 와도 3번부터"
    toast_on()
    for i in range(2, len(lv["qs"])):
        page.wait_for_selector(".q-no"); answer(page, lv["qs"][i], False, "이어 풀기 %d번" % (i + 1)); nxt()
    page.wait_for_selector("#rw-ta")
    page.locator("#rw-ta").type("Das ist nur ein Entwurf")           # 확인을 누르지 않은 글
    assert slot()["draft"]["0"] == "Das ist nur ein Entwurf", "쓰던 글을 적어 둠"
    page.reload(); page.wait_for_selector("#rw-ta")
    assert page.locator("#rw-ta").input_value() == "Das ist nur ein Entwurf" and page.locator("#fb").count() == 0, "새로 고친 뒤 쓰던 글"
    page.fill("#rw-ta", plain(lv["rws"][0]["model"])); nxt(); page.wait_for_selector("#fb")
    page.reload(); page.wait_for_selector("#fb")                     # 확인한 바꿔 쓰기에서 새로 고침
    assert page.locator("#rw-ta").input_value() == plain(lv["rws"][0]["model"]) and page.locator(".fb-res").inner_text().strip() == "목표 단어를 썼어요"
    nxt(); page.wait_for_selector("#rw-ta")
    page.fill("#rw-ta", plain(lv["rws"][1]["model"])); nxt(); page.wait_for_selector("#fb"); nxt()
    page.wait_for_selector(".score")
    assert page.locator(".score b").inner_text().strip() == "%d / %d" % (len(lv["qs"]) - 1, len(lv["qs"])), "이어 푼 뒤의 점수"
    assert slot() is None, "끝내면 적어 둔 것이 없어짐"
    rec = saved(page, st["id"])["b1"]
    assert rec["w"] == [0] and rec["rw"][0]["ok"] and rec["rw"][1]["ok"], "이어 푼 기록"
    page.locator(".nu-foot .btn.sec").click(); page.wait_for_selector(".nu-recap")   # 다시 풀기는 처음부터
    assert slot()["pos"] == 0 and slot()["q"] == {}, "다시 풀기는 처음부터"
    page.evaluate("sessionStorage.setItem('soda-nuance-run', JSON.stringify(Object.assign(JSON.parse(sessionStorage.getItem('soda-nuance-run')), {pos: 99, q: {0: {pick: 77, ok: true}, 1: 'x'}, perm: {0: [0, 0, 0]}, rw: {0: {done: true, text: 5}}})))")
    page.reload(); page.wait_for_selector(".nu-run")                 # 망가진 값은 버리고, 안 푼 첫 문제 앞에서 멈춤
    assert page.locator(".q-no").inner_text() == "1" and page.locator("#fb").count() == 0, "망가진 값으로는 건너뛰지 못함"
    page.evaluate("sessionStorage.setItem('soda-nuance-run', '{oops')")
    page.reload(); page.wait_for_selector(".nu-recap")                # 읽을 수 없는 값이면 처음부터
    page.locator(".nu-top .pill").click(); page.wait_for_selector(".nu-lvs")


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d%s" % (srv.server_port, PREFIX)
    app_url = base + "nuancentraining/"

    def route(r):
        u = r.request.url
        host = urlparse(u).hostname or ""
        if u.startswith(base) or u.startswith(base.replace(PREFIX, "/SODA-LERNPORTAL/")):
            return r.continue_()
        if host == SUBMIT_HOST:
            sent.append(json.loads(r.request.post_data or "{}"))
            return r.fulfill(status=200, content_type="application/json", body='{"ok":true}')
        if host in QUIET_HOSTS:
            return r.fulfill(status=200, content_type="application/javascript", body="")
        problems.append("예상하지 못한 바깥 요청: " + u[:120])
        return r.abort()

    views = [("phone", 390, 844), ("small", 320, 640), ("desk", 1280, 800)]
    if not quick:
        views += [("w360", 360, 780), ("w430", 430, 900)]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        for name, vw, vh in views:
            mobile = vw < 500
            ctx = browser.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=2 if mobile else 1,
                                      is_mobile=mobile, has_touch=mobile, locale="ko-KR", accept_downloads=True,
                                      **({"user_agent": ANDROID} if mobile else {}))
            ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=base.rstrip("/").rsplit("/", 1)[0])
            ctx.route("**/*", route)
            page = ctx.new_page()
            page.emulate_media(reduced_motion="reduce")
            page.on("console", lambda m: logs.append(m.type + ": " + m.text) if m.type in ("error", "warning") else None)
            page.on("pageerror", lambda e: problems.append("스크립트 오류: " + str(e)))
            page.goto(app_url)
            page.wait_for_selector(".cover")
            page.evaluate("document.fonts.ready")
            sets = page.evaluate("window.NU_SETS")
            st = sets[0]
            unknown = [x for x in ONLY if x not in [s0["id"] for s0 in sets]]
            assert not unknown, "NU_ONLY 에 없는 세트 id: %s" % unknown
            rest = [s0 for s0 in sets[1:] if not ONLY or s0["id"] in ONLY]
            every = [s0 for s0 in sets if not ONLY or s0["id"] in ONLY]
            assert page.evaluate("document.documentElement.getAttribute('data-theme')") == "dark", "처음은 다크 모드"
            assert page.evaluate("getComputedStyle(document.body).fontFamily").startswith('"Pretendard Variable"'), "글꼴"
            if mobile:
                page.wait_for_selector(".a2hs-btn:not([hidden])")
            assert page.locator("#soda-toc-btn").get_attribute("href") == "../#inhalt", "집 모양 단추는 목차로"
            overflow(page, name + " 표지"); fixed_overlap(page, name + " 표지")
            snap(page, name + "-01-cover", full=False)
            page.locator(".cta").click()
            page.wait_for_selector(".tablist")
            set_list(page, name, sets)
            page.locator(".srow").first.click()
            page.wait_for_selector(".nu-lvs")
            assert page.locator(".nu-lv.rev").is_disabled(), "끝낸 단계가 없으면 복습은 닫혀 있어야 함"
            assert page.locator(".nu-sub").count() == 0, "끝낸 단계가 없으면 기록 보내기 칸이 없음"
            overflow(page, name + " 세트 화면"); fixed_overlap(page, name + " 세트 화면")
            snap(page, name + "-03-set")
            if name == "phone":
                page.locator(".nu-lv").nth(0).click()
                run_stage(page, st, 0, shot="phone-a")
                fixed_overlap(page, "phone 결과")
                submit_from_result(page, st, "phone")
                page.reload()                                        # 결과 화면에서 새로 고치면 세트 화면
                page.wait_for_selector(".nu-lvs")
                assert page.locator(".nu-st").count() == 1 and page.locator(".nu-sub").count() == 1, "새로 고친 뒤 세트 화면"
                page.locator(".nu-lv").nth(1).click()
                run_stage(page, st, 1, wrong_q=(3, 4), wrong_rw=(0,), shot="phone-b1")
                page.locator(".nu-foot .btn.sec").click()            # 다시 풀기 → 되짚기부터
                page.wait_for_selector(".nu-recap")
                assert page.evaluate("location.hash") == "#/%s/b1" % st["id"], "다시 풀기: 주소가 그 단계로"
                page.locator(".nu-top .pill").click()
                page.wait_for_selector(".nu-lvs")
                assert page.locator(".nu-st").count() == 2, "끝낸 단계 표시"
                assert not page.locator(".nu-lv.rev").is_disabled(), "복습이 열려야 함"
                submit_from_set(page, st, "phone")
                page.reload(); page.wait_for_selector(".nu-lvs")
                page.locator(".nu-lv").nth(1).click()                # 옛 기록 표시를 지우려고 B1 을 같은 답으로 다시 품
                run_stage(page, st, 1, wrong_q=(3, 4), wrong_rw=(0,), check_layout=False)
                page.locator(".nu-foot .btn.pri").click()            # 다음 단계 B2
                run_stage(page, st, 2, wrong_q=(3,), shot="phone-b2")
                page.locator(".nu-foot .btn.pri").click()
                run_stage(page, st, 3, wrong_q=(0, 2), wrong_rw=(1,), shot="phone-c1")
                page.locator(".nu-foot .btn.pri").click()            # 세트로 돌아가기
                page.wait_for_selector(".nu-lvs")
                assert page.locator(".nu-st").count() == 4, "네 단계 모두 끝냄"
                rec = saved(page, st["id"])
                assert {"a", "b1", "b2", "c1"} <= set(rec.keys()), "기록 저장"
                assert rec["b1"]["w"] == [3, 4] and set(rec["b1"]["p"].keys()) == {"3", "4"} and rec["b1"]["g"] != "old", "틀린 문제와 고른 답 저장"
                assert "m" not in rec["b1"], "다시 푼 단계는 아직 보내지 않은 기록"
                snap(page, "phone-04-set-done")
                # 세트 복습: 틀렸던 다섯 문제가 모두 들어 있어야 한다
                page.locator(".nu-lv.rev").click()
                page.wait_for_selector(".q-no")
                wrong_qs = [st["levels"][1]["qs"][3], st["levels"][1]["qs"][4], st["levels"][2]["qs"][3], st["levels"][3]["qs"][0], st["levels"][3]["qs"][2]]
                seen = []
                for i in range(8):
                    page.wait_for_selector(".q-no")
                    assert page.locator(".q-no").inner_text() == str(i + 1)
                    q = find_q(page, st); seen.append(q)
                    overflow(page, "복습 문제 %d" % (i + 1))
                    answer(page, q, i == 0, "복습 %d" % (i + 1))
                    if i == 0: snap(page, "phone-05-review-q")
                    page.locator(".nu-foot .btn.pri").click()
                page.wait_for_selector(".score")
                assert page.locator(".score b").inner_text().strip() == "7 / 8", "복습 점수"
                assert all(any(w == s for s in seen) for w in wrong_qs), "틀렸던 문제가 복습에 먼저 나와야 함"
                assert page.locator(".nu-sub").count() == 0, "복습 결과에는 제출 칸이 없음"
                snap(page, "phone-06-review-result")
                page.locator(".nu-foot .btn.pri").click()
                page.wait_for_selector(".nu-lvs")
                assert page.locator(".nu-st").count() == 5, "복습 점수 표시"
                page.locator("#soda-theme-btn").click()
                assert page.evaluate("document.documentElement.getAttribute('data-theme')") == "light"
                snap(page, "phone-07-set-light")
                page.locator(".nu-lv").nth(2).click()
                page.wait_for_selector(".nu-recap")
                snap(page, "phone-08-recap-light")
                page.goto(app_url + "#/" + st["id"])
                page.reload()
                page.wait_for_selector(".nu-lvs")
                assert page.locator(".nu-st").count() == 5, "새로 고쳐도 기록 유지"
                assert page.evaluate("document.documentElement.getAttribute('data-theme')") == "light", "모드 저장"
                page.locator("#soda-theme-btn").click()
                # 목차: 칸이 있고, 누르면 앱이 열리고, 집 모양 단추로 목차에 돌아온다
                page.goto(base + "#inhalt")
                tile = page.locator('a.tile[href="nuancentraining/"]')
                page.wait_for_selector('a.tile[href="nuancentraining/"]', state="attached")
                assert tile.count() == 1 and "뉘앙스 훈련" in tile.inner_text() and "Nuancentraining" in tile.inner_text(), "목차 칸"
                tile.scroll_into_view_if_needed()
                snap(page, "phone-09-toc", full=False)
                tile.click()
                page.wait_for_selector(".cover")
                assert page.url.startswith(app_url), "목차 칸에서 앱으로"
                page.locator("#soda-toc-btn").click()
                page.wait_for_selector('a.tile[href="nuancentraining/"]', state="attached")
                assert page.url.startswith(base) and "nuancentraining" not in page.url, "집 모양 단추로 목차에"
                if not quick:
                    for si, s2 in enumerate(rest, 1):
                        page.goto(app_url + "#/" + s2["id"]); page.wait_for_selector(".nu-lvs")
                        for li in range(4):
                            goto_hash(page, "#/%s/%s" % (s2["id"], s2["levels"][li]["id"]))
                            shot = "phone-%s-a" % s2["id"] if li == 0 and si in (4, 8) else None
                            run_stage(page, s2, li, shot=shot)
                        page.locator(".nu-foot .btn.pri").click()    # 세트로 돌아가기
                        page.wait_for_selector(".nu-lvs")
                        overflow(page, s2["id"] + " 세트 화면")
                        if si in (4, 8): snap(page, "phone-%s-set" % s2["id"])
            else:
                li = 2 if name == "small" else 1
                page.locator(".nu-lv").nth(li).click()
                run_stage(page, st, li, wrong_q=(1,), shot=name + "-run")
                portal(page, "점검 학생")
                page.locator('.nu-sub [data-act="submit"]').click()
                page.wait_for_selector("#xp")
                overflow(page, name + " 제출 창")
                snap(page, name + "-submit-modal", full=False)
                page.locator('#xp [data-act="xpclose"]').click()
                back_button(page, st)
                if name == "small":
                    resume_check(page, st, app_url)
                if not quick and mobile:
                    for s2 in every:
                        page.goto(app_url + "#/" + s2["id"]); page.wait_for_selector(".nu-lvs")
                        for li2 in range(4):
                            goto_hash(page, "#/%s/%s" % (s2["id"], s2["levels"][li2]["id"]))
                            run_stage(page, s2, li2)
                        page.locator(".nu-foot .btn.pri").click()    # 세트로 돌아가기
                        page.wait_for_selector(".nu-lvs")
                        assert page.locator(".nu-sub").count() == 1, "끝낸 뒤 세트 화면에 기록 보내기 칸"
                        overflow(page, "%s %s 세트 화면(끝낸 뒤)" % (name, s2["id"]))
            ctx.close()
        browser.close()
    srv.shutdown()
    noise = ("Failed to load resource", "net::ERR")
    real = sorted(set(l for l in logs if not any(n in l for n in noise)))
    print("제출 요청(가짜 응답):", len(sent), "번")
    print("문제:", json.dumps(problems, ensure_ascii=False, indent=1) if problems else "없음")
    print("콘솔:", json.dumps(real, ensure_ascii=False, indent=1) if real else "없음")
    if problems or real:
        sys.exit(1)


if __name__ == "__main__":
    main()
