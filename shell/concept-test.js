/* 개념 확인 테스트 - 공용 엔진 (‘모두의 포트란’ 실습 엔진 fortquiz.js의 화면 흐름을 따름)
   시작 카드 → 문제 화면(왼쪽 문제 목록 + 오른쪽 문제지, 위쪽 묶음별 점수) → 결과 화면
   문제지: 채점하기 · 힌트 보기 · 지우기 · 이전/다음, 두 번 틀리면 힌트가 저절로 열림, 정답이면 해설
   더한 것: 틀린 개념은 개념 카드로 바로 복습, 연속 오답이면 풍선말 응원, 결과는 보호자 보고서에 반영
   문제는 data/test-problems.js 에 한 항목씩 더합니다. 이 파일은 고칠 필요가 없습니다. */
(function(){
const L=Lab._,$=s=>document.querySelector(s),esc=L.esc;
const SEC=()=>L.TESTS().sections.length?L.TESTS().sections:[{key:'_all',label:'문제',note:''}];
const ALL=()=>L.TESTS().problems;
const OX=['O (맞다)','X (틀리다)'];

let T=null;            /* 지금 진행 중인 테스트 */
let from=null;         /* 테스트를 열기 전 자리: {view, y, cx} */
const BEST={};         /* 문제별 최고 기록: {ok, tries} (보고서용) */
const RUNS=[];         /* 결과를 본 테스트 기록 */
L.reset.push(()=>{T=null;from=null;for(const k in BEST)delete BEST[k];RUNS.length=0});

const norm=v=>String(v==null?'':v).trim().toLowerCase().replace(/\s+/g,'').replace(/[.。]$/,'');
function isRight(p,s){
  if(p.type==='text')return (p.a||[]).some(a=>norm(a)===norm(s.value));
  return s.choice===p.a;
}
const opts=p=>p.type==='ox'?OX:(p.o||[]);

/* ---------- 테스트 열기 ---------- */
function scopeOf(kind,key){
  if(kind==='node'){const m=L.R[key];return{kind,key,label:`${m?m.short:''} 개념 확인`,list:ALL().filter(p=>p.node===key)}}
  if(kind==='cx'){const c=L.CX[key];return{kind,key,label:`‘${c?c.term:''}’ 개념 확인`,list:ALL().filter(p=>(p.cx||[]).includes(key))}}
  if(kind==='retry'){return{kind,key,label:'틀린 문제 다시 풀기',list:ALL().filter(p=>key.includes(p.id))}}
  return{kind:'all',key:'',label:'전체 개념 확인',list:ALL().slice()};
}
function open(kind,key,cx){
  if(!L.P()){L.toast('먼저 탐험가 등록을 해 주세요');L.show('start');return}
  const sc=scopeOf(kind,key);const so=SEC().map(x=>x.key);sc.list.sort((a,b)=>so.indexOf(a.sec||'_all')-so.indexOf(b.sec||'_all'));if(!sc.list.length){L.toast('아직 이 개념의 문제가 없어요');return}
  if(L.view()!=='test')from={view:L.view(),y:scrollY,cx:cx||null};
  T={...sc,i:0,started:false,done:false,st:sc.list.map(()=>({status:null,tries:0,hintOpen:false,choice:null,value:'',wrongRow:0}))};
  L.show('test');renderGate();
}
function back(){
  const f=from||{view:'start',y:0};T=null;from=null;
  if(f.view==='node'&&L.cur())L.show('node');else L.show(f.view==='test'?'start':f.view);
  setTimeout(()=>{scrollTo({top:f.y,behavior:'auto'});if(f.cx)L.openCx(f.cx)},30);
}

/* ---------- 시작 카드 ---------- */
function renderGate(){
  const n=T.list.length,secs=SEC().filter(s=>T.list.some(p=>(p.sec||'_all')===s.key));
  $('#tq').innerHTML=`${mast(false)}
  <div class="tq-gate"><div class="jobcard"><div class="jobcard-top"><span>개념 확인 카드</span><span>${n}문제</span></div>
    <div class="jobcard-body"><h2>${esc(T.label)}</h2>
    <p class="lead">${esc(L.P().nick)}님, 탐험하며 만난 개념을 진짜로 이해했는지 확인해 볼까요? 점수보다 ‘어디가 헷갈리는지’ 찾는 게 목표예요.</p>
    <ul class="tq-rules"><li>문제는 ${n}개, 한 문제에 1점이에요. 묶음: ${secs.map(s=>`<b>${esc(s.label)}</b> ${T.list.filter(p=>(p.sec||'_all')===s.key).length}`).join(' · ')}</li>
      <li>답을 고르고 <b>채점하기</b>를 누르면 바로 정답인지 알려 줘요. 몇 번이든 다시 풀 수 있어요.</li>
      <li>두 번 틀리면 힌트가 저절로 열리고, 그 개념의 <b>개념 카드</b>로 다시 배우러 갈 수 있어요.</li>
      <li>결과는 보호자 보고서에 ‘개념 확인 테스트’로 들어가요.</li></ul>
    <button class="btn" type="button" data-t="go">테스트 시작하기</button></div></div></div>`;
  $('#tq [data-t="go"]').focus();
}
function mast(withTally){
  return `<header class="tq-mast"><div><span class="eb">개념 확인 테스트</span><h2>${esc(T.label)}</h2></div>
    ${withTally?`<div class="tq-tally" id="tqTally"></div>`:''}
    <button type="button" class="hbtn" data-t="back"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> ${from&&from.cx?'개념 카드로':from&&from.view==='node'?'탐험으로':'돌아가기'}</button></header>`;
}

/* ---------- 문제 화면 ---------- */
const score=()=>T.st.filter(s=>s.status==='ok').length;
function idxOf(key){return T.list.map((p,i)=>(p.sec||'_all')===key?i:-1).filter(i=>i>=0)}
function renderQuiz(){
  T.started=true;
  $('#tq').innerHTML=`${mast(true)}<div class="tq-shell"><nav class="tq-deck" aria-label="문제 목록" id="tqDeck"></nav><section class="tq-sheet" id="tqSheet" aria-live="polite"></section></div>`;
  render();
}
function renderTally(){
  $('#tqTally').innerHTML=SEC().map(s=>{const ix=idxOf(s.key);if(!ix.length)return'';return `<span>${esc(s.label)} <b>${ix.filter(i=>T.st[i].status==='ok').length}</b>/${ix.length}</span>`}).join('')+
    `<span>총 <b>${score()}</b>/${T.list.length}</span><button type="button" class="btn-sub" data-t="result">결과 보기</button>`;
}
function renderDeck(){
  $('#tqDeck').innerHTML=SEC().map(s=>{const ix=idxOf(s.key);if(!ix.length)return'';
    return `<div class="deck-head"><span>${esc(s.label)}</span><small>${ix.filter(i=>T.st[i].status==='ok').length}/${ix.length}</small></div>`+
      ix.map(i=>`<button type="button" class="card-item" data-gi="${i}" aria-current="${i===T.i}"><span class="num">${String(i+1).padStart(2,'0')}</span><span class="name">${esc(T.list[i].title)}</span><span class="dot ${T.st[i].status||''}" aria-label="${T.st[i].status==='ok'?'정답':T.st[i].status==='no'?'오답':'안 푼 문제'}"></span></button>`).join('')}).join('');
  renderTally();
}
function cxLinks(p){return (p.cx||[]).filter(id=>L.CX[id]).map(id=>`<button type="button" class="btn alt" data-tcx="${id}"><i class="fa-solid fa-book-open" aria-hidden="true"></i> 개념 카드 ‘${esc(L.CX[id].term)}’ 다시 배우기</button>`).join('')}
function renderSheet(){
  const p=T.list[T.i],s=T.st[T.i],sec=SEC().find(x=>x.key===(p.sec||'_all'))||{label:''},node=L.R[p.node];
  let input;
  if(p.type==='text')input=`<div class="tq-in"><input type="text" id="tqIn" maxlength="40" autocomplete="off" placeholder="답을 적어 주세요" value="${esc(s.value)}"></div>`;
  else input=`<div class="choices" role="radiogroup" aria-label="보기">${opts(p).map((o,i)=>`<label class="choice${p.type==='ox'?' ox':''}"><input type="radio" name="tqc" value="${i}"${s.choice===i?' checked':''}><span class="key">${p.type==='ox'?(i?'X':'O'):String.fromCharCode(65+i)}</span><span>${esc(o)}</span></label>`).join('')}</div>`;
  let verdict='';
  if(s.status){
    const ok=s.status==='ok';
    verdict=`<div class="verdict"><div class="stamp ${s.status}">${ok?'정답':'오답'}</div><div class="verdict-body">
      ${ok?`<p>잘했어요! 1점.${s.tries?` (${s.tries+1}번째 시도)`:''}</p><span class="box-label">해설</span><p class="note">${esc(p.why||'')}</p>`
          :`<p>아직 정답과 달라요. 시도 ${s.tries}회. ${s.tries>=2?'힌트를 읽고 개념 카드로 다시 배워 보세요.':'다시 생각해 볼까요?'}</p>${p.type==='text'?`<span class="box-label">채점기가 읽은 내 답</span><div class="answer-box">${esc(norm(s.value))||'(비어 있음)'}</div>`:''}`}
      ${!ok&&s.tries>=1?`<div class="tq-cx">${cxLinks(p)}</div>`:''}</div></div>`;
  }
  $('#tqSheet').innerHTML=`<div class="eyebrow">${esc(sec.label)} · ${esc(node?node.short:'')} · ${String(T.i+1).padStart(2,'0')}</div>
    <h2>${esc(p.title)}</h2><div class="prompt">${esc(p.q)}</div>${input}
    <div class="actions"><button type="button" class="btn" data-t="grade">채점하기</button>
      ${p.hint?`<button type="button" class="btn alt" data-t="hint">${s.hintOpen?'힌트 접기':'힌트 보기'}</button>`:''}
      <button type="button" class="btn alt quiet" data-t="clear">지우기</button><span class="shortcut">Enter로 채점</span></div>
    ${s.hintOpen&&p.hint?`<div class="hint"><b>힌트</b> ${esc(p.hint)}</div>`:''}
    ${verdict}
    <div class="pager"><button type="button" class="btn alt" data-t="prev"${T.i===0?' disabled':''}>← 이전</button>
      ${T.i===T.list.length-1?`<button type="button" class="btn" data-t="result">결과 보기 →</button>`:`<button type="button" class="btn alt" data-t="next">다음 →</button>`}</div>`;
  const inp=$('#tqIn');if(inp){inp.oninput=e=>{T.st[T.i].value=e.target.value};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();grade()}};}
  $('#tqSheet').querySelectorAll('input[name=tqc]').forEach(r=>{r.onchange=e=>{T.st[T.i].choice=+e.target.value};r.onkeydown=e=>{if(e.key==='Enter')grade()}});
}
function render(){renderDeck();renderSheet()}
function grade(){
  const p=T.list[T.i],s=T.st[T.i];
  if(p.type==='text'?!String(s.value).trim():s.choice===null){L.toast(p.type==='text'?'답을 먼저 적어 주세요':'보기를 먼저 골라 주세요');return}
  if(s.status==='ok'){render();return}
  if(isRight(p,s)){s.status='ok';s.wrongRow=0;
    const b=BEST[p.id]||(BEST[p.id]={ok:false,tries:0});b.ok=true;b.tries=Math.max(b.tries,s.tries+1);
    if(score()===T.list.length)L.toast('모든 문제를 맞혔어요! 결과를 확인해 보세요');}
  else{s.status='no';s.tries++;s.wrongRow++;
    const b=BEST[p.id]||(BEST[p.id]={ok:false,tries:0});b.tries++;
    if(s.tries>=2&&p.hint)s.hintOpen=true;
    if(s.wrongRow>=2){s.wrongRow=0;L.cheer('wrong',true)}}
  render();
}

