/* 노드 모듈: 헐크와 DNA·방사선 (질문 가지치기 랩의 첫 질문을 탐험 랩 형식으로 옮김)
   실험실: 방사선 세기를 바꿔 DNA 이중나선의 가로대(염기쌍)를 끊고, 수선 효소를 출동시켜 돌연변이를 찾습니다. */
(function(){
const {clamp}=Lab.util;
const C={ink:'#1e293b',mute:'#94a3b8',acc:'#ea580c',sup:'#2563eb',bg:'#f8fafc'};
const R=24,ORDER=[7,15,2,19,11,4,22,9,17,0,13,20,5,23,1,10,18,3,14,8,21,6,16,12];
const DOSE=['없음','아주 약함','약함','약함','보통','보통','보통','강함','강함','매우 강함','매우 강함'];

let dose=4,fixed=false,root=null,ctx=null,ro=null,repaired={};
const q=s=>root.querySelector(s);
const broken=()=>ORDER.slice(0,Math.round(dose*1.6));
const mutated=()=>broken().filter((_,i)=>i%4===1);

const HTML=`
<div class="nd-story" data-end="실험실에서 방사선 쏘아 보기 ↓">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">💚</span>
    <h4>헐크는 정말 가능할까?</h4>
    <p>만화 속 과학자 브루스 배너는 실험 사고로 감마선을 맞았어요. 그 뒤로 화가 나면 초록색 거인 헐크로 변해요.</p>
    <p>진짜로 방사선을 맞으면 몸이 커지고 힘이 세질까요? 답을 찾으려면 먼저 우리 몸의 ‘설계도’를 알아야 해요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🧬</span>
    <h4>우리 몸의 설계도, DNA</h4>
    <p>레고를 조립할 때 설명서를 보죠? 우리 몸의 세포 하나하나에도 몸을 만드는 설명서가 들어 있어요. 이 설명서가 <b>DNA</b>예요.</p>
    <p>DNA는 꼬인 사다리처럼 생겼어요. 사다리의 가로대는 A, T, G, C 네 글자로 된 <b>염기쌍</b>이에요. A는 T하고만, G는 C하고만 짝을 지어요.</p>
    <p>설명서 가운데 단백질 하나를 만드는 방법이 적힌 부분을 <b>유전자</b>라고 해요.</p>
    <details class="think"><summary>🤔 세포 하나에 든 DNA를 쭉 펴면 길이가 얼마나 될까?</summary>약 2m나 돼요! 이 긴 실이 눈에 보이지도 않는 작은 세포 속에 돌돌 감겨 들어 있어요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">⚡</span>
    <h4>방사선은 사다리를 툭! 끊어요</h4>
    <p><b>방사선</b>은 눈에 보이지 않는 아주 센 에너지예요. 감마선처럼 센 방사선이 세포를 지나가면 DNA 사다리가 툭툭 끊어져요.</p>
    <p>설명서 페이지가 찢어지는 것과 비슷해요. 찢어진 설명서로는 몸을 제대로 만들 수 없겠죠?</p>
    <p class="try">🩻 <b>생활 속 과학</b> 병원에서 X선 사진을 찍을 때 무거운 앞치마를 두르는 것을 본 적 있나요? 그 앞치마는 방사선을 막아서 DNA를 지켜 줘요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🔧</span>
    <h4>세포 안에는 수리공이 있어요</h4>
    <p>다행히 세포 안에는 끊어진 DNA를 이어 붙이는 수리공이 있어요. 대부분은 깔끔하게 고쳐요.</p>
    <p>그런데 한꺼번에 많이 끊어지면 수리공도 급해져요. 서둘러 붙이다가 글자가 바뀌거나 빠지기도 해요. 이렇게 DNA 글자가 바뀌는 것을 <b>돌연변이</b>라고 해요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🦸</span>
    <h4>그래서 헐크가 될 수 있을까?</h4>
    <p>아쉽지만 아니에요. 돌연변이는 초능력보다 세포를 망가뜨리거나 병을 일으키는 경우가 훨씬 많아요.</p>
    <p>게다가 키와 근육은 유전자 하나가 정하는 게 아니에요. 아주 많은 유전자와 먹는 음식, 운동이 함께 정해요.</p>
    <details class="think"><summary>🤔 방사선은 늘 나쁘기만 할까?</summary>아니에요. 병원에서는 방사선으로 암세포의 DNA를 끊어서 암을 치료해요. 같은 성질도 어떻게 쓰느냐에 따라 달라져요.</details>
  </div>
</div>
<div class="nd-lab">
  <div>
    <h3>실험실 조종판</h3>
    <div class="nd-k"><label for="hk-dose">방사선 세기</label><span id="hk-doseV"></span></div>
    <input type="range" id="hk-dose" min="0" max="10" step="1" value="4">
    <div class="nd-num"><label for="hk-doseN">직접 입력</label><input type="number" id="hk-doseN" min="0" max="10" step="1" value="4">단계 (0~10)</div>
    <div class="nd-btns"><button type="button" class="btn" id="hk-fix">수선 효소 출동</button><button type="button" class="btn alt" id="hk-again">다시 쏘기</button></div>
    <div class="nd-verdict" id="hk-verdict"><div class="l2">DNA 상태</div><div class="big" id="hk-vBig"></div></div>
    <dl class="nd-facts" id="hk-facts"></dl>
  </div>
  <div class="nd-fig">
    <h3>DNA 이중나선에 감마선 쏘아 보기</h3>
    <svg id="hk-svg" height="190" role="img" aria-label="DNA 이중나선과 끊어진 가로대"></svg>
    <p class="nd-cap" id="hk-cap"></p>
    <p class="note">가로대 24칸은 DNA의 아주 작은 조각을 크게 그린 모식도예요.</p>
  </div>
</div>
<div class="sec nd-body">
  <h3>한눈에 정리: 설계도가 끊기면 어떻게 될까?</h3>
  <div class="nd-steps">
    <div><b>DNA</b>꼬인 사다리 모양. 가로대는 A·T·G·C 네 글자로 된 염기쌍이에요.</div>
    <div><b>방사선</b>감마선처럼 강한 방사선은 사다리를 끊어 버려요.</div>
    <div><b>수선과 돌연변이</b>세포는 대부분 고치지만, 가끔 잘못 이어 붙여 글자가 바뀌어요.</div>
  </div>
  <p>DNA는 몸의 설계도이고, 센 방사선은 그 설계도를 끊어요. 세포가 고치다가 글자가 바뀌면 돌연변이가 생기지만, 그것이 초능력이 되는 일은 없어요.</p>
  <details class="nd-deep" id="hk-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p><b>전리 방사선</b>은 원자에서 전자를 떼어 낼 만큼 에너지가 큰 방사선이에요. 감마선, X선이 여기에 들어가요. DNA를 직접 끊기도 하고, 몸속 물 분자를 쪼개 만든 활성산소가 DNA를 공격하기도 해요.</p>
    <p>두 가닥이 한꺼번에 끊기는 <b>이중 가닥 절단</b>은 고치기 가장 어려워요. 세포가 서둘러 이어 붙이다 글자가 빠지거나 더해지기 쉬워요. 이 실험실에서 ‘잘못 이어진 곳’이 바로 그런 경우예요.</p>
    <p><b>생각해 볼 점</b>: 몸이 커지는 것은 유전자 하나로 정해지지 않아요. 키와 근육에는 수많은 유전자와 영양, 호르몬이 함께 관여해요. 그래서 방사선 한 번으로 헐크가 되는 일은 과학적으로 불가능해요.</p>
  </details>
</div>`;

function facts(){const b=broken(),m=mutated();return[
  ['방사선 세기',`${dose}단계 (${DOSE[dose]})`],
  ['끊어진 가로대',`${b.length}곳 / ${R}칸`],
  ['정상 수선',fixed?`${b.length-m.length}곳`:'수선 전'],
  ['돌연변이',fixed?`${m.length}곳`:'수선 전']]}
function state(){const b=broken(),m=mutated();
  if(!b.length)return['멀쩡한 DNA','#0f766e'];
  if(!fixed)return[`${b.length}곳이 끊어짐`,'#c2410c'];
  return m.length?[`돌연변이 ${m.length}곳`,'#1d4ed8']:['모두 정상 수선','#0f766e']}

function draw(){
  const svg=root&&root.isConnected&&q('#hk-svg');if(!svg||!svg.clientWidth)return;
  const w=svg.clientWidth,H=190,b=broken(),m=mutated();
  let s=`<rect width="${w}" height="${H}" fill="${C.bg}"/>`,p1='',p2='',rungs='';
  for(let i=0;i<R;i++){const x=24+i*(w-48)/(R-1),a=Math.sin(i*.55)*55,y1=95-a,y2=95+a;
    p1+=(i?'L':'M')+x.toFixed(1)+' '+y1.toFixed(1);p2+=(i?'L':'M')+x.toFixed(1)+' '+y2.toFixed(1);
    const isB=b.includes(i),isM=m.includes(i),mid=(y1+y2)/2;
    if(isB&&!fixed)rungs+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${mid-6}" stroke="${C.acc}" stroke-width="4"/><line x1="${x}" y1="${mid+6}" x2="${x}" y2="${y2}" stroke="${C.acc}" stroke-width="4"/><text x="${x}" y="${mid+5}" font-size="14" text-anchor="middle" fill="${C.acc}" font-weight="700">×</text>`;
    else rungs+=`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" stroke="${fixed&&isM?C.sup:C.mute}" stroke-width="${fixed&&isM?5:3}" opacity="${fixed&&isM?1:.6}"/>`;}
  s+=rungs+`<path d="${p1}" fill="none" stroke="${C.ink}" stroke-width="3"/><path d="${p2}" fill="none" stroke="${C.ink}" stroke-width="3"/>`;
  if(dose>0&&!fixed){for(let k=0;k<3;k++){const x=w*(.25+k*.25);s+=`<path d="M${x-30} 4 l10 10 l-8 2 l12 12" fill="none" stroke="${C.acc}" stroke-width="2.5" opacity="${clamp(dose/10,.3,1)}"/>`}
    s+=`<text x="8" y="18" font-size="12" font-weight="700" fill="${C.acc}">감마선 ${DOSE[dose]}</text>`}
  svg.innerHTML=s;
  const [nm,col]=state();q('#hk-verdict').style.background=col;q('#hk-vBig').textContent=nm;
  q('#hk-doseV').textContent=`${dose}단계 · ${DOSE[dose]}`;
  q('#hk-facts').innerHTML=facts().map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('');
  q('#hk-cap').innerHTML=fixed?`끊어진 ${b.length}곳 중 <strong>${b.length-m.length}곳은 정상 수선</strong>, <strong style="color:${C.sup}">${m.length}곳은 잘못 이어져 돌연변이</strong>가 되었어요 (파란 가로대).`
    :b.length?`가로대 <strong>${b.length}곳이 끊어졌어요.</strong> 세포의 수선 효소를 출동시켜 보세요.`:'방사선이 없으면 DNA는 멀쩡해요. 방사선 세기를 올려 보세요.';
}
function setDose(v,src){dose=Math.round(clamp(v,0,10));fixed=false;if(src!=='range')q('#hk-dose').value=dose;if(src!=='num')q('#hk-doseN').value=dose;draw();
  if(src==='mount')return;if(dose===10)ctx.mission('max')}
function repair(){
  if(!broken().length){ctx.toast('끊어진 곳이 없어요. 먼저 방사선을 쏘아 보세요');return}
  fixed=true;draw();const m=mutated().length;
  ctx.log(`방사선 ${dose}단계에서 ${broken().length}곳이 끊어지고, 수선 후 돌연변이 ${m}곳 확인`);
  if(m>0)ctx.mission('repair');
  repaired[dose<=3?'low':dose>=8?'high':'mid']=m;
  if('low' in repaired&&'high' in repaired)ctx.mission('compare');
}

Lab.register({
  id:'hulk-dna',area:'생명과 유전',short:'헐크와 DNA',icon:'fa-dna',
  tags:['생명과학','DNA·방사선'],
  q:'헐크는 어떻게 초록 거인이 됐을까?',
  kw:['헐크','히어로','슈퍼히어로','마블','어벤져스','초능력','변신','거인','DNA','유전자','유전','방사선','감마선','돌연변이','세포','암'],
  next:['crispr','square-cube'],
  hello:'헐크가 진짜 가능한지, 몸의 설계도부터 살펴볼까?',
  record:[
    {q:'방사선 세기를 10단계로 올리니 DNA는 어떻게 되었나요?',o:['끊어진 곳이 많아졌다','끊어진 곳이 줄었다','변화가 없었다']},
    {q:'수선 효소를 출동시킨 뒤 무엇이 남았나요?',starter:'고친 뒤에는',ph:'예: 잘못 이어진 돌연변이 2곳이 남았다'},
    {q:'약한 방사선과 강한 방사선 가운데 돌연변이가 더 많이 생긴 쪽은?',o:['강한 방사선','약한 방사선','둘이 같았다']}
  ],
  missions:[
    {id:'max',short:'가장 센 방사선',t:'방사선 세기를 10단계(매우 강함)까지 올리고 몇 곳이 끊어지는지 보세요',xp:50},
    {id:'repair',short:'돌연변이 찾기',t:'수선 효소를 출동시켜 잘못 이어진 돌연변이 자리를 찾아보세요',xp:50},
    {id:'compare',short:'약한·강한 방사선 비교',t:'약한 방사선(3단계 이하)과 강한 방사선(8단계 이상)에서 각각 수선해 보고 돌연변이 수를 비교하세요',xp:50}
  ],
  ai:{prompt:'AI에게 “감마선을 맞으면 정말 몸이 커질 수 있어?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['방사선이 DNA를 끊는다는 원리를 말했나요?','‘수선 실패 = 돌연변이’라는 실험실 결과와 맞나요?','돌연변이는 초능력보다 세포 손상·암으로 이어지는 경우가 많다고 했나요?']},
  quiz:{q:'감마선을 맞은 세포에서 가장 먼저 생기는 일은?',
    o:['설계도인 DNA 사다리가 끊어진다','근육에 힘이 바로 생긴다','피부가 초록색으로 칠해진다'],a:0,
    why:'맞아요! 방사선은 설계도인 DNA를 끊어요. 수리공이 서둘러 잘못 붙인 자리에서 돌연변이가 생겨요.',
    hint:'아쉬워요. 방사선 세기를 올리고 DNA 그림에서 무엇이 바뀌는지 다시 살펴보세요.'},
  mount(el,c){
    root=el;ctx=c;el.innerHTML=HTML;
    q('#hk-deep').open=c.profile.level==='m';
    q('#hk-dose').oninput=e=>setDose(+e.target.value,'range');
    q('#hk-doseN').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v)){e.target.value=dose;return}setDose(v,'num');e.target.value=dose};
    q('#hk-fix').onclick=repair;
    q('#hk-again').onclick=()=>{fixed=false;draw();ctx.toast('수선 전 상태로 되돌렸어요')};
    if(ro)ro.disconnect();ro=new ResizeObserver(draw);ro.observe(q('#hk-svg'));
    setDose(dose,'mount');
  },
  snapshot(){const [nm]=state();return{title:`방사선 ${dose}단계: ${nm}`,values:facts(),figs:[q('#hk-svg')]}},
  report:{
    method:'웹 실험실에서 방사선 세기(0~10단계)를 슬라이더와 숫자로 바꾸며 DNA 이중나선 모식도의 가로대(염기쌍)가 몇 곳 끊어지는지 관찰했다. 이어서 수선 효소를 출동시켜 정상 수선된 곳과 잘못 이어진 돌연변이 자리를 세었다. 실험실은 원리를 보여 주는 모식도이며 실제 세포의 손상 확률을 계산한 것은 아니다.',
    conclude(st,esc){
      const rows=st.snaps.map(s=>s.values);
      let t=rows.length?`기록한 ${rows.length}개 결과(${st.snaps.map(s=>esc(s.title)).join(', ')})를 비교한 결과, `:'';
      t+='방사선이 강할수록 DNA 가로대가 더 많이 끊어졌고, 수선 과정에서 일부가 잘못 이어져 돌연변이가 생겼다. 따라서 방사선은 유전 정보를 손상시키며, 돌연변이는 초능력보다 세포 손상이나 질병으로 이어질 가능성이 크다. 몸집이나 근육은 유전자 하나로 정해지지 않으므로 헐크 같은 변신은 과학적으로 일어나기 어렵다.';
      return t;
    },
    sources:[
      ['세계보건기구(WHO), Ionizing radiation and health effects','who.int/news-room/fact-sheets/detail/ionizing-radiation-and-its-health-effects'],
      ['미국 국립인간게놈연구소(NHGRI), Talking Glossary: Mutation','genome.gov/genetics-glossary/Mutation'],
      ['중학교 과학 교과서, 생식과 유전 단원','']
    ]
  }
});
})();
