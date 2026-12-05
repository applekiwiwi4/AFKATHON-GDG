# TASKS: AFK 작업 큐

> 표기: `- [ ]` 할 일 · `- [x]` 완료 · `- [!]` 막힘(사유 기재)
> 한 항목은 15분 이내, 사람 없이 끝낼 수 있고, 완료를 검증할 수 있게 쓴다. 기준 문서는 `docs/PRD.md`, 공용 계약과 폴더 소유는 `docs/TEAM.md`, 채점 기준은 `docs/RUBRIC.md`.
> **파트 표시**: 항목 맨 앞에 `[P1]`–`[P4]`를 붙이면 그 파트 담당자(TEAM.md 담당 표의 git user.name)의 에이전트에게만 넘어간다. 표시가 없으면 전원 대상이다.
> UI 공통 규칙(심사 로봇): 누르는 것은 `button`/`a`, 모든 입력 칸에 placeholder, 핵심 경로에 select·새 탭·파일 업로드 금지.
> Stop 훅은 이 파일에 `- [ ]`가 남아 있으면 AFK 중 Claude를 멈추지 않게 한다.

## 🔴 Review (최우선)
- [x] [P3] [review] 현재 Flash 모델의 실키 요청 확인. 서버 기본은 `gemini-3.5-flash-lite`, 대체는 `gemini-3.6-flash`. 로컬에서 기본 모델 `generateContent`와 `/api/analyze`·`/api/plan`의 행사 키 요청 HTTP 200 확인. `/healthz`의 `gemini` 설정 여부와 모의 404 전환 통과. `.env.example`·`deploy:api`의 모델 설정은 P4 반영 완료.
- [x] [P1] [@builder3] P3 지원(브랜치 제안): main의 `server/index.mjs`(jds, healthz + 규칙 기반 `/api/plan`) 위에 `POST /api/analyze {text} -> {job}`를 `team/YHS/server-analyze` 브랜치로 만든다. 키가 없거나 실패하면 규칙 기반 추출(회사·직무 줄, 자격요건·우대사항 구역의 스킬을 `src/data/score.ts` 별칭 사전 표준 이름으로, 마감일 `YYYY-MM-DD`, 근거 문장 `evidence`), 키가 있으면 Gemini 구조화 출력. npm 패키지 없이 내장 `fetch`만 쓴다(Dockerfile이 의존성을 설치하지 않음). 클라이언트 계약은 `src/features/profile/analyzeClient.ts`와 TEAM.md의 YHS → jds 코멘트. main에 직접 커밋하지 말고 푸시 후 TEAM.md에 jds 대상 코멘트, 10분 응답이 없으면 CLAUDE.md §4-10대로 병합. jds가 같은 엔드포인트를 먼저 올리면 중단하고 차이만 코멘트 (검증: 키 없이 `src/sample/jobs.ts`의 공고 원문 1건으로 200과 필수 스킬 1개 이상, `node --test` 통과) (중단: jds가 `server/analyze.mjs`로 같은 엔드포인트를 main에 먼저 올림. 브랜치 만들지 않음. 키 없이 예시 공고 7건 모두 200, 필수 재현율 95% 확인. 차이는 TEAM.md의 YHS → jds 측정 코멘트에 이미 있음)