/* ---------- 결과 화면 ---------- */
function weakOf(list,st){
  const w={};list.forEach((p,i)=>{if(st[i].status==='no')(p.cx||[]).forEach(c=>{if(L.CX[c])w[c]=(w[c]||0)+1})});
  return Object.keys(w).sort((a,b)=>w[b]-w[a]);
}
function renderResult(){
  T.done=true;
  const n=T.list.length,ok=score(),un=T.st.filter(s=>s.status===null).length,pct=Math.round(ok/n*100),weak=weakOf(T.list,T.st);
  const msg=pct===100?'완벽해요! 개념을 정확히 이해했어요.':pct>=80?'아주 잘했어요! 헷갈린 개념만 한 번 더 보면 완벽해요.':pct>=50?'절반 넘게 맞혔어요. 아래 개념 카드로 약한 부분을 채워 봐요.':'괜찮아요. 지금 찾은 약한 개념이 바로 다음에 배울 곳이에요.';
  const run={t:L.hhmm(),label:T.label,kind:T.kind,key:T.key,ok,n,pct,weak,nodes:[...new Set(T.list.map(p=>p.node))],wrong:T.list.filter((p,i)=>T.st[i].status==='no').map(p=>p.id),un};
  RUNS.push(run);
  const cur=L.cur();if(cur&&L.S()[cur])L.stream(cur).log.push({t:L.hhmm(),x:`개념 확인 테스트(${T.label}) ${ok}/${n}점`});
  if(RUNS.length===1)L.addXP(30,'첫 개념 확인 테스트 완료!');else if(pct===100)L.addXP(20,'만점!');
  $('#tq').innerHTML=`${mast(false)}<div class="tq-report">
    <div class="eyebrow">결과</div><h2>${esc(L.P().nick)}님의 개념 확인 결과</h2>
    <div class="bigscore">${ok}<small>/ ${n}점</small><span class="pct">정답률 ${pct}%</span></div>
    <p class="msg">${msg}</p>
    ${un?`<div class="sec-line">아직 채점하지 않은 문제가 ${un}개 있어요. 돌아가서 마저 풀면 점수가 올라가요.</div>`:''}
    <div class="sec-line">${SEC().map(s=>{const ix=idxOf(s.key);return ix.length?`${esc(s.label)} ${ix.filter(i=>T.st[i].status==='ok').length}/${ix.length}`:''}).filter(Boolean).join('&nbsp;&nbsp;·&nbsp;&nbsp;')}</div>
    ${weak.length?`<h3>다시 배우면 좋은 개념</h3><div class="tq-weak">${weak.map(c=>`<button type="button" class="wk" data-tcx="${c}"><b>${esc(L.CX[c].term)}</b><span>${esc(L.CX[c].short||'')}</span><i>개념 카드 열기 →</i></button>`).join('')}</div>`:'<p class="note">헷갈린 개념이 없어요. 다른 질문을 탐험하거나 전체 개념 테스트에 도전해 보세요!</p>'}
    <div class="actions">
      ${run.wrong.length?`<button type="button" class="btn" data-t="retry">틀린 문제 다시 풀기 (${run.wrong.length})</button>`:''}
      ${un?`<button type="button" class="btn alt" data-t="resume">문제로 돌아가기</button>`:''}
      ${T.kind!=='all'?`<button type="button" class="btn alt" data-t="all">전체 개념 테스트</button>`:''}
      <button type="button" class="btn alt" data-t="back">${from&&from.view==='node'?'탐험으로 돌아가기':'돌아가기'}</button></div>
    <p class="note">결과는 보호자 보고서의 ‘개념 확인 테스트’에 담겼어요.</p></div>`;
}

