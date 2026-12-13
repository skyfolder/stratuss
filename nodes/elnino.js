/* 노드 모듈: 엘니뇨 (첫 번째 모듈 예시)
   메타데이터 + 화면(html, css) + mount(화면 연결) + snapshot(결과 기록) + report(보고서 문장)로 이루어집니다. */
(function(){
const {esc,clamp,reduce}=Lab.util;

/* ----- 단순 모형: 무역풍 U(m/s) <-> Niño3.4 편차 A(°C), 평형 상태만 표현 ----- */
const U0=6;
const AfromU=u=>u<=U0?clamp(0.55*(U0-u),0,3.2):clamp(-0.4*(u-U0),-2.5,0);
const UfromA=a=>a>=0?clamp(U0-a/0.55,0,12):clamp(U0-a/0.4,0,12);
const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const g=l=>Math.exp(-(((l-225)/38)**2));
const gw=l=>Math.exp(-(((l-140)/18)**2));
let K=0;{let s=0,n=0;for(let l=190;l<=240;l++){s+=g(l);n++}K=n/s}
const base=l=>29.6-6.4*sm(165,272,l);
const anom=(l,A)=>A*K*g(l)-0.25*A*gw(l);
const sst=(l,A)=>base(l)+anom(l,A);
const lonTxt=l=>{l=Math.round(l/5)*5;return l===180?'180°':l<180?`${l}°E`:`${360-l}°W`};
function klass(A){
  if(A>=2)return['슈퍼 엘니뇨','매우 강한 엘니뇨','#b3141c'];
  if(A>=1.5)return['강한 엘니뇨','','#d6301f'];
  if(A>=1)return['보통 엘니뇨','','#e8592f'];
  if(A>=0.5)return['약한 엘니뇨','','#ee8a3c'];
  if(A>-0.5)return['중립 (평상시)','','#4f6b80'];
  if(A>-1)return['약한 라니냐','','#4a90c9'];
  if(A>-1.5)return['보통 라니냐','','#2f6fb0'];
  return['강한 라니냐','','#1d4f91'];
}
const therm=A=>{const t=clamp(1-A/3,0.12,1.6);return[110+70*t,Math.max(25,110-70*t)]};
const riseLon=A=>clamp(135+28*A,118,212);
const korTrend=A=>A>=0.5?'기온 높고 강수 많은 경향':A<=-0.5?'기온 낮고 강수 적은 경향':'뚜렷한 경향 없음';

const mix=(c1,c2,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=p(c1),b=p(c2);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const SST=[[20,'#2b5fa8'],[24,'#6fb4d8'],[26.5,'#f3e7b3'],[28.5,'#f59a4a'],[30.5,'#cf2a1d']];
const sstCol=v=>{if(v<=SST[0][0])return SST[0][1];for(let i=1;i<SST.length;i++)if(v<=SST[i][0])return mix(SST[i-1][1],SST[i][1],(v-SST[i-1][0])/(SST[i][0]-SST[i-1][0]));return SST[SST.length-1][1]};
const anCol=a=>{const t=clamp(a/3,-1,1);return t<0?(t>-.5?mix('#f7f7f7','#92c5de',-t*2):mix('#92c5de','#2166ac',(-t-.5)*2)):(t<.5?mix('#f7f7f7','#f4a582',t*2):mix('#f4a582','#b2182b',(t-.5)*2))};

const HIST=[['1982-83 엘니뇨',2.1],['1988-89 라니냐',-1.8],['1997-98 엘니뇨',2.4],['2010-11 라니냐',-1.6],['2015-16 엘니뇨',2.6],['2023-24 엘니뇨',2.0],['2026 엘니뇨 (진행 중)',2.7]];
const PRE=[['평상시',0],['라니냐',-1.5],['엘니뇨',1.0],['슈퍼 엘니뇨',2.4]];

let U=U0,A=0,root=null,ctx=null,lastClass='',ro=null;
const q=s=>root.querySelector(s);

const HTML=`
<div class="nd-story" data-end="실험실에서 바다 만들어 보기 ↓" data-goto=".en-lab">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">🎄</span>
    <h4>크리스마스에 찾아오는 아이</h4>
    <p>남아메리카 페루의 바닷가 마을에는 멸치를 잡는 어부들이 많이 살아요. 그런데 몇 년에 한 번, 크리스마스 무렵이 되면 이상한 일이 생겼어요.</p>
    <p>늘 차갑던 바다가 따뜻해지고, 그물에 가득 걸리던 멸치가 사라진 거예요! 어부들은 이 따뜻한 바다를 스페인어로 ‘아기 예수(남자아이)’라는 뜻의 <b>엘니뇨</b>라고 불렀어요.</p>
    <p>그런데 이 바다는 페루만 바꾸는 게 아니었어요. 지구 반대편 한국의 겨울 날씨까지 흔들어요. 어떻게 그럴 수 있을까요?</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🛁</span>
    <h4>평소 태평양: 바람이 물을 미는 커다란 욕조</h4>
    <p>세숫대야에 물을 받고 한쪽에서 ‘후~’ 하고 불어 보세요. 물이 반대쪽으로 밀려가서 살짝 쌓여요.</p>
    <p>태평양에서도 똑같은 일이 일어나요. 적도 근처에는 1년 내내 동쪽에서 서쪽으로 <b>무역풍</b>이 불어요. 이 바람이 햇빛에 데워진 따뜻한 바닷물을 서쪽 인도네시아 쪽으로 밀어서, 아주 따뜻한 물웅덩이를 만들어요.</p>
    <p>반대로 동쪽 페루 앞바다는 따뜻한 물이 밀려간 빈자리를 깊은 곳의 차가운 물이 올라와 채워요. 이것을 <b>용승</b>이라고 해요. 깊은 물에는 영양분이 많아서 멸치가 아주 많이 살아요.</p>
    <p class="try">💨 <b>집에서 해 보기</b> 세숫대야 물 위에 작은 종잇조각을 띄우고 빨대로 한쪽에서 불어 보세요. 종잇조각은 어디로 모이나요?</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">☁️</span>
    <h4>따뜻한 바다 위에는 비구름이 생겨요</h4>
    <p>따뜻한 서쪽 바다 위에서는 공기가 데워져 하늘로 올라가요. 올라간 공기가 식으면 커다란 비구름이 생겨서 인도네시아에는 비가 아주 많이 와요.</p>
    <p>하늘 높이 올라간 공기는 동쪽으로 흘러가 차가운 페루 앞바다 위에서 내려오고, 다시 무역풍이 되어 서쪽으로 돌아와요. 동서로 도는 이 거대한 공기 바퀴를 <b>워커 순환</b>이라고 불러요.</p>
    <details class="think"><summary>🤔 인도네시아는 비가 많은데, 페루 바닷가에는 왜 사막이 있을까?</summary>페루 앞바다 위에서는 공기가 내려오고 바다도 차가워서 비구름이 잘 생기지 않아요. 그래서 바닷가인데도 비가 거의 안 오는 사막이 있어요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🔥</span>
    <h4>바람이 지치면? 엘니뇨가 와요!</h4>
    <p>세숫대야에 불던 바람을 멈추면, 한쪽에 쌓였던 물이 반대쪽으로 출렁 되돌아와요.</p>
    <p>몇 년에 한 번 무역풍이 약해지면 태평양에서도 그런 일이 생겨요. 서쪽에 쌓였던 따뜻한 물이 동쪽으로 퍼지고, 페루 앞바다의 용승도 약해져서 동쪽 바다가 따뜻해져요. 비구름도 따뜻한 물을 따라 동쪽으로 이사 가요. 이것이 엘니뇨예요.</p>
    <p>반대로 무역풍이 평소보다 더 세지면 동쪽 바다가 더 차가워져요. 이것은 ‘여자아이’라는 뜻의 <b>라니냐</b>예요.</p>
    <details class="think"><summary>🤔 바람과 바다는 서로 짝꿍이에요. 어떻게 서로 밀어 줄까?</summary>무역풍이 약해지면 동쪽 바다가 따뜻해져요. 동쪽 바다가 따뜻해지면 동쪽과 서쪽의 차이가 줄어서 무역풍이 또 약해져요. 이렇게 서로 밀어 주기 때문에 작은 변화가 커다란 엘니뇨로 자라요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🌡️</span>
    <h4>얼마나 따뜻해야 엘니뇨일까?</h4>
    <p>과학자들은 태평양 한가운데의 감시 구역, <b>Niño3.4 구역</b>의 바다 온도를 날마다 재요. 3개월 평균이 평소보다 <b>0.5°C 이상</b> 높은 상태가 여러 달 이어지면 엘니뇨라고 해요. 2.0°C를 넘으면 아주 강한 엘니뇨, 흔히 ‘슈퍼 엘니뇨’라고 불러요.</p>
    <p>0.5°C면 별것 아닌 것 같나요? 하지만 태평양은 지구에서 가장 큰 바다예요. 그 넓은 바다가 통째로 데워지려면 어마어마한 열이 필요해요.</p>
    <p class="try">📰 <b>지금 이 순간의 뉴스</b> 2026년 10월, 감시 구역 바다가 평소보다 <b>2.6°C</b>나 높아서, 같은 시기로는 1950년 이후 가장 뜨거웠어요(기상청 발표).</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">⛄</span>
    <h4>그럼 우리나라 겨울은 어떻게 될까?</h4>
    <p>엘니뇨가 오면 우리나라 남쪽에서 따뜻하고 축축한 바람이 자주 불어와요. 그래서 겨울이 포근하고 비나 눈이 많이 오는 <b>경향</b>이 있어요.</p>
    <p>하지만 ‘무조건’은 아니에요! 북극의 찬 공기가 내려오면 엘니뇨 해에도 꽁꽁 추운 한파가 와요. 날씨는 여러 가지 원인이 함께 만들기 때문이에요.</p>
    <p>이제 실험실에서 무역풍을 직접 조절해서 엘니뇨와 라니냐를 만들어 볼까요?</p>
  </div>
</div>
<div class="en-lab">
  <div class="en-ctl">
    <h3>실험실 조종판</h3>
    <div class="en-k"><label for="en-wind">무역풍 세기 (동풍)</label><span id="en-windV"></span></div>
    <input type="range" id="en-wind" min="0" max="12" step="0.1" value="6">
    <div class="en-num"><label for="en-windN">직접 입력</label><input type="number" id="en-windN" min="0" max="12" step="0.1" value="6">m/s</div>
    <div class="en-k"><label for="en-nino">감시 구역 바다가 평소보다 몇 도? (Niño3.4)</label><span id="en-ninoV"></span></div>
    <input type="range" id="en-nino" min="-2.5" max="3.2" step="0.1" value="0">
    <div class="en-num"><label for="en-ninoN">직접 입력</label><input type="number" id="en-ninoN" min="-2.5" max="3.2" step="0.1" value="0">°C</div>
    <p class="note">두 값은 서로 연결돼 있어요. 바람을 바꾸면 바다가, 바다를 바꾸면 바람이 따라 바뀌어요.</p>
    <div class="en-presets">${PRE.map(([l,v])=>`<button type="button" class="btn alt" data-a="${v}">${l}</button>`).join('')}</div>
    <div class="en-verdict" id="en-verdict"><div class="en-l2">판정</div><div class="en-big" id="en-vBig"></div><div class="en-idx" id="en-vIdx"></div></div>
    <dl class="en-facts" id="en-facts"></dl>
  </div>
  <div class="en-fig">
    <div><h3>적도 태평양 단면: 워커 순환과 바다 속</h3>
      <svg id="en-xs" height="330" role="img" aria-label="적도 태평양 동서 단면도"></svg>
      <p class="en-cap" id="en-xsCap"></p></div>
    <div><h3>열대 태평양 해수면 온도 편차 지도</h3>
      <svg id="en-map" height="200" role="img" aria-label="열대 태평양 해수면 온도 편차 모식 지도"></svg>
      <div class="en-scale"><span>−3°C 차가움</span><i></i><span>+3°C 따뜻함</span></div>
      <p class="note">모식도예요. 해안선과 온도 분포를 단순하게 그렸어요.</p></div>
    <div><h3>그럼 한국의 겨울은?</h3><div class="en-kor" id="en-kor"></div><p class="en-cap" id="en-korCap"></p></div>
  </div>
</div>
<div class="sec en-body">
  <h3>한눈에 정리: 바람이 바다를 밀고, 바다가 바람을 바꿔요</h3>
  <div class="en-steps">
    <div><b>평소</b>무역풍이 따뜻한 물을 서쪽으로 밀어요. 서쪽은 따뜻하고 비가 많고, 동쪽은 차가워요.</div>
    <div><b>무역풍이 약해지면</b>쌓여 있던 따뜻한 물이 동쪽으로 되돌아오고, 차가운 물의 용승이 약해져요.</div>
    <div><b>엘니뇨</b>동쪽 바다가 따뜻해지고 비구름이 동쪽으로 옮겨 가요. 세계 날씨가 함께 흔들려요.</div>
  </div>
  <p>바람이 바다를 밀고, 바다가 다시 바람을 바꿔요. 이렇게 바다와 하늘이 함께 움직이기 때문에 태평양 한가운데의 변화가 지구 반대편 날씨까지 흔들어요.</p>
  <details class="en-deep" id="en-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p><b>수온약층</b>은 위쪽 따뜻한 물과 아래쪽 차가운 물 사이에서 온도가 급하게 바뀌는 층이에요. 평소에는 서쪽에서 깊고(약 150~200 m) 동쪽에서 얕아(약 50 m) 비스듬히 기울어 있어요. 그래서 동쪽에서는 바람이 조금만 불어도 차가운 물이 쉽게 올라와요. 엘니뇨 때는 이 기울기가 평평해져요.</p>
    <p><b>되먹임(비에르크네스 되먹임)</b>: 무역풍이 약해짐 → 동쪽 바다가 따뜻해짐 → 동서 기압 차이가 줄어듦 → 무역풍이 더 약해짐. 이렇게 바다와 대기가 서로를 밀어 주기 때문에 작은 변화가 커다란 엘니뇨로 자라요. 이 실험실은 이 연결을 ‘자리 잡은 상태’로만 보여 주는 단순 모형이에요. 실제 바다는 바람이 바뀌고 몇 주에서 몇 달 뒤에 반응해요(바다 속을 동쪽으로 달리는 켈빈파).</p>
    <p><b>생각해 볼 점</b>: 지구온난화로 바다 전체가 따뜻해지면 ‘평년보다 높다’는 기준도 흔들려요. 그래서 미국 해양대기청(NOAA)은 열대 바다 전체 평균을 뺀 <b>상대 지수(RONI)</b>도 함께 발표해요. 같은 바다라도 어떤 지수로 보느냐에 따라 숫자가 달라질 수 있어요.</p>
  </details>
</div>
<div class="sec">
  <h3>역대 기록과 비교해 보기</h3>
  <p class="note" style="margin-bottom:6px">줄을 누르면 그해의 바다가 실험실에 불러와져요.</p>
  <div class="en-hist" id="en-hist">${HIST.map(([n,v])=>{const z=48,sc=48/2.8,left=v>=0?z:z+v*sc,wd=Math.abs(v)*sc;return`<button type="button" class="en-r" data-a="${v}"><span>${n}</span><span class="en-t"><span class="en-b" style="left:${left}%;width:${wd}%;background:${klass(v)[2]}"></span></span><span class="en-v">${v>0?'+':''}${v.toFixed(1)}</span></button>`}).join('')}</div>
  <p class="note">자료: 미국 해양대기청 기후예측센터 ONI(Niño3.4 3개월 평균 편차) 최고·최저값. 2026년 값은 9~11월 평균 잠정치로 바뀔 수 있어요.</p>
</div>`;

function drawAll(){const x=root&&root.isConnected&&q('#en-xs');if(!x||!x.clientWidth)return;drawPanel();drawXS();drawMap();drawKor()}
function drawPanel(){
  const [nm,sub,col]=klass(A),th=therm(A);
  q('#en-verdict').style.background=col;
  q('#en-vBig').textContent=nm;
  q('#en-vIdx').textContent=`Niño3.4 ${A>0?'+':''}${A.toFixed(1)}°C${sub?' · '+sub:''}`;
  q('#en-windV').textContent=`${U.toFixed(1)} m/s`;
  q('#en-ninoV').textContent=`${A>0?'+':''}${A.toFixed(1)}°C`;
  q('#en-facts').innerHTML=facts().map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
}
function facts(){const th=therm(A);return[
  ['무역풍',`${U.toFixed(1)} m/s (평년의 ${Math.round(U/U0*100)}%)`],
  ['서쪽 바다',`${sst(140,A).toFixed(1)}°C`],
  ['동쪽 바다',`${sst(265,A).toFixed(1)}°C`],
  ['수온약층 깊이',`서 ${Math.round(th[0])} m · 동 ${Math.round(th[1])} m`],
  ['비구름 중심',`${lonTxt(riseLon(A))} 부근`]]}

function drawXS(){
  const svg=q('#en-xs'),w=svg.clientWidth||640,H=330,SY=170,dz=.6;
  const L0=110,L1=285,X=l=>(l-L0)/(L1-L0)*w;
  const [dW,dE]=therm(A),D=l=>dW+(dE-dW)*clamp((l-122)/(278-122),0,1);
  const st=U/U0,rise=riseLon(A),sink=Math.max(rise+55,258);
  let stops='';for(let l=122;l<=278;l+=8)stops+=`<stop offset="${((l-122)/156).toFixed(3)}" stop-color="${sstCol(sst(l,A))}"/>`;
  let warm=`M${X(122)} ${SY}`;for(let l=122;l<=278;l+=4)warm+=` L${X(l)} ${SY}`;for(let l=278;l>=122;l-=4)warm+=` L${X(l)} ${SY+D(l)*dz}`;warm+='Z';
  let tl='';for(let l=122;l<=278;l+=4)tl+=(tl?' L':'M')+X(l)+' '+(SY+D(l)*dz);
  const r=X(rise),s=X(sink),top=40,bot=140,rr=26;
  const loop=`M${r} ${bot-rr} L${r} ${top+rr} Q${r} ${top} ${r+rr} ${top} L${s-rr} ${top} Q${s} ${top} ${s} ${top+rr} L${s} ${bot-rr} Q${s} ${bot} ${s-rr} ${bot} L${r+rr} ${bot} Q${r} ${bot} ${r} ${bot-rr}`;
  const dur=clamp(3.2/Math.max(st,.05),1.1,14).toFixed(2);
  const stalled=U<0.8;
  const lw=1.5+2.5*clamp(st,0,1.6),op=stalled?.35:.45+.4*clamp(st,0,1);
  const rev=A>=1.2;
  const w0=X(124),revLoop=`M${r} ${bot-rr} L${r} ${top+rr} Q${r} ${top} ${r-rr} ${top} L${w0+rr} ${top} Q${w0} ${top} ${w0} ${top+rr} L${w0} ${bot-rr} Q${w0} ${bot} ${w0+rr} ${bot} L${r-rr} ${bot} Q${r} ${bot} ${r} ${bot-rr}`;
  const cloud=(cx,k)=>`<g opacity=".95"><ellipse cx="${cx-18*k}" cy="32" rx="${22*k}" ry="${15*k}" fill="#fff" stroke="#9fb3c4"/><ellipse cx="${cx+14*k}" cy="30" rx="${24*k}" ry="${17*k}" fill="#fff" stroke="#9fb3c4"/><ellipse cx="${cx}" cy="22" rx="${22*k}" ry="${16*k}" fill="#fff" stroke="#9fb3c4"/>${[-16,-4,8,20].map(d=>`<line x1="${cx+d*k}" y1="46" x2="${cx+d*k-5}" y2="62" stroke="#3f8fc9" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g>`;
  const ck=clamp(.75+.12*(sst(rise,A)-28.5),.6,1.15);
  let trade='';if(U>0.3){const len=clamp(U*5,6,60);for(const l of [175,205,235]){const x=X(l);trade+=`<line x1="${x}" y1="156" x2="${x-len}" y2="156" stroke="#1e293b" stroke-width="3" marker-end="url(#en-ah)"/>`}}
  const up=clamp((U-1)/6,0,1.2)*clamp((90-dE)/50,.2,1);
  let ups='';if(up>.05){for(const l of [262,268,274]){const x=X(l),y0=SY+dE*dz+34;ups+=`<path d="M${x} ${y0} C${x-8} ${y0-20},${x+8} ${SY+20},${x} ${SY+6}" fill="none" stroke="#bfe6ff" stroke-width="3" opacity="${clamp(up,0,1)}" marker-end="url(#en-ahw)"/>`}}
  const n34a=X(190),n34b=X(240),midTl=SY+D(200)*dz;
  svg.innerHTML=`<defs>
    <linearGradient id="en-sg" x1="0" x2="1">${stops}</linearGradient>
    <linearGradient id="en-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3f1fb"/><stop offset="1" stop-color="#f7fbfe"/></linearGradient>
    <marker id="en-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker>
    <marker id="en-ahb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1f78b4"/></marker>
    <marker id="en-ahw" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#bfe6ff"/></marker>
  </defs>
  <rect width="${w}" height="${SY}" fill="url(#en-sk)"/>
  <rect y="${SY}" width="${w}" height="${H-SY}" fill="#173a63"/>
  <path d="${warm}" fill="url(#en-sg)"/>
  <path d="${tl}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 5" opacity=".9"/>
  <text x="${X(200)}" y="${midTl+18}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">수온약층 (따뜻한 물과 찬물의 경계)</text>
  <text x="${X(200)}" y="${H-12}" text-anchor="middle" font-size="12" fill="#cfe3f5">깊은 곳의 차가운 물</text>
  ${ups}
  ${up>.05?`<text x="${X(268)}" y="${Math.min(H-30,SY+dE*dz+52)}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">용승${up<.35?' (약함)':''}</text>`:`<text x="${X(266)}" y="${SY+dE*dz+30}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">용승 멈춤</text>`}
  <rect x="0" y="${SY-6}" width="${X(121)}" height="${H-SY+6}" fill="#7c6f52"/>
  <rect x="${X(279)}" y="${SY-14}" width="${w-X(279)}" height="${H-SY+14}" fill="#7c6f52"/>
  <text x="4" y="${SY-12}" font-size="12" font-weight="700" fill="#1e293b">인도네시아</text>
  <text x="${w-4}" y="${SY-20}" text-anchor="end" font-size="12" font-weight="700" fill="#1e293b">페루</text>
  <line x1="${X(180)}" y1="${SY-22}" x2="${X(180)}" y2="${SY}" stroke="#53687a" stroke-dasharray="3 3"/>
  <text x="${X(180)}" y="${SY-25}" text-anchor="middle" font-size="11" fill="#53687a">180°</text>
  <path d="M${n34a} ${SY+7} V${SY+13} H${n34b} V${SY+7}" fill="none" stroke="#fff" stroke-width="2"/>
  <text x="${(n34a+n34b)/2}" y="${SY+29}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" stroke="#1e293b" stroke-width="3" paint-order="stroke">Niño3.4 감시구역 ${sst(215,A).toFixed(1)}°C</text>
  <text x="${X(128)}" y="${SY+46}" font-size="12" font-weight="700" fill="#fff" stroke="#1e293b" stroke-width="3" paint-order="stroke">${sst(140,A).toFixed(1)}°C</text>
  ${rev?`<path d="${revLoop}" fill="none" stroke="#e26d2c" stroke-width="${1.5+A}" stroke-dasharray="8 12" opacity=".75" class="${reduce?'':'flow'}" style="animation-duration:${(4/Math.max(A,1)).toFixed(2)}s"/><text x="${w0+6}" y="${bot-8}" font-size="12" font-weight="700" fill="#c2410c">공기가 내려와 건조 · 가뭄 위험</text>`:''}
  <path d="${loop}" fill="none" stroke="#1f78b4" stroke-width="${lw}" stroke-dasharray="${stalled?'3 9':'8 12'}" opacity="${op}" class="${reduce||stalled?'':'flow'}" style="animation-duration:${dur}s"/>
  <path d="M${r} ${bot-rr} L${r} ${top+rr}" fill="none" stroke="#1f78b4" stroke-width="${lw}" opacity="${op}" marker-end="url(#en-ahb)"/>
  <path d="M${s} ${top+rr} L${s} ${bot-rr}" fill="none" stroke="#1f78b4" stroke-width="${lw}" opacity="${op}" marker-end="url(#en-ahb)"/>
  ${cloud(r,ck)}
  <text x="${clamp(s,70,w-70)}" y="${top-14}" text-anchor="middle" font-size="12" font-weight="700" fill="#53687a">공기가 내려옴 · 맑고 건조</text>
  <text x="${(r+s)/2}" y="${top+16}" text-anchor="middle" font-size="12" font-weight="700" fill="#1f78b4">${stalled?'워커 순환이 거의 멈췄어요':'워커 순환'}</text>
  ${trade}
  <text x="${X(205)}" y="${SY-2}" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">${U>0.3?`← 무역풍 ${U.toFixed(1)} m/s`:'무역풍 거의 없음'}</text>`;
  const [nm]=klass(A);
  q('#en-xsCap').innerHTML=A>=0.5?`<strong>${nm}</strong>: 무역풍이 약해져 따뜻한 물이 동쪽으로 퍼지고 수온약층이 평평해졌어요. 비구름이 ${lonTxt(rise)} 쪽으로 옮겨 가${rev?'고, 인도네시아·호주 쪽은 공기가 내려와 가물어요':'요'}.`
    :A<=-0.5?`<strong>${nm}</strong>: 무역풍이 세져 따뜻한 물이 서쪽에 더 쌓이고, 동쪽은 용승이 강해져 더 차가워졌어요. 수온약층 기울기도 더 가팔라졌어요.`
    :`<strong>평상시</strong>: 무역풍이 따뜻한 물을 서쪽으로 밀어 웜풀을 만들고, 페루 앞바다는 용승으로 차가워요. 화살표 방향을 따라 워커 순환을 읽어 보세요.`;
}

function drawMap(){
  const svg=q('#en-map'),w=svg.clientWidth||640,H=200;
  const L0=110,L1=285,X=l=>(l-L0)/(L1-L0)*w,Y=la=>(20-la)/40*H;
  let s='';const dl=5,da=2.5;
  for(let l=L0;l<L1;l+=dl)for(let la=-20;la<20;la+=da){
    const lc=l+dl/2,ac=la+da/2;
    const a=anom(lc,A)*Math.exp(-((ac/9)**2))+(lc>255?A*0.35*K*g(lc)*Math.exp(-(((ac+4)/7)**2)):0);
    s+=`<rect x="${X(l).toFixed(1)}" y="${Y(la+da).toFixed(1)}" width="${(X(l+dl)-X(l)+.6).toFixed(1)}" height="${(Y(la)-Y(la+da)+.6).toFixed(1)}" fill="${anCol(a)}"/>`;
  }
  const poly=pts=>`<polygon points="${pts.map(([l,a])=>X(l).toFixed(1)+','+Y(a).toFixed(1)).join(' ')}" fill="#a99f86" stroke="#7c6f52"/>`;
  s+=poly([[285,-20],[289,-20],[289,20],[255,20],[262,17],[268,14],[274,10],[279,8],[282,4],[280,-1],[279,-6],[283,-14]]);
  s+=poly([[113,-20],[118,-14],[130,-12],[136,-12],[142,-10.5],[146,-15],[148,-20]]);
  s+=poly([[110,-6],[118,-8],[124,-8.5],[116,-9]])+poly([[110,2],[115,5],[119,1],[117,-3],[110,-2]])+poly([[120,6],[123,13],[125,18],[121,17],[119,10]])+poly([[132,-1],[141,-3],[150,-6],[147,-9],[138,-8],[134,-4]]);
  s+=`<line x1="0" y1="${Y(0)}" x2="${w}" y2="${Y(0)}" stroke="#555" stroke-dasharray="2 4" opacity=".6"/><text x="4" y="${Y(0)-4}" font-size="11" fill="#333">적도</text>`;
  s+=`<rect x="${X(190)}" y="${Y(5)}" width="${X(240)-X(190)}" height="${Y(-5)-Y(5)}" fill="none" stroke="#111" stroke-width="2" stroke-dasharray="6 4"/>`;
  s+=`<text x="${X(215)}" y="${Y(5)-6}" text-anchor="middle" font-size="12" font-weight="700" fill="#111">Niño3.4 ${A>0?'+':''}${A.toFixed(1)}°C</text>`;
  s+=`<text x="${X(127)}" y="${Y(-17)}" font-size="11" font-weight="700" fill="#333">호주</text><text x="${X(272)}" y="${Y(-12)}" text-anchor="end" font-size="11" font-weight="700" fill="#333">남미</text><text x="${X(115)}" y="${Y(14)}" font-size="11" font-weight="700" fill="#333">아시아</text>`;
  svg.innerHTML=s;
}

function drawKor(){
  const p=clamp(50+A*15,6,94);
  const grad='linear-gradient(90deg,#2166ac,#92c5de,#e9edf0,#f4a582,#b2182b)';
  const gradP='linear-gradient(90deg,#b58a4c,#e2cfa6,#e9edf0,#9cc9e6,#2a74b8)';
  q('#en-kor').innerHTML=[['겨울 기온',grad,'낮은 쪽','평년','높은 쪽'],['겨울 강수량(비·눈)',gradP,'적은 쪽','평년','많은 쪽']].map(([t,gr,a,b,c])=>`<div class="en-meter"><div class="en-lbl"><span>${t}</span><span>${A>=0.5?(t.includes('기온')?'높을 가능성 ↑':'많을 가능성 ↑'):A<=-0.5?(t.includes('기온')?'낮을 가능성 ↑':'적을 가능성 ↑'):'뚜렷한 경향 없음'}</span></div><div class="en-trk" style="background:${gr}"><span class="en-mk" style="left:${p}%"></span></div><div class="en-ends"><span>${a}</span><span>${b}</span><span>${c}</span></div></div>`).join('');
  q('#en-korCap').innerHTML=A>=0.5?`엘니뇨가 발달하면 필리핀 동쪽~우리나라 남동쪽에 고기압이 자주 생겨요. 그 가장자리를 따라 <strong>따뜻하고 습한 남서풍</strong>이 들어와 겨울이 포근하고 비·눈이 많은 경향이 있어요${A>=2?'. 슈퍼 엘니뇨라 이 경향이 더 뚜렷할 수 있어요':''}. 하지만 ‘경향’일 뿐이에요. 북극의 찬 공기가 내려오면 엘니뇨 해에도 한파가 와요.`
    :A<=-0.5?`라니냐 겨울에는 우리나라가 춥고 건조한 경향이 있어요. 엘니뇨 때와 반대로 남쪽에서 들어오는 따뜻하고 습한 공기가 약해지기 때문이에요. 이것도 ‘경향’이라 다른 요인에 따라 달라질 수 있어요.`
    :`중립일 때는 북극 찬 공기, 시베리아 고기압 같은 다른 요인이 한국 겨울을 더 크게 좌우해요.`;
}

function setA(a,src){A=Math.round(clamp(a,-2.5,3.2)*10)/10;U=Math.round(UfromA(A)*10)/10;sync(src)}
function setU(u,src){U=Math.round(clamp(u,0,12)*10)/10;A=Math.round(AfromU(U)*10)/10;sync(src)}
function sync(src){
  if(src!=='wind')q('#en-wind').value=U;
  if(src!=='windN')q('#en-windN').value=U;
  if(src!=='nino')q('#en-nino').value=A;
  if(src!=='ninoN')q('#en-ninoN').value=A;
  drawAll();
  if(src==='mount')return;
  const c=klass(A)[0];
  if(c!==lastClass){ctx.log(`무역풍 ${U.toFixed(1)} m/s, Niño3.4 ${A>0?'+':''}${A.toFixed(1)}°C로 바꾸자 ‘${c}’ 판정`);lastClass=c}
  if(A<=-0.5)ctx.mission('nina');
  if(A>=2)ctx.mission('super');
  if(src==='windN'&&Math.abs(U-1.6)<.05)ctx.mission('num');
}

Lab.register({
  id:'elnino',featured:true,
  area:'지구와 우주',short:'엘니뇨',
  tags:['지구과학','기후·해양'],
  q:'크리스마스에 찾아오는 아이, 엘니뇨는 왜 한국 겨울까지 바꿀까?',
  kw:['엘니뇨','라니냐','슈퍼','해수면','수온','태평양','무역풍','적도','페루','이상기후','기후','따뜻','겨울','바다','날씨','온난화','폭우','가뭄','한파','기온','크리스마스','뜨거'],
  next:['ocean','typhoon-enso','anchovy'],
  pre:['global-circulation'],
  preText:{q:'엘니뇨를 이해하려면 대기대순환을 알아야 해요. 대기대순환부터 알아볼까?',
    why:'엘니뇨는 적도의 무역풍이 약해지면서 시작돼요. 무역풍이 왜, 어느 쪽으로 부는지 알면 엘니뇨가 훨씬 쉽게 보여요.',
    yes:'좋아, 대기대순환부터 알아볼래',no:'괜찮아, 이미 알아. 바로 엘니뇨로 갈래',
    noToast:'좋아! 기본 개념은 이미 안다고 믿고 본론으로 갈게요'},
  hello:'크리스마스에 찾아오는 따뜻한 바다 이야기, 같이 들어 볼까?',
  record:[
    {q:'무역풍 슬라이더를 0 쪽으로 줄이니 판정은 어떻게 바뀌었나요?',o:['엘니뇨 쪽으로 바뀌었다','라니냐 쪽으로 바뀌었다','그대로였다']},
    {q:'엘니뇨일 때 단면도의 비구름은 어디로 갔나요?',o:['동쪽(페루 쪽)으로 옮겨 갔다','서쪽(인도네시아 쪽)으로 더 갔다','사라졌다']},
    {q:'페루 앞바다의 용승 화살표는 어떻게 되었나요?',starter:'용승 화살표는',ph:'예: 점점 약해지다가 멈췄다'},
    {q:'그때 한국 겨울 막대는 어느 쪽을 가리켰나요?',o:['따뜻하고 비·눈이 많은 쪽','춥고 건조한 쪽','가운데 (뚜렷한 경향 없음)']}
  ],
  missions:[
    {id:'nina',short:'라니냐 만들기',t:'라니냐 만들기: 무역풍을 세게 해서 Niño3.4를 −0.5°C 이하로 내려 보세요',xp:50},
    {id:'super',short:'슈퍼 엘니뇨 만들기',t:'슈퍼 엘니뇨 만들기: Niño3.4가 +2.0°C 이상이 되게 해 보세요',xp:50},
    {id:'num',short:'숫자로 과거 재현',t:'숫자 칸에 무역풍 1.6을 직접 입력해 보고, 몇 년의 엘니뇨와 비슷한지 기록 그래프에서 찾아보세요',xp:50}
  ],
  ai:{prompt:'AI에게 “엘니뇨가 오면 한국 겨울은 무조건 따뜻해?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['‘무조건’이 아니라 ‘경향’이나 ‘확률’이라고 말했나요?','필리핀 동쪽이나 우리나라 남동쪽의 고기압 이야기가 나오나요?','북극의 찬 공기처럼 다른 요인도 함께 말했나요?']},
  quiz:{q:'무역풍이 약해지면 페루 앞바다는 어떻게 될까?',
    o:['깊은 곳의 찬물이 덜 올라와서 바다가 따뜻해진다','찬물이 더 많이 올라와서 바다가 더 차가워진다','아무 일도 없다. 바람은 바다와 상관없다'],a:0,
    why:'정답! 바람이 약해지면 찬물이 올라오는 용승이 약해지고, 서쪽에 쌓였던 따뜻한 물이 동쪽으로 출렁 되돌아와요. 그래서 페루 앞바다가 따뜻해져요.',
    hint:'세숫대야에 불던 바람을 멈추면 물이 어떻게 될지 떠올려 봐요. 실험실에서 무역풍을 0 쪽으로 줄이고 바다 속 화살표를 다시 보세요.'},
  css:`
.en-hook{background:var(--soft);border:1px solid light-dark(#fde68a,#78350f);border-radius:12px;padding:12px 16px;margin:14px 0 0;font-size:15px}.en-hook b{color:var(--amber)}
.en-lab{display:grid;grid-template-columns:minmax(0,320px) minmax(0,1fr);gap:18px;margin-top:18px}
@media(max-width:900px){.en-lab{grid-template-columns:minmax(0,1fr)}}
.en-ctl h3,.en-fig h3{font-size:19px;margin-bottom:8px}
.en-k{font-weight:700;font-size:15px;display:flex;justify-content:space-between;gap:8px;margin-top:12px}
.en-ctl input[type=range]{width:100%;accent-color:#2563eb;height:32px}
.en-num{display:flex;gap:8px;align-items:center;font-size:14px;color:var(--mute)}.en-num input{width:110px;flex:none}
.en-presets{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.en-presets .btn{padding:8px 12px;font-size:14px}
.en-verdict{margin-top:16px;border-radius:12px;box-shadow:var(--sh);padding:14px;color:#fff;transition:background .25s}
.en-l2{font-size:13px;opacity:.9}.en-big{font-weight:900;font-size:28px;line-height:1.15}.en-idx{font-size:15px;font-weight:700;margin-top:2px}
.en-facts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;font-size:14px;margin-top:12px}.en-facts dt{color:var(--mute)}.en-facts dd{margin:0;font-weight:700;font-variant-numeric:tabular-nums}
.en-fig{display:flex;flex-direction:column;gap:14px}.en-fig svg{width:100%;display:block;border-radius:12px;border:1px solid var(--line2)}
.en-cap{font-size:14px;color:var(--mute);margin:4px 0 0}.en-cap strong{color:var(--ink)}
.flow{animation:enflow linear infinite}@keyframes enflow{to{stroke-dashoffset:-40}}
.en-scale{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mute)}.en-scale i{flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,#2166ac,#92c5de,#f7f7f7,#f4a582,#b2182b)}
.en-kor{display:grid;gap:10px}.en-lbl{display:flex;justify-content:space-between;font-size:14px;font-weight:700}
.en-trk{position:relative;height:14px;border-radius:7px;margin-top:4px}
.en-mk{position:absolute;top:-5px;width:6px;height:24px;border-radius:3px;background:var(--ink);transform:translateX(-50%);transition:left .25s}
.en-ends{display:flex;justify-content:space-between;font-size:12px;color:var(--mute);margin-top:4px}
.en-body p{margin:0 0 10px;max-width:70ch}.en-body b{background:linear-gradient(transparent 60%,light-dark(#e0f2fe,#0c2a3f) 60%)}
.en-deep{border-left:4px solid var(--cool);padding:4px 0 4px 14px;margin-top:8px}.en-deep summary{cursor:pointer;font-weight:700;color:var(--cool);min-height:32px}
.en-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:12px 0}.en-steps div{background:var(--bg);border:1px solid var(--line2);border-radius:12px;padding:14px;font-size:14px}.en-steps b{display:block;font-size:15px;margin-bottom:2px;background:none}
.en-r{display:grid;grid-template-columns:10.5em minmax(0,1fr) 3.4em;gap:8px;align-items:center;font-size:14px;margin:4px 0;width:100%;background:none;border:0;padding:4px 6px;border-radius:8px;text-align:left;min-height:36px}
.en-r:hover{background:var(--soft2)}
.en-t{position:relative;height:16px;background:linear-gradient(90deg,transparent calc(48% - 1px),var(--line) calc(48% - 1px),var(--line) calc(48% + 1px),transparent calc(48% + 1px))}
.en-b{position:absolute;top:0;height:100%;border-radius:4px}.en-v{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}`,

  mount(el,c){
    root=el;ctx=c;lastClass=klass(A)[0];
    el.innerHTML=HTML;
    q('#en-deep').open=c.profile.level==='m';
    q('#en-wind').oninput=e=>setU(+e.target.value,'wind');
    q('#en-nino').oninput=e=>setA(+e.target.value,'nino');
    q('#en-windN').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v)){e.target.value=U;return}setU(v,'windN');e.target.value=U};
    q('#en-ninoN').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v)){e.target.value=A;return}setA(v,'ninoN');e.target.value=A};
    q('.en-presets').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;setA(+b.dataset.a,'preset');ctx.log(`‘${b.textContent}’ 상태를 불러옴`)};
    q('#en-hist').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const n=b.firstElementChild.textContent;setA(+b.dataset.a,'hist');ctx.log(`${n} 기록(ONI ${b.dataset.a}°C)을 불러와 비교`);q('#en-xs').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});ctx.toast(`${n}의 바다를 불러왔어요`)};
    if(ro)ro.disconnect();
    ro=new ResizeObserver(drawAll);ro.observe(q('#en-xs'));
    setA(A,'mount');
  },

  snapshot(){
    const [nm]=klass(A);
    return {title:`${nm} (Niño3.4 ${A>0?'+':''}${A.toFixed(1)}°C)`,
      values:[['판정',nm],['Niño3.4 수온 편차',`${A>0?'+':''}${A.toFixed(1)}°C`],...facts(),['한국 겨울 경향',korTrend(A)]],
      figs:[q('#en-xs'),q('#en-map')]};
  },

  report:{
    method:'웹 실험실에서 적도 태평양의 무역풍 세기(m/s)와 Niño3.4 해수면 온도 편차(°C)를 슬라이더와 숫자 입력으로 바꾸며, 워커 순환 단면도, 해수면 온도 편차 지도, 한국 겨울 경향이 어떻게 달라지는지 관찰했다. 역대 엘니뇨·라니냐 기록(NOAA ONI)을 불러와 비교했다. 실험실은 바람과 수온의 관계를 단순화한 평형 모형이며, 실제 바다는 몇 주에서 몇 달 늦게 반응한다.',
    conclude(st,esc){
      const cats=[...new Set(st.snaps.map(s=>s.values[0][1]))];
      const both=cats.some(c=>c.includes('엘니뇨'))&&cats.some(c=>c.includes('라니냐'));
      let t=cats.length?`직접 기록한 상태(${cats.map(esc).join(', ')})를 비교한 결과, `:'';
      t+='무역풍이 약할수록 Niño3.4 편차가 커져 엘니뇨가 되고, 무역풍이 강할수록 라니냐가 되었다. 엘니뇨일 때는 비구름 중심이 동쪽으로 옮겨 가고 수온약층이 평평해지며 페루 앞바다의 용승이 약해졌다.';
      if(both)t+=' 엘니뇨와 라니냐를 모두 기록해 두 상태가 서로 반대라는 것을 확인했다.';
      t+=' 한국 겨울은 엘니뇨 때 따뜻하고 비·눈이 많은 경향, 라니냐 때 춥고 건조한 경향이 있지만, 북극 찬 공기 같은 다른 요인이 있어 확정이 아닌 경향으로 보아야 한다.';
      return t;
    },
    sources:[
      ['미국 해양대기청 기후예측센터, Oceanic Niño Index(ONI) v6 표','cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v6/'],
      ['미국 해양대기청 기후예측센터, Relative Oceanic Niño Index(RONI)','cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni'],
      ['YTN, 「겨울 날씨 뒤흔든 엘니뇨…관측 사상 최강 수준」, 2026.12.7 (기상청 발표 인용)','ytn.co.kr'],
      ['Carbon Brief, 「‘Super El Niño’ reaches ‘remarkable’ all-time record」, 2026.9','carbonbrief.org']
    ]
  }
});
})();