## Session 1 (14:30–15:10): walking skeleton (예시 스냅샷으로 3단계가 끝까지)
- [x] [P4] Vite + React + TS 스캐폴딩(`package.json`의 dev·build·test, `index.html`, `src/main.tsx`, `src/App.tsx`, `vite.config.ts`, `tsconfig.json`, `.env.example`)과 해시 라우터(`#/`, `#/profile`, `#/board`, `#/job/:id`), 각 경로에 빈 화면. 검증: `npm install && npm run build` 성공
- [x] [P2] `src/data/types.ts` 공용 계약(TEAM.md 그대로)과 `src/data/store.ts`(localStorage `jobmate:v1`, 손상 데이터 방어). 검증: store 단위 테스트 통과
- [x] [P2] `src/data/score.ts`: `normalizeSkills`(별칭 사전), `matchScore`(필수 80 + 우대 20), `dDay`, `rankJobs`(지원 완료·제외·마감 제외). 검증: PRD 판정 규칙을 덮는 vitest 통과
- [x] [P1] [@builder] `src/features/home/HomePage.tsx`: 제품 한 줄 설명, 맨 위에 `예시 프로필로 체험하기` 버튼(누르면 예시 프로필 저장 후 `#/board`), `내 프로필로 시작하기` 버튼. P2 store가 아직 없으면 내 폴더의 임시 스텁으로 진행하고 TEAM.md에 P2 대상 코멘트. 검증: 버튼을 누르면 보드로 이동하고 localStorage에 프로필이 있음
- [x] [P1] [@builder2] `src/features/profile/ProfilePage.tsx`: 희망 직무·조건·이력 텍스트 입력(모두 placeholder), 이력에서 스킬 추출 미리보기, `저장하고 보드로` 버튼. 검증: 저장 후 새로고침해도 값 유지
- [x] [P1] [@builder] `src/features/run/AgentRunPanel.tsx`: `에이전트 실행` 버튼과 6단계 로그(대기·진행·완료·실패), 끝나면 "새로 찾은 공고 N건". `runAgent(profile, knownJobIds)`를 prop으로 받아 서버 없이도 예시 실행기로 동작. 검증: 예시 프로필에서 실행하면 5초 안에 6단계가 완료되고 공고가 보드에 들어감
- [x] [P1] [@builder5] `src/sample/`: 예시 프로필 1개와 실제 채용 공고 스냅샷 6–8건(`Job` 타입, 출처 링크·수집 시각·근거 문장 포함, 마감일이 오늘 이후, 가상 회사 금지). 웹 검색으로 실제 공고를 확인해 작성하고, 확인하지 못한 값은 비운다. 검증: 모든 항목에 `sourceUrl`이 있고 `deadline`이 2026-12-05 이후이거나 비어 있음
- [x] [P2] `src/features/board/BoardPage.tsx`: 공고 카드(회사·직무·적합도·D-day·부족 필수 스킬 수·`준비 계획 보기` 버튼) 우선순위순, 지원 상태 버튼(관심·지원 예정·지원 완료·제외). 검증: 지원 완료로 바꾸면 추천 목록에서 빠짐
- [x] [P3] `server/index.mjs`: `GET /healthz`, `POST /api/plan`(규칙 기반 계획: 부족 스킬별 할 일 + 마감 역산, `source: 'rule'`). 검증: 키 없이 curl 200
- [x] [P2] `src/features/job/JobDetailPage.tsx`: 적합도 대조표(충족·부족, 필수·우대), 근거 문장과 출처 링크, 할 일 체크리스트, 지원동기 초안 영역. 검증: 예시 공고에서 대조표와 할 일이 표시됨
- [x] [P4] 각 파트 화면을 라우터에 연결하고 3단계 플로우(예시 체험 → 에이전트 실행 → 준비 계획 보기)가 끝까지 도는지 확인. 검증: `demo-qa`로 콘솔 에러 0
- [x] [P1] [@builder4] 심사 로봇 조건 리허설 스크립트(`scripts/robot-rehearsal.mjs`, Playwright): `button`/`a`만 누르고 placeholder로만 입력 칸을 찾아 3단계를 3분 안에 완주, 인터랙티브 요소 60개 안에 핵심 버튼이 있는지와 placeholder 없는 입력 칸을 보고. 소스는 고치지 않고 결과를 `docs/PROGRESS.md` Log와 TEAM.md 코멘트로 남긴다. 검증: 로컬 빌드에서 스크립트가 통과 또는 실패 사유를 출력

- [x] [P2] (데모 차단 대응) 14:55까지 main에 P1 `src/features/run/AgentRunPanel.tsx`·`src/sample/`·HomePage가 없으면 `team/applekiwiwi4/sample-run` 브랜치에 최소 대체본(예시 프로필 버튼·예시 실행기 6단계 로그·스냅샷 공고)을 만들어 PR, TEAM.md에 YHS 대상 코멘트. P1 커밋이 들어오면 대신 통합 3단계 E2E(Edge+playwright-core) 검증만. 검증: 로컬 빌드에서 버튼 3번으로 상세까지 도달

