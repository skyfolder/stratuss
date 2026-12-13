/* 노드 모듈: 제곱-세제곱 법칙 (몸집 법칙)
   실험실: 키 배율 k를 바꾸면 키(k), 뼈 단면적(k²), 몸무게(k³), 뼈 1cm²의 부담(k)이 막대그래프로 바뀝니다. */
(function(){
const {clamp}=Lab.util;
const C={ink:'#1e293b',mute:'#94a3b8',acc:'#ea580c',sup:'#2563eb',bg:'#f8fafc',grid:'#e2e8f0'};
const ROWS=[['키',k=>k,'#64748b'],['뼈 단면적',k=>k*k,C.sup],['몸무게',k=>k**3,C.acc],['뼈 1cm²의 부담',k=>k,C.ink]];
const PRE=[['개미만큼 작게',0.2],['반으로',0.5],['지금 나',1],['2배',2],['헐크 (약 3배)',3]];

let k=3,root=null,ctx=null,ro=null;
const q=s=>root.querySelector(s);
const f1=v=>v>=100?v.toFixed(0):v>=10?v.toFixed(1):v>=1?v.toFixed(2).replace(/0$/,''):v.toFixed(3).replace(/0+$/,'');

const HTML=`
<div class="nd-story" data-end="실험실에서 거인 만들어 보기 ↓">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">🏋️</span>
    <h4>헐크처럼 커지면 더 셀까?</h4>
    <p>헐크는 몸이 커지면서 힘도 엄청 세져요. 그런데 몸이 갑자기 커지면 뼈는 그 무게를 버틸 수 있을까요?</p>
    <p>키가 2배가 되면 몸무게도 2배가 될까요? 먼저 내 생각을 정해 두고 다음 장으로 넘어가 보세요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🧊</span>
    <h4>각설탕으로 생각해 봐요</h4>
    <p>한 변이 1cm인 각설탕 하나가 있어요. 가로, 세로, 높이를 모두 2배로 만든 큰 정육면체에는 각설탕이 몇 개 들어갈까요?</p>
    <p>가로 2개 × 세로 2개 × 높이 2층 = <b>8개</b>! 길이는 2배인데 무게는 8배가 돼요. 사람 몸도 키만 크는 게 아니라 옆으로, 앞뒤로 함께 커지니까 똑같아요.</p>
    <p class="try">🍬 <b>직접 해 보기</b> 각설탕이나 블록으로 2배 정육면체를 쌓아 보세요. 3배로 키우면 몇 개가 필요할까요?</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🦴</span>
    <h4>뼈는 ‘넓이’로 버텨요</h4>
    <p>몸무게를 버티는 건 뼈예요. 뼈가 얼마나 무거운 것을 버틸 수 있는지는 뼈를 가로로 잘랐을 때 보이는 면의 넓이, <b>단면적</b>이 정해요.</p>
    <p>넓이는 가로 × 세로라서, 2배 커지면 2 × 2 = 4배만 늘어요. 몸무게는 8배인데 뼈의 힘은 4배뿐이라, 뼈 한 곳이 받는 부담이 2배가 돼요.</p>
    <details class="think"><summary>🤔 키가 3배인 거인이라면 뼈의 부담은 몇 배일까?</summary>몸무게 3×3×3 = 27배, 뼈 넓이 3×3 = 9배. 27 ÷ 9 = 3배예요! 거인이 될수록 뼈가 점점 더 힘들어요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🐘</span>
    <h4>그래서 코끼리 다리는 기둥 같아요</h4>
    <p>길이가 커질 때 넓이는 제곱, 무게는 세제곱으로 커지는 규칙을 <b>제곱-세제곱 법칙</b>이라고 해요.</p>
    <p>코끼리 다리가 기둥처럼 굵은 이유, 영화 속 거대한 곤충이 실제로는 없는 이유가 여기 있어요.</p>
    <p>반대로 몸이 작아지면 뼈의 부담이 줄어요. 그래서 개미는 몸에 비해 아주 튼튼하고, 높은 곳에서 떨어져도 끄떡없어요.</p>
  </div>
</div>
<div class="nd-lab">
  <div>
    <h3>실험실 조종판</h3>
    <div class="nd-k"><label for="sc-k">키 배율</label><span id="sc-kV"></span></div>
    <input type="range" id="sc-k" min="0.2" max="5" step="0.1" value="3">
    <div class="nd-num"><label for="sc-kN">직접 입력</label><input type="number" id="sc-kN" min="0.2" max="5" step="0.1" value="3">배</div>
    <p class="note">모양(비율)은 그대로 두고 크기만 바꾼다고 생각해요.</p>
    <div class="nd-btns" id="sc-pre">${PRE.map(([l,v])=>`<button type="button" class="btn alt" data-k="${v}">${l}</button>`).join('')}</div>
    <div class="nd-verdict" id="sc-verdict"><div class="l2">뼈의 상태</div><div class="big" id="sc-vBig"></div></div>
    <dl class="nd-facts" id="sc-facts"></dl>
  </div>
  <div class="nd-fig">
    <h3>몸을 키우면 무엇이 얼마나 늘어날까?</h3>
    <svg id="sc-svg" height="300" role="img" aria-label="키, 뼈 단면적, 몸무게, 뼈 부담을 비교한 막대그래프와 사람 크기 비교"></svg>
    <p class="nd-cap" id="sc-cap"></p>
  </div>
</div>
<div class="sec nd-body">
  <h3>한눈에 정리: 길이는 k배, 넓이는 k²배, 부피는 k³배</h3>
  <div class="nd-steps">
    <div><b>부피와 몸무게</b>가로·세로·높이가 모두 2배면 2×2×2 = 8배.</div>
    <div><b>뼈의 힘</b>뼈가 버티는 힘은 단면적(가로×세로)에 비례해 2×2 = 4배.</div>
    <div><b>뼈의 부담</b>뼈 1cm²가 버텨야 하는 무게는 8 ÷ 4 = 2배.</div>
  </div>
  <p>길이가 2배면 넓이는 4배, 무게는 8배가 돼요. 몸무게는 빨리 늘고 뼈의 힘은 천천히 늘어서, 거인일수록 뼈가 힘들어요.</p>
  <details class="nd-deep" id="sc-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p>이 법칙은 1638년 <b>갈릴레오 갈릴레이</b>가 『새로운 두 과학』에서 처음 설명했어요. 그는 아주 큰 동물이 같은 모양을 유지하면 뼈가 자기 무게 때문에 부러진다고 보았어요.</p>
    <p>부담이 k배라는 것은 <b>압력 = 힘 ÷ 넓이</b>로 계산할 수 있어요. 힘(몸무게)은 k³배, 넓이(단면적)는 k²배이니 압력은 k³ ÷ k² = k배예요. 같은 원리로 몸의 <b>겉넓이 대 부피 비</b>는 1/k배가 되어, 작은 동물은 열을 빨리 잃고 큰 동물은 열을 잘 지켜요.</p>
    <p><b>생각해 볼 점</b>: 같은 뼈 강도로 k배 거인을 버티게 하려면 뼈 단면적을 k³배로, 즉 뼈 굵기를 k의 1.5제곱배로 늘려야 해요. 3배 거인이라면 뼈 굵기가 약 5.2배가 되어야 하니, 모양이 코끼리처럼 바뀌어야 해요.</p>
  </details>
</div>`;

function state(){
  if(k>=2.5)return['부러질 위험 큼','#b91c1c'];
  if(k>1.05)return['부담이 늘어남','#c2410c'];
  if(k>=0.95)return['지금의 나','#1e3a8a'];
  return['더 튼튼해짐','#0f766e'];
}
function facts(){return[
  ['키 배율',`${f1(k)}배`],
  ['뼈 단면적',`${f1(k*k)}배 (k²)`],
  ['몸무게',`${f1(k**3)}배 (k³)`],
  ['뼈 1cm²의 부담',`${f1(k)}배 (k³÷k²)`],
  ['같은 강도에 필요한 뼈 굵기',`${f1(k**1.5)}배`]]}

function draw(){
  const svg=root&&root.isConnected&&q('#sc-svg');if(!svg||!svg.clientWidth)return;
  const w=svg.clientWidth,H=300,lw=Math.min(118,w*.3),bx=lw+8,rw=Math.max(60,w*.22),bw=w-bx-rw-60;
  const mx=125,tick=[1,10,100];
  /* 막대는 로그 눈금: 0.008배부터 125배까지 한 화면에 */
  const L=v=>clamp((Math.log10(v)-Math.log10(.008))/(Math.log10(mx)-Math.log10(.008)),0,1)*bw;
  let s=`<rect width="${w}" height="${H}" fill="${C.bg}"/>`;
  tick.forEach(t=>{const x=bx+L(t);s+=`<line x1="${x}" y1="14" x2="${x}" y2="${ROWS.length*52+8}" stroke="${t===1?C.mute:C.grid}" stroke-dasharray="${t===1?'4 3':'0'}"/><text x="${x}" y="${ROWS.length*52+22}" text-anchor="middle" font-size="11" fill="#64748b">${t}배</text>`});
  ROWS.forEach(([l,f,col],i)=>{const y=20+i*52,v=f(k);
    s+=`<text x="${lw}" y="${y+18}" text-anchor="end" font-size="13" font-weight="700" fill="${C.ink}">${l}</text>
      <rect x="${bx}" y="${y}" width="${bw}" height="26" rx="6" fill="${C.grid}"/>
      <rect x="${bx}" y="${y}" width="${Math.max(3,L(v)).toFixed(1)}" height="26" rx="6" fill="${col}"/>
      <text x="${bx+bw+8}" y="${y+18}" font-size="13" font-weight="700" fill="${C.ink}">${f1(v)}배</text>`});
  s+=`<text x="${bx}" y="${ROWS.length*52+38}" font-size="11" fill="#64748b">막대 길이는 10배마다 같은 간격(로그 눈금)이에요.</text>`;
  /* 사람 크기 비교 */
  const px=w-rw/2,base=H-12,hMe=58,hK=clamp(hMe*k,6,H-30),sc=hK/hMe;
  const man=(cx,h,col,sw)=>{const r=h*.1;return`<g stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round"><circle cx="${cx}" cy="${base-h+r}" r="${r}"/><line x1="${cx}" y1="${base-h+2*r}" x2="${cx}" y2="${base-h*.42}"/><line x1="${cx}" y1="${base-h*.72}" x2="${cx-h*.18}" y2="${base-h*.5}"/><line x1="${cx}" y1="${base-h*.72}" x2="${cx+h*.18}" y2="${base-h*.5}"/><line x1="${cx}" y1="${base-h*.42}" x2="${cx-h*.14}" y2="${base}"/><line x1="${cx}" y1="${base-h*.42}" x2="${cx+h*.14}" y2="${base}"/></g>`};
  s+=`<line x1="${w-rw-10}" y1="${base}" x2="${w-4}" y2="${base}" stroke="${C.mute}"/>`;
  s+=man(px-rw*.28,hMe,C.mute,2)+man(px+rw*.12,hK,k>=2.5?'#b91c1c':C.sup,clamp(2*Math.sqrt(sc),1.5,4.5));
  s+=`<text x="${px-rw*.28}" y="${base-hMe-6}" text-anchor="middle" font-size="11" fill="#64748b">지금</text><text x="${px+rw*.12}" y="${Math.max(12,base-hK-6)}" text-anchor="middle" font-size="11" font-weight="700" fill="${C.ink}">${f1(k)}배</text>`;
  svg.innerHTML=s;
  const [nm,col]=state();q('#sc-verdict').style.background=col;q('#sc-vBig').textContent=nm;
  q('#sc-kV').textContent=`${f1(k)}배`;
  q('#sc-facts').innerHTML=facts().map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
  q('#sc-cap').innerHTML=k>=2.5?`몸무게는 <strong>${f1(k**3)}배</strong>인데 뼈 단면적은 ${f1(k*k)}배뿐. 뼈가 받는 압력이 ${f1(k)}배라 <strong>넓적다리뼈가 부러질 위험</strong>이 커져요.`
    :k<0.95?`몸이 작아지면 몸무게(${f1(k**3)}배)가 뼈 단면적(${f1(k*k)}배)보다 더 빨리 줄어요. 뼈의 부담이 <strong>${f1(k)}배</strong>로 줄어 몸에 비해 아주 튼튼해져요.`
    :`길이가 조금만 늘어도 몸무게는 세제곱으로 늘어요. 키 배율을 끝까지 올려 보세요.`;
}
function setK(v,src){k=Math.round(clamp(v,.2,5)*10)/10;if(src!=='range')q('#sc-k').value=k;if(src!=='num')q('#sc-kN').value=k;draw();
  if(src==='mount')return;
  if(src==='num'&&k===2)ctx.mission('k2');
  if(k>=2.5)ctx.mission('giant');
  if(k<=0.5)ctx.mission('tiny');
}

Lab.register({
  id:'square-cube',area:'물질과 에너지',short:'몸집 법칙',icon:'fa-ruler-combined',
  tags:['물리','제곱-세제곱 법칙'],
  q:'사람이 갑자기 3배 커지면 몸이 버틸 수 있을까?',
  kw:['거인','커지','커진','키가','몸무게','크기','코끼리','뼈','거대','고질라','킹콩','작아지','앤트맨','부피','넓이'],
  next:['invisible','ant-lift','ant'],
  hello:'거인이 되면 정말 강해질까? 각설탕으로 따져 볼까?',
  record:[
    {q:'숫자 칸에 2를 넣으니 몸무게는 몇 배가 되었나요?',o:['8배','4배','2배']},
    {q:'키 배율을 2.5배 이상으로 올리니 뼈는 어떻게 되었나요?',starter:'뼈는',ph:'예: 부러질 위험이 크다고 나왔다'},
    {q:'몸이 0.5배로 작아지면 뼈의 부담은?',o:['줄어들었다','늘어났다','똑같았다']}
  ],
  missions:[
    {id:'k2',short:'숫자로 2배 확인',t:'숫자 칸에 2를 직접 입력해 몸무게가 몇 배가 되는지 확인하세요',xp:50},
    {id:'giant',short:'거인의 뼈',t:'키 배율을 2.5배 이상으로 올려 뼈가 위험해지는 순간을 찾아보세요',xp:50},
    {id:'tiny',short:'작아지면?',t:'키 배율을 0.5배 이하로 줄여 뼈의 부담이 어떻게 바뀌는지 보세요',xp:50}
  ],
  ai:{prompt:'AI에게 “키 3m 거인의 뼈는 얼마나 굵어야 해?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['몸무게가 키 배율의 세제곱(k³)으로 늘어난다고 했나요?','뼈의 힘은 단면적(k²)에 비례한다고 했나요?','실험실의 ‘같은 강도에 필요한 뼈 굵기’ 값으로 AI의 계산을 검산했나요?']},
  quiz:{q:'모양은 그대로 두고 키만 2배로 커지면 몸무게는 몇 배가 될까?',o:['2배','4배','8배'],a:2,
    why:'정답! 각설탕처럼 가로·세로·높이가 모두 2배라서 2 × 2 × 2 = 8배예요.',
    hint:'아쉬워요. 각설탕 쌓기를 떠올려 봐요. 숫자 칸에 2를 넣고 ‘몸무게’ 값을 읽어 보세요.'},
  mount(el,c){
    root=el;ctx=c;el.innerHTML=HTML;
    q('#sc-deep').open=c.profile.level==='m';
    q('#sc-k').oninput=e=>setK(+e.target.value,'range');
    q('#sc-kN').onchange=e=>{const v=parseFloat(e.target.value);if(isNaN(v)){e.target.value=k;return}setK(v,'num');e.target.value=k};
    q('#sc-pre').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;setK(+b.dataset.k,'preset');ctx.log(`‘${b.textContent}’ 크기를 불러옴`)};
    if(ro)ro.disconnect();ro=new ResizeObserver(draw);ro.observe(q('#sc-svg'));
    setK(k,'mount');
  },
  snapshot(){const [nm]=state();return{title:`키 ${f1(k)}배: ${nm}`,values:facts(),figs:[q('#sc-svg')]}},
  report:{
    method:'웹 실험실에서 모양은 그대로 두고 키 배율(0.2~5배)을 슬라이더와 숫자로 바꾸며, 키·뼈 단면적·몸무게·뼈 1cm²의 부담이 각각 몇 배가 되는지 막대그래프(로그 눈금)와 사람 크기 그림으로 비교했다.',
    conclude(st,esc){
      const ks=st.snaps.map(s=>s.values[0][1]);
      let t=ks.length?`키 배율 ${ks.map(esc).join(', ')}에서 기록한 값을 비교한 결과, `:'';
      t+='키가 k배가 되면 뼈 단면적은 k²배, 몸무게는 k³배가 되어 뼈 1cm²가 받는 부담이 k배로 커졌다. 따라서 같은 모양으로 몸만 커지면 뼈가 버티기 어렵고, 반대로 작아지면 몸에 비해 튼튼해진다. 이것이 거대 생물의 다리가 굵고, 작은 곤충이 자기 몸무게보다 훨씬 무거운 것을 드는 이유다.';
      return t;
    },
    sources:[
      ['Galileo Galilei, 『새로운 두 과학(Dialogues Concerning Two New Sciences)』, 1638, 둘째 날',''],
      ['J. B. S. Haldane, 「On Being the Right Size」, 1926','']
    ]
  }
});
})();
