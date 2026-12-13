# 새 질문 노드 추가 방법

노드 한 개 = 파일 하나 + `index.html`에 한 줄. 셸(`shell/lab-shell.js`)은 고칠 필요가 없습니다. 추천, 질문 지도, 잠금 해제, XP, 탐구 기록, 보호자 보고서는 등록된 노드 정보로 자동 처리됩니다.

1. `nodes/<id>.js` 파일 하나를 만들고 `Lab.register({...})`로 등록한다. 견본은 짧은 순서대로 `nodes/hulk-dna.js`, `nodes/invisible.js`, `nodes/elnino.js`.
2. `index.html` 아래쪽 노드 목록에 `<script src="nodes/<id>.js"></script>` 한 줄을 추가한다.
3. 그 질문이 `nodes/question-bank.js`에 '준비 중'으로 있었다면 그 줄을 지운다. (같은 id를 쓰면 앞의 다른 노드에서 `next`로 이어 둔 가지가 그대로 살아난다)

## 모듈에 넣는 항목

| 항목 | 뜻 |
|---|---|
| id, area, short, tags, q | 식별자, 단원, 지도용 짧은 이름, 태그, 질문 문장 |
| icon | (선택) Font Awesome 아이콘 이름. 없으면 단원 아이콘 |
| kw, lv, featured | 추천 키워드, 'm'이면 중학생 도전, 호기심이 안 맞을 때 기본 추천 |
| next | 퀴즈를 맞히면 열리는 다음 노드 id 목록 (노드나 준비 중 질문) |
| css, mount(el, ctx) | 화면 스타일과 화면 연결. ctx.log(문장), ctx.mission(id), ctx.toast(문장), ctx.profile.level('e'/'m') 사용 |
| missions | [{id, short, t, xp}] 노드가 조건을 만족하면 ctx.mission(id) 호출. 3개 권장 |
| ai | {prompt, checks:[...]} AI와 함께 검증하기 체크리스트 |
| quiz | {q, o:[...], a, why, hint} |
| snapshot() | {title, values:[[항목,값]], figs:[svg 요소]} '이 결과 기록하기'가 부름 |
| report | {method, conclude(st, esc), sources:[[제목, 주소]]} 보고서 문장 |

## 단원(area)

`지구와 우주`, `식물과 동물`, `도구와 기계`, `인체`, `생명과 유전`, `물질과 에너지`. 새 단원은 `shell/lab-shell.js`의 `AREA` 표에 한 줄, `shell/lab.css`에 색 한 줄(`.a-...`)을 더한다.

## 노드 공용 부품 (shell/lab.css의 nd-)

같은 모양을 유지하려고 실험실 틀을 공용으로 둔다. 노드 HTML에서 그대로 쓰면 된다.

| 클래스 | 쓰임 |
|---|---|
| nd-hook | 맨 위 도입 상자 (어디서 출발한 질문인지) |
| nd-lab | 왼쪽 조종판 + 오른쪽 그림 2단 배치 (좁은 화면에서는 1단) |
| nd-k, nd-num, nd-btns | 조절 항목 이름과 값, 직접 입력 칸, 버튼 묶음 |
| nd-verdict (.l2, .big), nd-facts | 판정 상자, 수치 목록 |
| nd-fig, nd-cap | 그림 영역과 그림 설명 |
| nd-body, nd-steps, nd-deep | 개념 정리, 3단 요약 카드, 더 깊이 알아보기(중학생이면 열어 둠) |

## 규칙

- 노드 안의 요소 id와 CSS 클래스는 노드 접두어를 붙인다 (엘니뇨 en-, 헐크 hk-, 유전자 가위 cr-, 몸집 법칙 sc-, 투명인간 iv-). 다른 노드와 겹치지 않게 한다.
- 화면에 코드를 보이지 않는다. 입력 UI와 그림, 설명만 보인다. 슬라이더에는 숫자 직접 입력 칸을 함께 둔다.
- 보고서에 들어가는 SVG 그림은 CSS 변수 대신 색을 직접 적는다 (보고서 파일로 저장해도 색이 유지되도록). 그림 맨 아래에 밝은 배경 사각형을 깐다.
- 수치나 사실에는 출처를 `report.sources`에 적는다.
- 개인정보는 저장하거나 전송하지 않는다 (데모 원칙).

## 확인 방법

`index.html`을 브라우저로 열고, 호기심 칸에 새 노드의 키워드를 적어 추천에 나오는지, 미션 3개가 모두 체크되는지, 퀴즈를 맞히면 `next` 카드가 열리는지, 보호자 보기(비밀번호 1234) 보고서에 그림과 결론이 들어가는지 본다.
