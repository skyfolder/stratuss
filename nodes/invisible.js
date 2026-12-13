/* 노드 모듈: 투명인간과 빛의 굴절
   실험실: 블록 굴절률과 주변 물질을 바꾸면 스넬의 법칙에 따라 빛이 꺾이고, 굴절률이 같아지면 블록이 사라집니다. */
(function(){
const {clamp}=Lab.util;
const C={ink:'#1e293b',mute:'#94a3b8',acc:'#ea580c',sup:'#2563eb',bg:'#f8fafc'};
const MED=[['공기',1],['물',1.33],['식용유',1.47]];
const THETA=40;

let nb=1.5,nm=1,root=null,ctx=null,ro=null,vanished={};
const q=s=>root.querySelector(s);
const t2deg=()=>Math.asin(clamp(nm*Math.sin(THETA*Math.PI/180)/nb,-1,1))*180/Math.PI;
/* 수직 입사 반사율 (프레넬 식) */
const refl=()=>((nb-nm)/(nb+nm))**2;
const medName=()=>(MED.find(([,v])=>v===nm)||['주변'])[0];

const HTML=`
<div class="nd-story" data-end="실험실에서 블록 사라지게 하기 ↓">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">👻</span>
    <h4>투명인간이 되고 싶나요?</h4>
    <p>투명인간은 영화와 만화의 단골 주인공이에요. 그런데 이상한 점이 있어요. 유리창은 투명한데, 우리는 거기에 유리가 있다는 걸 알아볼 수 있어요.</p>
    <p>투명한데 왜 보일까요? 이 비밀을 풀면 투명인간이 가능한지도 알 수 있어요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🥤</span>
    <h4>물컵 속 빨대가 꺾여 보여요</h4>
    <p>물컵에 빨대를 꽂고 옆에서 보면, 물 표면에서 빨대가 똑 꺾여 보여요. 빨대가 부러진 걸까요? 아니에요!</p>
    <p>빛이 공기에서 물로 들어갈 때 길이 꺾이기 때문이에요. 이것을 <b>굴절</b>이라고 해요. 운동장에서 모래밭으로 비스듬히 달려 들어가면, 먼저 모래에 닿은 발이 느려져서 몸이 옆으로 틀어지는 것과 비슷해요.</p>
    <p class="try">🥤 <b>집에서 해 보기</b> 투명한 컵에 물을 붓고 빨대나 연필을 꽂아 보세요. 옆에서 볼 때와 위에서 볼 때 어떻게 다른가요?</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🔢</span>
    <h4>얼마나 꺾일지 정하는 숫자</h4>
    <p>물질마다 빛이 꺾이는 정도가 달라요. 이것을 숫자로 나타낸 것이 <b>굴절률</b>이에요. 공기는 1.00, 물은 1.33, 유리는 약 1.5예요.</p>
    <p>두 물질의 숫자 차이가 클수록 빛이 많이 꺾이고, 경계에서 튕겨 나오는 빛, 곧 <b>반사</b>도 많아져요. 우리가 유리를 알아보는 건 이렇게 꺾이고 튕긴 빛 덕분이에요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🫙</span>
    <h4>식용유 속으로 사라지는 유리</h4>
    <p>그럼 굴절률이 주변과 똑같으면 어떻게 될까요? 빛이 꺾이지도, 튕기지도 않고 그대로 지나가요. 그래서 물체가 사라진 것처럼 보여요!</p>
    <p>실제로 유리 막대를 식용유(굴절률 약 1.47)에 넣으면 거의 보이지 않아요.</p>
    <details class="think"><summary>🤔 그럼 사람이 투명해지려면 어떻게 해야 할까?</summary>몸 전체의 굴절률이 공기(1.00)와 같아야 해요. 그런데 우리 몸은 물, 단백질, 지방처럼 굴절률이 다른 물질이 섞여 있어서 거의 불가능해요.</details>
  </div>
</div>
<div class="nd-lab">
  <div>
    <h3>실험실 조종판</h3>
    <div class="nd-k"><label for="iv-nb">블록 굴절률</label><span id="iv-nbV"></span></div>
    <input type="range" id="iv-nb" min="1" max="2" step="0.01" value="1.5">
    <div class="nd-num"><label for="iv-nbN">직접 입력</label><input type="number" id="iv-nbN" min="1" max="2" step="0.01" value="1.5"></div>
    <div class="nd-k"><span>주변 물질</span></div>
    <div class="nd-btns" id="iv-med">${MED.map(([l,v])=>`<button type="button" class="btn alt" data-m="${v}">${l} ${v.toFixed(2)}</button>`).join('')}</div>
    <div class="nd-verdict" id="iv-verdict"><div class="l2">블록이 보일까?</div><div class="big" id="iv-vBig"></div></div>
    <dl class="nd-facts" id="iv-facts"></dl>
  </div>
  <div class="nd-fig">
    <h3>빛을 쏘아 블록을 사라지게 하기</h3>
    <svg id="iv-svg" height="250" role="img" aria-label="빛의 굴절 시뮬레이션"></svg>
    <p class="nd-cap" id="iv-cap"></p>
  </div>
</div>
<div class="sec nd-body">
  <h3>한눈에 정리: 꺾이지 않으면 보이지 않는다</h3>
  <div class="nd-steps">
    <div><b>굴절</b>빛은 다른 물질로 들어갈 때 경계에서 꺾여요.</div>
    <div><b>굴절률 n</b>꺾이는 정도를 정하는 수. 공기 1.00, 물 1.33, 유리 약 1.5.</div>
    <div><b>사라지는 블록</b>굴절률이 주변과 같으면 꺾이지도 반사되지도 않아요.</div>
  </div>
  <p>빛이 꺾이고(굴절) 튕겨서(반사) 우리는 투명한 물체도 알아봐요. 굴절률이 주변과 같아지면 빛이 그대로 지나가서 물체가 사라진 것처럼 보여요.</p>
  <details class="nd-deep" id="iv-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p>꺾이는 각도는 <b>스넬의 법칙</b> n₁ × sin(들어간 각) = n₂ × sin(꺾인 각)으로 계산해요. 실험실에서 빛이 꺾이는 각도도 이 식으로 구했어요.</p>
    <p>경계에서 반사되는 빛의 양도 굴절률 차이로 정해져요. 빛이 수직으로 들어갈 때 반사율은 <b>((n₂−n₁) ÷ (n₂+n₁))²</b>이에요. 공기와 유리(1.5) 사이에서는 약 4%가 반사되고, 굴절률이 같으면 0%가 돼요. 실험실의 ‘경계 반사’ 값이 이 식으로 계산한 거예요.</p>
    <p>사람 몸은 물, 단백질, 지방처럼 굴절률이 서로 다른 물질이 섞여 있어요. 그래서 몸 전체를 공기(1.00)와 같게 만드는 것은 불가능에 가까워요. 실제로 해파리나 유리개구리 같은 동물은 몸의 굴절률을 물과 비슷하게 맞춰 바닷속에서 거의 투명해 보여요.</p>
    <p><b>생각해 볼 점</b>: 완전히 투명해진 사람은 앞을 볼 수 있을까요? 눈의 망막은 빛을 <b>흡수</b>해야 볼 수 있어요. 빛이 그대로 지나가 버리면 아무것도 보이지 않겠죠.</p>
  </details>
</div>`;

function state(){const d=Math.abs(nb-nm);
  if(d<0.02)return['사라졌어요!','#0f766e'];
  if(d<0.1)return['거의 안 보여요','#0369a1'];
  return['잘 보여요','#1e3a8a']}
function facts(){return[
  ['주변 물질',`${medName()} (n = ${nm.toFixed(2)})`],
  ['블록 굴절률',nb.toFixed(2)],
  ['입사각',`${THETA}°`],
  ['블록 안 굴절각',`${t2deg().toFixed(1)}°`],
  ['꺾인 정도',`${Math.abs(THETA-t2deg()).toFixed(1)}°`],
  ['경계 반사(수직 입사)',`${(refl()*100).toFixed(2)}%`]]}

function draw(){
  const svg=root&&root.isConnected&&q('#iv-svg');if(!svg||!svg.clientWidth)return;
  const w=svg.clientWidth,H=250,t1=THETA*Math.PI/180,t2=t2deg()*Math.PI/180,top=80,bot=170,cx=w*.42;
  const x0=cx-top*Math.tan(t1),xb=cx+(bot-top)*Math.tan(t2),xe=xb+(H-bot)*Math.tan(t1);
  const diff=Math.abs(nb-nm),vis=Math.min(1,diff/0.35);
  const bg=nm===1?'#f8fafc':nm<1.4?'#e0f2fe':'#fef3c7';
  svg.innerHTML=`<rect width="${w}" height="${H}" fill="${bg}"/>
    <text x="${w-8}" y="18" text-anchor="end" font-size="12" font-weight="700" fill="#64748b">주변: ${medName()} n = ${nm.toFixed(2)}</text>
    <rect x="${w*.12}" y="${top}" width="${w*.76}" height="${bot-top}" fill="${C.sup}" fill-opacity="${(.04+vis*.22).toFixed(3)}" stroke="${C.ink}" stroke-opacity="${vis.toFixed(3)}" stroke-width="2.5" rx="4"/>
    <line x1="${cx}" y1="${top-44}" x2="${cx}" y2="${top+44}" stroke="${C.mute}" stroke-dasharray="4 4"/>
    <text x="${cx+4}" y="${top-46}" font-size="11" fill="#64748b">법선</text>
    <line x1="${x0}" y1="0" x2="${cx}" y2="${top}" stroke="${C.acc}" stroke-width="4"/>
    <line x1="${cx}" y1="${top}" x2="${xb}" y2="${bot}" stroke="${C.acc}" stroke-width="4"/>
    <line x1="${xb}" y1="${bot}" x2="${xe}" y2="${H}" stroke="${C.acc}" stroke-width="4"/>
    <line x1="${cx}" y1="${top}" x2="${cx+(bot-top)*Math.tan(t1)}" y2="${bot}" stroke="${C.acc}" stroke-width="2" stroke-dasharray="3 5" opacity=".6"/>
    ${vis>.05?`<line x1="${cx}" y1="${top}" x2="${cx+top*Math.tan(t1)}" y2="0" stroke="${C.acc}" stroke-width="2" opacity="${(vis*.7).toFixed(2)}"/><text x="${cx+top*Math.tan(t1)*.6+6}" y="${top*.4}" font-size="11" fill="${C.acc}">반사</text>`:''}
    <text x="${w*.12+8}" y="${top+20}" font-size="13" fill="${C.ink}" opacity="${Math.max(.25,vis).toFixed(2)}" font-weight="700">블록 n = ${nb.toFixed(2)}</text>
    <text x="8" y="${top-12}" font-size="13" fill="#64748b">빛 (입사각 ${THETA}°)</text>`;
  const [nmS,col]=state();q('#iv-verdict').style.background=col;q('#iv-vBig').textContent=nmS;
  q('#iv-nbV').textContent=nb.toFixed(2);
  q('#iv-facts').innerHTML=facts().map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  q('#iv-med').querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',+b.dataset.m===nm));
  q('#iv-cap').innerHTML=diff<0.02?`<strong>블록이 사라졌어요!</strong> 굴절률이 주변과 같아서 빛이 꺾이지도 반사되지도 않아요.`
    :`빛이 블록 안에서 <strong>${t2deg().toFixed(1)}°</strong>로 꺾였어요 (점선은 꺾이지 않았을 때의 길). 블록 굴절률을 주변(${nm.toFixed(2)})과 맞춰 보세요.`;
}
function check(src){
  if(src==='mount')return;
  if(Math.abs(nb-nm)<0.02&&!vanished[nm]){vanished[nm]=1;ctx.log(`주변 ${medName()}(${nm.toFixed(2)})에서 블록 굴절률 ${nb.toFixed(2)}로 맞추자 블록이 사라짐`);ctx.mission('vanish');
    if(Object.keys(vanished).length>=2)ctx.mission('two')}
  if(nb>=2&&nm===1)ctx.mission('max');
}
function setNb(v,src){nb=Math.round(clamp(v,1,2)*100)/100;if(src!=='range')q('#iv-nb').value=nb;if(src!=='num')q('#iv-nbN').value=nb;draw();check(src)}

Lab.register({
  id:'invisible',area:'물질과 에너지',short:'투명인간',icon:'fa-eye-slash',
  tags:['물리','빛의 굴절'],
  q:'판타스틱 4의 투명인간, 광학으로 가능할까?',
  kw:['투명','투명인간','굴절','유리','렌즈','안 보이','사라지','판타스틱','망토','빛','광학','안경','돋보기'],
  next:['invisible-eye','metamaterial','rainbow'],
  hello:'투명한데도 보이는 유리의 비밀, 같이 풀어 볼까?',
  record:[
    {q:'블록 굴절률을 주변 물질과 똑같이 맞추니 어떻게 되었나요?',o:['블록이 사라졌다','더 잘 보였다','색이 바뀌었다']},
    {q:'굴절률 차이가 클 때 빛은 어떻게 되었나요?',starter:'빛은',ph:'예: 경계에서 많이 꺾이고 반사도 많아졌다'},
    {q:'주변을 물(1.33)로 바꾸면, 블록을 사라지게 하는 굴절률은?',o:['1.33','1.00','1.50']}
  ],
  missions:[
    {id:'vanish',short:'블록 사라지게 하기',t:'블록 굴절률을 주변과 같게 맞춰 블록을 사라지게 해 보세요',xp:50},
    {id:'two',short:'두 물질에서 사라지기',t:'주변 물질을 바꿔서 두 가지 물질 속에서 모두 블록을 사라지게 해 보세요',xp:50},
    {id:'max',short:'가장 많이 꺾기',t:'공기 속에서 블록 굴절률을 2.00까지 올려 빛이 가장 많이 꺾일 때를 보세요',xp:50}
  ],
  ai:{prompt:'AI에게 “완전히 투명해진 사람은 앞을 볼 수 있을까?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['눈의 망막은 빛을 흡수해야 볼 수 있다고 말했나요?','굴절률이 같으면 빛이 꺾이지도 반사되지도 않는다는 실험실 결과와 맞나요?','몸은 굴절률이 다른 여러 물질로 되어 있어 완전히 투명해지기 어렵다고 했나요?']},
  quiz:{q:'투명한 물체가 완전히 안 보이려면 어떻게 해야 할까?',o:['물체를 아주 얇게 만든다','물체의 굴절률을 주변과 똑같게 만든다','물체에 빛을 더 세게 비춘다'],a:1,
    why:'정답! 굴절률이 같으면 경계에서 빛이 꺾이지도 튕기지도 않아서, 빛이 그대로 지나가요.',
    hint:'아쉬워요. 주변을 식용유로 바꾸고 블록 굴절률을 1.47에 맞춰 보세요.'},
  mount(el,c){
    root=el;ctx=c;el.innerHTML=HTML;
    q('#iv-deep').open=c.profile.level==='m';
    q('#iv-nb').oninput=e=>setNb(+e.target.value,'range');
    q('#iv-nbN').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v)){e.target.value=nb;return}setNb(v,'num');e.target.value=nb};
    q('#iv-med').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;nm=+b.dataset.m;draw();check('med')};
    if(ro)ro.disconnect();ro=new ResizeObserver(draw);ro.observe(q('#iv-svg'));
    setNb(nb,'mount');
  },
  snapshot(){const [s]=state();return{title:`${medName()} 속 블록 n ${nb.toFixed(2)}: ${s}`,values:facts(),figs:[q('#iv-svg')]}},
  report:{
    method:'웹 실험실에서 블록의 굴절률(1.00~2.00)과 주변 물질(공기·물·식용유)을 바꾸며, 입사각 40°로 들어간 빛이 블록 안에서 몇 도로 꺾이는지(스넬의 법칙)와 경계에서 반사되는 빛의 비율을 관찰했다.',
    conclude(st,esc){
      const rows=st.snaps.map(s=>esc(s.title));
      let t=rows.length?`기록한 결과(${rows.join(', ')})를 비교한 결과, `:'';
      t+='블록과 주변의 굴절률 차이가 클수록 빛이 많이 꺾이고 경계에서 반사도 커져 블록이 잘 보였다. 굴절률이 주변과 같아지면 빛이 꺾이지도 반사되지도 않아 블록이 사라진 것처럼 보였다. 따라서 투명인간이 되려면 몸의 굴절률을 공기와 같게 만들어야 하지만, 사람 몸은 굴절률이 다른 여러 물질로 되어 있고 눈은 빛을 흡수해야 볼 수 있으므로 현실에서는 매우 어렵다.';
      return t;
    },
    sources:[
      ['중학교 과학 교과서, 빛과 파동 단원(빛의 굴절)',''],
      ['Hecht, 『Optics』 5판, Pearson, 2017 (스넬의 법칙, 프레넬 반사)',''],
      ['RefractiveIndex.INFO, 물·유리의 굴절률 자료','refractiveindex.info']
    ]
  }
});
})();
