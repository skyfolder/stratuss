/* 호기심 탐험 랩 - 공통 셸
   노드 모듈은 Lab.register({...}) 로, 준비 중 질문은 Lab.stub([...]) 로 등록합니다.
   셸은 등록된 목록(레지스트리)만 읽어 추천, 질문 지도, 잠금 해제, XP, 탐구 기록, 보호자 보고서를 처리합니다.
   입력 정보와 기록은 메모리에만 있고, 저장하거나 전송하지 않습니다. */
(function(){
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),2200)};
const hhmm=()=>new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
const today=()=>{const d=new Date();return `${d.getFullYear()}.${d.getMonth()+1}.${d.getDate()}`};

const R={},ORDER=[],CX={},CXO=[];
let TESTS={sections:[],problems:[]},HOOK={unit:[],global:[],rubric:[],cheerAct:null,cxOpen:null};
let ASK={ask:{},idea:{},ideaPrompt:{},ideaCheck:[]},CH={config:{}},NOTE=[],IDEA={},opens={};
let P=null,XP=0,S={},cur=null,view='start',parentOK=false,DL=null;
const GRADE={e5:'초등 5학년',e6:'초등 6학년',m1:'중학교 1학년',m2:'중학교 2학년',m3:'중학교 3학년',etc:'기타'};
const lvOf=g=>g&&g[0]==='m'?'m':'e';
const AREA={'지구와 우주':['a-earth','fa-earth-asia'],'식물과 동물':['a-life','fa-leaf'],'도구와 기계':['a-tool','fa-gear'],'인체':['a-body','fa-heart-pulse'],'생명과 유전':['a-gene','fa-dna'],'물질과 에너지':['a-phys','fa-atom']};
const ar=m=>AREA[m.area]||['a-earth','fa-lightbulb'];
const icon=m=>`<span class="ic"><i class="fa-solid ${esc(m.icon||ar(m)[1])}" aria-hidden="true"></i></span>`;

function addCx(c){if(!c||!c.id||CX[c.id])return;CX[c.id]=c;CXO.push(c.id)}
function add(m){if(!m||!m.id||R[m.id])return;R[m.id]=m;ORDER.push(m.id);if(m.css){const st=document.createElement('style');st.textContent=m.css;document.head.appendChild(st)}}
const Lab={
  register(m){add({...m,live:true})},
  stub(list){(list||[]).forEach(m=>add({...m,live:false}))},
  concept(c){addCx(c)},
  concepts(list){(list||[]).forEach(addCx)},
  askData(d){ASK={...ASK,...d}},
  tests(d){if(d.sections)TESTS.sections=d.sections;(d.problems||[]).forEach(p=>{if(p&&p.id&&!TESTS.problems.some(x=>x.id===p.id))TESTS.problems.push(p)})},
  test(p){Lab.tests({problems:[p]})},
  cheers(d){CH={...CH,...d,config:{...CH.config,...(d&&d.config)}}},
  util:{esc,clamp,reduce,toast},
  start
};
window.Lab=Lab;
/* 셸 안쪽 기능을 다른 셸 파일(개념 확인 테스트 등)이 쓰도록 연다. 노드 파일은 쓰지 않는다. */
Lab._={TESTS:()=>TESTS,HOOK,R,CX,S:()=>S,P:()=>P,cur:()=>cur,view:()=>view,show:v=>show(v),openCx:(id,push)=>openCx(id,push),closeCx:()=>closeCx(),
  cheer:(k,u)=>cheer(k,u),addXP:(n,m)=>addXP(n,m),toast:t=>toast(t),hhmm:()=>hhmm(),stream:id=>stream(id),esc,leaveAsk:p=>leaveAsk(p),
  reset:[]};

function stream(id){return S[id]||(S[id]={order:Object.keys(S).length,log:[],missions:{},snaps:[],ai:[],quiz:{tries:0,done:false},reflect:'',complete:false,cx:{},memoDraft:'',refDraft:''})}
const hud=()=>{$('#xp').textContent='XP '+XP;$('#who').textContent=P?`탐험가 ${P.nick}`:'탐험가 등록 전'};
/* 이름 뒤 조사: 받침이 있으면 '아', 없으면 '야' */
/* 받침에 맞춰 조사 붙이기: jo('바람','와과') → '바람과', jo('엘니뇨','을를') → '엘니뇨를', jo('바다','으로로') → '바다로' */
const jo=(w,pair)=>{w=String(w);const c=w.charCodeAt(w.length-1),h=c>=0xAC00&&c<=0xD7A3,f=h?(c-0xAC00)%28:0;
  if(pair==='으로로')return w+(h&&f&&f!==8?'으로':'로');const [a,b]=pair==='와과'?['과','와']:[pair[0],pair[1]];return w+(h&&f?a:b)};
const call=n=>{const c=n.charCodeAt(n.length-1);return c>=0xAC00&&c<=0xD7A3?n+((c-0xAC00)%28?'아':'야'):n};
const addXP=(n,msg)=>{XP+=n;hud();toast(`+${n} XP · ${msg}`)};

function show(v){
  if(view==='node'&&v!=='node')saveDraft();
  view=v;document.body.dataset.v=v;
  $('#fab').hidden=v!=='node';
  renderResume();
  ['start','pick','pre','node','soon','parent','test'].forEach(k=>$('#v-'+k).hidden=k!==v);
  document.querySelectorAll('.steps span').forEach(s=>s.classList.toggle('on',s.dataset.s===(v==='soon'||v==='pre'?'pick':v)));
  window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
}

/* ---------- onboarding: 이름·학년 → 준비된 질문 고르기 → (없으면) 관심 키워드 ---------- */
const EG=['바다','날씨','바람','공룡','DNA','거인','빛','투명','우주','동물','몸','번개'];
function bindIntro(){
  $('#eg').innerHTML=EG.map(t=>`<button type="button" class="chip">${t}</button>`).join('');
  $('#eg').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;$('#kw').value=b.textContent;findKw()};
  $('#kwForm').addEventListener('submit',e=>{e.preventDefault();findKw()});
  $('#intro').addEventListener('submit',e=>{
    e.preventDefault();
    const nick=$('#nick').value.trim();
    if(!nick){$('#err').textContent='이름을 적어 주세요.';$('#nick').focus();return}
    $('#err').textContent='';
    P={nick,grade:$('#grade').value,cur:'',skipPre:{},preFor:{},kwFor:{}};
    hud();renderPick();show('pick');
  });
}
function findKw(){
  const k=$('#kw').value.trim();if(!k){$('#kwErr').textContent='관심 있는 낱말을 하나 적어 주세요.';$('#kw').focus();return}
  $('#kwErr').textContent='';P.cur=k;
  const recs=recommend(k,P.grade).filter(r=>!r.fill),lv=lvOf(P.grade);
  $('#kwRes').innerHTML=`<p class="from" style="margin:12px 0 0">${esc(jo('‘'+k,'와과').replace(/(과|와)$/,'’$1'))} ${recs.some(r=>r.hits.length)?'연결된 질문을 찾았어요. 하나를 골라 볼까?':'딱 맞는 질문은 아직 없어요. 대신 이런 질문은 어때?'}</p><div class="cards">${recs.map(r=>card(r,lv)).join('')}</div>`;
  $('#kwRes').scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'});
}
function card(r,lv,top){
  const why=r.hits&&r.hits.length?`연결된 말: ${r.hits.slice(0,3).map(h=>`‘${esc(h)}’`).join(' ')}`:r.hot?'지금 뉴스에 나오는 화제의 질문':r.q.pre&&r.q.pre.length?`먼저 ‘${esc((R[r.q.pre[0]]||{}).short||'')}’${jo((R[r.q.pre[0]]||{}).short||'','을를').slice(-1)} 알면 더 쉬워요`:'';
  return `<button type="button" class="qc ${ar(r.q)[0]}${top?' top':''}" data-id="${r.q.id}">${icon(r.q)}
    <span class="meta"><span class="tag">${esc(r.q.area)}</span>${r.q.live?'<span class="tag w">실험실 열림</span>':'<span class="tag m">준비 중</span>'}${r.q.lv==='m'&&lv==='e'?'<span class="tag m">중학생 도전</span>':''}</span>
    <span class="q">${esc(r.q.q)}</span>${why?`<span class="why">${why}</span>`:''}<span class="go">${r.q.live?'탐험하기':'미리 보기'} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span></button>`;
}

