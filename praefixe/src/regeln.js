/* ===================== 기본 규칙 ===================== */
function regelnHTML(){
 /* 문장 도식: [글자, 종류, 아래 설명]  종류: vb 동사(분리), pr 전철, vi 비분리 동사, mo 조동사, "" 나머지 */
 const row=toks=>`<div class="sk" lang="de">`+toks.map(([w,c,n])=>`<span class="${c||""}">${esc(w)}${n?`<i lang="ko">${n}</i>`:""}</span>`).join("")+`</div>`;
 const sk=(cap,rows,tr)=>`<div class="skb"><div class="cap">${cap}</div>${(Array.isArray(rows[0][0])?rows:[rows]).map(row).join("")}<div class="tr">${tr}</div></div>`;
 const LEARN=t=>`<div class="wl"><b>이렇게 기억합니다</b>${t}</div>`;
 const v=(w,t,g)=>`<span class="v"><b lang="de">${mk(w,t)}</b><span>${g}</span></span>`;
 const go=(k,t)=>`<button type="button" class="plink" data-go="${k}">${t}</button>`;
 return `<h2>기본 규칙</h2>
<p class="lead">전철이 무엇인지, 언제 떨어지고 언제 붙어 있는지를 정리했습니다. 여기 있는 규칙 몇 가지만 알면 목록의 전철을 모두 같은 방법으로 읽을 수 있습니다.</p>

<div class="wsec"><h3>1. 전철이란</h3>
<p>전철(前綴)은 낱말 앞에 붙어 새 낱말을 만드는 조각입니다. 접두사와 같은 말이고, 독일어로는 <b lang="de">das Präfix</b> 또는 <b lang="de">die Vorsilbe</b>라고 합니다. 한국의 독일어 문법책은 동사 앞에 붙는 것을 흔히 전철이라고 부릅니다.</p>
<p>독일어는 기본 동사 하나에 전철을 바꿔 붙여 동사를 수십 개씩 만듭니다. stehen(서 있다) 하나에서 다음 동사들이 나옵니다.</p>
<div class="vc">${v("aufstehen","분리","일어나다")}${v("anstehen","분리","줄을 서다")}${v("feststehen","분리","확정되어 있다")}${v("verstehen","비분리","이해하다")}${v("bestehen","비분리","합격하다")}${v("entstehen","비분리","생겨나다")}</div>
<p>색이 들어간 부분이 전철이고, 밑줄 친 모음에 강세가 옵니다. 이 앱의 모든 동사에 같은 표시가 있습니다. <span class="pf sep">파란색</span>은 떨어지는 전철, <span class="pf ins">갈색</span>은 떨어지지 않는 전철입니다.</p>
${LEARN(`<ul><li>전철마다 <b>핵심 그림</b>이 하나 있습니다. auf는 ‘위로’, aus는 ‘밖으로’, ver는 ‘벗어남’입니다.</li><li>‘전철의 그림 + 기본 동사의 뜻’으로 처음 보는 동사의 뜻을 먼저 짐작하고, 예문으로 확인합니다.</li></ul>`)}</div>

<div class="wsec"><h3>2. 전철은 세 가지</h3>
<div class="k3">
<div class="k"><span class="pill ty-sep">분리</span><b>떨어지는 전철</b><div class="x">문장에서 떨어져 끝으로 갑니다. 강세가 전철에 있습니다. 혼자서도 낱말(전치사, 부사)인 것들입니다.</div><span class="w" lang="de">ab · an · auf · aus · bei · ein · mit · nach · vor · zu · los · weg · zurück …</span></div>
<div class="k"><span class="pill ty-ins">비분리</span><b>떨어지지 않는 전철</b><div class="x">어디서나 동사에 붙어 있습니다. 강세가 없습니다. 혼자서는 낱말이 아닙니다. 여덟 개뿐입니다.</div><span class="w" lang="de">be · emp · ent · er · ge · miss · ver · zer</span></div>
<div class="k"><span class="pill ty-dual">겸용</span><b>둘 다 되는 전철</b><div class="x">같은 전철이 뜻에 따라 떨어지기도 하고 붙어 있기도 합니다.</div><span class="w" lang="de">durch · über · um · unter · wieder · wider · voll · hinter</span></div>
</div>
${LEARN(`<ul><li><b>비분리전철 여덟 개만 외웁니다</b>: be-, emp-, ent-, er-, ge-, miss-, ver-, zer-.</li><li>이 여덟 개가 아니고 겸용 전철도 아니면 모두 떨어집니다.</li></ul>`)}</div>

<div class="wsec"><h3>3. 귀로 구별하기: 강세</h3>
<p>떨어지는지 아닌지는 소리로 알 수 있습니다. 힘주어 말하는 자리가 다릅니다.</p>
<div class="str">
<div class="c"><span class="pill ty-sep">분리</span><div class="wd a" lang="de"><em>AUF</em><small>stehen</small></div><p>전철을 힘주어 말합니다.<br>전철이 뜻이 뚜렷한 낱말이기 때문입니다.</p></div>
<div class="c"><span class="pill ty-ins">비분리</span><div class="wd b" lang="de"><small>ver</small><em>STEH</em><small>en</small></div><p>전철은 약하게 지나가고<br>줄기를 힘주어 말합니다.</p></div>
</div>
<p>새 동사를 외울 때는 소리 내어 강세와 함께 외웁니다. 그러면 떨어지는지 아닌지가 함께 기억됩니다. 사전은 떨어지는 자리를 <b lang="de">auf|stehen</b>이나 <b lang="de">auf·stehen</b>처럼 표시합니다.</p></div>

<div class="wsec"><h3>4. 문장에서 전철이 가는 자리</h3>
<p>분리동사는 문장에서 둘로 갈라져 문장을 앞뒤에서 감쌉니다. 동사는 제자리(둘째 자리)에, 전철은 문장 끝에 놓입니다.</p>
${sk("평서문",[["Ich"],["stehe","vb","둘째 자리"],["um sieben Uhr"],["auf.","pr","문장 끝"]],"저는 일곱 시에 일어나요.")}
${sk("과거(Präteritum)에서도 똑같이 떨어집니다",[["Ich"],["stand","vb","둘째 자리"],["um sieben Uhr"],["auf.","pr","문장 끝"]],"저는 일곱 시에 일어났습니다.")}
${sk("의문문과 명령문",[[["Wann"],["stehst","vb"],["du"],["auf?","pr"]],[["Steh","vb"],["bitte"],["auf!","pr"]]],"언제 일어나요? · 일어나세요!")}
${sk("nicht은 전철 바로 앞에 옵니다",[["Ich"],["stehe","vb"],["heute"],["nicht"],["auf.","pr"]],"저는 오늘 일어나지 않아요.")}
${sk("조동사와 함께: 전철과 줄기가 붙은 원형이 끝에 옵니다",[["Ich"],["muss","mo","조동사"],["früh"],["aufstehen.","pr","원형"]],"저는 일찍 일어나야 해요.")}
${sk("부문장: 동사가 끝으로 가서 전철과 다시 붙습니다",[["…, weil"],["ich"],["früh"],["aufstehe.","pr","붙여 씀"]],"…, 제가 일찍 일어나기 때문에")}
${sk("비분리동사는 어디서나 붙어 있습니다",[["Ich"],["verstehe","vi","둘째 자리"],["die Frage"],["nicht."]],"저는 그 질문을 이해하지 못해요.")}
${LEARN(`<ul><li>평서문·의문문·명령문에서 동사가 혼자 앞에 있으면 전철은 <b>문장의 맨 끝</b>입니다.</li><li>동사가 문장 끝에 오는 경우(조동사 뒤의 원형, 부문장)에는 <b>붙여 씁니다</b>.</li></ul>`)}</div>

<div class="wsec"><h3>5. 과거분사와 zu</h3>
<p>과거분사의 ge-와 부정사의 zu는 전철과 줄기 <b>사이</b>에 들어갑니다. 비분리전철은 틈을 주지 않으므로 ge-가 아예 붙지 않고, zu는 앞에 따로 씁니다.</p>
<div class="pair"><table class="tb st3"><tr><th></th><th>분리 · aufstehen</th><th>비분리 · verstehen</th></tr>
<tr><td class="ko">과거분사</td><td class="de" lang="de"><span class="pf sep">auf</span>·ge·standen</td><td class="de" lang="de"><span class="pf ins">ver</span>·standen</td></tr>
<tr><td class="ko">zu 부정사</td><td class="de" lang="de"><span class="pf sep">auf</span>·zu·stehen</td><td class="de" lang="de">zu <span class="pf ins">ver</span>stehen</td></tr>
<tr><td class="ko">현재완료</td><td class="de" lang="de">Ich bin aufgestanden.</td><td class="de" lang="de">Ich habe verstanden.</td></tr>
<tr><td class="ko">zu가 있는 문장</td><td class="de" lang="de">Es ist schwer, früh aufzustehen.</td><td class="de" lang="de">Es ist schwer, das zu verstehen.</td></tr></table></div>
<h4>ge-가 붙지 않는 동사 세 가지</h4>
<ul>
<li><b>비분리전철 동사</b>: besucht, erzählt, verstanden, gefallen</li>
<li><b>-ieren으로 끝나는 동사</b>: studiert, reserviert, telefoniert. 앞에 분리전철이 붙어도 같습니다: ausprobiert.</li>
<li><b>분리전철 + 비분리전철이 겹친 동사</b>: vorbereiten은 vor-가 떨어지지만 줄기 bereiten에 be-가 있습니다. Ich bereite mich vor. – vorbereitet – vorzubereiten. anerkennen, einbeziehen, abbestellen도 같습니다.</li>
</ul></div>

<div class="wsec"><h3>6. 겸용 전철: 떨어질 때와 붙어 있을 때</h3>
<p>durch, über, um, unter, wieder, wider, voll은 뜻에 따라 갈립니다. 큰 원칙은 이렇습니다. <b>눈에 보이는 움직임 그대로이면 떨어지고, 뜻이 다른 데로 옮겨 갔으면 붙어 있습니다.</b></p>
<div class="pair"><table class="tb st3"><tr><th>전철</th><th>분리</th><th>비분리</th></tr>
<tr><td class="de">${go("über","über-")}</td><td>넘쳐흐름, 건너감<br><span class="de" lang="de">${mk("überkochen","분리")}</span></td><td>넘겨줌, 지나침, 못 보고 넘김<br><span class="de" lang="de">${mk("übersetzen","비분리")}, ${mk("übersehen","비분리")}</span></td></tr>
<tr><td class="de">${go("unter","unter-")}</td><td>아래로 내려감<br><span class="de" lang="de">${mk("untergehen","분리")}</span></td><td>사이를 끊음, 아래에 적음<br><span class="de" lang="de">${mk("unterbrechen","비분리")}, ${mk("unterschreiben","비분리")}</span></td></tr>
<tr><td class="de">${go("durch","durch-")}</td><td>끝까지 지나감<br><span class="de" lang="de">${mk("durchlesen","분리")}</span></td><td>속을 구석구석 훑음<br><span class="de" lang="de">${mk("durchsuchen","비분리")}</span></td></tr>
<tr><td class="de">${go("um","um-")}</td><td>바꿈, 넘어뜨림<br><span class="de" lang="de">${mk("umziehen","분리")}, ${mk("umfallen","분리")}</span></td><td>둘러쌈, 돌아서 감<br><span class="de" lang="de">${mk("umarmen","비분리")}, ${mk("umfahren","비분리")}</span></td></tr>
<tr><td class="de">${go("wieder","wieder-")}</td><td>다시<br><span class="de" lang="de">${mk("wiedersehen","분리")}</span></td><td>되풀이 (이 동사 하나)<br><span class="de" lang="de">${mk("wiederholen","비분리")}</span></td></tr>
<tr><td class="de">${go("wider","wider-")}</td><td>되비침<br><span class="de" lang="de">${mk("widerspiegeln","분리")}</span></td><td>맞섬<br><span class="de" lang="de">${mk("widersprechen","비분리")}</span></td></tr>
<tr><td class="de">${go("voll","voll-")}</td><td>눈에 보이게 가득 채움<br><span class="de" lang="de">${mk("volltanken","분리")}</span></td><td>끝까지 이룸 (글말)<br><span class="de" lang="de">${mk("vollenden","비분리")}</span></td></tr></table></div>
<ul>
<li><b>um-은 뜻의 종류로 갈립니다.</b> 바꾸거나 넘어뜨리면 분리, 둘레를 돌거나 둘러싸면 비분리입니다.</li>
<li><b>${go("hinter","hinter-")}</b>는 문법책에서 겸용으로 나누지만 표준어에서는 붙어 있습니다: hinterlassen, hinterlegen.</li>
<li>분리인지 비분리인지 헷갈리면 과거분사를 떠올립니다. ge-가 들어가면 분리(umgezogen), 들어가지 않으면 비분리(umarmt)입니다.</li>
</ul>
<p>같은 낱말이 강세에 따라 다른 뜻이 되기도 합니다.</p>
<div class="dp"><b lang="de">umfahren</b>
<div class="h">${tyPill("분리")} <b lang="de">${mk("umfahren","분리")}</b><div class="de" lang="de">Er hat das Schild umgefahren.</div><div class="ko">그는 표지판을 들이받아 넘어뜨렸어요.</div></div>
<div class="h">${tyPill("비분리")} <b lang="de">${mk("umfahren","비분리")}</b><div class="de" lang="de">Er hat das Schild umfahren.</div><div class="ko">그는 표지판을 피해 돌아갔어요.</div></div></div>
<p>이런 짝은 「전철 비교」의 <button type="button" class="plink" data-tab="vergleich" data-pcat="겸용 전철의 두 얼굴">겸용 전철의 두 얼굴</button>에 모아 두었습니다.</p></div>

<div class="wsec"><h3>7. 전철이 바꾸는 세 가지</h3>
<h4>① 뜻</h4>
<p>kommen은 ‘오다’, bekommen은 ‘받다’입니다. 전철 하나로 다른 낱말이 됩니다.</p>
<h4>② 문장의 틀: 격과 전치사</h4>
<p>전철이 붙으면 함께 쓰는 격과 전치사가 달라지는 일이 많습니다. be-가 붙으면 전치사가 사라지고 4격 목적어가 옵니다.</p>
<div class="pair"><table class="tb p2"><tr><th>기본 동사</th><th>전철이 붙은 동사</th></tr>
<tr><td class="de" lang="de">auf die Frage antworten</td><td class="de" lang="de">die Frage beantworten</td></tr>
<tr><td class="de" lang="de">über das Problem sprechen</td><td class="de" lang="de">das Problem besprechen</td></tr>
<tr><td class="de" lang="de">in das Zimmer treten</td><td class="de" lang="de">das Zimmer betreten</td></tr>
<tr><td class="de" lang="de">Musik hören <span class="ko">(4격)</span></td><td class="de" lang="de">dem Lehrer zuhören <span class="ko">(3격)</span></td></tr>
<tr><td class="de" lang="de">jemandem folgen <span class="ko">(3격)</span></td><td class="de" lang="de">jemanden verfolgen <span class="ko">(4격)</span></td></tr></table></div>
<h4>③ haben과 sein</h4>
<p>현재완료를 haben으로 만드는지 sein으로 만드는지도 바뀔 수 있습니다. 정하는 것은 전철이 아니라 뜻입니다. 자리를 옮기거나 상태가 바뀌고 4격 목적어가 없으면 sein입니다.</p>
<div class="pair"><table class="tb p2"><tr><th>기본 동사</th><th>전철이 붙은 동사</th></tr>
<tr><td lang="de"><b>schlafen</b> – hat geschlafen</td><td lang="de"><b>einschlafen</b> – ist eingeschlafen <span class="ko">(상태가 바뀜)</span></td></tr>
<tr><td lang="de"><b>stehen</b> – hat gestanden</td><td lang="de"><b>aufstehen</b> – ist aufgestanden <span class="ko">(자세가 바뀜)</span></td></tr>
<tr><td lang="de"><b>kommen</b> – ist gekommen</td><td lang="de"><b>bekommen</b> – hat bekommen <span class="ko">(목적어가 있음)</span></td></tr>
<tr><td lang="de"><b>fahren</b> – ist gefahren</td><td lang="de"><b>erfahren</b> – hat erfahren <span class="ko">(목적어가 있음)</span></td></tr>
<tr><td lang="de"><b>fallen</b> – ist gefallen</td><td lang="de"><b>gefallen</b> – hat gefallen <span class="ko">(움직임이 아님)</span></td></tr></table></div></div>

<div class="wsec"><h3>8. 뜻이 보이는 동사와 통째로 외우는 동사</h3>
<p>전철의 그림이 늘 그대로 보이는 것은 아닙니다. 동사를 셋으로 나누어 생각합니다.</p>
<div class="k3">
<div class="k"><b>그림이 그대로 보이는 동사</b><div class="x">전철의 뜻과 동사의 뜻을 더하면 됩니다.</div><span class="w" lang="de">aufstehen · ausgehen · einsteigen · zurückkommen · wegwerfen</span></div>
<div class="k"><b>그림이 반쯤 보이는 동사</b><div class="x">설명을 들으면 이해가 되지만 혼자 짐작하기는 어렵습니다.</div><span class="w" lang="de">aufhören · anfangen · vorhaben · einfallen · entdecken</span></div>
<div class="k"><b>통째로 외우는 동사</b><div class="x">뜻이 굳어 전철을 떼어 생각할 수 없습니다. 예문과 함께 외웁니다.</div><span class="w" lang="de">verstehen · bekommen · gehören · gefallen · versprechen</span></div>
</div>
<p>분리전철은 그림이 보이는 동사가 많고, 비분리전철은 통째로 외우는 동사가 많습니다. 목록의 각 전철에서 「통째로 외우는 낱말」 갈래를 따로 두었습니다.</p></div>

<div class="wsec"><h3>9. 붙여 쓰기와 띄어 쓰기</h3>
<ul>
<li><b>붙여 씁니다</b>: 원형(aufstehen), 과거분사(aufgestanden), zu 부정사(aufzustehen), 부문장의 동사(…, dass ich aufstehe).</li>
<li><b>sein과는 늘 띄어 씁니다</b>: zurück sein, weg sein, los sein, da sein, vorbei sein, zu sein. <span lang="de">Die Tür ist zu.</span>(문이 닫혀 있어요)</li>
<li><b>부사로 쓰이면 띄어 씁니다</b>: zusammen singen(같이 노래하다), wieder gewinnen(또 이기다), weiter springen(더 멀리 뛰다). 동사와 한 뜻으로 굳었을 때만 붙입니다: zusammenfassen(요약하다), wiedersehen(다시 만나다), weitermachen(계속하다).</li>
</ul></div>

<div class="wsec"><h3>10. 왜 어떤 전철은 떨어질까</h3>
<p>분리전철은 원래 독립된 낱말이었습니다. <span lang="de">Ich stehe auf.</span>는 ‘나는 선다, 위로’라는 두 낱말이었고, 원형으로 쓸 때만 붙여 쓰게 되었습니다. 그래서 지금도 뜻이 뚜렷하고, 힘주어 말하고, 문장 안에서는 따로 섭니다.</p>
<p>비분리전철은 훨씬 오래전에 동사에 달라붙어 소리가 닳은 조각입니다. be-는 bei(곁에), ent-는 옛말 ant-(맞은편), er-는 옛말 ur-(안에서 밖으로)에서 왔지만 지금은 혼자 쓰이지 않습니다. 그래서 강세가 없고, 뜻이 흐려졌고, 동사에서 떨어지지 않습니다.</p>
${LEARN(`<ul><li>혼자서도 낱말이면(auf, mit, zurück) 떨어집니다.</li><li>혼자서는 낱말이 아니면(be-, ver-, zer-) 떨어지지 않습니다.</li></ul>`)}</div>

<div class="wsec"><h3>11. 공부하는 순서</h3>
<ol>
<li><b>비분리전철 여덟 개를 외웁니다.</b> be-, emp-, ent-, er-, ge-, miss-, ver-, zer-.</li>
<li><b>새 동사는 소리 내어, 과거분사와 함께 외웁니다.</b> aufstehen – ist aufgestanden, verstehen – hat verstanden.</li>
<li><b>전철의 핵심 그림으로 먼저 짐작합니다.</b> 그다음 예문으로 확인합니다. <button type="button" class="plink" data-tab="list">전철 목록</button>에서 전철마다 그림과 뜻 갈래를 볼 수 있습니다.</li>
<li><b>기본 동사 하나에 전철을 바꿔 붙여 묶어 봅니다.</b> <button type="button" class="plink" data-tab="familien">동사 가족</button>에서 machen, gehen, kommen 같은 동사의 가족을 볼 수 있습니다.</li>
<li><b>헷갈리는 동사는 나란히 놓고 봅니다.</b> <button type="button" class="plink" data-tab="vergleich">전철 비교</button>에 묶어 두었습니다.</li>
</ol></div>`;
}
