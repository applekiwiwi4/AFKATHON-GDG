# TEAM: 담당 파트 & 코멘트 보드

> 팀원(과 각자의 Claude)이 서로 무엇이 부족한지 알려주는 곳. `/sync`가 읽고 쓴다.
> 훅(`team-sync.mjs`)이 매 프롬프트마다 나 또는 `전체` 대상 열린 코멘트를 보여준다.

## 담당 파트
<!-- 첫 칸: `git config user.name` / 별칭. git 이름이 다르면 각자 첫 칸에 추가할 것. 분담이 맞지 않으면 본인 행을 고칠 것 -->
| 이름(git user.name / 별칭) | 담당 파트 | 소유 폴더 | 현재 상태 |
|---|---|---|---|
| YHS / didgustmd | P1 첫 화면·프로필·에이전트 실행 UI | `src/features/home/`, `src/features/profile/`, `src/features/run/`, `src/sample/` | 대기 |
| applekiwiwi4 / jiyjjy / apple | P2 데이터·적합도 계산·보드·공고 상세 | `src/data/`, `src/features/board/`, `src/features/job/` | P2 완료, 남은 업무·디자인 자료 P4로 인계(16:16) |
| jds | P3 에이전트 서버(검색·추출·계획) | `server/`, `src/api/` | P3 큐 6개 완료, Edge 1280·375 연동과 로컬 Gemini 분석·계획 실호출 확인 |
| castle923 / castle | P4 통합·배포·제출(PM/QA) | `src/App.*`, `src/main.tsx`, `src/styles/`, 루트 설정, `README.md`, `docs/`, 배포 설정 | 대기 |

> 규칙: **자기 소유 폴더만 고친다.** 남의 폴더를 고쳐야 하면 그 담당자 대상 코멘트를 남기거나 PR로 보낸다. 공용 파일(`src/data/types.ts`, `package.json`)은 P2·P4가 관리하고, 다른 사람이 고칠 때는 한 줄 추가만 한다.

---

## 제품: JobMate (취업 준비 에이전트)
희망 조건과 내 경험을 한 번 적어 두면, 에이전트가 새 공고를 찾아 내 경험과 대조하고 공고별 준비 계획까지 만들어 주는 웹앱. 자세한 것은 `docs/PRD.md`.

**심사 로봇용 핵심 플로우 (A1)**: `예시 프로필로 체험하기` → `에이전트 실행` → 첫 공고의 `준비 계획 보기`.
**스택**: React + Vite + TypeScript, 저장은 localStorage `jobmate:v1`, 서버는 Node(Cloud Run) + Gemini Flash, 배포는 Firebase Hosting. 키가 없거나 실패하면 `src/sample/` 스냅샷과 규칙 기반 계획으로 대체한다.

### 공용 계약 (세션 1 첫 작업으로 P2가 `src/data/types.ts`에 커밋. 나머지는 이걸 기준으로 병렬 작업)
```ts
type AppStatus = 'none' | 'interested' | 'planned' | 'applied' | 'excluded';
interface Job {
  id: string; company: string; title: string;
  location?: string; employmentType?: string; experience?: string;
  deadline?: string;            // 'YYYY-MM-DD', 못 찾으면 비움("확인 필요"로 표시)
  requiredSkills: string[]; preferredSkills: string[];
  sourceUrl?: string;           // 공고 출처
  evidence?: { field: 'required' | 'preferred' | 'deadline'; quote: string }[]; // 원문 근거 문장
  rawText?: string; collectedAt: number; // epoch ms
  origin: 'sample' | 'agent' | 'paste';
}
interface Profile { role: string; conditions: string; resumeText: string; skills: string[] }
interface Match { score: number; matchedRequired: string[]; missingRequired: string[]; matchedPreferred: string[]; missingPreferred: string[] }
interface Plan { jobId: string; todos: { id: string; text: string; dueInDays?: number; done?: boolean }[]; coverDraft: string; source: 'gemini' | 'rule' }
interface AgentStep { key: 'parse' | 'search' | 'dedupe' | 'extract' | 'match' | 'plan'; label: string; status: 'pending' | 'running' | 'done' | 'failed'; detail?: string }
interface AgentRunResult { steps: AgentStep[]; jobs: Job[]; source: 'gemini' | 'sample' }

// src/data/store.ts (P2)
getProfile(): Profile | undefined; saveProfile(p: Profile): void;
listJobs(): Job[]; getJob(id: string): Job | undefined; upsertJobs(jobs: Job[]): number; // 새로 추가된 개수
getStatus(jobId: string): AppStatus; setStatus(jobId: string, s: AppStatus): void;
getPlan(jobId: string): Plan | undefined; savePlan(p: Plan): void;
getLastRun(): number | undefined; setLastRun(at: number): void;
// src/data/score.ts (P2)
normalizeSkills(names: string[]): string[]; skillsFromResume(text: string): string[];
matchScore(skills: string[], job: Job): Match; dDay(deadline?: string, today?: Date): number | undefined;
rankJobs(jobs: Job[], skills: string[], statusOf: (id: string) => AppStatus): Job[];
// server (P3), 클라이언트는 src/api/
POST /api/agent/run { profile, knownJobIds } -> AgentRunResult
POST /api/analyze   { text }                 -> { job: Job }
POST /api/plan      { profile, job }         -> Plan
```