/* ---------- recommendation (keyword match over the registry) ---------- */
function recommend(text,grade){
  const t=text.replace(/\s+/g,' '),lv=lvOf(grade);
  const all=ORDER.map(id=>R[id]).map(q=>{const hits=(q.kw||[]).filter(k=>t.includes(k));return {q,hits,score:hits.reduce((s,k)=>s+(k.length>1?3:2),0)+(q.lv===lv?1:0)}});
  const got=all.filter(x=>x.hits.length).sort((a,b)=>(b.q.live-a.q.live)||(b.score-a.score)).slice(0,5);
  if(!got.some(x=>x.q.live)){
    const f=all.find(x=>x.q.live&&x.q.featured)||all.find(x=>x.q.live);
    if(f){const e={...f,hot:1};if(got.length>=5)got[4]=e;else got.push(e)}
  }
  for(const x of all){if(got.length>=3)break;if(!got.some(g=>g.q.id===x.q.id)&&(!x.q.lv||x.q.lv===lv))got.push({...x,fill:1})}
  return got;
}
function renderPick(){
  const lv=lvOf(P.grade);
  $('#pickTitle').textContent=`${call(P.nick)}, 어떤 질문이 제일 궁금해?`;
  const lives=ORDER.map(id=>R[id]).filter(m=>m.live).sort((a,b)=>(b.featured?1:0)-(a.featured?1:0));
  $('#picks').innerHTML=lives.map((m,i)=>card({q:m},lv,i===0)).join('');
  renderAtlas();
}
function renderAtlas(){
  const areas=[...new Set(ORDER.map(id=>R[id].area))];
  $('#atlas').innerHTML=`<h3>전체 질문 지도</h3><p class="note" style="margin:0 0 8px">테두리가 진한 질문은 실험실이 열린 노드, 채워진 질문은 마친 단원이에요.</p>`+
    areas.map(a=>`<div class="ar"><b>${esc(a)}</b><div class="dots">${ORDER.filter(id=>R[id].area===a).map(id=>{const m=R[id],dn=S[id]&&S[id].complete;
      return m.live?`<button type="button" class="d live${dn?' done':''}" data-id="${id}">${esc(m.short||m.q)}</button>`:`<span class="d">${esc(m.short||m.q)}</span>`}).join('')}</div></div>`).join('');
}
function choose(id){const m=R[id];if(!m)return;if(m.live){if(!askPre(id))openNode(id)}else{$('#soonQ').textContent=m.q;
  const lives=ORDER.filter(i=>R[i].live);
  $('#soonBtns').innerHTML=lives.map(i=>`<button class="btn" type="button" data-id="${i}">${esc(R[i].short||'열린 노드')} 노드 탐험하기</button>`).join('')+`<button class="btn alt" type="button" data-back="1">추천 질문으로 돌아가기</button>`;
  show('soon')}}

/* ---------- 선수 노드 유도: 노드의 pre:[...] 가운데 아직 안 끝낸 것이 있으면 먼저 물어본다 ---------- */
function pendingPre(id){const m=R[id];return (m.pre||[]).find(p=>R[p]&&R[p].live&&!(S[p]&&S[p].quiz.done))}
function askPre(id){
  const p=pendingPre(id);if(!p||P.skipPre[id])return false;
  const m=R[id],pm=R[p],pt=m.preText||{};
  $('#preQ').textContent=pt.q||`‘${m.short}’${jo(m.short,'을를').slice(-1)} 이해하려면 ‘${pm.short}’${jo(pm.short,'을를').slice(-1)} 먼저 알면 좋아요. ${pm.short}부터 알아볼까?`;
  $('#preTxt').textContent=pt.why||'';
  $('#preYes').textContent=pt.yes||`좋아, ${pm.short}부터 알아볼래`;
  $('#preNo').textContent=pt.no||`괜찮아, 이미 알아. 바로 ${m.short}로 갈래`;
  $('#preNote').textContent=`${pm.short} 탐험을 마치면 ‘${m.short}’로 돌아오는 버튼이 생겨요.`;
  $('#preYes').onclick=()=>{P.preFor[p]=id;stream(p).log.push({t:hhmm(),x:`‘${m.short}’${jo(m.short,'을를').slice(-1)} 이해하려고 먼저 탐구하기로 함`});openNode(p)};
  $('#preNo').onclick=()=>{P.skipPre[id]=1;openNode(id);stream(id).log.push({t:hhmm(),x:`‘${pm.short}’${jo(pm.short,'은는').slice(-1)} 이미 안다고 하고 바로 시작`});toast(pt.noToast||'좋아! 기본 개념은 이미 안다고 믿고 본론으로 갈게요')};
  show('pre');$('#preYes').focus();return true;
}

