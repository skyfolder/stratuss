/* 노드 모듈: 유전자 가위 CRISPR-Cas9
   실험실: 가이드 RNA를 골라 Cas9이 DNA를 훑게 하고, 같은 글자 순서 + 바로 뒤 NGG 표지(PAM)가 있을 때만 자릅니다. */
(function(){
const {esc,reduce,clamp}=Lab.util;
const C={ink:'#1e293b',mute:'#94a3b8',acc:'#ea580c',sup:'#2563eb',bg:'#f8fafc',scan:'#dbeafe',pam:'#ffedd5'};
/* 가이드 A: 일치 + 뒤에 TGG(표지 있음) → 자름 / 가이드 B: 일치하지만 뒤에 TCA(표지 없음) / 가이드 C: 일치하는 곳 없음 */
const DNA='TTACGGATCATGCCATTGGTGGACGAACGTCATCACCTGA';
const GUIDES=[{g:'GCCAUUGG',l:'가이드 A'},{g:'GAACGUCA',l:'가이드 B'},{g:'UUUGGCCA',l:'가이드 C'}];

let gi=0,res=null,scanP=-1,timer=null,root=null,ctx=null,ro=null,tried={};
const q=s=>root.querySelector(s);

/* 결과 계산: 실험실 애니메이션과 별개로 정답을 미리 알아 둔다 */
function find(i){
  const g=GUIDES[i].g.replace(/U/g,'T'),L=g.length;
  for(let p=0;p<=DNA.length-L-3;p++){
    if(DNA.substr(p,L)===g){
      const pam=DNA.substr(p+L,3);
      if(pam.slice(1)==='GG')return{kind:'cut',p,L,pam};
      return{kind:'nopam',p,L,pam};
    }
  }
  return{kind:'none',L};
}

const HTML=`
<div class="nd-story" data-end="실험실에서 유전자 가위 써 보기 ↓">
  <h3>이야기로 먼저 알아봐요</h3>
  <div class="st">
    <span class="em" aria-hidden="true">✂️</span>
    <h4>아무 데나 vs 딱 한 곳</h4>
    <p>헐크 실험실에서 방사선은 DNA를 아무 데나 툭툭 끊었죠? 망치로 책을 마구 두드리는 것과 비슷해요.</p>
    <p>그런데 과학자들은 두꺼운 책에서 딱 한 낱말만 골라 고칠 수 있는 도구를 찾아냈어요. 바로 <b>유전자 가위</b>, 크리스퍼(CRISPR)예요. 이 발견으로 두 과학자가 2020년 노벨 화학상을 받았어요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🔍</span>
    <h4>컴퓨터의 ‘찾기’ 기능처럼</h4>
    <p>긴 글에서 낱말 하나를 찾을 때 컴퓨터의 ‘찾기’ 기능을 쓰면 금방 찾죠? 유전자 가위도 비슷하게 일해요.</p>
    <p>유전자 가위에는 두 친구가 있어요. 찾을 글자 순서를 적은 주소 쪽지, <b>가이드 RNA</b>와 진짜 가위 역할을 하는 단백질 Cas9이에요.</p>
    <p>가이드 RNA가 DNA를 쭉 훑다가 쪽지와 똑같은 순서를 만나면, Cas9이 그 자리를 싹둑 잘라요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🚦</span>
    <h4>자르기 전에 확인하는 표지판</h4>
    <p>Cas9은 주소가 맞아도 바로 자르지 않아요. 주소 바로 뒤에 ‘NGG’라는 표지판이 있어야만 잘라요. 이 표지판을 <b>PAM</b>이라고 해요. N은 아무 글자나 되고, GG는 G가 두 개라는 뜻이에요.</p>
    <p>택배 기사님이 주소가 맞아도 문패를 한 번 더 확인하는 것과 비슷해요.</p>
    <details class="think"><summary>🤔 주소는 똑같은데 뒤에 NGG 표지판이 없으면 어떻게 될까?</summary>자르지 않아요! 실험실에서 가이드 B로 직접 확인해 보세요.</details>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">🦠</span>
    <h4>세균에게 배운 기술</h4>
    <p>사실 이 가위는 원래 세균이 바이러스를 물리칠 때 쓰던 방법이에요. 세균은 자기를 공격했던 바이러스의 DNA 조각을 ‘수배 사진’처럼 기억해 두어요.</p>
    <p>같은 바이러스가 다시 쳐들어오면 그 사진과 똑같은 부분을 찾아 잘라 버려요. 과학자들은 이 수배 사진을 원하는 주소로 바꿔 끼우는 방법을 알아냈어요.</p>
  </div>
  <div class="st">
    <span class="em" aria-hidden="true">💉</span>
    <h4>어디에 쓸 수 있을까?</h4>
    <p>잘린 자리를 세포가 고칠 때 고장 난 유전자를 끄거나 고칠 수 있어요. 2023년에는 유전병인 겸상 적혈구 빈혈을 치료하는 약이 처음으로 승인되었어요.</p>
    <p>하지만 비슷한 다른 곳을 잘못 자를 수도 있어요. 또 자손에게 물려주는 유전자까지 바꿔도 될지는 과학자만이 아니라 모두가 함께 정해야 할 문제예요.</p>
  </div>
</div>
<div class="nd-lab">
  <div>
    <h3>실험실 조종판</h3>
    <p class="note" style="font-size:14px">가이드 RNA를 고르고 Cas9을 출발시키세요. RNA에서는 T 대신 U를 써요.</p>
    <div class="nd-btns" id="cr-gs">${GUIDES.map((g,i)=>`<button type="button" class="btn alt" data-g="${i}">${g.l}: ${g.g}</button>`).join('')}</div>
    <div class="nd-btns"><button type="button" class="btn" id="cr-run">Cas9 출발</button></div>
    <div class="nd-verdict" id="cr-verdict"><div class="l2">결과</div><div class="big" id="cr-vBig"></div></div>
    <dl class="nd-facts" id="cr-facts"></dl>
  </div>
  <div class="nd-fig">
    <h3>Cas9 가위로 목표 유전자 자르기</h3>
    <svg id="cr-svg" height="135" role="img" aria-label="DNA 염기 서열과 Cas9이 훑는 위치"></svg>
    <p class="nd-cap" id="cr-cap"></p>
    <p class="note">DNA 한 가닥 40글자를 보여 줘요. 실제 가이드 RNA는 20글자 정도예요.</p>
  </div>
</div>
<div class="sec nd-body">
  <h3>한눈에 정리: 주소를 찾아가는 가위</h3>
  <div class="nd-steps">
    <div><b>가이드 RNA</b>찾고 싶은 글자 순서(주소)를 들고 다녀요.</div>
    <div><b>Cas9 단백질</b>DNA를 훑다가 같은 순서를 만나면 그 자리를 잘라요.</div>
    <div><b>표지 NGG(PAM)</b>주소 바로 뒤에 NGG가 있어야만 자를 수 있어요.</div>
  </div>
  <p>유전자 가위는 주소 쪽지(가이드 RNA)로 자를 곳을 찾고, 표지판(NGG)을 확인한 뒤 Cas9이 딱 한 곳만 잘라요.</p>
  <details class="nd-deep" id="cr-deep">
    <summary>더 깊이 알아보기 (중학생 도전)</summary>
    <p>CRISPR는 원래 <b>세균의 면역 장치</b>였어요. 세균은 자기를 공격한 바이러스 DNA 조각을 기억해 두었다가, 같은 바이러스가 다시 오면 Cas9으로 잘라 버려요. 과학자들은 이 장치의 ‘주소’를 바꿔 끼우면 원하는 유전자를 자를 수 있다는 것을 알아냈어요.</p>
    <p><b>표적 이탈</b>: 주소와 비슷하지만 조금 다른 곳을 잘못 자르는 일이에요. 그래서 실제 치료에서는 가이드 RNA를 고를 때 비슷한 순서가 다른 곳에 없는지 컴퓨터로 꼼꼼히 확인해요.</p>
    <p><b>생각해 볼 점</b>: 몸의 일부 세포만 고치는 치료와, 자손에게 물려지는 정자·난자·배아를 고치는 일은 전혀 다른 문제예요. 어디까지 허용할지는 과학만이 아니라 사회가 함께 정해야 해요.</p>
  </details>
</div>`;

function verdict(){
  if(scanP>=0&&!res)return['훑는 중…','#475569'];
  if(!res)return['출발 전','#1e3a8a'];
  return res.kind==='cut'?['싹둑! 잘랐어요','#0f766e']:res.kind==='nopam'?['주소는 맞지만 표지 없음','#c2410c']:['일치하는 곳 없음','#b45309'];
}
function facts(){const g=GUIDES[gi];return[
  ['가이드 RNA',`${g.l} (${g.g})`],
  ['찾는 DNA 순서',g.g.replace(/U/g,'T')],
  ['일치 위치',res?(res.kind==='none'?'없음':`${res.p+1}번째 글자부터`):'-'],
  ['뒤의 표지',res&&res.kind!=='none'?`${res.pam} ${res.pam.slice(1)==='GG'?'(NGG 맞음)':'(NGG 아님)'}`:'-'],
  ['결과',verdict()[0]]]}

function draw(){
  const svg=root&&root.isConnected&&q('#cr-svg');if(!svg||!svg.clientWidth)return;
  const w=svg.clientWidth,n=DNA.length,per=w<520?20:40,rows=Math.ceil(n/per),H=rows>1?175:135;svg.setAttribute('height',H);
  const cw=Math.min(28,(w-24)/per),ch=30,x0=(w-cw*per)/2,y0=rows>1?28:38;
  const L=GUIDES[gi].g.length;
  let s=`<rect width="${w}" height="${H}" fill="${C.bg}"/>`;
  for(let i=0;i<n;i++){
    const r=Math.floor(i/per),c=i%per,x=x0+c*cw,y=y0+r*(ch+26);
    let fill='#fff',st='#cbd5e1',tc=C.ink;
    if(res&&res.kind!=='none'&&i>=res.p&&i<res.p+L){fill=res.kind==='cut'?C.sup:'#bfdbfe';st=C.sup;tc=res.kind==='cut'?'#fff':C.ink}
    else if(res&&res.kind!=='none'&&i>=res.p+L&&i<res.p+L+3){fill=C.pam;st=C.acc}
    else if(!res&&scanP>=0&&i>=scanP&&i<scanP+L){fill=C.scan;st=C.sup}
    s+=`<rect x="${(x+1).toFixed(1)}" y="${y}" width="${(cw-2).toFixed(1)}" height="${ch}" rx="4" fill="${fill}" stroke="${st}"/><text x="${(x+cw/2).toFixed(1)}" y="${y+20}" text-anchor="middle" font-size="${cw<18?11:14}" font-weight="700" font-family="ui-monospace,Menlo,monospace" fill="${tc}">${DNA[i]}</text>`;
  }
  if(res&&res.kind==='cut'){const i=res.p+L-3,r=Math.floor(i/per),c=i%per,x=x0+c*cw,y=y0+r*(ch+26);
    s+=`<line x1="${x}" y1="${y-10}" x2="${x}" y2="${y+ch+10}" stroke="${C.acc}" stroke-width="3"/><text x="${x}" y="${y-13}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.acc}">✂ 자른 곳</text>`}
  if(res&&res.kind!=='none'){const i=res.p+L,r=Math.floor(i/per),c=i%per,x=x0+c*cw,y=y0+r*(ch+26);
    s+=`<text x="${clamp(x+cw*1.5,34,w-34)}" y="${y+ch+16}" text-anchor="middle" font-size="12" font-weight="700" fill="${C.acc}">표지 ${res.pam}</text>`}
  s+=`<text x="8" y="${H-8}" font-size="12" fill="#64748b">파란 칸: 가이드와 같은 순서 · 주황 칸: 표지 자리</text>`;
  svg.innerHTML=s;
  const [nm,col]=verdict();q('#cr-verdict').style.background=col;q('#cr-vBig').textContent=nm;
  q('#cr-facts').innerHTML=facts().map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  q('#cr-gs').querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('on',+b.dataset.g===gi));
  q('#cr-cap').innerHTML=!res?(scanP>=0?`Cas9이 DNA를 왼쪽부터 훑고 있어요…`:`가이드를 고르고 <strong>Cas9 출발</strong>을 눌러 보세요.`)
    :res.kind==='cut'?`<strong>싹둑!</strong> ${res.p+1}번째 글자부터 일치하고, 뒤에 표지 ${res.pam}이 있어요. 표지 앞 3번째 자리에서 DNA가 잘렸어요.`
    :res.kind==='nopam'?`<strong>같은 순서는 찾았지만 자르지 못했어요.</strong> 바로 뒤가 ${res.pam}이라 NGG 표지가 아니에요. 표지가 없으면 Cas9은 자르지 않아요.`
    :`<strong>자를 곳을 찾지 못했어요.</strong> 이 순서가 DNA에 없어요.`;
}
function finish(){
  res=find(gi);scanP=-1;draw();
  const g=GUIDES[gi];tried[gi]=res.kind;
  ctx.log(`${g.l}(${g.g}) 실행: ${verdict()[0]}`);
  if(res.kind==='cut')ctx.mission('cut');
  if(res.kind==='nopam')ctx.mission('nopam');
  if(Object.keys(tried).length===GUIDES.length)ctx.mission('all');
}
function run(){
  clearInterval(timer);res=null;const target=find(gi),end=target.kind==='none'?DNA.length-target.L-2:target.p;
  if(reduce){finish();return}
  scanP=0;draw();
  timer=setInterval(()=>{if(!root||!root.isConnected){clearInterval(timer);return}
    if(scanP>=end){clearInterval(timer);finish();return}scanP++;draw()},110);
}

Lab.register({
  id:'crispr',area:'생명과 유전',short:'유전자 가위',icon:'fa-scissors',
  tags:['생명과학','CRISPR'],
  q:'그럼 나도 유전자를 원하는 대로 고칠 수 있을까?',
  kw:['유전자','가위','크리스퍼','CRISPR','편집','유전병','DNA','치료','노벨','맞춤'],lv:'m',
  next:['invisible','gene-ethics'],
  hello:'원하는 곳만 싹둑! 유전자 가위를 직접 써 볼까?',
  record:[
    {q:'가이드 A로 Cas9을 출발시키니 어떻게 되었나요?',o:['DNA를 잘랐다','자르지 못했다','엉뚱한 곳을 잘랐다']},
    {q:'가이드 B는 왜 자르지 못했나요?',starter:'가이드 B는',ph:'예: 같은 순서는 있지만 뒤에 NGG 표지판이 없었다'},
    {q:'가이드 C를 넣었을 때 결과는?',o:['같은 순서를 찾지 못했다','DNA를 잘랐다','표지판만 찾았다']}
  ],
  missions:[
    {id:'cut',short:'목표 유전자 자르기',t:'가이드를 바꿔 가며 Cas9이 DNA를 실제로 자르게 해 보세요',xp:50},
    {id:'nopam',short:'표지 없는 주소 찾기',t:'같은 순서는 있는데 표지(NGG)가 없어 자르지 못하는 가이드를 찾아보세요',xp:50},
    {id:'all',short:'세 가이드 모두 실험',t:'가이드 A, B, C를 모두 실행해 결과를 비교해 보세요',xp:50}
  ],
  ai:{prompt:'AI에게 “CRISPR로 헐크를 만들 수 있어?”라고 물어보세요. 그리고 AI의 답을 아래 기준으로 체크해 보세요.',
    checks:['“유전자 하나로는 키·근육이 결정되지 않는다”는 내용이 있나요?','가이드 RNA와 표지(PAM)로 자를 곳을 찾는다는 원리가 실험실과 맞나요?','엉뚱한 곳을 자를 수 있다는 위험이나 윤리 문제도 말했나요?']},
  quiz:{q:'유전자 가위는 “어디를 자를지” 어떻게 알까?',
    o:['가이드 RNA의 글자 순서와 똑같은 곳을 DNA에서 찾는다','DNA에서 가장 긴 곳을 고른다','방사선이 맞은 곳을 따라간다'],a:0,
    why:'정답! 가이드 RNA는 주소 쪽지, Cas9은 가위예요. 주소가 맞고 뒤에 NGG 표지판까지 있어야 싹둑 잘라요.',
    hint:'아쉬워요. 가이드 A를 골라 Cas9을 출발시키고, 파란 칸이 어떻게 정해지는지 다시 보세요.'},
  mount(el,c){
    root=el;ctx=c;el.innerHTML=HTML;clearInterval(timer);scanP=-1;
    q('#cr-deep').open=c.profile.level==='m';
    q('#cr-gs').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;clearInterval(timer);gi=+b.dataset.g;res=null;scanP=-1;draw()};
    q('#cr-run').onclick=run;
    if(ro)ro.disconnect();ro=new ResizeObserver(draw);ro.observe(q('#cr-svg'));
    draw();
  },
  snapshot(){return{title:`${GUIDES[gi].l}: ${verdict()[0]}`,values:facts(),figs:[q('#cr-svg')]}},
  report:{
    method:'웹 실험실에서 가이드 RNA 세 가지를 차례로 골라 Cas9이 DNA 서열을 왼쪽부터 훑게 했다. 가이드와 같은 글자 순서가 있는지, 그 바로 뒤에 NGG 표지(PAM)가 있는지에 따라 DNA가 잘리는지 관찰했다. 실험실의 DNA는 40글자로 줄인 모식 서열이다.',
    conclude(st,esc){
      const kinds=st.snaps.map(s=>s.values[4][1]);
      let t=kinds.length?`기록한 결과(${kinds.map(esc).join(', ')})를 비교한 결과, `:'';
      t+='Cas9은 가이드 RNA와 같은 순서가 있고 그 바로 뒤에 NGG 표지가 있을 때만 DNA를 잘랐다. 같은 순서가 있어도 표지가 없으면 자르지 않았고, 같은 순서가 없으면 자를 곳을 찾지 못했다. 따라서 유전자 가위는 ‘주소(가이드)’와 ‘표지(PAM)’로 자를 곳을 정확히 고른다. 다만 키나 근육처럼 많은 유전자가 함께 정하는 특징은 한 곳을 고쳐서 바꾸기 어렵고, 엉뚱한 곳을 자를 위험과 윤리 문제도 함께 생각해야 한다.';
      return t;
    },
    sources:[
      ['노벨재단, The Nobel Prize in Chemistry 2020 (Charpentier, Doudna) 보도자료','nobelprize.org/prizes/chemistry/2020/press-release/'],
      ['미국 식품의약국(FDA), FDA Approves First Gene Therapies to Treat Patients with Sickle Cell Disease, 2023.12.8','fda.gov'],
      ['Jinek 외, A Programmable Dual-RNA–Guided DNA Endonuclease in Adaptive Bacterial Immunity, Science, 2012','doi.org/10.1126/science.1225829']
    ]
  }
});
})();