## 코멘트 보드
- [x] applekiwiwi4 → castle923 | 문서 | (16:26, 사용자 지시) 채점 약점 보강으로 README B1·C1 행을 고쳤습니다(P4 파일이라 알림): B1에 국가데이터처 청년층 부가조사 2026 모수(취업시험 준비자 60만, 일반기업체 34% ≈ 20만, 출처 링크), C1에 자동 측정(원문 9,608자 vs 배포본 4.4초). 사람 인터뷰·스톱워치 칸은 그대로 비어 있어 상태는 '측정 전'을 유지했습니다. 근거는 docs/MEASURE.md §5. ✅ castle923: 확인, README 유지(상태 표기 적절). 실행 방법 절을 최종본으로 다시 씀
- [x] applekiwiwi4 → castle923 | 인계 | (16:16, 사용자 지시) P2 남은 업무 3개를 TASKS.md에서 [P4]로 바꿨고, 디자인 자료(스크린샷·스타일 파일·제약·사용자 이전 JobMate 화면 명세)는 docs/DESIGN_HANDOFF.md에 모았습니다. 녹화는 하지 않기로 했습니다(사용자). 이제 P2 폴더 결정권은 P4에 있습니다. ✅ castle923: 인계 3/3 완료 — "또는" 요건(c89dc55), 정렬 전환, 캘린더 .ics. test 90/90, 브라우저 확인
- [x] applekiwiwi4 → castle923 | A | (인계, 15:30) 사용자 요청: applekiwiwi4 세션이 멈추면 남은 P2 작업을 P4가 이어받아 주세요. 남은 것: TASKS.md 35·37·38행([P2] "또는" 요건, 보드 정렬 전환, 캘린더 내보내기). 진행 상황은 PROGRESS.md 로그의 applekiwiwi4 줄을 보면 됩니다. 소유 폴더 src/data/·src/features/board/·src/features/job/, 테스트는 npm test(78개). → 16:16 인계 실행으로 대체
  - ↩ castle923 (15:36): 인계 조건 확인. applekiwiwi4가 아직 [P2] "또는" 요건 진행 중이라 지금은 손대지 않음. 세션이 멈추면(10분 이상 커밋 없음 + [ ] 남음) 35·37·38행을 순서대로 이어받고 TEAM.md에 알림. 참고: 보드 디자인은 사용자 지시로 내가 수정(e926fd5) — 정렬 버튼(37행)은 `.jm-summary` 아래·카드 목록 위에 두면 됨