- [x] [P2] (A4 데모 품질) 요건 스킬이 0개인 공고는 적합도 '판단 불가'로 표시하고 순위는 맨 뒤, 상세 대조표에 '원문에 기술 요건 없음' 안내. 검증: 테스트 + 토스뱅크 예시 공고 화면

- [x] [P2] (배포 대행, P4 동의 전제) ✅ 다른 팀원이 https://test-1a91c.web.app 로 배포 완료, 대행 불필요 — 이 PC `firebase-tools login` 완료 후: `hosting:sites:create jobmate-gdg-afk --project test-1a91c` → `firebase.static.json`에 site 지정 → build → `deploy --only hosting --config firebase.static.json` → 배포본 3단계 E2E → README `데모 URL` 기입. 로그인 전이거나 YHS PC가 먼저 배포하면 E2E만. 검증: 배포 URL에서 3단계 완주·콘솔 0 (막힘: 이 PC firebase 미로그인 — 사람 조치 필요, HUMAN QUEUE. 로그인되면 [ ]로 되돌려 진행)

## ➕ 추가 기능 (사람 YHS 선택 15:29, 17:10 이전까지만. 데모 3단계를 깨면 되돌린다)
> 공통 검증: `npm run build`·`npm test` 통과, `node scripts/robot-rehearsal.mjs` 3단계 통과, 보드 인터랙티브 요소 60개 이하, 새 버튼은 `에이전트 실행`과 첫 카드의 `준비 계획 보기`보다 뒤. 공용 계약(`src/data/types.ts`)은 선택 필드 추가만.
- [x] [P4] "또는" 요건 처리: 공고가 "Vue 또는 React"처럼 둘 중 하나를 요구하면 하나만 있어도 그 필수 요건을 충족으로 계산한다. `Job`에 선택 필드(예: `requiredAnyOf?: string[][]`) 추가, `matchScore`·대조표에 반영, 필드가 없는 기존 공고는 결과가 그대로. 검증: 단위 테스트(둘 중 하나 보유 → 충족, 둘 다 없음 → 부족 1건), 기존 테스트 통과
- [x] [P1] [@builder5] 위 "또는" 필드가 main에 들어오면 예시 공고에 반영: `src/sample/jobs.ts`와 `server/sample-jobs.json`의 wanted-322989(Vue 또는 React), 클린미션(TypeScript 또는 JavaScript). 두 파일의 id·스킬이 같은지 보는 테스트 1개 추가. 검증: 예시 프로필의 해당 공고 적합도가 오르고 `node scripts/eval-extract.mjs` 수치를 PROGRESS에 다시 기록 (16:24 reviewer: 필드가 main에 들어옴(c89dc55). castle923가 `src/sample/jobs.ts`의 wanted-322989는 이미 반영. 남은 것: `server/sample-jobs.json`의 같은 공고, 클린미션(TypeScript 또는 JavaScript) 두 파일, 두 파일 일치 테스트, `scripts/eval-extract.mjs`가 `requiredAnyOf` 묶음을 정답 1건으로 세도록 맞춘 뒤 재측정)
- [x] [P1] [@builder2] (정확도, 사람 YHS 선택 16:24) 연도 없는 마감일: `src/features/profile/ruleExtract.ts`의 `lastDateIn`이 "12.24"·"1월 5일"처럼 연도가 없는 날짜를 오늘 기준 연도로만 정한다. 12월에 붙여넣은 "1월 5일 마감"이 지난 날짜(같은 해 1월)로 잡히는지 테스트로 확인하고, 그렇다면 오늘보다 60일 넘게 과거인 날짜는 다음 해로 본다. 검증: 단위 테스트 2건(12월 기준 "1월 5일" → 다음 해, "12.24" → 같은 해), 기존 테스트 통과
- [x] [P4] 보드 정렬 전환: `적합도 순`/`마감 임박 순` 버튼 2개(카드 목록 위, `에이전트 실행` 뒤). 기본은 적합도 순. 검증: 마감 임박 순에서 D-day가 작은 카드가 먼저, 마감 미상은 맨 뒤
- [x] [P4] 준비 할 일 캘린더 내보내기: 공고 상세의 할 일 목록 아래 `캘린더로 내보내기` 버튼 → 할 일별 종일 일정(.ics, 오늘 + dueInDays)과 마감일 일정 1개를 내려받는다. 외부 라이브러리 없이 문자열로 생성. 검증: 생성 함수 단위 테스트(일정 수, 날짜), 상세 화면 첫 60개 요소 안에서 기존 버튼 순서 유지
- [x] [P1] [@builder] 주간 요약: 보드 상단 패널(`src/features/run/`)에 한 줄 요약 — 이번 주(7일 이내) 마감 공고 수, 끝낸 할 일 수/전체, 지원 완료 수. 버튼·링크를 추가하지 않는 텍스트로만. 검증: 저장소 값이 바뀌면 숫자가 갱신되는 테스트, 프로필이 없으면 표시하지 않음