/* ---------- 이벤트 ---------- */
document.addEventListener('click',e=>{
  if(!T||L.view()!=='test')return;
  const gi=e.target.closest('[data-gi]');if(gi){T.i=+gi.dataset.gi;render();return}
  const cx=e.target.closest('[data-tcx]');if(cx){L.openCx(cx.dataset.tcx);return}
  const b=e.target.closest('[data-t]');if(!b)return;
  const s=T.st[T.i];
  switch(b.dataset.t){
    case 'go':renderQuiz();break;
    case 'back':back();break;
    case 'grade':grade();break;
    case 'hint':s.hintOpen=!s.hintOpen;render();break;
    case 'clear':s.value='';s.choice=null;if(s.status!=='ok')s.status=null;render();break;
    case 'prev':if(T.i>0){T.i--;render()}break;
    case 'next':if(T.i<T.list.length-1){T.i++;render()}break;
    case 'result':renderResult();break;
    case 'resume':renderQuiz();break;
    case 'retry':{const ids=RUNS[RUNS.length-1].wrong;open('retry',ids);renderQuiz();break}
    case 'all':open('all');break;
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&T&&L.view()==='test'&&T.started&&!T.done)grade()});

/* 입구: 위쪽 ‘개념 테스트’, 노드 끝 ‘개념 확인 테스트’, 개념 카드 ‘이 개념 문제 풀기’ */
$('#testBtn').onclick=()=>{if(L.view()==='test'){return}open('all')};
$('#tbarBtn').onclick=()=>open('node',L.cur());
let lastCx=null;
L.HOOK.cxOpen=id=>{lastCx=id;const has=ALL().some(p=>(p.cx||[]).includes(id));$('#cxTest').hidden=!has||(T&&L.view()==='test')};
$('#cxTest').onclick=()=>{const id=lastCx;L.closeCx();open('cx',id,id)};

