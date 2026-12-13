/* 개념 카드 목록
   용어 하나 = 항목 하나. 여기에 항목을 더하면 모든 노드 본문에서 같은 용어(term, aliases)가 처음 나오는 곳에 자동으로 링크가 걸립니다.
   항목: id, term(카드 제목), aliases(본문에서 찾을 다른 표현), short(한 줄 뜻), body(문단 목록),
         fig(그림 SVG 문자열) 또는 viz(el, util)(한 번 만져 보는 작은 그림), grade(교과 연결), rel(이어지는 개념 id)
   개념 카드 본문에 나오는 다른 용어도 자동으로 링크되어, 카드에서 카드로 이어 갈 수 있습니다.
   그림 색은 CSS 변수 대신 직접 적습니다. */
(function(){
const SV=(h,inner)=>`<svg viewBox="0 0 520 ${h}" role="img" aria-hidden="true"><rect width="520" height="${h}" fill="#f8fafc"/>${inner}</svg>`;
const AR='<defs><marker id="cxa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#1e293b"/></marker><marker id="cxb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#2563eb"/></marker></defs>';
/* 슬라이더 하나 + 그림 하나로 된 작은 실험 */
const mini=(el,{label,min,max,step,val,unit},draw)=>{
  el.innerHTML=`<div class="cxsvg"></div><label>${label}<input type="range" min="${min}" max="${max}" step="${step}" value="${val}"><span class="cxn"></span></label><p class="cxv"></p>`;
  const r=el.querySelector('input'),f=()=>{const v=+r.value;el.querySelector('.cxn').textContent=v+(unit||'');const [svg,txt]=draw(v);el.querySelector('.cxsvg').innerHTML=svg;el.querySelector('.cxv').innerHTML=txt};
  r.oninput=f;f();
};

Lab.concepts([
/* ---------- 지구와 우주: 엘니뇨 ---------- */
{id:'trade-wind',term:'무역풍',aliases:[],
 short:'적도 근처에서 1년 내내 동쪽에서 서쪽으로 부는 바람',
 body:['적도는 햇빛을 가장 많이 받아 공기가 데워져 위로 올라가요. 그 빈자리를 채우려고 남북쪽에서 공기가 적도로 몰려오는데, 지구가 돌고 있어서 바람이 서쪽으로 휘어요. 그래서 적도 부근에는 늘 동쪽에서 서쪽으로 부는 바람이 생겨요.','옛날 범선이 이 바람을 타고 대서양을 건너 무역을 했기 때문에 ‘무역풍’이라는 이름이 붙었어요. 태평양에서는 이 바람이 따뜻한 바닷물을 서쪽으로 밀어 웜풀을 만들어요.'],
 fig:SV(150,AR+`<rect x="0" y="95" width="520" height="55" fill="#bfdbfe"/><text x="10" y="20" font-size="14" font-weight="700" fill="#1e293b">동쪽 → 서쪽으로 부는 바람</text>${[120,260,400].map(x=>`<line x1="${x+80}" y1="70" x2="${x-10}" y2="70" stroke="#1e293b" stroke-width="4" marker-end="url(#cxa)"/>`).join('')}<text x="10" y="130" font-size="13" fill="#1e293b">서쪽 (아시아)</text><text x="510" y="130" text-anchor="end" font-size="13" fill="#1e293b">동쪽 (남미)</text>`),
 grade:'중학교 과학 · 날씨와 기후',rel:['walker','warm-pool','hadley','coriolis']},
{id:'walker',term:'워커 순환',aliases:[],
 short:'적도 태평양 위에서 공기가 동서로 크게 도는 바퀴',
 body:['따뜻한 서쪽 바다 위에서는 공기가 올라가 비구름을 만들고, 높은 곳에서 동쪽으로 흘러가요. 차가운 동쪽 바다 위에서는 공기가 내려오고, 아래에서는 무역풍이 되어 다시 서쪽으로 돌아와요.','영국 과학자 길버트 워커가 처음 알아내서 워커 순환이라고 불러요. 엘니뇨 때는 이 바퀴가 약해지고 비구름이 동쪽으로 옮겨 가요.'],
 fig:SV(170,AR+`<rect x="0" y="130" width="520" height="40" fill="#bfdbfe"/><rect x="0" y="130" width="200" height="40" fill="#fca5a5"/><path d="M110 118 V40 H410 V118 H110" fill="none" stroke="#2563eb" stroke-width="3" stroke-dasharray="8 6"/><line x1="110" y1="80" x2="110" y2="50" stroke="#2563eb" stroke-width="3" marker-end="url(#cxb)"/><line x1="410" y1="60" x2="410" y2="100" stroke="#2563eb" stroke-width="3" marker-end="url(#cxb)"/><line x1="300" y1="118" x2="220" y2="118" stroke="#1e293b" stroke-width="3" marker-end="url(#cxa)"/><text x="110" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">공기 상승 · 비</text><text x="410" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">공기 하강 · 맑음</text><text x="100" y="157" text-anchor="middle" font-size="12" fill="#1e293b">따뜻한 바다</text><text x="420" y="157" text-anchor="middle" font-size="12" fill="#1e293b">차가운 바다</text>`),
 grade:'중학교 과학 · 날씨와 기후',rel:['trade-wind','upwelling']},
{id:'upwelling',term:'용승',aliases:[],
 short:'깊은 바다의 차가운 물이 바다 표면으로 올라오는 현상',
 body:['바람이 바다 표면의 물을 먼 바다 쪽으로 밀어내면, 빈자리를 채우려고 깊은 곳의 차가운 물이 위로 올라와요. 이것이 용승이에요.','깊은 물에는 영양분이 많아서 용승이 일어나는 페루 앞바다는 플랑크톤과 물고기가 풍부한 큰 어장이에요. 엘니뇨로 용승이 약해지면 물고기가 줄어들어요.'],
 fig:SV(170,AR+`<rect x="0" y="40" width="520" height="130" fill="#1e3a8a"/><rect x="0" y="40" width="520" height="40" fill="#60a5fa"/><path d="M420 160 C400 130 440 100 420 70" fill="none" stroke="#bfdbfe" stroke-width="4" marker-end="url(#cxa)"/><line x1="380" y1="55" x2="250" y2="55" stroke="#1e293b" stroke-width="4" marker-end="url(#cxa)"/><rect x="460" y="20" width="60" height="150" fill="#a8a29e"/><text x="300" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">표면의 물이 밀려남</text><text x="300" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">깊은 곳 차가운 물이 올라옴</text><text x="490" y="15" text-anchor="middle" font-size="12" fill="#1e293b">해안</text>`),
 grade:'중학교 과학 · 해수의 성질과 순환',rel:['thermocline','trade-wind']},
{id:'thermocline',term:'수온약층',aliases:[],
 short:'따뜻한 위쪽 물과 차가운 아래쪽 물 사이, 온도가 급하게 바뀌는 층',
 body:['바다는 햇빛을 받는 위쪽만 따뜻하고, 깊은 곳은 아주 차가워요. 그 사이에서 깊이가 조금만 달라져도 수온이 크게 떨어지는 층이 수온약층이에요.','무역풍이 따뜻한 물을 서쪽으로 밀면 서쪽의 따뜻한 층이 두꺼워지고 동쪽은 얇아져 수온약층이 기울어요. 아래 슬라이더로 바람을 바꿔 보세요.'],
 viz(el){mini(el,{label:'무역풍 세기',min:0,max:12,step:1,val:6,unit:' m/s'},u=>{
   const t=u/6,dW=60+30*t,dE=Math.max(18,60-30*t);
   return [SV(160,`<rect x="0" y="20" width="520" height="140" fill="#1e3a8a"/><path d="M0 20 H520 V${20+dE} L0 ${20+dW}Z" fill="#f59e0b" opacity=".85"/><line x1="0" y1="${20+dW}" x2="520" y2="${20+dE}" stroke="#fff" stroke-width="3" stroke-dasharray="8 5"/><text x="10" y="14" font-size="12" font-weight="700" fill="#1e293b">서쪽</text><text x="510" y="14" text-anchor="end" font-size="12" font-weight="700" fill="#1e293b">동쪽</text><text x="260" y="150" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">차가운 깊은 물</text>`),
     u<=2?'바람이 약하면 따뜻한 층이 평평해져요. 엘니뇨 때의 모습이에요.':u>=9?'바람이 세면 수온약층이 더 가파르게 기울어요. 라니냐 때의 모습이에요.':'평소에는 서쪽이 깊고 동쪽이 얕게 기울어 있어요.']})},
 grade:'중학교 과학 · 해수의 성질과 순환',rel:['upwelling','kelvin']},
{id:'nino34',term:'Niño3.4 구역',aliases:['Niño3.4','엘니뇨 감시구역'],
 short:'엘니뇨를 판정할 때 수온을 재는 적도 태평양 한가운데 구역',
 body:['남위 5°~북위 5°, 서경 170°~120° 사이의 바다예요. 이 구역의 해수면 온도가 평년보다 얼마나 높은지(편차)를 3개월씩 평균 내어 엘니뇨와 라니냐를 판정해요.','+0.5°C 이상이면 엘니뇨, −0.5°C 이하면 라니냐예요. 우리나라 기상청은 이 구역을 ‘엘니뇨 감시구역’이라고 불러요.'],
 fig:SV(150,`<rect x="0" y="0" width="520" height="150" fill="#dbeafe"/><line x1="0" y1="75" x2="520" y2="75" stroke="#64748b" stroke-dasharray="3 4"/><rect x="230" y="50" width="150" height="50" fill="#fecaca" stroke="#b91c1c" stroke-width="3"/><text x="305" y="80" text-anchor="middle" font-size="14" font-weight="700" fill="#7f1d1d">Niño3.4</text><polygon points="0,0 60,0 50,60 0,90" fill="#a8a29e"/><polygon points="470,0 520,0 520,150 480,150 495,90" fill="#a8a29e"/><text x="8" y="72" font-size="11" fill="#1e293b">적도</text><text x="20" y="125" font-size="12" font-weight="700" fill="#1e293b">아시아·호주</text><text x="505" y="40" text-anchor="end" font-size="12" font-weight="700" fill="#1e293b">남미</text>`),
 grade:'중학교 과학 · 날씨와 기후',rel:['walker']},
{id:'warm-pool',term:'웜풀',aliases:[],
 short:'적도 서태평양에 고인, 29°C가 넘는 아주 따뜻한 바닷물',
 body:['무역풍이 따뜻한 바다 표면의 물을 계속 서쪽으로 밀어서, 인도네시아와 뉴기니 근처에 넓고 따뜻한 물웅덩이가 생겨요. ‘따뜻한(warm) 웅덩이(pool)’라는 뜻이에요.','웜풀 위에서는 공기가 활발하게 올라가 비구름이 많이 생겨요. 엘니뇨가 오면 웜풀이 동쪽으로 퍼져 나가요.'],
 grade:'중학교 과학 · 해수의 성질과 순환',rel:['trade-wind','walker']},
{id:'kelvin',term:'켈빈파',aliases:[],
 short:'적도를 따라 바다 속에서 동쪽으로 천천히 달리는 거대한 물결',
 body:['무역풍이 갑자기 약해지면, 서쪽에 쌓여 있던 따뜻한 물이 바다 속 물결처럼 적도를 따라 동쪽으로 이동해요. 이 물결을 켈빈파라고 불러요.','태평양을 건너는 데 두세 달이 걸려서, 바람이 바뀐 뒤 몇 달이 지나야 동쪽 바다가 따뜻해져요. 그래서 과학자들은 켈빈파를 보고 엘니뇨를 미리 예보해요.'],
 grade:'고등학교 지구과학 (중학생 도전)',rel:['thermocline']},

/* ---------- 지구와 우주: 대기대순환 ---------- */
{id:'sun-altitude',term:'태양 고도',aliases:['태양의 고도'],
 short:'해가 땅에서 얼마나 높이 떠 있는지를 나타내는 각도',
 body:['해가 머리 위 높이 떠 있을수록 햇빛이 땅을 똑바로 비추고, 낮게 떠 있을수록 비스듬히 비춰요. 똑바로 비추면 좁은 땅에 빛이 모여 더 뜨거워져요.','같은 날 같은 시각이라도 적도는 태양 고도가 높고, 북극과 남극으로 갈수록 낮아요. 우리나라에서는 여름에 높고 겨울에 낮아서 계절이 생겨요.'],
 viz(el){mini(el,{label:'태양 고도',min:10,max:90,step:1,val:60,unit:'°'},v=>{const t=v*Math.PI/180,bw=60,L=Math.min(bw/Math.sin(t),400),cx=260,gy=120,dx=Math.cos(t)*110,dy=Math.sin(t)*110;
   return [SV(150,`<rect y="${gy}" width="520" height="30" fill="#d9d3a8"/><polygon points="${cx-L/2},${gy} ${cx+L/2},${gy} ${cx+L/2-dx},${gy-dy} ${cx-L/2-dx},${gy-dy}" fill="#fde68a"/><line x1="${cx-L/2}" y1="${gy}" x2="${cx+L/2}" y2="${gy}" stroke="#f59e0b" stroke-width="8"/><text x="10" y="20" font-size="14" font-weight="700" fill="#1e293b">빛이 닿는 넓이: ${(1/Math.sin(t)).toFixed(1)}배</text>`),
   v>=70?'해가 높이 떠서 빛이 좁은 땅에 모여요. 아주 뜨거워요.':v>=35?'조금 비스듬해요. 빛이 조금 넓게 퍼져요.':'해가 낮게 떠서 빛이 아주 넓게 퍼져요. 땅이 잘 데워지지 않아요.']})},
 grade:'초등학교 6학년 과학 · 계절의 변화',rel:['global-circ']},
{id:'global-circ',term:'대기대순환',aliases:['대기 대순환'],
 short:'적도와 극지방의 온도 차이 때문에 지구 전체를 도는 커다란 공기의 흐름',
 body:['적도는 뜨겁고 극지방은 차가워요. 이 차이를 고르게 하려고 공기는 적도에서 올라가 극 쪽으로 흐르고, 식으면 내려와 다시 돌아와요.','지구가 돌고 있어서 이 흐름은 한 바퀴가 아니라 북반구와 남반구에 각각 세 개의 바퀴(해들리 순환, 페렐 순환, 극 순환)로 나뉘어요. 그래서 위도에 따라 무역풍, 편서풍, 극동풍이 불어요.'],
 fig:SV(170,AR+`<rect y="140" width="520" height="30" fill="#d9d3a8"/>${[[20,180,'#ef4444','해들리'],[180,340,'#16a34a','페렐'],[340,500,'#3b82f6','극']].map(([a,b,c,t])=>`<rect x="${a+8}" y="40" width="${b-a-16}" height="90" rx="14" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="8 6"/><text x="${(a+b)/2}" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="${c}">${t} 순환</text>`).join('')}<text x="100" y="160" text-anchor="middle" font-size="12" fill="#1e293b">무역풍</text><text x="260" y="160" text-anchor="middle" font-size="12" fill="#1e293b">편서풍</text><text x="420" y="160" text-anchor="middle" font-size="12" fill="#1e293b">극동풍</text><text x="20" y="160" font-size="11" fill="#1e293b">적도</text><text x="500" y="160" text-anchor="end" font-size="11" fill="#1e293b">북극</text>`),
 grade:'중학교 과학 · 기권과 날씨',rel:['hadley','coriolis','westerlies']},
{id:'hadley',term:'해들리 순환',aliases:[],
 short:'적도에서 올라간 공기가 위도 30° 근처에서 내려와 다시 적도로 돌아오는 공기 바퀴',
 body:['적도에서 데워진 공기는 하늘 높이 올라가 비구름을 만들고, 높은 곳에서 극 쪽으로 흘러가요. 위도 30° 근처에서 식어 내려온 공기는 땅 가까이에서 적도로 돌아가는데, 이 바람이 무역풍이에요.','공기가 내려오는 곳은 구름이 잘 생기지 않아서 사하라 사막처럼 큰 사막이 많아요. 영국의 조지 해들리가 1735년에 처음 설명해서 이런 이름이 붙었어요.'],
 grade:'중학교 과학 · 기권과 날씨',rel:['trade-wind','global-circ']},
{id:'coriolis',term:'코리올리 효과',aliases:['코리올리 힘','전향력'],
 short:'지구가 돌기 때문에 움직이는 공기나 물이 휘어 보이는 효과 (북반구는 오른쪽)',
 body:['도는 회전판 위에서 공을 똑바로 굴리면, 회전판 위에 앉은 사람 눈에는 공이 휘어 가는 것처럼 보여요. 공이 굴러가는 동안 회전판이 돌았기 때문이에요.','지구도 서쪽에서 동쪽으로 도는 커다란 회전판이에요. 그래서 북반구에서 움직이는 바람과 해류는 가는 방향의 오른쪽으로, 남반구에서는 왼쪽으로 휘어요. 휘는 정도는 극지방에서 가장 크고 적도에서는 거의 없어요.'],
 viz(el){mini(el,{label:'회전판 빠르기',min:0,max:4,step:.5,val:2},w=>{const R0=.45,a=1+w*w*R0*R0,c=R0*R0-1,T=(-2*R0+Math.sqrt(4*R0*R0-4*a*c))/(2*a);let d='';
   for(let i=0;i<=20;i++){const t=T*i/20,x=R0+t,y=w*R0*t,r=Math.hypot(x,y),an=Math.atan2(y,x)-w*t,ang=-Math.PI/2+an;d+=(i?'L':'M')+(260+65*r*Math.cos(ang)).toFixed(1)+' '+(75-65*r*Math.sin(ang)).toFixed(1)}
   return [SV(150,`<circle cx="260" cy="75" r="65" fill="#e0f2fe" stroke="#64748b"/><circle cx="260" cy="75" r="3" fill="#1e293b"/><line x1="260" y1="104" x2="260" y2="140" stroke="#94a3b8" stroke-dasharray="4 4"/><path d="${d}" fill="none" stroke="#ef4444" stroke-width="4"/><text x="10" y="20" font-size="13" font-weight="700" fill="#1e293b">빨간 길: 회전판 위에서 본 공</text><text x="10" y="140" font-size="12" fill="#64748b">점선: 멈췄을 때</text>`),
   w===0?'회전판이 멈추면 공은 똑바로 가요.':'회전판이 돌수록 공이 오른쪽(이 그림에서는 왼쪽 아래)으로 더 많이 휘어 보여요.']})},
 grade:'중학교 과학 · 기권과 날씨 (고등학교 지구과학에서 자세히)',rel:['trade-wind','global-circ']},
{id:'westerlies',term:'편서풍',aliases:[],
 short:'위도 30°~60° 사이에서 서쪽에서 동쪽으로 부는 바람',
 body:['우리나라는 위도 33°~38° 근처라서 편서풍 띠에 있어요. 그래서 구름과 비, 날씨가 대체로 서쪽에서 동쪽으로 옮겨 오고, 봄철 황사도 서쪽에서 날아와요.','하늘 아주 높은 곳에는 편서풍이 특히 세게 부는 제트 기류가 있어요. 서울에서 미국으로 가는 비행기가 돌아올 때보다 빨리 도착하는 것도 이 바람 덕분이에요.'],
 grade:'중학교 과학 · 기권과 날씨',rel:['global-circ','coriolis']},

/* ---------- 생명과 유전 ---------- */
{id:'dna',term:'DNA',aliases:[],
 short:'생물의 몸을 만드는 정보가 담긴 꼬인 사다리 모양의 분자',
 body:['DNA는 두 가닥이 꼬인 이중나선 모양이에요. 사다리의 가로대는 A·T·G·C 네 가지 염기가 짝을 지은 염기쌍이에요.','세포 하나하나에 거의 같은 DNA가 들어 있고, 세포가 나뉠 때마다 복사되어 전해져요. 사람 세포 하나의 DNA를 쭉 펴면 약 2m나 돼요.'],
 fig:SV(130,(()=>{let s='',p1='',p2='';for(let i=0;i<=26;i++){const x=20+i*18.5,a=Math.sin(i*.5)*40;p1+=(i?'L':'M')+x+' '+(65-a);p2+=(i?'L':'M')+x+' '+(65+a);s+=`<line x1="${x}" y1="${65-a}" x2="${x}" y2="${65+a}" stroke="${['#2563eb','#ea580c','#16a34a','#9333ea'][i%4]}" stroke-width="3" opacity=".7"/>`}return s+`<path d="${p1}" fill="none" stroke="#1e293b" stroke-width="3"/><path d="${p2}" fill="none" stroke="#1e293b" stroke-width="3"/>`})()),
 grade:'중학교 과학 · 생식과 유전',rel:['base-pair','gene']},
{id:'base-pair',term:'염기쌍',aliases:['염기 서열','염기서열','글자 순서'],
 short:'DNA 사다리의 가로대. A는 T와, G는 C와만 짝을 지어요',
 body:['DNA의 글자는 A(아데닌), T(티민), G(구아닌), C(사이토신) 네 가지예요. 한쪽 가닥에 A가 있으면 맞은편에는 반드시 T가, G가 있으면 반드시 C가 와요.','그래서 한쪽 가닥의 글자 순서(염기 서열)만 알면 다른 쪽을 알 수 있어요. 유전자 가위의 가이드 RNA도 이 짝짓기 규칙으로 자기 짝을 찾아가요. 아래 글자를 눌러 짝을 확인해 보세요.'],
 viz(el){const P={A:'T',T:'A',G:'C',C:'G'},col={A:'#2563eb',T:'#ea580c',G:'#16a34a',C:'#9333ea'};let seq='ATGCGTAC'.split('');
   const draw=()=>{el.innerHTML=`<svg viewBox="0 0 520 130" role="img" aria-label="염기쌍 짝짓기"><rect width="520" height="130" fill="#f8fafc"/>${seq.map((b,i)=>{const x=30+i*60;return`<g data-i="${i}" style="cursor:pointer"><rect x="${x}" y="12" width="44" height="40" rx="8" fill="${col[b]}"/><text x="${x+22}" y="39" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">${b}</text><line x1="${x+22}" y1="52" x2="${x+22}" y2="78" stroke="#94a3b8" stroke-width="3"/><rect x="${x}" y="78" width="44" height="40" rx="8" fill="#fff" stroke="${col[P[b]]}" stroke-width="3"/><text x="${x+22}" y="105" text-anchor="middle" font-size="20" font-weight="900" fill="${col[P[b]]}">${P[b]}</text></g>`}).join('')}</svg><p class="cxv">위쪽 글자를 누르면 A→T→G→C 순서로 바뀌고, 아래 짝이 저절로 정해져요.</p>`;
     el.querySelectorAll('g[data-i]').forEach(g=>g.onclick=()=>{const i=+g.dataset.i;seq[i]='ATGC'['ATGC'.indexOf(seq[i])+1]||'A';draw()})};draw()},
 grade:'중학교 과학 · 생식과 유전',rel:['dna','guide-rna']},
{id:'gene',term:'유전자',aliases:[],
 short:'DNA 가운데 단백질 하나를 만드는 방법이 적힌 부분',
 body:['DNA 전체가 요리책이라면 유전자는 그 안의 요리법 하나예요. 유전자의 글자 순서에 따라 세포는 어떤 단백질을 만들지 정해요. 사람에게는 단백질을 만드는 유전자가 약 2만 개 있어요.','키나 몸무게처럼 많은 특징은 유전자 하나가 아니라 수백 개의 유전자와 먹는 것, 운동, 환경이 함께 정해요.'],
 grade:'중학교 과학 · 생식과 유전',rel:['dna','mutation']},
{id:'mutation',term:'돌연변이',aliases:[],
 short:'DNA의 글자가 바뀌거나 빠지거나 더해지는 변화',
 body:['세포가 DNA를 복사할 때 실수하거나, 방사선·화학 물질이 DNA를 망가뜨린 뒤 잘못 고쳐지면 글자가 바뀌어요. 이것이 돌연변이예요.','대부분의 돌연변이는 아무 영향이 없거나 해로워요. 아주 드물게 생존에 도움이 되는 돌연변이가 생겨 오랜 세월 동안 쌓이면 생물이 진화하는 재료가 돼요.'],
 grade:'중학교 과학 · 생식과 유전',rel:['radiation','gene']},
{id:'radiation',term:'방사선',aliases:['전리 방사선','감마선'],
 short:'원자에서 나오는 아주 큰 에너지의 빛이나 입자',
 body:['빛에는 우리 눈에 보이는 빛 말고도 전파, 자외선, X선, 감마선 같은 여러 종류가 있어요. 그중 X선과 감마선처럼 에너지가 아주 큰 것은 원자에서 전자를 떼어 낼 수 있어서 ‘전리 방사선’이라고 불러요.','전리 방사선은 DNA를 끊을 수 있어 위험하지만, 병원의 X선 사진이나 암 치료처럼 조심해서 쓰면 쓸모가 많아요.'],
 fig:SV(110,`<defs><linearGradient id="cxsp" x1="0" x2="1"><stop offset="0" stop-color="#cbd5e1"/><stop offset=".45" stop-color="#fde68a"/><stop offset=".55" stop-color="#a78bfa"/><stop offset="1" stop-color="#b91c1c"/></linearGradient></defs><rect x="20" y="30" width="480" height="30" rx="6" fill="url(#cxsp)"/>${[['전파',50],['적외선',160],['가시광선',250],['자외선',320],['X선',400],['감마선',470]].map(([t,x])=>`<text x="${x}" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#1e293b">${t}</text>`).join('')}<text x="20" y="85" font-size="12" fill="#64748b">에너지 작음</text><text x="500" y="85" text-anchor="end" font-size="12" font-weight="700" fill="#b91c1c">에너지 큼 · DNA를 끊을 수 있음</text>`),
 grade:'중학교 과학 · 빛과 파동 / 과학과 기술',rel:['dna','mutation']},
{id:'crispr',term:'CRISPR',aliases:['CRISPR-Cas9','Cas9 단백질','Cas9'],
 short:'원하는 DNA 자리를 찾아가 정확히 자르는 유전자 가위',
 body:['CRISPR(크리스퍼)는 원래 세균이 바이러스를 막는 면역 장치예요. 가이드 RNA가 자를 곳의 주소를, Cas9 단백질이 가위 역할을 해요.','2012년 에마뉘엘 샤르팡티에와 제니퍼 다우드나가 이 장치를 원하는 DNA를 자르는 도구로 바꾸는 방법을 발표했고, 2020년 노벨 화학상을 받았어요.'],
 grade:'고등학교 생명과학 (중학생 도전)',rel:['guide-rna','pam']},
{id:'guide-rna',term:'가이드 RNA',aliases:[],
 short:'Cas9 가위에게 자를 곳의 글자 순서를 알려 주는 짧은 RNA',
 body:['RNA는 DNA와 비슷한 글자 사슬인데, T 대신 U를 써요. 가이드 RNA는 약 20글자로, 자르고 싶은 DNA와 짝이 맞는 순서로 만들어요.','Cas9은 가이드 RNA를 붙잡고 DNA를 훑다가 짝이 딱 맞는 곳을 만나면 멈춰요. 주소를 바꾸고 싶으면 가이드 RNA만 새로 만들면 돼요.'],
 grade:'고등학교 생명과학 (중학생 도전)',rel:['base-pair','pam']},
{id:'pam',term:'PAM 표지',aliases:['표지 NGG','NGG','PAM'],
 short:'Cas9이 자르기 전에 꼭 확인하는 짧은 글자 표지 (N-G-G)',
 body:['Cas9은 가이드와 같은 순서를 찾아도 바로 뒤에 NGG(아무 글자 + G + G)가 있어야만 잘라요. 이 표지를 PAM이라고 해요.','세균의 DNA에는 이 표지가 없어서, Cas9이 자기 세균의 DNA는 자르지 않고 바이러스 DNA만 자를 수 있어요. 안전장치인 셈이에요.'],
 grade:'고등학교 생명과학 (중학생 도전)',rel:['crispr','guide-rna']},

/* ---------- 물질과 에너지: 몸집 법칙 ---------- */
{id:'area-volume',term:'넓이와 부피',aliases:['단면적','겉넓이','부피'],
 short:'길이가 k배가 되면 넓이는 k×k배, 부피는 k×k×k배',
 body:['한 변이 1cm인 정육면체의 한 면 넓이는 1cm², 부피는 1cm³이에요. 한 변을 2cm로 늘리면 넓이는 2×2 = 4cm², 부피는 2×2×2 = 8cm³이 돼요.','단면적은 물체를 잘랐을 때 생기는 면의 넓이예요. 뼈의 단면적이 클수록 더 큰 힘을 버틸 수 있어요. 아래 슬라이더로 변의 길이를 바꿔 보세요.'],
 viz(el){mini(el,{label:'한 변의 길이',min:1,max:4,step:1,val:2,unit:' cm'},k=>{
   const c=26,ox=40,oy=150;let sq='',cu='';
   for(let i=0;i<k;i++)for(let j=0;j<k;j++)sq+=`<rect x="${ox+i*c}" y="${oy-(j+1)*c}" width="${c}" height="${c}" fill="#bfdbfe" stroke="#2563eb"/>`;
   const x0=300,d=c*.5;for(let z=k-1;z>=0;z--)for(let j=0;j<k;j++)for(let i=0;i<k;i++){const x=x0+i*c+z*d,y=oy-(j+1)*c-z*d;cu+=`<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="#fed7aa" stroke="#ea580c"/>`}
   return [SV(170,sq+cu+`<text x="${ox}" y="166" font-size="13" font-weight="700" fill="#2563eb">넓이 ${k*k}칸</text><text x="${x0}" y="166" font-size="13" font-weight="700" fill="#ea580c">부피 ${k**3}칸</text>`),
     `길이 ${k}배 → 넓이 <b>${k*k}배</b>, 부피 <b>${k**3}배</b>. 부피가 넓이보다 훨씬 빨리 커져요.`]})},
 grade:'초등 5·6학년 수학 (넓이와 부피) · 중학교 과학 (힘)',rel:['pressure']},
{id:'pressure',term:'압력',aliases:[],
 short:'일정한 넓이를 누르는 힘의 크기 (압력 = 힘 ÷ 넓이)',
 body:['같은 무게라도 좁은 곳을 누르면 압력이 커지고, 넓은 곳에 퍼지면 작아져요. 하이힐 굽에 밟히면 아프고 운동화에 밟히면 덜 아픈 이유예요.','뼈가 버틸 수 있는 압력에는 한계가 있어요. 몸무게(힘)가 늘어나는 만큼 뼈의 단면적(넓이)이 늘지 않으면 뼈가 받는 압력이 커져서 부러질 수 있어요.'],
 viz(el){mini(el,{label:'누르는 면의 넓이',min:1,max:5,step:1,val:2,unit:' 칸'},a=>{
   const w=a*50;return [SV(150,`<rect x="${260-w/2}" y="40" width="${w}" height="50" fill="#94a3b8" stroke="#1e293b"/><text x="260" y="70" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">10 kg</text><rect x="20" y="90" width="480" height="40" fill="#fde68a"/>${Array.from({length:a},(_,i)=>`<line x1="${260-w/2+25+i*50}" y1="92" x2="${260-w/2+25+i*50}" y2="${92+Math.min(36,60/a)}" stroke="#b91c1c" stroke-width="${Math.max(2,8/a)}"/>`).join('')}`),
     `같은 무게를 ${a}칸에 나누면 한 칸이 받는 압력은 <b>${(10/a).toFixed(1)}</b>. 넓을수록 압력이 작아요.`]})},
 grade:'중학교 과학 · 힘과 운동',rel:['area-volume']},

/* ---------- 물질과 에너지: 빛 ---------- */
{id:'refraction',term:'굴절',aliases:[],
 short:'빛이 다른 물질로 들어갈 때 경계에서 꺾이는 현상',
 body:['빛은 공기, 물, 유리 속에서 달리는 빠르기가 달라요. 그래서 비스듬히 다른 물질로 들어가면 경계에서 방향이 꺾여요.','물컵에 꽂은 빨대가 꺾여 보이는 것, 수영장 바닥이 실제보다 얕아 보이는 것, 무지개가 생기는 것이 모두 굴절 때문이에요.'],
 fig:SV(160,AR+`<rect x="0" y="80" width="520" height="80" fill="#bfdbfe"/><text x="10" y="74" font-size="12" fill="#1e293b">공기</text><text x="10" y="100" font-size="12" fill="#1e293b">물</text><line x1="260" y1="20" x2="260" y2="150" stroke="#94a3b8" stroke-dasharray="4 4"/><line x1="170" y1="10" x2="260" y2="80" stroke="#ea580c" stroke-width="4"/><line x1="260" y1="80" x2="315" y2="155" stroke="#ea580c" stroke-width="4"/><line x1="260" y1="80" x2="350" y2="150" stroke="#ea580c" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/><text x="330" y="130" font-size="12" fill="#ea580c">꺾인 빛</text>`),
 grade:'초등 6학년 과학 · 빛과 렌즈 / 중학교 과학 · 빛과 파동',rel:['refractive-index','reflection']},
{id:'refractive-index',term:'굴절률',aliases:['굴절률 n'],
 short:'빛이 그 물질에서 얼마나 느려지고 꺾이는지를 나타내는 수',
 body:['진공에서 빛의 빠르기를 그 물질 속 빛의 빠르기로 나눈 값이에요. 공기는 약 1.00, 물은 1.33, 유리는 약 1.5, 다이아몬드는 2.42예요.','두 물질의 굴절률 차이가 클수록 빛이 많이 꺾이고, 같으면 꺾이지 않아요. 아래 슬라이더로 아래쪽 물질의 굴절률을 바꿔 보세요.'],
 viz(el){mini(el,{label:'아래 물질 굴절률',min:1,max:2.4,step:.01,val:1.33,unit:''},n=>{
   const t1=45*Math.PI/180,t2=Math.asin(Math.sin(t1)/n),x2=260+70*Math.tan(t2);
   return [SV(160,`<rect x="0" y="80" width="520" height="80" fill="#bfdbfe" fill-opacity="${Math.min(1,(n-1)*1.2+.1)}"/><line x1="260" y1="10" x2="260" y2="155" stroke="#94a3b8" stroke-dasharray="4 4"/><line x1="190" y1="10" x2="260" y2="80" stroke="#ea580c" stroke-width="4"/><line x1="260" y1="80" x2="${x2}" y2="150" stroke="#ea580c" stroke-width="4"/><text x="10" y="74" font-size="12" fill="#1e293b">공기 1.00</text><text x="10" y="100" font-size="12" font-weight="700" fill="#1e293b">n = ${n.toFixed(2)}</text>`),
     n<1.02?'굴절률이 공기와 같으면 빛이 꺾이지 않아요.':`45°로 들어간 빛이 <b>${(t2*180/Math.PI).toFixed(1)}°</b>로 꺾였어요. ${n>=2.3?'다이아몬드만큼 크게 꺾여요!':''}`]})},
 grade:'중학교 과학 · 빛과 파동',rel:['refraction','snell']},
{id:'snell',term:'스넬의 법칙',aliases:[],
 short:'n₁ × sin(들어간 각) = n₂ × sin(꺾인 각)',
 body:['1621년 네덜란드의 빌레브로르트 스넬이 정리한 법칙이에요. 두 물질의 굴절률과 빛이 들어가는 각도를 알면, 빛이 몇 도로 꺾일지 계산할 수 있어요.','sin(사인)은 각도를 비율로 바꿔 주는 계산이에요. 중학교 3학년 수학의 삼각비에서 배워요. 지금은 “굴절률이 큰 쪽에서 빛이 법선 쪽으로 더 많이 꺾인다”고 기억하면 충분해요.'],
 grade:'중학교 3학년 수학 · 삼각비 (중학생 도전)',rel:['refractive-index']},
{id:'reflection',term:'반사',aliases:[],
 short:'빛이 물체 표면에 부딪혀 되돌아 나오는 현상',
 body:['거울처럼 매끄러운 면에서는 빛이 들어온 각도와 같은 각도로 튕겨 나가요. 투명한 유리도 표면에서 빛의 일부(약 4%)를 반사해서, 유리창에 내 얼굴이 흐릿하게 비쳐요.','두 물질의 굴절률이 같으면 경계에서 반사도 거의 일어나지 않아요. 그래서 유리를 식용유에 넣으면 경계가 보이지 않아요.'],
 grade:'초등 6학년 과학 · 빛과 렌즈 / 중학교 과학 · 빛과 파동',rel:['refraction']},
{id:'retina',term:'망막',aliases:[],
 short:'눈 안쪽에서 빛을 받아 신호로 바꾸는 얇은 막',
 body:['눈의 렌즈(수정체)가 모은 빛은 눈 안쪽 벽의 망막에 맺혀요. 망막의 시각 세포가 빛을 흡수해서 신경 신호로 바꾸면, 뇌가 그것을 그림으로 읽어요.','빛을 흡수해야 볼 수 있으니, 완전히 투명해서 빛이 그냥 통과하는 망막으로는 아무것도 볼 수 없어요.'],
 grade:'중학교 과학 · 자극과 반응',rel:['refraction']}
]);
})();