## Session 2 (15:30–16:10): 실제 에이전트 + 배포
- [x] [P3] `POST /api/analyze`: 공고 원문 → `Job` 구조화 추출(Gemini 구조화 출력, 스킬·마감일의 근거 문장 포함), 실패 시 규칙 기반 추출. 검증: 예시 공고 원문으로 200과 필수 스킬 1개 이상
- [x] [P3] `POST /api/agent/run`: 조건 해석 → Google 검색 그라운딩으로 공고 5–8건 → `knownJobIds` 제외 → 요건 추출 → 단계별 결과 반환. 전체 40초 타임아웃, 실패·키 없음이면 스냅샷으로 대체하고 `source` 표시. 검증: 키 없이 200과 스냅샷 공고, 키가 있으면 `sourceUrl`이 있는 공고
- [x] [P3] 모델 자동 전환(`GEMINI_FALLBACKS`, 429·503·404면 다음 모델, 재시도 없음)과 `POST /api/plan`의 Gemini 버전(할 일 + 지원동기 초안, 이력에 없는 경험은 `[보완 필요]`). 검증: 가짜 모델로 전환 단위 테스트 통과
- [x] [P1] [@builder] 에이전트 실행을 서버(`/api/agent/run`)에 연결: 진행 중 표시, 실패 시 예시 실행기로 대체하고 안내 문구. 검증: 서버가 꺼져 있어도 3단계가 완주됨
- [x] [P1] [@builder3] 재방문 자동 실행: 마지막 실행 후 24시간이 지났으면 보드 진입 시 자동 실행하고 "새로 찾은 공고 N건" 배지, 자동 실행 켜기·끄기 버튼. 검증: 마지막 실행 시각을 과거로 바꾸면 자동 실행됨
- [x] [P1] [@builder2] `src/features/profile/PasteJob.tsx`: 공고 원문 붙여넣기(placeholder) → `분석하기` 버튼 → 추출 결과와 적합도 미리보기 → `보드에 저장` 버튼. 검증: 저장한 공고가 보드와 상세에 나타남
- [x] [P2] 공고 상세에서 `/api/plan` 호출·저장·다시 만들기 버튼, 할 일 체크 상태 저장, 초안 수정(textarea). 검증: 새로고침 후 체크와 수정 내용 유지
- [x] [P4] Firebase Hosting 설정(`firebase.json`, `npm run deploy`)과 `/api/**` rewrite, Cloud Run 배포 스크립트, README 초안(실행 방법, 첫 3줄에 누가·무엇을·왜). 검증: `npm run build` 산출물이 `dist/`에 생기고 README 명령이 그대로 동작
- [x] [P1] [@builder5] 추출 정확도 측정: 예시 공고 6–8건의 사람이 확인한 정답(`src/sample/`) 대비 `/api/analyze` 추출의 필수·우대 스킬 일치율을 재는 스크립트(`scripts/eval-extract.mjs`). 검증: 일치율 숫자가 출력되고 `docs/PROGRESS.md` Log에 기록 (14:52 측정: 규칙 기반 추출 전체 일치율 63%, 필수 78%·우대 48%. Gemini 경로는 키가 없어 미측정)
- [x] [P1] [@builder4] 통합본에서 로봇 리허설 재실행(1280px)과 375px 스크린샷, 콘솔 에러 수집. 검증: 결과와 실패 지점을 TEAM.md에 담당 파트 대상 코멘트로