/* ---------- node frame ---------- */
function openNode(id){
  if(view==='node'&&cur&&cur!==id)saveDraft();
  const m=R[id],st=stream(id);cur=id;
  $('#nTags').innerHTML=(m.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')+`<span class="tag w">${lvOf(P.grade)==='m'?'중학생 단계':'초등 단계'}</span>`;
  $('#nQ').textContent=m.q;
  const back=P.preFor[id]&&R[P.preFor[id]];
  $('#nFrom').innerHTML=back?`<span class="prebanner"><i class="fa-solid fa-route" aria-hidden="true"></i> ‘${esc(back.short)}’${jo(back.short,'을를').slice(-1)} 이해하기 위한 준비 탐험이에요. 퀴즈까지 마치면 ‘${esc(back.short)}’${jo(back.short,'으로로').replace(back.short,'')} 돌아가는 버튼이 열려요. <button type="button" class="linkbtn" data-ret="${esc(P.preFor[id])}">지금 바로 ${esc(jo(back.short,'으로로'))} 가기</button></span>`
    :esc(`${call(P.nick)}, ${m.hello||'이 질문을 같이 탐험해 볼까?'}`);
  if(!st.log.length)st.log.push({t:hhmm(),x:`‘${m.q}’ 탐구 시작`});
  show('node');
  const el=$('#mod');el.innerHTML='';
  const ctx={
    profile:{nick:P.nick,grade:P.grade,level:lvOf(P.grade)},
    addXP,toast,
    log:x=>st.log.push({t:hhmm(),x}),
    mission:mid=>{if(st.missions[mid])return;const ms=(m.missions||[]).find(z=>z.id===mid);if(!ms)return;st.missions[mid]=hhmm();st.log.push({t:hhmm(),x:`미션 성공: ${ms.short||ms.t}`});renderMissions();addXP(ms.xp||50,'미션 성공!')},
    util:Lab.util
  };
  m.mount(el,ctx);
  linkify(el);
  opens[id]=(opens[id]||0)+1;renderCurious();cheerEnterNode(id);if(HOOK.nodeOpen)HOOK.nodeOpen(id);
  $('#recN').textContent=st.snaps.length;storyify(el);renderRecQs();
  renderMissions();renderAI();renderQuiz(false);renderReflect();
}
function renderMissions(){const m=R[cur],st=stream(cur);
  $('#missions').innerHTML=(m.missions||[]).map(z=>`<div class="ms${st.missions[z.id]?' done':''}"><span class="ck">${st.missions[z.id]?'✓':''}</span><span>${esc(z.t)}</span><span class="xp">+${z.xp||50} XP</span></div>`).join('')}
function renderAI(){const m=R[cur],st=stream(cur),a=m.ai||{checks:[]};
  $('#aiBox').innerHTML=`<strong>AI와 함께 검증하기</strong><br>${esc(a.prompt)}${a.checks.map((c,i)=>`<label><input type="checkbox" data-i="${i}"${st.ai[i]?' checked':''}>${esc(c)}</label>`).join('')}<p class="note" id="aiRes"></p>`;
  const upd=()=>{const n=a.checks.filter((_,i)=>st.ai[i]).length;$('#aiRes').textContent=n===a.checks.length?'좋아요! AI의 답을 근거와 함께 검증했어요. 이것이 AI와 협업하는 과학자의 태도예요.':`체크 ${n}/${a.checks.length}. 빠진 내용이 있으면 AI에게 “근거가 뭐야?”라고 다시 물어보세요.`};
  $('#aiBox').querySelectorAll('input').forEach(c=>c.onchange=()=>{st.ai[+c.dataset.i]=c.checked;upd()});upd();
}
function renderQuiz(anim){const m=R[cur],st=stream(cur),z=m.quiz;
  $('#quizQ').textContent='확인 퀴즈: '+z.q;
  $('#opts').innerHTML=z.o.map((o,i)=>`<button type="button" class="opt${st.quiz.done&&i===z.a?' ok':''}" data-i="${i}">${esc(o)}</button>`).join('');
  $('#fb').textContent=st.quiz.done?z.why:'정답을 맞히면 다음 질문이 열려요.';
  const nx=(m.next||[]).map(i=>R[i]).filter(Boolean);
  const ret=P.preFor[cur]&&R[P.preFor[cur]];
  $('#next').innerHTML=st.quiz.done?`${ret?`<div class="retcard"><div><small>준비 탐험 끝!</small><b>이제 ‘${esc(ret.short)}’로 돌아가 볼까?</b><span>${esc(ret.q)}</span></div><button type="button" class="btn" data-ret="${esc(P.preFor[cur])}">${esc(ret.short)}로 돌아가기 <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></div>`:''}<h3 style="font-size:22px;margin-bottom:4px">다음엔 뭐가 궁금해?</h3><p class="note" style="margin-bottom:12px">이 질문에서 가지를 뻗은 질문들이 열렸어요.</p><div class="cards">${nx.map((q,i)=>q.live
      ?`<button type="button" class="qc ${ar(q)[0]}${anim?' pop':''}" data-id="${q.id}" style="animation-delay:${i*.12}s">${icon(q)}<span class="meta"><span class="tag">새로 열림</span><span class="tag w">실험실 열림</span></span><span class="q">${esc(q.q)}</span></button>`
      :`<div class="qc ${ar(q)[0]}${anim?' pop':''}" style="animation-delay:${i*.12}s">${icon(q)}<span class="meta"><span class="tag">새로 열림</span><span class="tag m">준비 중</span></span><span class="q">${esc(q.q)}</span></div>`).join('')}</div><div style="margin-top:14px"><button class="btn alt" type="button" data-pick="1">다른 추천 질문 보기</button></div>`
    :`<h3 style="font-size:22px;color:var(--mute);margin-bottom:10px">다음 질문</h3><div class="cards">${nx.map(()=>`<div class="lock">잠김<br>퀴즈를 풀면 열려요</div>`).join('')}</div>`;
}
function renderReflect(){const st=stream(cur);
  $('#reflect').hidden=!st.quiz.done;$('#refTxt').value=st.refDraft||st.reflect;
  $('#doneBox').innerHTML=st.complete?`<div class="done-banner"><b>단원 완료!</b> 탐구 기록이 보호자용 수행평가 보고서로 정리됐어요. 위쪽의 ‘보호자 보기’에서 확인할 수 있어요.</div>`:'';
}

function figToStatic(svg,n){
  const w=Math.round(svg.clientWidth||640),h=Math.round(+svg.getAttribute('height')||svg.clientHeight||300);
  let s=svg.innerHTML.replace(/class="flow"/g,'');
  const ids=[...new Set([...s.matchAll(/id="([^"]+)"/g)].map(x=>x[1]))];
  ids.forEach(id=>{s=s.split(`id="${id}"`).join(`id="${id}_s${n}"`).split(`url(#${id})`).join(`url(#${id}_s${n})`)});
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(svg.getAttribute('aria-label')||'결과 그림')}">${s}</svg>`;
}
let snapN=0;
/* 탐구 기록장: 노드의 record:[{q, o:[보기]} 또는 {q, starter:'문장 시작', ph:'예시'}] 질문에 고르거나 짧게 답한다 */
const REC_DEFAULT=[{q:'실험실에서 무엇을 바꿔 봤나요?',starter:'나는',ph:'예: 슬라이더를 오른쪽 끝까지 옮겼다'},{q:'그림에서 무엇이 달라졌나요?',starter:'그랬더니',ph:'예: 색이 빨갛게 바뀌었다'},{q:'내가 예상한 결과와 같았나요?',o:['예상과 같았다','예상과 달랐다','잘 모르겠다']}];
const recQs=()=>(R[cur].record&&R[cur].record.length?R[cur].record:REC_DEFAULT);
function renderRecQs(){const st=stream(cur),d=st.recDraft||(st.recDraft={});
  $('#recQs').innerHTML=recQs().map((r,i)=>`<div class="rq"><b>${i+1}. ${esc(r.q)}</b>${r.o?`<div class="rqo" role="radiogroup" aria-label="${esc(r.q)}">${r.o.map(o=>`<button type="button" class="rchip${d[i]===o?' on':''}" data-ri="${i}" aria-pressed="${d[i]===o}">${esc(o)}</button>`).join('')}</div>`
    :`<div class="rqs">${r.starter?`<span class="st">${esc(r.starter)}</span>`:''}<input type="text" data-ri="${i}" maxlength="60" placeholder="${esc(r.ph||'짧게 적어요')}" value="${esc(d[i]||'')}" aria-label="${esc(r.q)}"></div>`}</div>`).join('');
  $('#recHint').textContent='';
}
function record(){
  const m=R[cur],st=stream(cur);
  if(!m.snapshot)return;
  if(st.snaps.length>=4){toast('기록은 4번까지예요. 가장 중요한 결과만 담아요.');return}
  const qs=recQs(),d=st.recDraft||{};
  const answers=qs.map((r,i)=>[r.q,d[i]?(r.starter?`${r.starter} ${d[i]}`:d[i]):'']).filter(a=>a[1]);
  if(!answers.length){$('#recHint').textContent='질문에 하나 이상 답하면 기록할 수 있어요.';toast('기록장 질문에 먼저 답해 볼까?');return}
  const sn=m.snapshot();
  st.snaps.push({t:hhmm(),title:sn.title,values:sn.values,figs:(sn.figs||[]).map(f=>figToStatic(f,++snapN)),answers});
  st.log.push({t:hhmm(),x:`결과 기록: ${sn.title} (${answers.map(a=>a[1]).join(' / ')})`});
  st.recDraft={};renderRecQs();
  $('#recN').textContent=st.snaps.length;
  if(st.snaps.length===1)addXP(20,'첫 탐구 기록!');else toast('보고서에 결과를 담았어요. 값을 바꿔 한 번 더 기록해 볼까?');
}

/* ---------- 이야기 카드: .nd-story 안의 .st 하나가 한 화면. 이전/다음으로 넘긴다 ---------- */
function storyify(root){
  root.querySelectorAll('.nd-story').forEach(sb=>{
    const sl=[...sb.querySelectorAll(':scope>.st')];if(!sl.length)return;let k=0;
    const nav=document.createElement('div');nav.className='stnav';
    nav.innerHTML=`<button type="button" class="btn alt" data-sp="-1">← 이전</button><span class="dots">${sl.map((_,i)=>`<i data-sd="${i}"></i>`).join('')}</span><button type="button" class="btn" data-sp="1">다음 →</button>`;
    sb.appendChild(nav);
    const go=i=>{k=Math.max(0,Math.min(sl.length-1,i));sl.forEach((x,j)=>x.hidden=j!==k);
      nav.querySelectorAll('[data-sd]').forEach((d,j)=>d.classList.toggle('on',j<=k));
      nav.querySelector('[data-sp="-1"]').disabled=k===0;const nx=nav.querySelector('[data-sp="1"]');
      nx.textContent=k===sl.length-1?(sb.dataset.end||'실험실로 가기 ↓'):'다음 →';nx.dataset.last=k===sl.length-1?'1':''};
    nav.onclick=e=>{const b=e.target.closest('[data-sp]');if(!b)return;
      if(b.dataset.last==='1'){const t=root.querySelector(sb.dataset.goto||'.nd-lab,.en-lab');if(t)t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});return}
      go(k+(+b.dataset.sp));sb.scrollIntoView({behavior:reduce?'auto':'smooth',block:'nearest'})};
    go(0);
  });
}