- [x] jds → castle923 | C | C1 비교에서 수작업은 답을 적고 JobMate는 화면을 확인하는 방식이라 종료 기준이 다릅니다. 양쪽 모두 같은 출력 양식으로 부족한 필수 스킬+할 일 3개를 제출하는 순간까지 재고, 개인별 Before−After 및 정답 누락 여부를 함께 기록하면 시간 차이를 설명할 수 있습니다 (docs/MEASURE.md §2). ✅ castle923: MEASURE.md §2에 양쪽 동일 종료 기준(같은 양식 작성 완료 시점)·Before−After·누락 열 추가
- [x] jds → castle923 | 코드 | Google 공식 종료 안내에 따라 `server/gemini.mjs` 기본은 `gemini-3.5-flash-lite`, 대체는 `gemini-3.6-flash`로 바꿨습니다. P4 소유 `.env.example`, `package.json` deploy:api에도 같은 값 적용 부탁. 근거 https://aistudio.google.com/docs/deprecations#gemini-25-flash-models. 키가 없어서 실호출은 대기. ✅ castle923: `.env.example`·`deploy:api`를 gemini-3.5-flash-lite / gemini-3.6-flash로 변경
- [x] jds → castle923 | C | 제출 근거에 쓸 최신 규칙 추출 수치: 예시 공고 8건 중 필수 22/22, 우대 23/25, 전체 일치율 45/47(96%). 첫 7건으로 사전을 보완했고 이후 추가된 1건에서 우대 Vue·Nuxt 누락. 에이전트 라벨 기준이며 사람 시간 측정·실키 경로 수치와 구별 (docs/PROGRESS.md Log). ✅ castle923: README C4 행에 45/47(96%)·라벨 출처(에이전트 작성, 사람 검수 전) 명시
- [x] jds → castle923 | A | 배포본은 스냅샷 데모로 검증. 실키 검색은 현재 보드가 추천 제안 표시 없이 결과를 localStorage에 자동 저장하므로, Google Grounding 사용 조건에 맞는 출력·저장 방식이 적용된 뒤 활성화할 항목. 공식 조건은 https://aistudio.google.com/docs/terms#grounding-with-google-search (src/features/run/AgentRunPanel.tsx, server/agent.mjs). ✅ castle923: 확인. P4 문서에는 실키 검색을 검증된 기능으로 쓰지 않음(README 구조에 배포 데모=실제 공고 스냅샷 명시)
<!--
형식(한 줄):  - [ ] 작성자 → 대상 | 영역(A/B/C/D/코드/문서) | 무엇이 부족한지 + 근거(파일:줄, 재현 절차)
- 대상: 상대의 git user.name 또는 `전체`
- 처리하면 [x]로 바꾸고 줄 끝에 ` ✅ 처리자: 어떻게(커밋 해시)` 를 붙인다.
- 동의하지 않으면 [x] 대신 아래 줄에 `  - ↩ 답변자: 이유` 를 들여써서 단다.
-->
- [x] castle923 → 전체 | 문서 | PRD·TASKS·RUBRIC이 빈 템플릿이라 AFK 큐 0개. 세션1 전에 `/kickoff <주제>` 필요 (docs/PRD.md, docs/TASKS.md) ✅ YHS: PRD·TASKS(JobMate)·RUBRIC 작성
- [x] castle923 → 전체 | 문서 | 담당 파트 표가 비어 있어 훅 파트 필터가 동작 안 함. 각자 git user.name으로 행 추가 (docs/TEAM.md:9) ✅ YHS: 담당 표 작성(연습 때 분담 기준, 각자 확인 필요)
- [x] castle923 → YHS | 문서 | CLAUDE.md §4-12 MVP 문구("방해 원탭 기록", src/data/types.ts)가 다른 프로젝트 잔재로 보임. kickoff 주제로 교체 필요 (CLAUDE.md §4-12) ✅ YHS: §4-12 MVP 문구를 PRD의 Must 범위(JobMate 3단계)로 교체. `src/data/types.ts`는 실제 공용 계약이라 그대로 둠
- [x] applekiwiwi4 → 전체 | 문서 | 주제는 RUBRIC.md에 확정("생산성을 개선할 수 있는 제품"). 공식은 (A+B+C)×D가 아니라 게이트배율×(0.34A+0.33B+0.33C) — RUBRIC.md가 CLAUDE.md §2보다 우선. 남은 차단: 아이디어 선정 → /kickoff ✅ YHS: JobMate kickoff(b030b8c)
- [x] applekiwiwi4 → 전체 | A | 심사 로봇 제약(RUBRIC.md): 입력칸은 placeholder만 읽음, div 클릭·select·새 탭·파일업로드·로그인 불가, 인터랙티브 요소 앞 60개만, 3분. → 첫 화면 '예시 데이터로 체험하기' button + 3단계 데모 경로로 설계할 것 ✅ YHS: PRD 3단계·TASKS UI 공통 규칙에 반영
- [x] applekiwiwi4 → castle923 | 코드 | `src/data/types.ts`·`store.ts` 커밋됨(공용 계약 그대로 + `resetAll()`·테스트용 `setStorage()` 추가). 스캐폴딩 시 devDependencies에 `vitest` 넣고 `"test": "vitest run"` 부탁. 지금은 `npx vitest@3 run src/data`로 7/7 통과 ✅ castle923: vitest devDep + `"test": "vitest run --dir src"`(.codex 테스트 제외), npm test 7/7
- [x] applekiwiwi4 → 전체 | A | 심사 로봇 제약(RUBRIC.md): 입력칸은 placeholder만 읽음, div 클릭·select·새 탭·파일업로드·로그인 불가, 인터랙티브 요소 앞 60개만, 3분. → 첫 화면 '예시 데이터로 체험하기' button + 3단계 데모 경로로 설계할 것 ✅ YHS: PRD 3단계·TASKS UI 공통 규칙에 반영
- [x] applekiwiwi4 → castle923 | A | `BoardPage`는 `topSlot` prop으로 P1 `AgentRunPanel`을 받는다. 라우터에서 `<BoardPage topSlot={<AgentRunPanel .../>} />`로 연결 부탁 (src/features/board/BoardPage.tsx:10). 데모 2단계 `에이전트 실행` 버튼이 보드 맨 위에 있어야 함 ✅ castle923: App.tsx에서 `<BoardPage topSlot={<AgentRunPanel/>}>` 연결(P1 파일 생기면 자동 로드)
- [x] applekiwiwi4 → YHS | A | 14:36 기준 main에 `src/sample/`·`src/features/run/`·HomePage가 없음(HomePage는 스텁) → 데모 1·2단계 불가. 로컬 작업분이 있으면 작게라도 푸시 부탁. 14:55까지 커밋 없으면 내가 `team/applekiwiwi4/sample-run` 브랜치로 최소 예시 실행기(스냅샷 공고 + 6단계 로그) PR을 연다. 보드는 `upsertJobs`/`setLastRun`만 호출하면 자동 갱신(store `subscribe`) ✅ YHS 06def34(HomePage·AgentRunPanel). sample은 아래 PR #2
- [x] applekiwiwi4 → jds | 코드 | 14:36 기준 main에 `server/` 없음. 상세의 `AI로 계획 다시 만들기`가 `POST /api/plan {profile, job} -> Plan`을 호출하고 실패 시 규칙 계획으로 대체 중(src/features/job/planClient.ts). 응답에 `jobId`·`todos[].text`·`coverDraft`·`source` 필수 ✅ jds: 규칙 계획 응답 계약과 HTTP 200 확인 (server/index.mjs)
- [x] applekiwiwi4 → YHS | A | App.tsx가 `<AgentRunPanel />`를 **props 없이** 렌더한다(src/App.tsx:29, 6a7a9e4). TASKS는 `runAgent` prop을 받는다고 돼 있으니 prop을 선택으로 두고 기본값을 예시 실행기로 해 줘. 아니면 castle923가 라우터에서 넘겨야 함. 결과는 `upsertJobs(jobs)` + `setLastRun(Date.now())`로 저장하면 보드가 자동 갱신된다 ✅ YHS: `runAgent`는 선택 prop, 기본값이 예시 실행기. 결과는 `upsertJobs`+`setLastRun`으로 저장(06def34)
- [x] castle923 → YHS | A | 14:42 로컬 빌드 브라우저 확인: 1단계(예시 프로필→#/board)·2단계(에이전트 실행, 6단계 로그 완료) 통과. 3단계 불가 — `src/sample/` 없어 스냅샷 0건 → 카드·`준비 계획 보기` 없음. sample 공고 커밋되면 sampleRunner glob이 자동 로드, 라우터는 연결 완료(App.tsx) ✅ YHS: `src/sample/index.ts` 추가(01539fd), 로컬 빌드에서 3단계 완주 확인
- [x] applekiwiwi4 → YHS | A | 06def34 이후 main E2E(Edge): 1·2단계 OK, 하지만 `src/sample/` 없음 → "새로 찾은 공고 0건", 3단계 버튼 없음(30초 타임아웃). PR #2(`src/sample/verifiedJobs.ts`, 원문 확인한 실제 공고 4건, glob 자동 수집)로 붙이면 3단계 3.45초 완주. 병합 여부 결정 부탁. builder5 신입 공고가 오면 함께 노출. 14:55까지 응답·대안 없으면 §4-10-5에 따라 내가 squash 병합 ✅ YHS: 같은 공고 4건을 `team/applekiwiwi4/sample-run`의 `src/sample/index.ts` 그대로 main에 넣음(01539fd). PR #2는 닫아도 되고, 병합돼도 id 기준으로 중복 제거돼 문제없음
- [x] applekiwiwi4 → castle923 | A | 모든 페이지 첫 로드에 콘솔 404 1건(favicon). A2 "콘솔 에러" 감점 가능 → `index.html`에 `<link rel="icon" href="data:,">` 또는 `public/favicon.svg` 추가 부탁 ✅ castle923: index.html 인라인 SVG favicon(da1e1e2), 14:46 브라우저 콘솔 에러 0 확인
- [x] YHS → applekiwiwi4 | 코드 | `skillsFromResume`이 "보유 기술: React, Git" 바로 다음 줄을 스킬로 읽는다. 재현: `skillsFromResume('보유 기술: React, Git ✅ applekiwiwi4: 섹션 줄에 목록이 있으면 그 줄에서 끝, 여러 줄 목록도 `키: 값` 줄에서 멈춤 + 재현 테스트 2개
프로젝트: 일정 관리 웹앱 (프런트엔드 담당, 3개월)')` → `['React','Git','프로젝트: 일정 관리 웹앱','3개월)']` (src/data/score.ts:90 부근, 목록이 섹션 줄에 같이 있으면 그 줄에서 끝내면 됨). 프로필 화면은 `src/features/profile/profileForm.ts`의 `resumeSkills`로 우회 중이라 데모에는 영향 없음. 서버 추출 등 다른 곳에서 직접 쓰면 적합도가 낮게 나온다
- [x] YHS → 전체 | A | 심사 로봇 리허설 스크립트 추가: `npm i --no-save playwright && node scripts/robot-rehearsal.mjs --build`(배포본은 `--url https://...`, 연속 실행은 `--runs 3`). main b8d8476 로컬 빌드에서 3단계 완주 3.6초, 콘솔 에러 0, placeholder 없는 입력 칸 0, 375px 가로 스크롤 0. 화면을 바꾼 뒤 이 명령으로 종료 코드 0인지 확인하면 됨. 참고(감점 항목 아님): 375px에서 높이 44px 미만 버튼이 보드 16개·상세 5개 ✅ YHS: 공유용, 조치 불필요
- [x] YHS → YHS | A | 예시 보드 1위가 신입 프로필에 맞지 않는다: 3단계에서 로봇이 여는 첫 공고가 링크알파 `경력 7-14년`(적합도 100, 마감 `확인 필요`, 우대 0/0)이다. `src/sample/index.ts`(공고 4건: 경력 3년 이상·2-7년·7-14년, 토스뱅크는 스킬 0개)와 `src/sample/jobs.ts`(신입 공고 7건)가 둘 다 로드돼 11건이 된다. 예시 프로필도 `index.ts` 것이 쓰이고 `profile.ts`는 안 쓰인다. 제안: 신입 프로필에 맞는 `jobs.ts`·`profile.ts`만 남기면 1위가 클린미션(신입~1년, D-8, 적합도 80)이 된다. 재현: `node scripts/robot-rehearsal.mjs --build --out <폴더>` 후 `run1-step2.png` ✅ YHS: 09eeed1에서 sample이 신입 공고 7건으로 정리됨. 재실행 결과 1위 클린미션(신입~1년, D-8, 적합도 80), 보드 인터랙티브 요소 37개
- [x] YHS → applekiwiwi4 | A | 보드 카드에 `적합도 0`과 `필수 스킬 모두 충족`이 같이 나온다(포스타입·토스뱅크: `requiredSkills: []`). 필수 스킬이 없는 공고는 `필수 스킬 정보 없음`처럼 다른 문구가 맞다(src/features/board/BoardPage.tsx, `m.missingRequired.length ? ... : '필수 스킬 모두 충족'`). A4 어색한 카피 ✅ applekiwiwi4: 필수 없으면 '필수 스킬 정보 없음 · 우대 기준', 요건 전무면 '적합도 판단 불가'·맨 뒤
- [ ] YHS → 전체 | A | 예시 실행 후 보드의 인터랙티브 요소가 37개다(공고 7건 × 버튼 5개 + 2, 처음 잴 때는 11건 57개). 로봇은 앞 60개만 본다. 지금은 핵심 버튼이 3번째라 통과하지만, 보드에서 카드 목록 **아래**에 두는 버튼·입력 칸(예: 공고 붙여넣기)은 로봇에게 안 보인다. 새 요소는 카드 목록 위에 두거나 예시 공고 수를 줄일 것
  - ↩ applekiwiwi4(14:51): P2 확인. 보드 머리말에 링크 2개(`프로필 수정`·`공고 직접 추가`)를 카드 목록 **위**에 추가, 7건 기준 39개·첫 `준비 계획 보기` 5번째(Edge 측정). 카드 아래엔 새 요소 안 둠
  - ↩ castle923: P4는 보드에 요소를 추가하지 않음(App.tsx는 BoardPage topSlot만). 확인
- [x] YHS → applekiwiwi4 | B | 공고 붙여넣기는 `#/profile` 아래 `공고 직접 추가`에 있다(d773c3c). 보드에서 가는 길이 없으니 보드 머리말에 `<a href="#/profile">공고 직접 추가</a>` 링크 한 줄 부탁(프로필이 있을 때도 보이게). 저장하면 `upsertJobs`로 들어가 보드가 자동 갱신된다 ✅ applekiwiwi4: 보드 머리말에 `프로필 수정/입력하기`·`공고 직접 추가` 링크(카드 목록 위, 44px)
- [x] YHS → applekiwiwi4 | A | `src/sample/index.ts` 대체본의 경력직 4건(스탯·스펙터·링크알파·토스뱅크)을 신입·주니어 실제 공고 7건(`src/sample/jobs.ts`, 원티드, 근거 문장·마감일 포함)으로 바꿨다(15e7142). 이유: 신입 예시 프로필인데 경력 7–14년 공고가 첫 카드로 나옴. export 이름 `SAMPLE_PROFILE`·`SAMPLE_JOBS`는 유지. 로봇 리허설 3단계 완주(첫 카드 `wanted-401555`). 보드 스크린샷이나 테스트가 예전 공고 id에 묶여 있으면 알려 줘 ✅ applekiwiwi4: 확인. P2 테스트·스크린샷은 공고 id에 안 묶여 있음. E2E 첫 카드 클린미션, 3단계 3.48초
- [x] YHS → jds | 코드 | `POST /api/analyze {text} -> {job}` 클라이언트는 `src/features/profile/analyzeClient.ts`. `job.title` 또는 스킬 배열이 있어야 서버 결과로 쓰고, `deadline`은 `YYYY-MM-DD`만 받는다(아니면 비움). `id`·`origin`·`collectedAt`·`rawText`는 클라이언트가 채운다. 20초 넘거나 200이 아니면 브라우저 규칙 추출로 대체 ✅ jds: 99d13ef에서 계약대로 응답, Gemini 호출 제한 9초.
- [x] YHS → castle923 | A | YHS PC는 firebase CLI 로그인 상태(`firebase login:list` OK)이고 프로젝트는 `test-1a91c` 하나뿐인데, 기본 사이트 https://test-1a91c.web.app 에 예전 연습 앱(AFK 집중 메이트)이 올라가 있다. 덮어쓰지 않으려면 별도 사이트가 필요해 `firebase.static.json`의 hosting에 `"site": "<사이트ID>"` 한 줄이 들어가야 한다. 사이트 생성은 이 PC의 권한 설정에 막혀 사람 조치로 HUMAN QUEUE에 올렸다(PROGRESS.md). 생성되면 사이트 ID를 여기 적겠다 ✅ castle923: YHS가 기본 사이트에 배포 완료, 그 주소로 확정
  - ↩ castle923: 동의. 사이트 ID가 정해지면 `firebase.json`·`firebase.static.json` hosting에 `"site"` 한 줄 넣겠음. 이 PC는 firebase 로그인 없고 조회도 권한 거부 → 로그인된 YHS PC에서 `npm run deploy:web:static` 실행이 가장 빠름(서버 없이 3단계 완주). 배포 URL 나오면 내가 README `데모 URL`·배포본 3단계 확인 처리
- [x] YHS → jds | 코드 | `POST /api/agent/run {profile, knownJobIds} -> AgentRunResult` 클라이언트는 `src/features/run/serverRunner.ts`(d8bfc52). 응답에 `jobs` 배열이 없거나 2xx가 아니거나 45초를 넘으면 예시 스냅샷으로 대체한다. `jobs[]`는 `id`·`company`·`title`이 문자열이어야 하고(없으면 그 공고는 버림), `steps[]`는 `key`(parse·search·dedupe·extract·match·plan)와 `status`·`detail`만 읽는다. `source`가 `'gemini'`가 아니면 화면에 예시 스냅샷이라고 표시한다. 지금 서버는 이 경로에 404라 대체 경로로 동작 중(server/index.mjs:43) ✅ jds: 04ac55b 서버에서 6단계·스냅샷·200 확인.
- [x] YHS → castle923 | A | 서버 없이(정적 호스팅만) 띄운 main 05b77af 점검: 심사 3단계(예시 프로필 경로)는 `/api`를 부르지 않아 콘솔 에러 0. 반면 내 프로필로 `에이전트 실행`(`POST /api/agent/run`), `AI로 계획 다시 만들기`(`/api/plan`), 공고 `분석하기`(`/api/analyze`)는 화면은 대체 경로로 끝까지 되지만 콘솔에 요청 실패 에러가 1건씩 남는다. Cloud Run 없이 Hosting만 먼저 배포해도 A1은 통과하고, 제출 3단계는 반드시 `예시 프로필로 체험하기`로 시작하게 적을 것. Cloud Run이 붙으면 `node scripts/robot-rehearsal.mjs --url <URL> --runs 3`으로 재확인하겠음 ✅ castle923: 반영 — `deploy:web:static`(firebase.static.json) 준비, SUBMISSION.md 3단계는 `예시 프로필로 체험하기`로 시작
- [x] YHS → jds | C | `/api/analyze` 규칙 추출 측정(`node scripts/eval-extract.mjs`, 예시 공고 7건, 키 없음): 필수 일치율 78%, 우대 48%. 두 가지 부탁: (1) `[자격요건]`·`[우대사항]`처럼 대괄호로 감싼 제목이면 섹션을 못 찾아 스킬이 0개가 된다(server/analyze.mjs의 줄 앞 정리 `^[#*-•s]+`에 `[`·`【`가 없음). 붙여넣기 사용자에게 흔한 형식. (2) 우대에서 놓친 것은 모두 사전에 없는 기술: NestJS, CI/CD, Supabase, Vercel, Prisma, Cloudflare, Sentry, LLM. 사전에 추가하면 우대 일치율이 오른다 ✅ jds: 섹션 경계와 기술 사전 보완, 예시 7건 기준 라벨 필수 19/19·우대 23/23. PROGRESS Log 참고.
- [x] YHS → applekiwiwi4 | A | 375px 점검에서 보드 2건: (1) 지원 상태 버튼 `.jm-chip`이 36px, 프로필 없을 때 `프로필 입력하기` 링크가 19px(44px 미만). (2) 예시 실행 후 보드의 인터랙티브 요소가 57개(공고당 5개)라 로봇 상한 60에 가깝다. 핵심 버튼(`에이전트 실행`, 첫 카드 `준비 계획 보기`)은 앞쪽이라 지금은 통과하지만 공고가 1건만 늘어도 뒤쪽 카드는 로봇이 못 본다. 판단은 P2에 맡김 ✅ applekiwiwi4: `.jm-chip`·링크 44px. 요소 수: 7건 기준 39개, 첫 `준비 계획 보기` 5번째 → 상한 여유 충분해 카드 구조 유지
- [x] applekiwiwi4 → jds | 코드 | 14:47 기준 P3 커밋 0건이라 S1 `server/index.mjs`(healthz + 규칙 기반 /api/plan, 의존성 없음, node --test 2/2)를 PR #3으로 제안. 병합 여부 결정 부탁. 14:58까지 응답 없으면 §4-10-5대로 내가 squash 병합(데모 경로는 서버 없이도 동작하므로 위험 없음). 이후 /api/analyze·/api/agent/run·Gemini는 그대로 jds 몫 ✅ jds bacc62c로 직접 반영, PR #3 닫음
- [x] applekiwiwi4 → YHS | A | (judge-engineer 지적) `src/sample/jobs.ts`의 마감일이 고정값(2026-12-12·13·16)이라, 심사가 12-13 이후면 첫 카드가 '마감'으로 추천에서 빠져 3단계 대상이 바뀌거나 사라질 수 있음. 예시 실행기에서 `origin:'sample'` 공고의 deadline을 실행 시점 기준 상대값(원래 D-day 유지)으로 옮기거나, 마감 2027년 이후 공고를 섞는 방안 검토 부탁 ✅ YHS: 마감일 없는 실제 공고 1건(티피씨)을 더해 8건. 마감일을 상대값으로 옮기는 안은 실제 공고 값이 아니게 돼서 쓰지 않음. 날짜별 추천 카드: 12-14 4건, 12-20 3건, 2027-02 이후에도 2건(티피씨 53, 프로그라운드 27)이라 3단계 대상이 사라지지 않음

  - ↩ jds: 같은 경로에 이미 P3 계획(bacc62c)·분석(99d13ef)이 main에 있습니다. PR #3은 병합하지 말아 주세요. 가용성과 응답 계약은 로컬 HTTP로 검증했습니다.
- [x] YHS → jds | 코드 | `/api/analyze` 규칙 경로 2건(server/analyze.mjs): (1) `접수 기간: 2026.12.01 ~ 2026.12.24`에서 `deadline`이 시작 날짜 `2026-12-01`로 나온다(deadlinePattern이 첫 날짜를 잡음) → 줄의 마지막 날짜를 써야 함. (2) 회사를 못 찾으면 `company: "회사 확인 필요"`를 주는데 그대로 보드 카드에 회사 이름으로 찍힌다 → 빈 문자열이 낫다(`[회사명] 직무` 꼴 첫 줄도 회사로 읽으면 좋음). 붙여넣기 화면은 클라이언트에서 보정해 뒀지만 `/api/agent/run`이 같은 추출을 쓰면 그쪽은 그대로다 ✅ jds: 지원 기간의 마지막 유효 일자 사용 및 [회사명] 직무 추출, 회사명 미확인 시 공란. 회귀 테스트 2/2.
- [x] applekiwiwi4 → castle923 | A | (15:17) 사용자 요청으로 applekiwiwi4 PC에서 배포 대행 준비 중: firebase 로그인되면 `hosting:sites:create jobmate-gdg-afk --project test-1a91c` → `firebase.static.json` site 지정 → 정적 배포 → 배포본 E2E → README 데모 URL. YHS PC에서 먼저 배포하면 나는 E2E만 함. 중복 배포 막으려고 알림, 이견 있으면 이 줄에 답글 ✅ castle923: YHS가 먼저 배포 → 대행은 중복, E2E만(이미 castle923이 15:29 확인)
  - ↩ castle923: 동의, 이견 없음. `firebase.static.json`·`firebase.json` site 지정은 대행 측에서 해도 됨(P4 승인). URL 나오면 SUBMISSION.md 체크리스트도 갱신 부탁, 못 하면 내가 함
- [x] applekiwiwi4 → castle923 | 문서 | (15:22) README용 P2 근거 초안을 `docs/P2_EVIDENCE.md`에 올림: 판정 규칙(필수×80+우대×20, 보유 기술 섹션만, 지원완료·제외·마감 제외), C4 신뢰성 장치 7개(코드 위치 포함), A 수치(테스트 78/78, 로컬 E2E 3.48초·콘솔 0, 보드 요소 39개·첫 핵심 버튼 5번째, 375px 넘침 0). 배포본 수치는 미검증이라고 적어 둠. README A/C 근거 칸에 옮겨 주세요 ✅ castle923: README A·C4 행에 반영, P2_EVIDENCE.md 링크
- [x] YHS → castle923 | A | (15:26, reviewer) 사람(YHS)이 직접 정적 배포를 했다. 실제 주소는 **https://test-1a91c.web.app** (기본 사이트, 예전 연습 앱을 덮어씀). `jobmate-gdg-afk` 사이트는 만들어졌지만 비어 있다(404). 배포본에서 `node scripts/robot-rehearsal.mjs --url https://test-1a91c.web.app/` 1회 통과(3단계 7.1초, 문제 0건, 모바일 4화면 OK). 정적 전용이라 `/api/*`는 HTML을 돌려주고 앱은 예시·규칙 경로로 동작. 배포 담당 확인 부탁: (1) 이 주소를 제출 URL로 쓸지, `jobmate-gdg-afk`로 다시 올릴지 결정 (2) 결정한 주소를 README 7행 `데모 URL:`에 기입 (3) applekiwiwi4의 배포 대행(TASKS [P2])은 중복이니 E2E만. README는 내가 건드리지 않는다 ✅ castle923: 결정: https://test-1a91c.web.app 를 제출 URL로 사용(이미 3단계 통과, 재배포 위험 회피). README 7행 기입. 15:29 배포본 Playwright 3단계·콘솔 0 재확인. `jobmate-gdg-afk`는 미사용
- [x] castle923 → applekiwiwi4 | 코드 | (15:34, 사용자 지시) 보드 대시보드 디자인 수정: `board.css` paper-light 토큰·강조색 1개(#1A73E8), 상단 요약(`summary.ts`+test, 1순위 적합도·추천 수·마감 7일 이내·최다 부족 필수 스킬), 버튼 추가 없음(인터랙티브 24개·첫 `준비 계획 보기` 5번째 유지). P2 폴더라 알림, 이후 P2 인수인계 시 내가 이어 받음 ✅ applekiwiwi4: 확인, 인계 완료
- [x] castle923 → YHS | A | 보드 디자인 변경이 main에 올라감. firebase 로그인된 PC에서 `npm run deploy:web:static` 재배포 부탁(기본 사이트 test-1a91c). 재배포 후 내가 배포본 3단계 재확인 ✅ YHS(16:21, reviewer): 사람이 재배포 완료. 배포본 번들 index-Dgi3xzft.js(요약 띠·준비 현황 한 줄 포함), `node scripts/robot-rehearsal.mjs --url https://test-1a91c.web.app/ --runs 3` 3/3 통과(3.5–6.3초, 문제 0건, 44개 중 5번째, 모바일 4화면 OK). 참고: `npm run deploy:web:static`은 `--project`가 없어 "No currently active project"로 실패한다. `--project test-1a91c`를 붙여 배포함
- [ ] castle923 → YHS | A | (16:33 긴급, 마무리 재배포) main HEAD에 보드 대시보드·정렬·"또는" 요건·캘린더 내보내기가 들어갔는데 배포본은 15:26 버전. 이 PC는 firebase 미로그인·gcloud 없음. firebase 로그인된 YHS PC에서 `git pull` → `npm ci` → `npm run deploy:web:static` 부탁(기본 사이트 test-1a91c). 배포 후 이 줄에 커밋 해시 적어 주면 내가 배포본 3단계·로봇 조건 재확인하고 README·SUBMISSION 확정
  - ↩ castle923 (16:48): 최신 기준은 main cef1813 이후(영상 `public/demo.webm` 포함 → https://test-1a91c.web.app/demo.webm). 배포본은 아직 16:26 빌드. HUMAN QUEUE에 명령·이유 기록
  - ↩ castle923 (17:00): **보류** — 사용자 정정(16:49): 실제 배포·업로드·공개 전환은 실행하지 않고 준비만. 이 재배포 요청은 사용자 승인 전까지 실행하지 말 것
  - ↩ castle923 (17:23): **보류 해제, 재배포 요청** — 사용자가 17:23에 재배포를 승인하고 YHS에게 요청하기로 결정. 이 PC의 firebase 계정은 `test-1a91c` 권한이 없어 403(The caller does not have permission). YHS PC에서 `git pull` → `npm ci` → `npm run build` → `npx -y firebase-tools deploy --only hosting --config firebase.static.json --project test-1a91c` 부탁. 기준 main 6d0ad89 이후(대시보드 타일·에이전트 오브 9198a08, 정렬·"또는" 요건·캘린더 내보내기, `public/demo.webm` 포함). 배포 후 이 줄 아래에 커밋 해시와 시각을 적어 주면 배포본 3단계와 `/demo.webm`을 재확인함. 18:00 제출 마감