## Session 3 (16:30–17:10): 다듬기 + 근거
- [x] [P1] [@builder2] 첫 화면·프로필·실행 패널 모바일 375px(가로 스크롤 없음, 버튼 44px 이상)과 빈 상태·오류 문구 정리. 검증: 375px 스크린샷
- [x] [P2] 보드·상세 모바일 375px, 공고 0건 안내, 마감 지난 공고 표시. 검증: 375px 스크린샷
- [x] [P3] 검색 결과 품질: 마감일 근거 없으면 "확인 필요", 중복 공고 제거, 실행당 공고 수 상한. 검증: 같은 조건으로 두 번 실행하면 두 번째는 새 공고 0건
- [!] [P4] 기획안·README에 RUBRIC 항목별 근거: 3단계 플로우, 당일 인터뷰·측정 수치(사람이 HUMAN QUEUE에서 채운 값), 대체재 비교, 빈도 × 절감량 곱셈식, 추출 일치율. 구현·검증된 기능만 적는다. 검증: 모든 숫자에 측정 방법 또는 "추정" (14:53 castle923: 검증된 근거·대체재·측정 방법 기입 완료. 인터뷰·측정 숫자는 사람 측정 대기 → HUMAN QUEUE, docs/MEASURE.md. 추출 일치율은 P1 eval 스크립트 대기)
- [x] [P4] 배포본에서 로봇 리허설 통과 후 README에 `데모 URL: https://...` 기입. 검증: 시크릿 창에서 URL이 열리고 3단계 완주 (14:55 castle923: Firebase/GCP 로그인 없음, 로그인 상태 조회도 권한 거부 → HUMAN QUEUE 배포 항목 대기. 로그인 후 `npm run deploy:web:static`)
- [!] [P1] [@builder4] 배포본 최종 점검: 로봇 리허설 3회 연속 통과, 콘솔 에러 0, `/judge`로 RUBRIC 기준 셀프 채점. 검증: `docs/JUDGE_REPORT.md` (사유: 배포 URL이 아직 없음. 배포는 사람 로그인 대기(HUMAN QUEUE). README에 `데모 URL`이 생기면 `[ ]`로 되돌려 바로 실행. 로컬 빌드는 3회 연속 통과)

## Polish & Submit (17:30–18:00)
- [!] [P4] `/submit`: `docs/SUBMISSION.md`(핵심 플로우 3단계 문구 포함), `docs/VIDEO_SCRIPT.md`, 제출 체크리스트. 검증: 체크리스트 항목이 모두 확인됨 (14:58 castle923: SUBMISSION·VIDEO_SCRIPT 초안 작성. 배포·측정·영상은 사람 대기 → 17:30 최종 확정)

## Backlog (스코프 동결: MVP 밖 아이디어, 체크박스 없이 `- 💡`로만. 결과물 완성 후 사람이 골라 올림)
- 💡 서버 연동에서 `requiredAnyOf`를 실행 응답 변환과 준비 계획에 유지한다. `Vue 또는 React`가 필수이고 두 스킬이 모두 없을 때 보드와 서버 계획 양쪽에 부족 요건이 표시되는지 검증한다.
- 💡 검색 결과를 "추천 제안"으로 먼저 보여 주고 저장은 사용자가 선택(Google 검색 그라운딩 사용 조건 대응, 서버 배포가 전제)
- 💡 서버 스케줄 일일 실행(Cloud Scheduler + 익명 보드 ID)
- 💡 면접 예상 질문과 모의 답변 피드백
- 💡 보드 공유 링크
