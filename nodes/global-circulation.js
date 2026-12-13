/* 노드 모듈: 대기대순환 (엘니뇨의 선수 노드)
   이야기 카드(.nd-story > .st) 다섯 장 → 실험실 세 가지
   ① 햇빛 손전등: 위도에 따라 같은 햇빛이 얼마나 넓게 퍼지는지
   ② 지구의 공기 바퀴: 해들리·페렐·극 순환과 내가 고른 위도의 바람 띠
   ③ 회전판: 지구가 돌 때 적도로 가는 공기가 어떻게 휘는지 (코리올리 효과) */
(function(){
const {clamp,reduce}=Lab.util;
const C={ink:'#1e293b',mute:'#64748b',blue:'#2563eb',sky:'#e0f2fe',sun:'#f59e0b',warm:'#ef4444',cold:'#3b82f6',ground:'#a3a380'};

let lat=0,spin=0,root=null,ctx=null,ro=null,seen={eq:0,hi:0},sawStop=false;
const q=s=>root.querySelector(s);
const rad=d=>d*Math.PI/180;

/* ---- 위도 → 햇빛, 바람 띠, 날씨 (봄·가을 한낮 기준) ---- */
const heat=()=>Math.round(Math.cos(rad(lat))*100);
const spread=()=>1/Math.max(Math.cos(rad(Math.min(lat,85))),0.087);
function belt(){
  if(lat<30)return['해들리 순환','무역풍','북동쪽에서 적도 쪽으로',C.warm];
  if(lat<60)return['페렐 순환','편서풍','서쪽에서 동쪽으로','#16a34a'];
  return['극 순환','극동풍','동쪽에서 서쪽으로',C.cold];
}
function weather(){
  if(lat<=10)return'공기가 올라가 비구름이 많아요 · 열대 우림 (아마존, 인도네시아)';
  if(lat<25)return'무역풍이 1년 내내 불어요 · 옛날 범선이 이 바람을 타고 바다를 건넜어요';
  if(lat<=32)return'공기가 내려와 맑고 건조해요 · 큰 사막이 많아요 (사하라, 아라비아)';
  if(lat<55)return'날씨가 서쪽에서 동쪽으로 바뀌어요 · 우리나라(위도 33~38°)가 여기 있어요';
  if(lat<66)return'찬 공기와 따뜻한 공기가 만나 올라가요 · 비와 눈이 잦아요';
  return'차갑고 무거운 공기가 내려와요 · 춥고 건조한 극지방';
}

/* ---- 회전판 계산: 위도 30°에서 적도로 출발한 공기 (회전판 위에서 본 길) ----
   돌지 않는 바깥에서 보면 공기는 똑바로 가요. 회전판이 그동안 돌아서, 판 위에서는 휘어 보여요. */
const R0=0.62;
function path(w){
  const a=1+w*w*R0*R0,b=2*R0,c=R0*R0-1,T=(-b+Math.sqrt(b*b-4*a*c))/(2*a);
  const pts=[];const N=24;
  for(let i=0;i<=N;i++){const t=T*i/N,x=R0+t,y=w*R0*t;pts.push([Math.hypot(x,y),Math.atan2(y,x)-w*t])}
  const x=R0+T,y=w*R0*T,vx=1+w*y,vy=w*R0-w*x,rr=Math.hypot(x,y),ux=x/rr,uy=y/rr;
  const vr=vx*ux+vy*uy,vt=-vx*uy+vy*ux;
  return{pts,turn:Math.round(Math.atan2(-vt,vr)*180/Math.PI),drift:Math.round(-pts[N][1]*180/Math.PI)};
}
function windName(d){return d<12?['북풍','거의 똑바로 북쪽에서 불어와요']:d<32?['북북동풍','조금 휘어서 북북동쪽에서 불어와요']:['북동풍','오른쪽(서쪽)으로 휘어 북동쪽에서 불어와요. 진짜 무역풍과 같은 방향이에요!']}

const HTML=`
<div class="nd-story" data-end="실험실에서 직접 해 보기 ↓">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">☀️</span>
    <h4>같은 햇빛인데 왜 적도는 덥고 북극은 추울까?</h4>
    <p>여름 한낮에 운동장 미끄럼틀을 만지면 앗, 뜨거워요! 그런데 해 질 무렵에는 미지근해요. 해는 그대로 떠 있는데 왜 그럴까요?</p>
    <p>비밀은 햇빛이 들어오는 <b>각도</b>예요. 손전등으로 바닥을 똑바로 비추면 작고 밝은 동그라미가 생겨요. 비스듬히 비추면 빛이 넓게 퍼져서 흐릿해져요. 같은 빛이 더 넓은 땅에 나눠지니까 한 곳이 받는 열이 줄어드는 거예요.</p>
    <p>지구는 공처럼 둥글어요. 그래서 적도는 햇빛을 거의 똑바로 받고, 북극과 남극은 아주 비스듬히 받아요. 하늘에서 해가 얼마나 높이 떠 있는지를 태양 고도라고 해요.</p>
    <p class="try">🔦 <b>집에서 해 보기</b> 어두운 방에서 손전등을 바닥에 똑바로, 그다음엔 비스듬히 비춰 보세요. 동그라미의 크기와 밝기가 어떻게 달라지나요?</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🎈</span>
    <h4>데워진 공기는 위로, 빈자리에는 바람이</h4>
    <p>열기구가 어떻게 하늘로 떠오르는지 알아요? 풍선 속 공기를 불로 데우면 가벼워져서 둥실 떠올라요.</p>
    <p>적도의 공기도 똑같아요. 뜨거운 햇빛에 데워진 공기가 하늘 높이 올라가요. 그러면 땅 가까이에 빈자리가 생기겠죠? 옆에 있던 공기가 그 빈자리를 채우러 몰려와요. 이렇게 공기가 움직이는 것이 바로 <b>바람</b>이에요.</p>
    <details class="think"><summary>🤔 생각해 볼까?</summary>추운 겨울에 방문을 열면 발밑으로 찬 바람이 쑥 들어오는 걸 느낀 적 있나요? 따뜻한 방 공기는 위쪽으로 빠져나가고, 차갑고 무거운 바깥 공기는 아래쪽으로 들어와요. 지구에서 바람이 생기는 원리와 똑같아요!</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🎡</span>
    <h4>하늘에 커다란 공기 바퀴가 돌아요</h4>
    <p>적도에서 하늘 높이 올라간 공기는 북쪽과 남쪽으로 흘러가요. 가는 동안 점점 식어서 무거워지고, 위도 30° 근처에서 땅으로 내려와요.</p>
    <svg class="pic" viewBox="0 0 520 170" role="img" aria-label="해들리 순환 그림: 적도에서 올라간 공기가 위도 30도에서 내려와 무역풍으로 돌아온다"><rect width="520" height="170" fill="#f0f9ff"/><rect y="140" width="520" height="30" fill="#d9d3a8"/><defs><marker id="gcpa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs><path d="M90 128 V48 Q90 34 104 34 H416 Q430 34 430 48 V128 Q430 132 416 132 H104" fill="none" stroke="#2563eb" stroke-width="4" stroke-dasharray="10 7"/><line x1="90" y1="110" x2="90" y2="60" stroke="#2563eb" stroke-width="4" marker-end="url(#gcpa)"/><line x1="230" y1="34" x2="300" y2="34" stroke="#2563eb" stroke-width="4" marker-end="url(#gcpa)"/><line x1="430" y1="60" x2="430" y2="110" stroke="#2563eb" stroke-width="4" marker-end="url(#gcpa)"/><line x1="300" y1="132" x2="220" y2="132" stroke="#1e293b" stroke-width="4" marker-end="url(#gcpa)"/><circle cx="60" cy="22" r="14" fill="#f59e0b"/><text x="90" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#1e293b">적도 · 뜨거워서 올라감</text><text x="430" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#1e293b">위도 30° · 식어서 내려옴</text><text x="260" y="122" text-anchor="middle" font-size="14" font-weight="700" fill="#1e293b">무역풍</text><text x="260" y="24" text-anchor="middle" font-size="13" fill="#2563eb">하늘 높은 곳</text></svg>
    <p>내려온 공기는 다시 적도로 돌아가요. 올라가고, 흘러가고, 내려오고, 돌아오고! 커다란 바퀴처럼 도는 이 흐름을 <b>해들리 순환</b>이라고 해요. 적도로 돌아오는 땅 가까이의 바람이 바로 <b>무역풍</b>이에요.</p>
    <p class="try">🏜️ <b>재미있는 사실</b> 공기가 내려오는 위도 30° 근처는 구름이 잘 생기지 않아요. 그래서 사하라 사막처럼 커다란 사막이 많아요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🌀</span>
    <h4>그런데 바람이 왜 휘어질까?</h4>
    <p>놀이터의 빙글빙글 도는 회전판에 친구와 마주 앉아 공을 굴려 본 적 있나요? 분명히 똑바로 굴렸는데, 공이 친구에게 가지 않고 옆으로 휘어 가요!</p>
    <p>공이 굴러가는 동안 회전판이 돌아서, 회전판 위에 앉은 우리 눈에는 공이 휘는 것처럼 보이는 거예요.</p>
    <p>지구도 하루에 한 바퀴씩 서쪽에서 동쪽으로 도는 아주 커다란 회전판이에요. 그래서 적도로 가는 바람도 휘어져요. 북반구에서는 가는 방향의 오른쪽으로 휘어요. 지구가 돌아서 생기는 이 효과를 <b>코리올리 효과</b>라고 해요.</p>
    <details class="think"><summary>🤔 북쪽에서 적도로 내려오던 바람이 오른쪽(서쪽)으로 휘면, 바람은 어느 쪽에서 불어오게 될까?</summary>정답은 <b>북동쪽</b>! 그래서 북반구의 무역풍을 ‘북동 무역풍’이라고 불러요. 실험실의 회전판으로 직접 확인해 보세요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🌏</span>
    <h4>지구를 감싸는 세 개의 공기 바퀴</h4>
    <p>지구에는 이런 공기 바퀴가 북반구에 세 개, 남반구에 세 개 있어요. 적도~30°의 해들리 순환, 30°~60°의 페렐 순환, 60°~극지방의 극 순환이에요. 이렇게 지구 전체를 도는 커다란 공기의 흐름을 <b>대기대순환</b>이라고 불러요.</p>
    <p>우리나라는 위도 37° 근처라서 서쪽에서 동쪽으로 부는 <b>편서풍</b> 띠에 있어요. 그래서 날씨가 주로 서쪽에서 동쪽으로 바뀌고, 봄철 황사도 서쪽에서 날아와요.</p>
    <p>그리고 적도의 무역풍은 바다 위를 불면서 바닷물까지 밀어요. 이것이 바로 <b>엘니뇨</b>를 이해하는 열쇠랍니다!</p>
  </div>
</div>
<div class="nd-lab gc-lab">
  <div>
    <h3>실험실 조종판</h3>
    <div class="nd-k"><label for="gc-lat">① 위도 (적도 0° → 북극 90°)</label><span id="gc-latV"></span></div>
    <input type="range" id="gc-lat" min="0" max="90" step="1" value="0">
    <div class="nd-btns" id="gc-places">
      <button type="button" class="btn alt" data-lat="0">적도</button>
      <button type="button" class="btn alt" data-lat="25">사하라 사막</button>
      <button type="button" class="btn alt" data-lat="37">우리나라</button>
      <button type="button" class="btn alt" data-lat="78">북극 근처</button>
    </div>
    <div class="nd-k"><label for="gc-spin">② 회전판 돌리는 빠르기</label><span id="gc-spinV"></span></div>
    <input type="range" id="gc-spin" min="0" max="4" step="0.1" value="0">
    <p class="note">0이면 회전판이 멈춰 있어요. 오른쪽으로 옮길수록 빨리 돌아요.</p>
    <div class="nd-verdict" id="gc-verdict"><div class="l2">내가 고른 곳의 바람</div><div class="big" id="gc-vBig"></div></div>
    <dl class="nd-facts" id="gc-facts"></dl>
  </div>
  <div class="nd-fig gc-figs">
    <div><h3>햇빛 손전등: 같은 빛이 얼마나 퍼질까?</h3>
      <svg id="gc-sun" height="210" role="img" aria-label="위도에 따라 햇빛이 퍼지는 넓이"></svg>
      <p class="nd-cap" id="gc-sunCap"></p></div>
    <div><h3>지구의 공기 바퀴 (북반구 옆모습)</h3>
      <svg id="gc-cells" height="230" role="img" aria-label="해들리, 페렐, 극 순환 단면도"></svg>
      <p class="nd-cap" id="gc-cellCap"></p></div>
    <div><h3>회전판 실험: 위도 30°에서 적도로 가는 공기</h3>
      <svg id="gc-turn" height="320" role="img" aria-label="북극 위에서 내려다본 회전판과 공기가 가는 길"></svg>
      <p class="nd-cap" id="gc-turnCap"></p></div>
  </div>
</div>
<div class="sec nd-body">
  <h3>한눈에 정리</h3>
  <div class="nd-steps">
    <div><b>① 햇빛 차이</b>적도는 햇빛을 똑바로, 극지방은 비스듬히 받아요.</div>
    <div><b>② 공기 바퀴</b>데워진 공기가 올라가고 식은 공기가 내려오며 바퀴처럼 돌아요.</div>
    <div><b>③ 휘는 바람</b>지구가 돌아서 북반구 바람은 오른쪽으로 휘어요.</div>
  </div>
  <p>적도와 극지방의 온도 차이를 고르게 하려고 지구의 공기는 쉬지 않고 움직여요. 그 큰 흐름이 바로 대기대순환이고, 바다 위를 부는 바람은 해류도 만들어요.</p>
  <details class="nd-deep" id="gc-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p><b>코리올리 효과는 진짜 힘일까?</b> 지구 밖 우주에서 보면 공기는 거의 똑바로 움직여요. 땅이 그 아래에서 돌고 있어서, 땅 위의 우리에게만 휘어 보이는 거예요. 그래서 ‘겉보기 힘’이라고 부르고, 한자로는 <b>전향력</b>이라고도 해요. 휘는 정도는 극지방에서 가장 크고 적도에서는 0이에요.</p>
    <p><b>해들리 순환과 극 순환</b>은 데워진 공기가 직접 올라가며 생기는 바퀴예요. 가운데의 <b>페렐 순환</b>은 양옆 두 바퀴에 끌려서 도는 톱니바퀴 같은 바퀴라서, 땅 가까이에서는 극 쪽으로 흐르며 지구 회전 때문에 편서풍이 돼요.</p>
    <p><b>계절에 따라 움직여요.</b> 해가 가장 높이 뜨는 곳이 여름과 겨울에 남북으로 옮겨 가기 때문에, 적도의 비구름 띠(열대 수렴대)와 바람 띠도 함께 오르내려요. 실험실은 봄·가을 한낮을 기준으로 단순하게 그렸어요.</p>
  </details>
</div>`;

/* ---- 그림 ① 햇빛 손전등 ---- */
function drawSun(){
  const svg=q('#gc-sun'),w=svg.clientWidth||600,H=210,gy=170,bw=Math.min(70,w*.14);
  const th=rad(Math.min(lat,82)),L=bw/Math.cos(th),cx=w/2,x1=cx-L/2,x2=cx+L/2,len=100;
  const dx=Math.sin(th)*len,dy=Math.cos(th)*len;
  const k=heat()/100,spot=`rgb(${Math.round(250-60*(1-k))},${Math.round(204-40*(1-k))},${Math.round(21+150*(1-k))})`;
  const sx=cx-dx,sy=gy-dy;
  svg.innerHTML=`<rect width="${w}" height="${H}" fill="#f0f9ff"/>
  <rect y="${gy}" width="${w}" height="${H-gy}" fill="#d9d3a8"/>
  <polygon points="${x1},${gy} ${x2},${gy} ${x2-dx},${gy-dy} ${x1-dx},${gy-dy}" fill="#fde68a" opacity="${.35+.5*k}"/>
  <line x1="${x1}" y1="${gy}" x2="${x2}" y2="${gy}" stroke="${spot}" stroke-width="10" stroke-linecap="round"/>
  <circle cx="${clamp(sx,16,w-16)}" cy="${Math.max(sy,16)}" r="14" fill="#f59e0b"/>
  <text x="${cx}" y="${gy+30}" text-anchor="middle" font-size="13" font-weight="700" fill="${C.ink}">빛이 닿는 땅: 똑바로 비출 때의 ${spread().toFixed(1)}배 넓이</text>
  <g stroke="#f0f9ff" stroke-width="4" paint-order="stroke"><text x="10" y="20" font-size="13" font-weight="700" fill="${C.ink}">위도 ${lat}° · 땅이 데워지는 정도 ${heat()}%</text>
  <text x="10" y="38" font-size="12" fill="${C.mute}">(적도 한낮을 100%로 했을 때)</text></g>`;
  q('#gc-sunCap').innerHTML=lat<=15?'<strong>거의 똑바로!</strong> 좁은 땅에 빛이 모여서 아주 뜨거워요.'
    :lat<50?`<strong>조금 비스듬히.</strong> 같은 햇빛이 ${spread().toFixed(1)}배 넓은 땅에 나눠져요.`
    :'<strong>아주 비스듬히!</strong> 빛이 넓게 퍼져서 땅이 잘 데워지지 않아요. 그래서 극지방은 추워요.';
}

/* ---- 그림 ② 세 개의 공기 바퀴 ---- */
function drawCells(){
  const svg=q('#gc-cells'),w=svg.clientWidth||600,H=230,gy=180,top=40,pad=14;
  const X=d=>pad+(w-2*pad)*d/90;
  const loop=(a,b,cw,col)=>{const l=X(a)+10,r=X(b)-10,t=top+8,bt=gy-12,rr=14;
    const d=`M${l} ${bt-rr} V${t+rr} Q${l} ${t} ${l+rr} ${t} H${r-rr} Q${r} ${t} ${r} ${t+rr} V${bt-rr} Q${r} ${bt} ${r-rr} ${bt} H${l+rr} Q${l} ${bt} ${l} ${bt-rr}`;
    const m=(l+r)/2,yc=(t+bt)/2;
    const arr=cw?[[l,yc+12,l,yc-12],[m-12,t,m+12,t],[r,yc-12,r,yc+12],[m+12,bt,m-12,bt]]:[[l,yc-12,l,yc+12],[m+12,t,m-12,t],[r,yc+12,r,yc-12],[m-12,bt,m+12,bt]];
    return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-dasharray="9 7" class="${reduce?'':'gc-flow'}" style="animation-direction:${cw?'normal':'reverse'}"/>`+
      arr.map(([a1,b1,a2,b2])=>`<line x1="${a1}" y1="${b1}" x2="${a2}" y2="${b2}" stroke="${col}" stroke-width="3" marker-end="url(#gc-m${col.slice(1)})"/>`).join('')};
  const mk=c=>`<marker id="gc-m${c.slice(1)}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
  const [cell,wind,,bc]=belt(),lx=X(lat);
  svg.innerHTML=`<defs>${mk(C.warm)}${mk('#16a34a')}${mk(C.cold)}</defs>
  <rect width="${w}" height="${H}" fill="#f8fafc"/>
  <rect x="${X(lat<30?0:lat<60?30:60)}" y="${top}" width="${X(30)-X(0)}" height="${gy-top}" fill="${bc}" opacity=".08"/>
  <rect y="${gy}" width="${w}" height="${H-gy}" fill="#d9d3a8"/>
  ${loop(0,30,true,C.warm)}${loop(30,60,false,'#16a34a')}${loop(60,90,true,C.cold)}
  <text x="${X(15)}" y="${top-8}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.warm}">해들리 순환</text>
  <text x="${X(45)}" y="${top-8}" text-anchor="middle" font-size="12" font-weight="700" fill="#16a34a">페렐 순환</text>
  <text x="${X(75)}" y="${top-8}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.cold}">극 순환</text>
  ${[[0,'적도'],[30,'30°'],[60,'60°'],[90,'북극']].map(([d,t])=>`<text x="${clamp(X(d),18,w-22)}" y="${gy+16}" text-anchor="middle" font-size="12" fill="${C.ink}">${t}</text>`).join('')}
  <text x="${X(15)}" y="${gy+32}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.ink}">무역풍</text>
  <text x="${X(45)}" y="${gy+32}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.ink}">편서풍</text>
  <text x="${X(75)}" y="${gy+32}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.ink}">극동풍</text>
  <text x="${X(2)}" y="${top+30}" font-size="18" aria-hidden="true">🌧️</text>
  <text x="${X(27)}" y="${top+30}" font-size="18" aria-hidden="true">🏜️</text>
  <line x1="${X(37)}" y1="${gy}" x2="${X(37)}" y2="${gy-8}" stroke="${C.ink}" stroke-width="2"/>
  <text x="${X(37)+5}" y="${gy-4}" font-size="11" font-weight="700" fill="${C.ink}" stroke="#f8fafc" stroke-width="3" paint-order="stroke">한국</text>
  <line x1="${lx}" y1="${top-2}" x2="${lx}" y2="${gy+4}" stroke="${C.ink}" stroke-width="2.5"/>
  <circle cx="${lx}" cy="${gy}" r="6" fill="${C.ink}"/>`;
  q('#gc-cellCap').innerHTML=`<strong>위도 ${lat}°: ${cell}</strong> 구역이에요. 땅 가까이에는 <strong>${wind}</strong>이 불어요. ${weather()}.`;
}

/* ---- 그림 ③ 회전판 ---- */
function drawTurn(){
  const svg=q('#gc-turn'),w=svg.clientWidth||600,H=320,Rr=Math.min(130,w/2-30),cx=w/2,cy=34+Rr;
  const P=path(spin),toXY=([r,a])=>{const ang=-Math.PI/2+a;return[cx+Rr*r*Math.cos(ang),cy-Rr*r*Math.sin(ang)]};
  /* 시작점은 아래쪽. 북극 위에서 보면 지구는 시계 반대 방향으로 돌아요 (아래쪽에서는 오른쪽이 동쪽) */
  const pts=P.pts.map(toXY),d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
  const [ex,ey]=pts[pts.length-1],[sx,sy]=pts[0];
  const spokes=[0,60,120,180,240,300].map(a=>`<line x1="${cx}" y1="${cy}" x2="${cx+Rr*Math.cos(rad(a))}" y2="${cy+Rr*Math.sin(rad(a))}" stroke="#cbd5e1" stroke-width="1"/>`).join('');
  const [wn]=windName(P.turn);
  svg.innerHTML=`<defs><marker id="gc-ta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.ink}"/></marker><marker id="gc-tb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.warm}"/></marker></defs>
  <rect width="${w}" height="${H}" fill="#f8fafc"/>
  <circle cx="${cx}" cy="${cy}" r="${Rr}" fill="#e0f2fe" stroke="#64748b" stroke-width="2"/>
  ${spokes}
  <circle cx="${cx}" cy="${cy}" r="${Rr*R0}" fill="none" stroke="#94a3b8" stroke-dasharray="4 4"/>
  <circle cx="${cx}" cy="${cy}" r="4" fill="${C.ink}"/>
  <text x="${cx}" y="${cy-8}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.ink}">북극</text>
  <text x="${cx+Rr*R0*.72}" y="${cy-Rr*R0*.72}" font-size="11" fill="${C.mute}">위도 30°</text>
  <text x="${cx-Rr*.66}" y="${cy-Rr*.66+4}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.mute}">적도</text>
  ${spin>0?`<path d="M${cx+Rr+12} ${cy+30} A ${Rr+12} ${Rr+12} 0 0 0 ${cx+Rr*.55+12} ${cy-Rr*.86}" fill="none" stroke="${C.ink}" stroke-width="2" marker-end="url(#gc-ta)"/><text x="${Math.min(w-6,cx+Rr+16)}" y="${cy+50}" text-anchor="end" font-size="11" fill="${C.ink}">회전 방향</text>`:`<text x="${cx}" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="${C.mute}">회전판이 멈춰 있어요</text>`}
  <line x1="${sx}" y1="${sy}" x2="${cx}" y2="${cy+Rr}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>
  <path d="${d}" fill="none" stroke="${C.warm}" stroke-width="4" marker-end="url(#gc-tb)"/>
  ${pts.filter((_,i)=>i%4===0).map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="${C.warm}"/>`).join('')}
  <circle cx="${sx}" cy="${sy}" r="6" fill="${C.ink}"/>
  <text x="${sx+10}" y="${sy+4}" font-size="11" fill="${C.ink}">출발</text>
  <text x="${clamp(ex,40,w-40)}" y="${Math.min(ey+24,H-6)}" text-anchor="middle" font-size="13" font-weight="700" fill="${C.warm}">${wn}</text>
  <text x="6" y="${cy+Rr-6}" font-size="12" fill="${C.mute}">← 서쪽</text><text x="${w-6}" y="${cy+Rr-6}" text-anchor="end" font-size="12" fill="${C.mute}">동쪽 →</text>`;
  const [,why]=windName(P.turn);
  q('#gc-turnCap').innerHTML=spin===0?'<strong>회전판이 멈춰 있으면</strong> 공기는 회색 점선을 따라 적도로 똑바로 가요. 이제 빠르기를 올려 볼까요?'
    :`<strong>회전판이 돌아요.</strong> 회색 점선은 회전판이 멈췄을 때의 길이에요. 빨간 길은 처음 방향보다 ${P.turn}° 꺾여서 ${why}`;
  return P;
}

function facts(){const [cell,wind,dir]=belt(),P=path(spin),[wn]=windName(P.turn);return[
  ['위도',`${lat}°`],['땅이 데워지는 정도',`${heat()}% (적도 = 100%)`],['공기 바퀴',cell],['땅 가까이 바람',`${wind} (${dir})`],
  ['회전판 빠르기',spin===0?'멈춤':spin.toFixed(1)],['적도에 도착한 바람',`${wn} (${P.turn}° 꺾임)`]]}

function drawAll(){const s=root&&root.isConnected&&q('#gc-sun');if(!s||!s.clientWidth)return;
  const [cell,wind,,col]=belt();
  q('#gc-latV').textContent=`${lat}°`;q('#gc-spinV').textContent=spin===0?'멈춤':spin.toFixed(1);
  q('#gc-verdict').style.background=col;q('#gc-vBig').textContent=`${wind} · ${cell}`;
  q('#gc-facts').innerHTML=facts().map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  drawSun();drawCells();drawTurn();
}

let lastBelt='',lastWind='';
function setLat(v,src){lat=Math.round(clamp(v,0,90));if(src!=='lat')q('#gc-lat').value=lat;drawAll();if(src==='mount')return;
  if(lat<=5)seen.eq=1;if(lat>=60)seen.hi=1;
  const b=belt()[1];if(b!==lastBelt){ctx.log(`위도 ${lat}°로 옮김: ${b} 띠, 데워지는 정도 ${heat()}%`);lastBelt=b}
  if(seen.eq&&seen.hi)ctx.mission('sun');
  if(lat>=33&&lat<=38)ctx.mission('korea');
}
function setSpin(v,src){spin=Math.round(clamp(v,0,4)*10)/10;if(src!=='spin')q('#gc-spin').value=spin;drawAll();if(src==='mount')return;
  if(spin===0)sawStop=true;
  const [wn]=windName(path(spin).turn);if(wn!==lastWind){ctx.log(`회전판 빠르기 ${spin===0?'멈춤':spin.toFixed(1)}: 적도에 ${wn}으로 도착`);lastWind=wn}
  if(wn==='북동풍')ctx.mission('ne');
}

Lab.register({
  id:'global-circulation',
  area:'지구와 우주',short:'대기대순환',
  tags:['지구과학','날씨와 바람'],
  q:'바람은 왜 늘 같은 쪽으로 불까? 지구를 도는 공기 바퀴, 대기대순환',
  hello:'바람이 어디서 오는지 같이 알아볼까?',
  kw:['대기','대기대순환','순환','바람','무역풍','편서풍','해들리','코리올리','전향력','적도','북극','햇빛','태양','사막','황사','회전','공기','지구','날씨'],
  next:['elnino','wind','monsoon'],
  missions:[
    {id:'sun',short:'적도와 극지방 비교',t:'위도를 적도(0°)와 60° 이상으로 각각 옮겨서, 땅이 데워지는 정도를 비교해 보세요',xp:50},
    {id:'korea',short:'우리나라 바람 찾기',t:'위도를 우리나라(33°~38°)에 맞추고, 어떤 바람 띠에 있는지 찾아보세요',xp:50},
    {id:'ne',short:'북동 무역풍 만들기',t:'회전판을 돌려서 적도에 도착한 바람이 ‘북동풍’이 되게 만들어 보세요',xp:50}
  ],
  ai:{prompt:'AI에게 “사막은 왜 위도 30° 근처에 많아?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['공기가 내려오는 곳이라는 이야기(해들리 순환)가 나오나요?','내려오는 공기에서는 구름이 잘 생기지 않는다고 설명했나요?','모든 사막이 30°에 있는 건 아니라고, 다른 이유(산맥, 바다에서 먼 곳)도 말했나요?']},
  quiz:{q:'적도로 가는 바람이 북쪽에서 똑바로 오지 않고 북동쪽에서 불어오는 까닭은 무엇일까?',
    o:['지구가 돌고 있어서 바람이 오른쪽(서쪽)으로 휘기 때문','적도의 바다가 바람을 밀어내기 때문','북쪽이 더 따뜻해서 바람이 돌아가기 때문'],a:0,
    why:'정답! 지구가 서쪽에서 동쪽으로 돌기 때문에 북반구의 바람은 가는 방향의 오른쪽으로 휘어요. 그래서 북쪽에서 오던 바람이 북동풍이 돼요. 이것을 코리올리 효과라고 해요.',
    hint:'아쉬워요. 회전판 빠르기를 0으로 했을 때와 3 이상으로 했을 때, 빨간 길이 어떻게 다른지 다시 보세요.'},
  record:[
    {q:'위도를 0°에서 60° 쪽으로 옮기니 햇빛 동그라미는 어떻게 되었나요?',o:['넓게 퍼지고 흐려졌다','좁아지고 밝아졌다','그대로였다']},
    {q:'적도에서 데워진 공기는 어디로 갔나요?',starter:'데워진 공기는',ph:'예: 위로 올라갔다가 30° 쯤에서 내려왔다'},
    {q:'회전판 빠르기를 가장 오른쪽으로 옮기면 공기가 가는 길은?',o:['오른쪽(서쪽)으로 많이 휘었다','왼쪽(동쪽)으로 휘었다','똑바로 갔다']},
    {q:'우리나라(위도 37°)는 어떤 바람 띠에 있었나요?',o:['편서풍','무역풍','극동풍']}
  ],
  css:`
.gc-figs{display:flex;flex-direction:column;gap:14px}.gc-figs h3{font-size:17px;margin-bottom:6px}
.gc-flow{animation:gcflow 1.6s linear infinite}@keyframes gcflow{to{stroke-dashoffset:-32}}`,

  mount(el,c){
    root=el;ctx=c;
    el.innerHTML=HTML;
    q('#gc-deep').open=c.profile.level==='m';
    q('#gc-lat').oninput=e=>setLat(+e.target.value,'lat');
    q('#gc-spin').oninput=e=>setSpin(+e.target.value,'spin');
    q('#gc-places').onclick=e=>{const b=e.target.closest('[data-lat]');if(!b)return;setLat(+b.dataset.lat,'place');ctx.toast(`${b.textContent}(위도 ${b.dataset.lat}°)로 이동했어요`)};
    lastBelt=belt()[1];lastWind=windName(path(spin).turn)[0];
    if(ro)ro.disconnect();
    ro=new ResizeObserver(drawAll);ro.observe(q('#gc-sun'));
    setLat(lat,'mount');setSpin(spin,'mount');
  },

  snapshot(){
    const [cell,wind]=belt(),[wn]=windName(path(spin).turn);
    return {title:`위도 ${lat}° ${wind} · 회전판 ${spin===0?'멈춤':spin.toFixed(1)} → ${wn}`,
      values:facts().concat([['날씨 특징',weather()]]),
      figs:[q('#gc-sun'),q('#gc-cells'),q('#gc-turn')]};
  },

  report:{
    method:'웹 실험실에서 위도(0°~90°)를 바꾸며 같은 햇빛이 땅에 퍼지는 넓이와 데워지는 정도(봄·가을 한낮, 적도 = 100%)를 비교하고, 해들리·페렐·극 순환 단면도에서 그 위도의 바람 띠를 확인했다. 북극 위에서 내려다본 회전판 모형에서 회전 빠르기를 바꾸며 위도 30°에서 적도로 가는 공기의 길이 어떻게 휘는지 관찰했다. 회전판은 지구 자전을 단순하게 나타낸 모형이며, 실제 바람은 마찰과 기압 차이의 영향도 받는다.',
    conclude(st,esc){
      const ws=[...new Set(st.snaps.map(s=>(s.values.find(v=>v[0]==='땅 가까이 바람')||['',''])[1].split(' ')[0]).filter(Boolean))];
      let t=ws.length?`직접 기록한 바람 띠(${ws.map(esc).join(', ')})를 비교한 결과, `:'';
      t+='적도는 햇빛을 거의 똑바로 받아 가장 많이 데워지고, 위도가 높을수록 같은 햇빛이 넓게 퍼져 덜 데워졌다. 이 온도 차이 때문에 적도에서 공기가 올라가고 위도 30° 근처에서 내려오는 해들리 순환이 생기며, 땅 가까이에서 적도로 돌아오는 바람이 무역풍이다. 회전판이 멈춰 있을 때 공기는 적도로 똑바로 갔지만, 회전판이 돌면 북반구에서 오른쪽(서쪽)으로 휘어 북동풍이 되었다. 이것이 코리올리 효과이며, 우리나라는 편서풍 띠에 있어 날씨가 주로 서쪽에서 동쪽으로 바뀐다.';
      if(sawStop)t+=' 회전이 없는 경우와 비교해 지구 자전이 바람 방향을 바꾼다는 것을 확인했다.';
      return t;
    },
    sources:[
      ['초등학교 6학년 과학 「계절의 변화」(태양 고도와 기온), 중학교 과학 「기권과 날씨」','교육부 과학과 교육과정'],
      ['기상청 날씨누리, 「대기 대순환」 기상백과','weather.go.kr'],
      ['미국 해양대기청(NOAA) JetStream, 「Global Atmospheric Circulations」','weather.gov/jetstream/circ'],
      ['NASA Earth Observatory, 「The Coriolis Effect」 교육 자료','earthobservatory.nasa.gov']
    ]
  }
});
})();
