/* ===================== 그림 =====================
   작은 그림(뜻 갈래, 48×48)은 여기서 코드로 그립니다. 클래스에만 색을 걸어 두었고, 색은 style.css 의
   --g-… 변수가 정하므로 다크·라이트 모드에서 함께 바뀝니다.
   큰 그림(전철의 핵심 그림)은 img/k/ 의 그림 파일이고, 여기서는 그 위에 얹는 글자만 적습니다(160×100 좌표). */
const G=(()=>{
 const n=v=>Math.round(v*10)/10;
 const op=o=>o==null?"":` opacity="${o}"`;
 /* 사각형, 원, 점선 원(이전 자리), 선, 화살촉, 화살표 */
 const R=(x,y,w,h,c="o",r=4)=>`<rect class="g-${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
 const C=(x,y,r=6,c="d",o)=>`<circle class="g-${c}" cx="${x}" cy="${y}" r="${r}"${op(o)}/>`;
 const O=(x,y,r=6)=>`<circle class="g-g" cx="${x}" cy="${y}" r="${r}"/>`;
 const L=(x1,y1,x2,y2,c="l")=>`<line class="g-${c}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
 const H=(x,y,deg,c="a",s=1)=>`<path class="g-h${c}" d="M0 0L${-7.5*s} ${-3.8*s}L${-7.5*s} ${3.8*s}Z" transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)})"/>`;
 const A=(x1,y1,x2,y2,c="a",s=1)=>{const a=Math.atan2(y2-y1,x2-x1),k=5*s;
  return `<line class="g-${c}" x1="${x1}" y1="${y1}" x2="${n(x2-Math.cos(a)*k)}" y2="${n(y2-Math.sin(a)*k)}"/>`+H(x2,y2,a*180/Math.PI,c,s)};
 /* 굽은 화살표: 화살촉의 자리와 방향은 길 d 에서 계산합니다(손으로 적지 않습니다).
    pts — 길(절대 좌표 M L H V Q C A, 원호는 rx=ry)을 잘게 나눈 점들
    tip — 끝점, 화살촉 방향(화살촉 길이만큼 앞선 점에서 끝점으로), 길 전체 길이 */
 const pts=d=>{const t=d.match(/[MLHVQCA]|-?\d*\.?\d+/g),o=[];let i=0,x=0,y=0,c="";
  const f=()=>+t[i++],add=(fn,k=24)=>{for(let j=1;j<=k;j++)o.push(fn(j/k))};
  while(i<t.length){
   if(/[A-Z]/.test(t[i]))c=t[i++];
   if(c=="M"){x=f();y=f();o.push([x,y]);c="L"}
   else if(c=="L"){x=f();y=f();o.push([x,y])}
   else if(c=="H"){x=f();o.push([x,y])}
   else if(c=="V"){y=f();o.push([x,y])}
   else if(c=="Q"){const x0=x,y0=y,x1=f(),y1=f();x=f();y=f();const x2=x,y2=y;
    add(u=>{const v=1-u;return[v*v*x0+2*u*v*x1+u*u*x2,v*v*y0+2*u*v*y1+u*u*y2]})}
   else if(c=="C"){const x0=x,y0=y,x1=f(),y1=f(),x2=f(),y2=f();x=f();y=f();const x3=x,y3=y;
    add(u=>{const v=1-u;return[v*v*v*x0+3*v*v*u*x1+3*v*u*u*x2+u*u*u*x3,v*v*v*y0+3*v*v*u*y1+3*v*u*u*y2+u*u*u*y3]})}
   else if(c=="A"){const r=f();f();f();const la=f(),sw=f(),x0=x,y0=y;x=f();y=f();
    const dx=(x0-x)/2,dy=(y0-y)/2,dd=dx*dx+dy*dy,rr=Math.max(r,Math.sqrt(dd)),
     k=(la==sw?-1:1)*Math.sqrt(Math.max(0,rr*rr-dd)/dd),cx=(x0+x)/2+k*dy,cy=(y0+y)/2-k*dx,a0=Math.atan2(y0-cy,x0-cx);
    let da=Math.atan2(y-cy,x-cx)-a0;if(sw&&da<0)da+=2*Math.PI;if(!sw&&da>0)da-=2*Math.PI;
    add(u=>[cx+rr*Math.cos(a0+da*u),cy+rr*Math.sin(a0+da*u)],Math.max(8,Math.ceil(Math.abs(da)*rr)))}
   else break}
  return o};
 const tip=(d,h)=>{const p=pts(d),e=p[p.length-1];let len=0,j=p.length-2;
  for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
  while(j>0&&Math.hypot(e[0]-p[j][0],e[1]-p[j][1])<h)j--;
  return [e[0],e[1],Math.atan2(e[1]-p[j][1],e[0]-p[j][0])*180/Math.PI,len]};
 /* 선은 화살촉 안에서 끝나게 끝을 5s 만큼 가립니다(직선 화살표 A 와 같음) */
 const Q=(d,c="a",s=1)=>{const [x,y,deg,len]=tip(d,7.5*s);
  return `<path class="g-${c}" d="${d}" stroke-dasharray="${n(len-5*s)} ${n(len+9)}"/>`+H(x,y,deg,c,s)};
 const P=(d,c="l")=>`<path class="g-${c}" d="${d}"/>`;
 const T=(x,y,s,c="t",a="middle")=>`<text class="g-${c}" x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
 const rays=(x,y,r1,r2,k=8,c="l")=>{let s="";for(let i=0;i<k;i++){const a=i*2*Math.PI/k;s+=L(n(x+Math.cos(a)*r1),n(y+Math.sin(a)*r1),n(x+Math.cos(a)*r2),n(y+Math.sin(a)*r2),c)}return s};
 const man=(x,y,s=1,c="e")=>C(x,y,6*s,c)+`<path class="g-${c}" d="M${n(x-12*s)} ${n(y+30*s)} Q${x} ${n(y+2*s)} ${n(x+12*s)} ${n(y+30*s)}Z"/>`;
 const flag=(x,y,h=40,w=18)=>L(x,y,x,y+h,"k")+`<path class="g-f" d="M${x} ${y}L${x+w} ${n(y+w/3)}L${x} ${n(y+w*2/3)}Z"/>`;

 /* ---------- 작은 그림 (48×48) ---------- */
 const I={
 up:L(8,43,40,43,"k")+O(24,35,4.5)+A(24,29,24,15)+C(24,9,5),
 down:O(24,8,4.5)+A(24,14,24,29)+C(24,36,5)+L(8,44,40,44,"k"),
 in:R(18,9,24,30,"p")+O(7,24,4)+A(12,24,26,24)+C(32,24,5),
 out:R(6,9,24,30,"p")+O(16,24,4)+A(22,24,36,24)+C(42,24,4.5),
 away:L(5,35,19,35,"k")+O(12,27,4.5)+A(19,25,34,18)+C(40,15,4.5),
 toward:R(39,8,6,32,"o")+O(7,24,4)+A(12,24,25,24)+C(32.5,24,5.5),
 attach:R(35,8,8,32,"o")+C(28,24,6.5)+L(14,15,19,19)+L(12,24,18,24)+L(14,33,19,29),
 detach:R(5,8,8,32,"o")+O(19,24,5.5)+A(26,24,36,24)+C(42,24,4.5),
 ontop:R(9,28,30,13,"o")+C(24,21.5,6)+A(24,3,24,13),
 open:R(9,25,30,16,"p")+L(9,25,32,9,"k")+A(40,24,40,8),
 close:R(9,25,30,16,"p")+L(7,24,41,24,"k")+A(24,5,24,19),
 on:rays(24,21,13,18,8,"f2")+C(24,21,9,"f")+R(20,31,8,7,"o",2),
 off:C(24,21,9,"p")+R(20,31,8,7,"o",2),
 more:R(7,30,8,11,"o",2)+R(20,22,8,19,"o",2)+R(33,13,8,28,"o",2)+A(6,22,26,6),
 less:R(7,13,8,28,"o",2)+R(20,22,8,19,"o",2)+R(33,30,8,11,"o",2)+A(22,6,42,22),
 little:R(5,19,38,10,"p",5)+R(5,19,11,10,"d",5),
 empty:P("M13 9L17 40H31L35 9","k")+L(15,17,33,17,"g")+A(24,19,24,35),
 end:R(5,19,34,10,"d",5)+L(43,10,43,38,"k"),
 start:L(8,10,8,38,"k")+C(16,24,5)+A(23,24,42,24),
 again:C(24,24,3.5)+Q("M32.5 32.5A12 12 0 1 1 36 23"),
 onward:A(3,24,16,24,"m")+L(21,16,21,32,"k")+L(26,16,26,32,"k")+A(30,24,45,24),
 back:Q("M8 15H30A9 9 0 0 1 30 33H12"),
 copy:R(5,13,15,20,"o",3)+A(22,23,28,23)+R(29,13,15,20,"gb",3),
 check:C(20,20,10,"p")+L(27.5,27.5,39,39,"k3"),
 show:C(11,24,5.5)+L(19,20,29,14)+L(19,28,29,34)+C(37,12,3.5,"e")+C(40,24,3.5,"e")+C(37,36,3.5,"e"),
 front:O(8,32,4)+O(19,32,4)+O(30,32,4)+C(41,32,4.5)+Q("M8 23Q24 2 39 21"),
 before:L(3,32,45,32,"l")+L(33,22,33,42,"k")+C(13,32,4.5)+Q("M33 18Q23 6 14 22"),
 after:C(36,24,5,"e")+C(10,24,5)+A(17,24,28,24),
 exist:P("M24 43C14 30 11 24 11 19A13 13 0 0 1 37 19C37 24 34 30 24 43Z","o")+C(24,19,4.5),
 against:A(3,24,20,24)+L(24,10,24,38,"k3")+A(45,24,28,24,"w"),
 ok:P("M9 25L19 35L39 12","a4"),
 free:R(2,14,5,20,"o",2)+L(7,24,14,24,"k")+L(17,17,21,31,"w")+C(29,24,5)+A(35,24,46,24),
 gone:C(9,24,5.5)+C(22,24,4.5,"d",.55)+C(33,24,3.5,"d",.32)+C(42,24,2.5,"d",.16),
 behind:C(9,26,5.5)+A(19,26,44,26,"m"),
 gather:A(5,8,18,19)+A(43,8,30,19)+A(24,45,24,32)+C(24,24,4.5),
 collapse:R(9,21,30,6,"o",2)+A(24,3,24,17)+A(24,45,24,31),
 link:C(17,24,8.5,"lk")+C(31,24,8.5,"lk"),
 fix:R(3,8,6,32,"o")+L(9,24,32,24,"k")+L(32,17,32,31,"k3")+C(20,24,6),
 pass:R(15,7,18,15,"o")+C(6,35,4.5)+A(12,35,45,35),
 miss:C(31,20,11,"p")+C(31,20,4.5,"o")+A(3,42,45,37,"w"),
 here:man(37,12,.8)+A(3,26,24,26),
 there:man(9,12,.8)+A(20,27,31,27)+flag(35,12,27,10.5),
 origin:C(9,24,7,"f")+C(9,24,3,"d")+A(18,24,44,24),
 result:A(3,34,26,34)+flag(32,9,31,12),
 around:R(18,18,12,12,"o")+Q("M24 7A17 17 0 1 1 9.5 15")+C(24,7,0,"d"),
 over:R(17,27,14,14,"o")+Q("M5 31Q24 -4 42 28"),
 meet:C(6,24,4)+A(11,24,21,24)+C(42,24,4,"e")+A(37,24,27,24),
 take:P("M12 22V40H36V22","k")+A(24,3,24,29)+C(24,34,3.5),
 apart:P("M22 22L9 19L17 8Z","o")+P("M26 22L31 7L41 16Z","o")+P("M26 26L41 28L34 41Z","o")+P("M22 26L15 41L6 31Z","o"),
 mix:Q("M4 14C20 14 28 34 43 34")+Q("M4 34C20 34 28 14 43 14","w"),
 tag:P("M6 15H29L41 24L29 33H6Z","o")+C(31,24,2.2,"k0"),
 target:C(30,24,13,"p")+C(30,24,7.5,"o")+C(30,24,2.8)+A(1,24,25,24),
 add:R(6,14,19,20,"o")+L(36,17,36,31,"a4")+L(29,24,43,24,"a4"),
 self:C(24,33,5.5)+Q("M17 28C4 4 44 4 31 27"),
 remove:R(6,15,20,18,"gb")+L(31,24,43,24,"w4"),
 reveal:C(24,36,5,"f")+P("M11 24Q24 2 37 24Z","p")+A(43,30,43,10),
 know:P("M4 24Q24 4 44 24Q24 44 4 24Z","p")+C(24,24,7),
 idea:R(7,9,34,30,"p",5)+L(13,18,35,18,"k3")+L(13,26,35,26,"l")+L(13,32,27,32,"l"),
 change:R(5,15,16,16,"o")+A(24,23,31,23)+C(39,23,7),
 bad:C(24,24,15,"p")+L(16,16,32,32,"w4")+L(32,16,16,32,"w4"),
 wrong:L(4,36,44,36,"g")+C(7,36,4.5)+Q("M13 35Q27 34 36 14","w")+L(37,5,43,11,"w")+L(43,5,37,11,"w"),
 block:R(29,5,6,38,"o")+C(6,24,4.5)+A(12,24,27,24)+L(39,19,45,29,"w")+L(45,19,39,29,"w"),
 time:C(24,24,16,"p")+L(24,24,24,12,"k3")+L(24,24,33,29,"k3")+C(24,24,1.6,"k0"),
 dissolve:C(13,24,7.5,"o")+C(26,15,3.2,"o")+C(28,29,2.8,"o")+C(35,21,2.2,"o")+C(38,33,1.8,"o")+C(43,24,1.4,"o"),
 through:R(21,3,6,15,"o")+R(21,30,6,15,"o")+O(6,24,4)+A(11,24,36,24)+C(42,24,4.5),
 cut:R(3,17,18,14,"o")+R(27,17,18,14,"o")+L(24,6,24,42,"w"),
 everywhere:R(5,7,38,34,"p")+P("M10 14H38L10 24H38L10 34H38","a"),
 cross:L(24,5,24,43,"g")+C(6,24,4.5)+A(12,24,44,24),
 toomuch:L(5,17,43,17,"w")+R(17,6,14,36,"o",2)+T(40,13,"!","tw"),
 pounce:C(24,37,5.5,"e")+Q("M5 7Q27 5 25 27"),
 skip:C(24,36,5.5,"e")+Q("M4 36Q24 -6 43 33"),
 turn:A(7,17,41,17)+A(41,31,7,31,"w"),
 flip:R(13,30,22,7,"o",2)+Q("M9 25A15 15 0 0 1 39 25"),
 fall:L(3,42,45,42,"k")+R(13,10,8,32,"gb",2)+R(15,34,28,8,"o",2)+Q("M25 12Q38 14 38 28"),
 wear:man(24,12,.95)+`<path class="g-f" d="M14.5 21Q24 26.5 33.5 21L34.6 25Q24 31 13.4 25Z"/><path class="g-f" d="M27.5 27.6L31.6 26.6L33.4 37L29.4 38Z"/>`,
 bypass:R(19,19,10,14,"o")+C(4,30,3.5)+Q("M6 27C12 0 36 0 43 22"),
 under:L(4,20,44,20,"k")+O(24,9,4.5)+A(24,15,24,31)+C(24,38,5),
 support:L(8,10,40,10)+L(8,17,34,17)+P("M9 33q4-9 8 0t8 0t8 0","a")+L(6,39,42,39,"k3"),
 reflect:R(40,4,5,40,"o")+A(5,9,38,23)+A(38,25,6,39,"w"),
 full:R(13,13,22,26,"o",1)+P("M12 8V40H36V8","k3"),
 not:C(24,24,15,"p")+L(13,35,35,13,"w4"),
 strong:rays(24,24,13,20,10,"a")+C(24,24,10),
 main:C(24,24,10)+C(7,10,3.5,"e")+C(41,10,3.5,"e")+C(7,38,3.5,"e")+C(41,38,3.5,"e"),
 side:R(6,10,22,28,"o")+C(38,31,6,"e"),
 join:C(30,24,15,"p")+C(27,18,3.5,"e")+C(36,26,3.5,"e")+A(3,31,16,30)+C(23,30,3.8),
 together:C(9,18,5)+C(9,31,5,"e")+P("M17 12Q22 24.5 17 37","l")+A(22,24.5,45,24.5),
 give:C(7,26,5)+R(16,12,8,8,"f",2)+A(14,26,31,26)+C(40,26,5,"e"),
 pick:C(8,36,3.5,"o")+C(18,36,3.5,"o")+O(29,36,3.5)+C(40,36,3.5,"o")+A(29,30,29,20)+C(29,12,5.5),
 divide:R(4,9,40,30,"p")+L(17,9,17,39,"k")+L(31,9,31,39,"k")+C(10.5,24,3)+C(24,24,3,"e")+C(37.5,24,3),
 spread:C(24,24,4.5)+A(24,17,24,3)+A(24,31,24,45)+A(17,24,3,24)+A(31,24,45,24)
 };
 const ALIAS={arrive:"toward",visit:"pass",giveback:"back",decide:"fix",burst:"spread",lookaway:"away",take:"take",equip:"add",escape:"away",become:"change",repeat:"again"};
 const ico=k=>{const d=I[k]||I[ALIAS[k]];return d?`<svg class="gi" viewBox="0 0 48 48" aria-hidden="true">${d}</svg>`:""};
 const hasIco=k=>!!(I[k]||I[ALIAS[k]]);

 /* ---------- 큰 그림: 전철의 핵심 그림 ----------
    그림은 img/k/<열쇠>.webp 입니다(640×400, 흰 바탕. tools/praefixe_bilder.py kern 으로 넣습니다).
    색은 화면에서 바꿉니다: 라이트 모드는 흰 바탕을 그림 칸 색에 섞고, 다크 모드는 밝기를 뒤집습니다(style.css).
    그림에는 글자를 넣지 않습니다. 글자와 가름선은 아래 KT 에 160×100 좌표로 적어 그림 위에 얹습니다. */
 const KT={
 um:L(80,8,80,92,"l")+T(40,93,"바꿈 · 분리")+T(120,93,"둘러쌈 · 비분리"),
 un:T(40,93,"möglich")+T(120,93,"unmöglich"),
 her:T(111,86,"나"),
 hin:T(50,86,"나"),
 hinher:T(60,91,"herein","tb")+T(100,91,"hinaus","tb"),
 emp:T(80,93,"ent + f → empf…","tb"),
 wort:T(40,46,"teil","tb s")+T(103,47,"nehmen","tb s"),
 ur:T(35,75,"맨 처음")
 };
 const kfile=k=>"img/k/"+k.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").toLowerCase()+".webp";
 const pic=k=>`<span class="gp"><img src="${kfile(k)}" width="640" height="400" alt="" loading="lazy" decoding="async">${KT[k]?`<svg viewBox="0 0 160 100" aria-hidden="true">${KT[k]}</svg>`:""}</span>`;
 return {ico,pic,hasIco,kfile,labels:Object.keys(KT),icons:Object.keys(I),alias:ALIAS};
})();