function bindNode(){
  $('#recBtn').onclick=record;
  $('#recQs').addEventListener('click',e=>{const b=e.target.closest('.rchip');if(!b)return;const st=stream(cur),d=st.recDraft||(st.recDraft={}),i=+b.dataset.ri;d[i]=d[i]===b.textContent?'':b.textContent;renderRecQs()});
  $('#recQs').addEventListener('input',e=>{const t=e.target.closest('input[data-ri]');if(!t)return;const st=stream(cur),d=st.recDraft||(st.recDraft={});d[+t.dataset.ri]=t.value.trim()});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ret]');if(!b)return;const id=b.dataset.ret;if(R[id]){P.skipPre[id]=1;openNode(id);toast('준비 탐험을 마치고 돌아왔어요!')}});
  $('#opts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;const m=R[cur],st=stream(cur),i=+b.dataset.i;
    if(st.quiz.done){if(i===m.quiz.a)b.classList.add('ok');return}
    st.quiz.tries++;
    if(i!==m.quiz.a){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');$('#fb').textContent=m.quiz.hint||'아쉬워요. 실험실을 다시 움직여 보고 생각해 볼까요?';
      st.wrongRow=(st.wrongRow||0)+1;if(st.wrongRow>=(CH.config.wrongInRow||2)){st.wrongRow=0;cheer('wrong',true)}return}
    st.wrongRow=0;
    st.quiz.done=true;st.log.push({t:hhmm(),x:`확인 퀴즈 정답 (${st.quiz.tries}번째 시도)`});
    renderQuiz(true);renderReflect();addXP(100,'새 질문이 열렸어요!');};
  $('#refBtn').onclick=()=>{const st=stream(cur),v=$('#refTxt').value.trim();
    if(v.length<10){toast('느낀 점을 한두 문장(10자 이상) 적어 주세요');return}
    st.reflect=v;st.refDraft='';
    if(!st.complete){st.complete=true;st.log.push({t:hhmm(),x:'느낀 점 작성, 단원 완료'});addXP(50,'단원 완료! 보고서가 만들어졌어요')}
    else toast('느낀 점을 고쳤어요');
    renderReflect()};
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-id]');
    if(b&&b.closest('#kwRes')&&P){(P.kwFor||(P.kwFor={}))[b.dataset.id]=P.cur;choose(b.dataset.id);return}
    if(b&&(b.closest('#picks')||b.closest('#atlas')||b.closest('#soonBtns')||b.closest('#next'))){choose(b.dataset.id);return}
    if(e.target.closest('[data-back]')||e.target.closest('[data-pick]')){renderPick();show('pick')}
  });
  $('#back1').onclick=()=>show('start');
}

/* ---------- 언제든 나가기 · 이어하기 ---------- */
function saveDraft(){if(!cur||!S[cur])return;const st=S[cur];const r=$('#refTxt').value;st.refDraft=r!==st.reflect?r:''}
function goTo(to){
  if(view==='node')saveDraft();
  if(to==='start'){show('start');return}
  if(!P){show('start');return}
  renderPick();show('pick');
  if(to==='atlas')setTimeout(()=>{const a=$('#atlas');a.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});const b=a.querySelector('button');if(b)b.focus({preventScroll:true})},reduce?0:350);
}
function leaveAsk(pre){
  $('#leave').hidden=false;
  $('#dest').querySelectorAll('[data-to]').forEach(b=>b.classList.toggle('hl',b.dataset.to===pre));
  ($('#dest').querySelector(`[data-to="${pre}"]`)||$('#stay')).focus();
}
function renderResume(){
  const r=$('#resume');
  const show_=cur&&R[cur]&&(view==='start'||view==='pick')&&P;
  if(!show_){r.hidden=true;r.innerHTML='';return}
  const m=R[cur],st=S[cur]||{},done=st.complete;
  r.hidden=false;
  r.innerHTML=`<div class="resume"><div><small>${done?'마지막으로 마친 탐험':'이어서 탐험하기'}</small><b>${esc(m.short||m.q)}</b> <span style="color:#cbd5e1;font-size:14px">${esc(m.q)}</span></div><button type="button" class="btn" data-resume="1">${done?'다시 보기':'이어하기'} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></div>`;
}
function bindNav(){
  $('#fab').onclick=()=>leaveAsk('pick');
  $('#homeLogo').onclick=()=>{if(view==='node')leaveAsk('start');else if(view!=='parent')show('start')};
  document.querySelectorAll('.navbar [data-go]').forEach(b=>b.onclick=()=>leaveAsk(b.dataset.go));
  $('#dest').onclick=e=>{const b=e.target.closest('[data-to]');if(!b)return;$('#leave').hidden=true;
    const m=R[cur];if(m&&S[cur])S[cur].log.push({t:hhmm(),x:'탐험을 잠시 멈추고 다른 곳으로 이동'});
    goTo(b.dataset.to);toast('진행 상태를 저장했어요. 홈에서 이어할 수 있어요')};
  $('#stay').onclick=()=>{$('#leave').hidden=true};
  $('#leave').addEventListener('keydown',e=>{if(e.key==='Escape')$('#leave').hidden=true});
  $('#leave').addEventListener('click',e=>{if(e.target.id==='leave')$('#leave').hidden=true});
  $('#resume').onclick=e=>{if(e.target.closest('[data-resume]')&&cur)openNode(cur)};
}