L.HOOK.nodeOpen=id=>{const ps=ALL().filter(p=>p.node===id);$('#tbar').hidden=!ps.length;if(!ps.length)return;const st=nodeStat(id);
  $('#tbarSub').textContent=st.tried?`지난 결과: ${st.tried}문제 중 ${st.ok}문제 정답. ${st.weak.length?'헷갈린 개념을 다시 확인해 보세요.':'다시 풀어 실력을 굳혀 보세요.'}`:`이 질문의 핵심 개념 ${ps.length}문제로 확인해 보세요. 틀린 개념은 개념 카드로 다시 배울 수 있어요.`};
/* 풍선말 버튼: 테스트 화면에서는 힌트와 개념 카드를 권함 */
L.HOOK.cheerActs=kind=>{if(!T||!T.started||T.done)return[];const p=T.list[T.i],a=[];if(p.hint)a.push(['thint','힌트 보기']);if((p.cx||[]).length)a.push(['tcx','개념 카드 열기']);return a};
L.HOOK.cheerAct=a=>{if(!T)return;const p=T.list[T.i];if(a==='thint'){T.st[T.i].hintOpen=true;render()}else if(a==='tcx'&&p.cx&&p.cx[0])L.openCx(p.cx[0])};

/* ---------- 보호자 보고서 ---------- */
function nodeStat(id){const ps=ALL().filter(p=>p.node===id);const tried=ps.filter(p=>BEST[p.id]);return{n:ps.length,tried:tried.length,ok:tried.filter(p=>BEST[p.id].ok).length,weak:[...new Set(ps.filter(p=>BEST[p.id]&&!BEST[p.id].ok).flatMap(p=>p.cx||[]))].filter(c=>L.CX[c])}}
L.HOOK.unit.push(id=>{const s=nodeStat(id);if(!s.tried)return'';
  return `<p><b>6-2. 개념 확인 테스트</b><br>이 단원의 개념 문제 ${s.n}개 가운데 ${s.tried}개를 풀어 ${s.ok}개를 맞혔다 (정답률 ${Math.round(s.ok/s.tried*100)}%).${s.weak.length?` 아직 헷갈리는 개념: ${s.weak.map(c=>esc(L.CX[c].term)).join(', ')}.`:' 푼 문제의 개념을 모두 정확히 이해했다.'}</p>`});