/* ---------- 개념 카드: 용어 자동 링크 ---------- */
function cxRegex(){
  const terms=[];CXO.forEach(id=>[CX[id].term,...(CX[id].aliases||[])].forEach(t=>t&&terms.push([t,id])));
  terms.sort((a,b)=>b[0].length-a[0].length);
  const map=new Map(terms);
  return {re:terms.length?new RegExp(terms.map(([t])=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'):null,map};
}
/* 본문 글자 가운데 개념 용어를 찾아 첫 번째 것만 링크로 바꾼다 (그림, 버튼, 입력 칸, 제목 안은 건드리지 않음) */
function linkify(rootEl,skip){
  const {re,map}=cxRegex();if(!re)return;
  const used=new Set(skip?[skip]:[]);
  const areas=rootEl.matches('.cxbody')?[rootEl]:[...rootEl.querySelectorAll('.nd-hook,.nd-story,.nd-body,.en-hook,.en-body,[data-cx-scan]')];
  areas.forEach(area=>{
    const w=document.createTreeWalker(area,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('svg,button,label,input,textarea,select,summary,h1,h2,h3,.cx,script,style,.nd-steps b,.en-steps b')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
    const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    nodes.forEach(tn=>{
      const txt=tn.nodeValue;re.lastIndex=0;let m,last=0,frag=null;
      while((m=re.exec(txt))){const id=map.get(m[0]);if(used.has(id))continue;used.add(id);
        frag=frag||document.createDocumentFragment();
        frag.appendChild(document.createTextNode(txt.slice(last,m.index)));
        const b=document.createElement('button');b.type='button';b.className='cx';b.dataset.cx=id;b.textContent=m[0];b.title=`개념 카드: ${CX[id].term}`;
        frag.appendChild(b);last=m.index+m[0].length}
      if(frag){frag.appendChild(document.createTextNode(txt.slice(last)));tn.parentNode.replaceChild(frag,tn)}
    });
  });
}
let cxStack=[],cxFrom=null;
function openCx(id,push){
  const c=CX[id];if(!c)return;
  if(!push){cxStack=[];cxFrom=document.activeElement}
  if(cxStack[cxStack.length-1]!==id)cxStack.push(id);
  $('#cx').hidden=false;
  $('#cxPath').textContent=(cur&&R[cur]?`${R[cur].short||'질문'} → `:'')+cxStack.map(i=>CX[i].term).join(' → ');
  $('#cxT').textContent=c.term;
  $('#cxShort').textContent=c.short||'';
  const fig=$('#cxFig');fig.innerHTML='';
  if(c.viz){try{c.viz(fig,Lab.util)}catch(e){fig.innerHTML=''}}else if(c.fig)fig.innerHTML=c.fig;
  const body=$('#cxBody');body.innerHTML=(c.body||[]).map(t=>`<p>${t}</p>`).join('');linkify(body,id);
  $('#cxSub').textContent=c.grade?`교과 연결: ${c.grade}`:'';
  $('#cxRel').innerHTML=(c.rel||[]).filter(r=>CX[r]&&r!==id).map(r=>`<button type="button" class="cx" data-cx="${r}">${esc(CX[r].term)}</button>`).join('');
  if((c.rel||[]).length)$('#cxRel').insertAdjacentHTML('afterbegin','<span class="note" style="margin:0 4px 0 0;align-self:center">이어지는 개념</span>');
  $('#cxPrev').hidden=cxStack.length<2;
  $('#cx .cxcard').scrollTop=0;
  if(HOOK.cxOpen)HOOK.cxOpen(id);
  if(cur&&S[cur]&&(view==='node'||view==='test')){const st=S[cur];if(!st.cx[id]){st.cx[id]=hhmm();st.log.push({t:hhmm(),x:`개념 카드 ‘${c.term}’ 학습`});
    if(Object.keys(st.cx).length===1)addXP(10,'첫 개념 카드!');}}
  $('#cxBack').focus();
}
function closeCx(){$('#cx').hidden=true;cxStack=[];if(cxFrom&&cxFrom.isConnected)cxFrom.focus({preventScroll:true});cxFrom=null}
function bindCx(){
  document.addEventListener('click',e=>{const b=e.target.closest('.cx[data-cx]');if(!b)return;e.preventDefault();openCx(b.dataset.cx,!$('#cx').hidden)});
  $('#cxBack').onclick=closeCx;
  $('#cxPrev').onclick=()=>{cxStack.pop();const id=cxStack.pop();openCx(id,true)};
  $('#cx').addEventListener('keydown',e=>{if(e.key==='Escape')closeCx()});
  $('#cx').addEventListener('click',e=>{if(e.target.id==='cx')closeCx()});
}

/* ---------- 더 궁금해요 · 상상 제안함 · 질문 노트 ---------- */
/* 개인정보 감지: 전화번호·이메일·주민등록번호는 막고, 학교 이름처럼 보이면 한 번 확인 */
const PII=[[/01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/,'전화번호'],[/\b0\d{1,2}[-\s.)]\d{3,4}[-\s.]\d{4}\b/,'전화번호'],[/[\w.+-]+@[\w-]+\.[\w.]+/,'이메일 주소'],[/\d{6}[-\s]?[1-4]\d{6}/,'주민등록번호']];
const SCHOOL=/[가-힣]{2,}(초등학교|중학교|고등학교)/;
function piiCheck(t,errEl,btn){
  for(const [re,nm] of PII)if(re.test(t)){errEl.textContent=`${nm}처럼 보이는 내용이 있어요. 개인정보는 지우고 다시 적어 주세요.`;return false}
  if(SCHOOL.test(t)&&btn.dataset.ok!=='1'){errEl.textContent='학교 이름처럼 보이는 말이 있어요. 개인정보가 아니면 한 번 더 눌러 주세요.';btn.dataset.ok='1';return false}
  btn.dataset.ok='';errEl.textContent='';return true;
}
const norm=t=>t.replace(/[\s?!.,~·'"“”‘’]/g,'').replace(/(일까|할까|인가요|나요|까요|요|까)$/,'');
const pick=(list,t)=>(list||[]).find(x=>(x.kw||[]).some(k=>t.includes(k)));
function renderCurious(){
  const id=cur,m=R[id];
  $('#askTxt').value='';$('#askErr').textContent='';
  const last=NOTE.filter(n=>n.node===id).slice(-1)[0];
  $('#askOut').innerHTML=last?askHTML(last):'';
  $('#ideaQ').textContent=(ASK.ideaPrompt||{})[id]||(ASK.ideaPrompt||{})._default||'';
  const iv=IDEA[id];$('#ideaTxt').value=iv?iv.versions[iv.versions.length-1].text:'';$('#ideaErr').textContent='';
  $('#ideaOut').innerHTML=iv?ideaHTML(iv):'';$('#ideaBtn').textContent=iv?'고쳐서 다시 제안하기':'제안하기';
  renderNotes();
}
function askHTML(n){return `<div class="ans" data-n="${n.n}"><span class="demo">예시 답 (데모: 미리 준비한 답이에요. 실서비스에서는 AI가 답해요)</span><b>“${esc(n.text)}”</b><br>${esc(n.a)}
  <div class="fc"><b>AI 팩트체크 미션</b> ${esc(n.check)}<label><input type="checkbox" data-fc="${n.n}"${n.fc?' checked':''}>AI에게 물어보고 근거와 출처를 확인했어요</label></div></div>`}
function ideaHTML(iv){const v=iv.versions[iv.versions.length-1],f=v.fb,prev=iv.versions.length>1?iv.versions[iv.versions.length-2].fb:null;
  const gained=prev?f.checks.filter((c,i)=>c.ok&&!prev.checks[i].ok).map(c=>`‘${c.short||c.label}’`):[];
  return `<div class="ans"><span class="demo">예시 피드백 (데모) · ${iv.versions.length}번째 제안</span>
  ${gained.length?`<p style="margin:0 0 6px"><b style="color:#0f766e">처음보다 좋아졌어요!</b> ${esc(gained.join(', '))} 기준을 새로 채웠어요.</p>`:''}
  <div class="fbk"><div class="ok"><b>현실에서 가능한 점</b>${esc(f.good)}</div><div class="hd"><b>어려운 점</b>${esc(f.hard)}</div></div>
  <ul class="ck3">${f.checks.map(c=>`<li class="${c.ok?'y':'n'}">${c.ok?'✓':'○'} ${esc(c.label)}</li>`).join('')}</ul>
  <p class="note">${f.checks.every(c=>c.ok)?'세 가지 기준을 모두 갖춘 멋진 제안이에요! 보호자 보고서의 창의 포트폴리오에 담겼어요.':'○ 표시된 기준을 더해서 고쳐 내면 아이디어가 더 단단해져요.'}</p></div>`}
function renderNotes(){
  $('#noteN').textContent=NOTE.length+Object.keys(IDEA).length;
  const items=[...NOTE.map(n=>({t:n.t,k:'질문',node:n.node,x:n.text})),...Object.entries(IDEA).map(([nd,iv])=>({t:iv.versions[iv.versions.length-1].t,k:`아이디어 ${iv.versions.length}판`,node:nd,x:iv.versions[iv.versions.length-1].text}))];
  $('#noteList').innerHTML=items.length?items.map(i=>`<div class="nt"><small>${esc(i.t)} · ${esc(R[i.node]?R[i.node].short:'')} · ${i.k}</small>${esc(i.x)}</div>`).join(''):'<p class="note">아직 적은 질문이 없어요. 궁금한 게 생기면 위에 적어 보세요.</p>';
}
function bindCurious(){
  $('#askBtn').onclick=()=>{
    const t=$('#askTxt').value.trim();if(t.length<4){$('#askErr').textContent='궁금한 점을 조금 더 적어 주세요.';return}
    if(!piiCheck(t,$('#askErr'),$('#askBtn')))return;
    const hit=pick((ASK.ask||{})[cur],t)||(ASK.ask||{})._default||{a:'',check:''};
    const n={n:NOTE.length+1,node:cur,t:hhmm(),text:t,norm:norm(t),a:hit.a,check:hit.check,fc:false};
    NOTE.push(n);stream(cur).log.push({t:hhmm(),x:`새 질문: ${t}`});
    $('#askOut').innerHTML=askHTML(n);$('#askTxt').value='';renderNotes();
    if(NOTE.filter(x=>x.node===cur).length===1)addXP(20,'좋은 질문을 만들었어요!');else toast('질문 노트에 담았어요');
  };
  $('#askOut').onchange=e=>{const c=e.target.closest('[data-fc]');if(!c)return;const n=NOTE[+c.dataset.fc-1];if(!n)return;n.fc=c.checked;
    if(c.checked&&!n.fcXP){n.fcXP=1;stream(n.node).log.push({t:hhmm(),x:`AI 팩트체크 완료: ${n.text}`});addXP(20,'AI 답을 팩트체크했어요!')}};
  $('#ideaBtn').onclick=()=>{
    const t=$('#ideaTxt').value.trim();if(t.length<10){$('#ideaErr').textContent='아이디어를 한두 문장(10자 이상) 적어 주세요.';return}
    if(!piiCheck(t,$('#ideaErr'),$('#ideaBtn')))return;
    const iv=IDEA[cur]||(IDEA[cur]={versions:[]});
    if(iv.versions.length&&iv.versions[iv.versions.length-1].text===t){$('#ideaErr').textContent='지난번과 같은 내용이에요. 조금 고쳐서 다시 내 보세요.';return}
    const hit=pick((ASK.idea||{})[cur],t)||(ASK.idea||{})._default||{good:'',hard:''};
    const checks=(ASK.ideaCheck||[]).map(c=>({label:c.label,short:c.short,ok:c.kw.some(k=>t.includes(k))}));
    iv.versions.push({t:hhmm(),text:t,fb:{good:hit.good,hard:hit.hard,checks}});
    stream(cur).log.push({t:hhmm(),x:`상상 제안 ${iv.versions.length}번째: ${t.slice(0,40)}${t.length>40?'…':''}`});
    $('#ideaOut').innerHTML=ideaHTML(iv);$('#ideaBtn').textContent='고쳐서 다시 제안하기';renderNotes();
    if(iv.versions.length===1)addXP(30,'상상 제안 완료!');else if(iv.versions.length===2)addXP(20,'아이디어를 다듬었어요!');else toast('새 버전을 담았어요');
  };
}
function portfolioHTML(){
  if(!NOTE.length&&!Object.keys(IDEA).length)return '';
  return `<h3>창의 포트폴리오</h3><p class="meta">학생이 탐구하며 스스로 만든 질문과 아이디어예요. 답과 피드백은 데모용 예시예요.</p>
  ${NOTE.length?`<p><b>나의 질문 (${NOTE.length}개)</b></p><ul>${NOTE.map(n=>`<li>${esc(n.t)} [${esc(R[n.node]?R[n.node].short:'')}] ${esc(n.text)} ${n.fc?'<span class="ok">AI 팩트체크 함</span>':''}</li>`).join('')}</ul>`:''}
  ${Object.entries(IDEA).map(([nd,iv])=>{const v=iv.versions[iv.versions.length-1];return `<p><b>상상 제안: ${esc(R[nd]?R[nd].short:'')}</b> (${iv.versions.length}번 다듬음)<br>질문: ${esc((ASK.ideaPrompt||{})[nd]||'')}<br>최종 아이디어: ${esc(v.text)}</p>
    ${iv.versions.length>1?`<p class="meta">첫 아이디어: ${esc(iv.versions[0].text)}</p>`:''}<ul>${v.fb.checks.map(c=>`<li>${c.ok?'<span class="ok">갖춤</span>':'<span class="need">보완</span>'} ${esc(c.label)}</li>`).join('')}</ul>`}).join('')}`;
}

/* ---------- 용기를 주는 풍선말 ---------- */
let lastAct=Date.now(),lastCheer=0,cheerGap=0,idleShown=false,nodeAt=0,longShown={},bags={},lastLine='',cheerT=null;
function line(kind){const L=CH[kind]||[];if(!L.length)return '';
  let b=bags[kind];if(!b||!b.length){b=bags[kind]=L.map((_,i)=>i).sort(()=>Math.random()-.5);if(L.length>1&&L[b[0]]===lastLine)b.push(b.shift())}
  return (lastLine=L[b.shift()])}
const overlayOpen=()=>!$('#cx').hidden||!$('#leave').hidden||!$('#gate').hidden;
function cheer(kind,urgent){
  const c=CH.config,now=Date.now();
  if(overlayOpen()||(view!=='node'&&view!=='pick'&&view!=='test'))return;
  if(now-lastCheer<(urgent?8000:cheerGap||(c.gapSec||75)*1000))return;
  const t=line(kind);if(!t)return;
  lastCheer=now;cheerGap=(c.gapSec||75)*1000;
  $('#cheerTxt').textContent=t;
  const m=R[cur],st=cur&&S[cur],acts=[];
  if(view==='test'&&HOOK.cheerActs){acts.push(...HOOK.cheerActs(kind))}
  else if(view==='node'){
    if((kind==='wrong'||kind==='repeat')&&m&&m.quiz&&st&&!st.quiz.done)acts.push(['hint','힌트 보기']);
    if($('#mod .cx'))acts.push(['concept','개념 카드 열기']);
    if(kind==='idle'&&(m.missions||[]).length)acts.push(['mission','미션 보기']);
    acts.push(['other','다른 질문으로']);
  }
  $('#cheerAct').innerHTML=acts.slice(0,3).map(([a,l])=>`<button type="button" data-act="${a}">${l}</button>`).join('');
  const el=$('#cheer');el.hidden=true;void el.offsetWidth;el.hidden=false;
  if(cur&&S[cur]&&view==='node')S[cur].log.push({t:hhmm(),x:'구름 박사의 응원을 받음'});
  clearTimeout(cheerT);cheerT=setTimeout(()=>{el.hidden=true},(c.showSec||20)*1000);
}
function cheerEnterNode(id){nodeAt=Date.now();lastAct=Date.now();idleShown=false;$('#cheer').hidden=true;
  if(opens[id]>=(CH.config.repeatOpen||3)&&S[id]&&!S[id].complete&&opens[id]%(CH.config.repeatOpen||3)===0)setTimeout(()=>cheer('repeat'),1500)}
function bindCheer(){
  const act=()=>{lastAct=Date.now();idleShown=false};
  ['pointerdown','keydown','input','wheel','touchstart'].forEach(e=>document.addEventListener(e,act,{passive:true,capture:true}));
  let pm=0;document.addEventListener('pointermove',()=>{const n=Date.now();if(n-pm>2000){pm=n;act()}},{passive:true});
  setInterval(()=>{const c=CH.config,n=Date.now();if(document.hidden)return;
    if(!idleShown&&n-lastAct>(c.idleSec||90)*1000){idleShown=true;cheer('idle')}
    if(view==='node'&&cur&&!longShown[cur]&&S[cur]&&!S[cur].quiz.done&&n-nodeAt>(c.longSec||420)*1000){longShown[cur]=1;cheer('long')}
  },3000);
  $('#cheerX').onclick=()=>{$('#cheer').hidden=true;clearTimeout(cheerT);cheerGap=(CH.config.closeGapSec||180)*1000;lastCheer=Date.now()};
  $('#cheerAct').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;$('#cheer').hidden=true;const a=b.dataset.act,m=R[cur];
    if(a==='hint'){$('#quizQ').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});if(m&&m.quiz)$('#fb').textContent='힌트: '+(m.quiz.hint||'실험실을 다시 움직여 보세요.')}
    else if(a==='concept'){const c=$('#mod .cx');if(c){c.scrollIntoView({block:'center'});openCx(c.dataset.cx)}}
    else if(a==='mission')$('#missions').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
    else if(a==='other')leaveAsk('pick');
    else if(HOOK.cheerAct)HOOK.cheerAct(a);};
}

/* ---------- parent report ---------- */
function rubric(st,id){
  const n=Object.keys(st.missions).length;
  return [
    ['문제 발견',!!(P.kwFor&&P.kwFor[id])||NOTE.some(n=>n.node===id),P.kwFor&&P.kwFor[id]?`관심 키워드 ‘${P.kwFor[id]}’로 질문을 찾아 골랐어요`:'탐구하며 새 질문을 스스로 만들었어요','준비된 질문을 골랐어요. 관심 키워드나 새 질문을 적어 보면 좋아요'],
    ['탐구 수행',st.snaps.length>=2,`탐구 기록장에 결과를 ${st.snaps.length}번 기록하며 비교했어요`,'탐구 기록이 2번보다 적어요'],
    ['자료 해석',n>=2,`조건을 바꾸는 미션 ${n}개를 해냈어요`,'미션을 2개 이상 해 보면 좋아요'],
    ['AI 협업·검증',st.ai.filter(Boolean).length>=2,'AI 답을 기준에 따라 검증했어요','AI 답을 기준으로 점검해 보면 좋아요'],
    ['개념 이해',st.quiz.done&&st.quiz.tries<=2,st.quiz.done?`확인 퀴즈 ${st.quiz.tries}번 만에 정답`:'',st.quiz.done?`확인 퀴즈 ${st.quiz.tries}번 만에 정답`:'확인 퀴즈를 아직 풀지 않았어요'],
    ['개념 탐색',Object.keys(st.cx||{}).length>=1,`개념 카드 ${Object.keys(st.cx||{}).length}개를 찾아 익혔어요`,'본문의 밑줄 용어를 눌러 개념 카드를 읽어 보면 좋아요'],
    ['질문 만들기',NOTE.some(n=>n.node===id)||!!IDEA[id],'스스로 새 질문이나 아이디어를 만들었어요','‘더 궁금해요’나 ‘상상 제안함’에 적어 보면 좋아요'],
    ...HOOK.rubric.map(f=>f(id,st)).filter(Boolean),
    ['성찰',st.reflect.length>=30,'느낀 점과 새 질문을 충분히 적었어요','느낀 점을 조금 더 자세히 적어 보면 좋아요']
  ];
}
function reportHTML(){
  const ids=Object.keys(S).sort((a,b)=>S[a].order-S[b].order);
  let h=`<h2>탐구 보고서</h2><p class="meta">학생: ${esc(P?P.nick:'')} · ${esc(P?GRADE[P.grade]:'')} · 작성일 ${today()} · 호기심 탐험 랩에서 자동 정리</p>`;
  if(!ids.length)return h+'<p class="stub">아직 탐구를 시작한 단원이 없어요.</p>';
  ids.forEach((id,k)=>{
    const m=R[id],st=S[id],rp=m.report||{};
    h+=`<h3>${k+1}단원: ${esc(m.short||m.q)} <span class="${st.complete?'ok':'need'}">(${st.complete?'완료':'진행 중'})</span></h3>
    <p><b>1. 탐구 동기</b><br>${P.kwFor&&P.kwFor[id]?`‘${esc(P.kwFor[id])}’에 관심이 있어 키워드로 찾은 질문 가운데 ‘${esc(m.q)}’${jo(m.q,'을를').slice(-1)} 골라 탐구했다.`:`준비된 질문 가운데 ‘${esc(m.q)}’${jo(m.q,'을를').slice(-1)} 골라 탐구했다.`}${Object.entries(P.preFor||{}).some(([a,b])=>a===id)?` ‘${esc((R[P.preFor[id]]||{}).short||'')}’${jo((R[P.preFor[id]]||{}).short||'','을를').slice(-1)} 이해하기 위해 먼저 탐구했다.`:''}</p>
    <p><b>2. 탐구 질문</b><br>${esc(m.q)}</p>
    <p><b>3. 탐구 방법</b><br>${rp.method||''}</p>
    <p><b>4. 탐구 과정</b></p><ul>${st.log.slice(-14).map(l=>`<li>${esc(l.t)} ${esc(l.x)}</li>`).join('')}</ul>
    <p><b>5. 탐구 결과</b></p>${st.snaps.length?st.snaps.map((s,i)=>`<div class="snap"><b>기록 ${i+1}. ${esc(s.title)}</b> <span class="meta">(${esc(s.t)})</span>
      <table><tbody>${s.values.map(([a,b])=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>
      ${(s.answers||[]).length?`<ul class="rans">${s.answers.map(([q,a])=>`<li><b>${esc(q)}</b> ${esc(a)}</li>`).join('')}</ul>`:''}<div class="figs">${s.figs.join('')}</div></div>`).join(''):'<p class="stub">아직 기록한 결과가 없어요. 실험실 아래 ‘이 결과 기록하기’를 누르면 여기에 들어와요.</p>'}
    <p><b>6. AI와 함께 검증하기</b><br>${esc((m.ai||{}).prompt||'')}</p><ul>${((m.ai||{}).checks||[]).map((c,i)=>`<li>${st.ai[i]?'<span class="ok">확인함</span>':'<span class="need">확인 안 함</span>'} ${esc(c)}</li>`).join('')}</ul>
    ${Object.keys(st.cx||{}).length?`<p><b>6-1. 추가로 학습한 개념</b><br>탐구 중 어려운 용어를 개념 카드로 찾아 익혔다.</p><ul>${Object.keys(st.cx).map(id=>CX[id]?`<li>${esc(st.cx[id])} <b>${esc(CX[id].term)}</b>: ${esc(CX[id].short||'')}</li>`:'').join('')}</ul>`:''}
    ${HOOK.unit.map(f=>f(id,st)).join('')}
    <p><b>7. 결론</b><br>${rp.conclude?rp.conclude(st,esc):''}${st.quiz.done?` 확인 퀴즈는 ${st.quiz.tries}번째 시도에서 맞혔다.`:' 확인 퀴즈는 아직 풀지 않았다.'}</p>
    <p><b>8. 느낀 점</b><br>${st.reflect?esc(st.reflect):'<span class="stub">아직 적지 않았어요.</span>'}</p>
    <p><b>9. 참고 출처</b></p><ul>${(rp.sources||[]).map(([t,u])=>`<li>${esc(t)}${u?` (${esc(u)})`:''}</li>`).join('')}</ul>
    <p><b>보호자·선생님 참고: 자동 점검</b></p><table><thead><tr><th>평가 요소</th><th>상태</th><th>근거</th></tr></thead><tbody>${rubric(st,id).map(([a,ok,y,n])=>`<tr><td>${a}</td><td class="${ok?'ok':'need'}">${ok?'충족':'보완'}</td><td>${esc(ok?y:n)}</td></tr>`).join('')}</tbody></table>
    <p class="meta">자동 점검은 활동 기록으로 만든 참고 자료예요. 실제 평가는 선생님이 합니다.</p>`;
  });
  return h+HOOK.global.map(f=>f()).join('')+portfolioHTML();
}
function openParent(){$('#report').innerHTML=reportHTML();show('parent')}
function bindParent(){
  let back='start',fails=0;
  $('#parentBtn').onclick=()=>{back=view==='parent'?back:view;if(parentOK){openParent();return}$('#gate').hidden=false;$('#pw').value='';$('#pwErr').textContent='';$('#pw').focus()};
  $('#gateX').onclick=()=>{$('#gate').hidden=true};
  $('#gate').addEventListener('keydown',e=>{if(e.key==='Escape')$('#gate').hidden=true});
  $('#gateF').addEventListener('submit',e=>{e.preventDefault();
    if($('#pw').value==='1234'){parentOK=true;$('#gate').hidden=true;fails=0;openParent()}
    else{fails++;$('#pwErr').textContent=fails>=3?'비밀번호가 여러 번 틀렸어요. 보호자에게 확인해 주세요.':'비밀번호가 맞지 않아요.';$('#pw').value='';$('#pw').focus()}});
  $('#leaveParent').onclick=()=>{parentOK=false;show(back==='parent'?'start':back)};
  $('#copyRep').onclick=async()=>{try{const c=$('#report').cloneNode(true);c.querySelectorAll('svg').forEach(x=>x.remove());c.style.position='fixed';c.style.left='-9999px';document.body.appendChild(c);const txt=c.innerText;c.remove();await navigator.clipboard.writeText(txt);toast('보고서 내용을 복사했어요')}catch(e){toast('복사가 막혀 있어요. 보고서를 직접 선택해 복사해 주세요')}};
  $('#saveRep').onclick=async()=>{
    const doc=`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>탐구 보고서 - ${esc(P?P.nick:'')}</title><style>
:root{--ink:#1e293b;--mute:#64748b;--line:#e2e8f0;--panel:#fff;--bg:#f8fafc;--sky:#f0f9ff;--cool:#0284c7;--warm:#2563eb}
body{font:15px/1.6 "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#1e293b;max-width:860px;margin:24px auto;padding:0 18px}
h2{font-size:28px;color:#0f172a;margin:0 0 4px}h3{font-size:19px;color:#1e3a8a;border-bottom:2px solid #e2e8f0;padding-bottom:4px;margin:24px 0 8px;break-after:avoid}
.meta{color:#64748b;font-size:13px}table{border-collapse:collapse;width:100%;font-size:13px}td,th{border:1px solid #e2e8f0;padding:5px 7px;text-align:left;vertical-align:top}th{background:#f8fafc}
.figs{display:grid;grid-template-columns:1fr;gap:8px}.figs svg{width:100%;height:auto;border:1px solid #e2e8f0;border-radius:6px}.snap{border:1px solid #e2e8f0;border-radius:8px;padding:10px;margin:8px 0;break-inside:avoid}
.ok{color:#2563eb;font-weight:700}.need{color:#d97706;font-weight:700}.stub{color:#64748b}svg text{font-family:inherit}
.tip{background:#f0f9ff;padding:8px 12px;border-radius:8px;font-size:13px}@media print{.tip{display:none}}
</style></head><body><p class="tip">인쇄하거나 PDF로 저장하려면 브라우저의 인쇄(Ctrl+P, Mac은 ⌘+P)에서 ‘PDF로 저장’을 고르세요.</p>${reportHTML()}</body></html>`;
    try{await DL.save({filename:`탐구보고서_${(P?P.nick:'학생').replace(/[\\/:*?"<>|]/g,'')}.html`,data:doc});toast('보고서 파일을 저장했어요')}
    catch(e){toast(e&&e.code==='declined'?'저장을 취소했어요':'여기서는 파일 저장을 쓸 수 없어요. 텍스트로 복사해 주세요')}
  };
  /* 파일 저장: Claude 화면에서는 downloads 기능을, 일반 웹(GitHub Pages 등)에서는 브라우저 다운로드를 씁니다. */
  const blobDL={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(u)},4000)}};
  (async()=>{try{if(window.claude&&window.claude.use){const d=await window.claude.use('downloads');if(d){DL=d;$('#saveRep').hidden=false;return}}}catch(e){}
    if(!window.claude){DL=blobDL;$('#saveRep').hidden=false}})();
}

function start(){
  bindIntro();bindNode();bindParent();bindNav();bindCx();bindCurious();bindCheer();
  $('#reset').onclick=()=>{P=null;$('#kwRes').innerHTML='';$('#kw').value='';XP=0;S={};cur=null;parentOK=false;$('#cx').hidden=true;$('#leave').hidden=true;$('#cheer').hidden=true;NOTE=[];IDEA={};opens={};longShown={};Lab._.reset.forEach(f=>f());$('#intro').reset();$('#mod').innerHTML='';hud();show('start');toast('처음 화면으로 돌아왔어요. 입력한 내용과 기록도 지웠어요.')};
  hud();show('start');
}
})();