L.HOOK.rubric.push(id=>{const s=nodeStat(id);return['개념 확인',s.tried>0&&s.ok/s.tried>=.8,`개념 확인 테스트 정답률 ${s.tried?Math.round(s.ok/s.tried*100):0}%`,s.tried?`개념 확인 테스트 정답률 ${Math.round(s.ok/s.tried*100)}%. 헷갈린 개념을 카드로 복습하면 좋아요`:'개념 확인 테스트를 아직 풀지 않았어요']});
L.HOOK.global.push(()=>{if(!RUNS.length)return'';
  const allWeak=[...new Set(Object.keys(BEST).filter(k=>!BEST[k].ok).flatMap(k=>(ALL().find(p=>p.id===k)||{}).cx||[]))].filter(c=>L.CX[c]);
  return `<h3>개념 확인 테스트</h3><table><thead><tr><th>시각</th><th>범위</th><th>점수</th><th>정답률</th><th>다시 볼 개념</th></tr></thead><tbody>${RUNS.map(r=>`<tr><td>${esc(r.t)}</td><td>${esc(r.label)}</td><td>${r.ok}/${r.n}</td><td>${r.pct}%</td><td>${r.weak.map(c=>esc(L.CX[c].term)).join(', ')||'없음'}</td></tr>`).join('')}</tbody></table>
  <p>${allWeak.length?`지금까지 아직 맞히지 못한 문제의 개념: <b>${allWeak.map(c=>esc(L.CX[c].term)).join(', ')}</b>. 개념 카드로 다시 배우고 ‘틀린 문제 다시 풀기’로 확인하면 좋아요.`:'푼 문제는 모두 결국 맞혔어요.'}</p>`});
})();
