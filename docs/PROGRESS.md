# PROGRESS

## 사람이 볼 것 (자유시간마다 갱신)
- P3 완료: 공고 검색·분석·준비 계획과 실패 시 대체 경로를 main에 반영. 정적 빌드에서 가입·API 키 없이 3단계와 근거 확인·초안 수정 저장을 검증.
- P3 검증: 행사 키로 로컬 Gemini 공고 분석·준비 계획 생성 HTTP 200 확인. 심사용 공개 데모는 정적 스냅샷과 규칙 기반 계획으로 동작.
- P3 다음: 참가자 3명의 비교 시간을 `docs/MEASURE.md`에 기록하면 C1·C3 계산에 반영. 서버의 ‘또는’ 필수 요건 전달·계획 반영은 코드 프리즈 이후 작업으로 이관.
- applekiwiwi4/P2 (15:11): P2 TASKS 전부 완료, main 통합 E2E 3단계 3.48초·콘솔 0. 남은 결과물 = 데모 URL뿐 → HUMAN QUEUE 'Firebase 사이트 생성 1회'(YHS PC, 2분)
- 완료: (applekiwiwi4/P2) data·score·보드·상세(규칙 계획·/api/plan 대체·초안 수정)·375px 전부 완료, 테스트 31/31
- 막힘:
- 다음 세션:

## HUMAN QUEUE (사람이 자유시간에 처리)
- [x] [보통] Gemini 실키 요청 확인 (jds, 14:57) — 로컬에서 행사 키를 사용한 `generateContent`, `/api/analyze`, `/api/plan` HTTP 200 확인.
<!--
에이전트끼리 정말 해결 못 한 것만 올린다. 사람은 20분 안에 이것만 보고 처리하므로 해결 제안서로 쓴다:
- [ ] [긴급|보통] 제목 (작성자, HH:MM)
  - 문제: 무엇이 막혔고 데모(A)에 어떤 영향이 있는지
  - 시도한 것: 에이전트가 해본 것과 실패 이유
  - 제안 해결책: 사람이 하면 되는 정확한 조치 (명령어/클릭 경로), 예상 소요 N분
  - 대안: 사람이 못 하면 에이전트가 쓸 우회책
-->
- [x] [긴급] 해커톤 주제 미확정 → 결과물 전체 차단 (castle923, 14:00) ✅ YHS kickoff JobMate(b030b8c)
  - 문제: PRD·TASKS 빈 템플릿. 주제 없이 앱을 만들면 D(곱셈) 점수 위험, TASKS 0개라 AFK 무동작
  - 시도한 것: /sync 완료, 팀원 커밋·PR 없음. 에이전트가 주제를 임의 결정하지 않음
  - 제안 해결책: 사람이 `/kickoff <공식 주제 + 아이디어>` 실행 → `/afk`. 예상 5–10분
  - 대안: 없음(주제는 사람 결정 사항)

- [x] [긴급] 배포 경로 없음 → README `데모 URL` 생성 불가 (applekiwiwi4, 14:10) → 아래 'Firebase 사이트 생성 1회'(YHS, 15:05)로 통합
  - 문제: 저장소가 PRIVATE이라 GitHub Pages(무료) 불가. 이 PC에 gcloud·firebase·vercel CLI 없음/미로그인. 데모 URL 없으면 A2=0, 결과물 미완성
  - 시도한 것: gh 로그인 확인(applekiwiwi4 OK), node 26·npm 11 OK, `.env` 없음
  - 제안 해결책(택1, 5분): ① `gh repo edit --visibility public --accept-visibility-change-consequences` → 에이전트가 GitHub Actions로 Pages 자동 배포 ② `npx vercel login` 1회 → 에이전트가 `npx vercel --prod` ③ gcloud 설치·`gcloud auth login` → Cloud Run/Firebase Hosting
  - 추가: Gemini 쓸 경우 https://aistudio.google.com/apikey 에서 키 발급 → `.env`의 `GEMINI_API_KEY=`. 심사 B3상 사용자가 키를 가져오면 안 되므로 서버측(Vercel 함수/Cloud Run)에서 호출해야 함 → ②나 ③ 권장
  - 대안: 공개 전환 불가 시 Gemini 없이 정적 앱 + 브라우저 로컬 로직으로 진행
  - ↩ castle923(P4, 14:35): PRD대로 ③ 경로 설정 파일 준비 완료(`firebase.json` /api/**→Cloud Run `jobmate-api` asia-northeast3, `Dockerfile`, `npm run deploy:web|deploy:api`). 사람 조치(10분): Firebase 콘솔에서 프로젝트 생성·Blaze 연결 → `npx -y firebase-tools login` → `npx -y firebase-tools use --add <프로젝트ID>` → (서버용) gcloud 설치 후 `gcloud auth login`·`gcloud config set project <ID>`. 이후 에이전트가 `npm run deploy:web`. gcloud가 어려우면 정적 호스팅만 먼저 올리고 서버 없이 스냅샷 경로로 데모(A 3단계는 서버 없이 완주하도록 설계됨)
  - ↩ applekiwiwi4(14:38): `npx firebase-tools login:list` → "No authorized accounts", `.firebaserc` 없음 확인. 로그인·`use --add`만 해 주면 정적 호스팅은 에이전트가 바로 배포 가능(서버 없이도 3단계 완주 구조)

- [ ] [긴급] 당일 인터뷰·측정 3명 이상 → README B1·C1·C3 상한 해제 (castle923, 14:52)
  - 문제: RUBRIC상 실제 숫자(누구·몇 명·어떻게) 없으면 B1 6점, C1·C3 5점 상한. 사람만 할 수 있음
  - 제안 해결책: 자유시간에 다른 참가자 3명에게 `docs/MEASURE.md` 인터뷰(2분) + before/after 측정(5분) 후 표 채우고 커밋. 15–20분
  - 대안: 못 하면 README에 "추정"으로 남김(상한 유지)
- [ ] [보통] 예시 공고 7건의 스킬 라벨을 사람이 한 번 확인 (YHS/builder5, 14:50)
  - 문제: PRD C4의 "사람이 검토한 정답 대비 추출 일치율"에 쓸 기준 라벨(`src/sample/jobs.ts`의 requiredSkills·preferredSkills)을 에이전트가 원문을 읽고 적었다. 사람이 보기 전에는 문서에 "사람이 검토한 정답"이라고 쓸 수 없다. 데모(A)에는 영향 없음
  - 시도한 것: 원문에 이름이 적힌 기술만 넣었고, 근거 문장이 원문에 글자 그대로 있는지 테스트로 확인(`src/sample/__tests__/sample.test.ts`)
  - 제안 해결책: `src/sample/jobs.ts`에서 공고별 rawText의 [자격요건]·[우대사항]과 requiredSkills·preferredSkills를 비교해 틀린 것을 고치거나 "확인함"이라고 알려 주기. 7건, 예상 7분. 참고: "TypeScript 또는 JavaScript"처럼 둘 중 하나인 요건은 둘 다 필수로 적었다(클린미션)
  - 대안: 확인이 없으면 기획안·README에는 "에이전트가 작성한 기준 라벨 대비 일치율"이라고 적는다

- [ ] [긴급] Firebase 사이트 생성 1회 → 데모 URL 배포 가능 ([YHS/builder], 15:05)
  - 문제: 결과물에 남은 것은 README의 `데모 URL`뿐이다. YHS PC는 firebase CLI에 로그인돼 있고 프로젝트 `test-1a91c`가 있지만, 기본 사이트(https://test-1a91c.web.app)에 예전 연습 앱이 올라가 있어 그대로 배포하면 덮어쓴다
  - 시도한 것: 덮어쓰지 않도록 별도 사이트를 만들려 했으나(`firebase hosting:sites:create`) 이 PC의 Claude Code 권한 설정이 거부했다. 우회하지 않았다
  - 제안 해결책(YHS PC에서 2분): `cd D:\workspace\wt-builder` → `firebase hosting:sites:create jobmate-gdg-afk --project test-1a91c` → `firebase.static.json`의 hosting에 `"site": "jobmate-gdg-afk"` 추가 → `npm run build` → `firebase deploy --only hosting --config firebase.static.json --project test-1a91c` → README에 `데모 URL: https://jobmate-gdg-afk.web.app`. 사이트 ID가 이미 쓰이고 있으면 다른 이름으로
  - 대안: 예전 연습 앱을 덮어써도 되면 사이트 생성 없이 `firebase deploy --only hosting --config firebase.static.json --project test-1a91c` 한 줄. 또는 에이전트가 배포하도록 권한 규칙을 허용
- [ ] [긴급] applekiwiwi4 PC firebase 로그인 1회 → 에이전트가 배포 대행 (applekiwiwi4, 15:18)
  - 문제: 데모 URL만 없음. YHS PC 경로(위 'Firebase 사이트 생성')가 안 되면 이 PC에서 배포 가능하지만 firebase 미로그인
  - 제안 해결책(1분): applekiwiwi4 Claude 세션 프롬프트에 `! npx -y firebase-tools login` → test-1a91c 권한 있는 Google 계정으로 로그인. 이후 에이전트가 사이트 생성·배포·E2E·README 기입
  - 대안: YHS PC에서 위 'Firebase 사이트 생성 1회' 절차

- [ ] [긴급·승인 대기] 최종 통합본 재배포 (castle923, 16:47 / 17:00 사용자 정정으로 에이전트 실행 보류, 사용자 승인 필요)
  - 명령: `git pull` → `npm ci` → `npm run deploy:web:static` (firebase 로그인된 PC, 기본 사이트 test-1a91c)
  - 승인·사람이 필요한 이유: 이 PC는 `firebase login:list` 결과 "No authorized accounts". 로그인은 브라우저 인증이라 에이전트가 할 수 없음. 재시도·우회하지 않음
  - 효과: 정렬 전환·"또는" 요건·캘린더 내보내기·대시보드 타일·`/demo.webm` 영상 공개
- [ ] [긴급·승인 대기] 저장소 공개 여부 결정 (castle923, 16:47 / 공개 전환은 에이전트 실행 안 함)
  - 현황: https://github.com/applekiwiwi4/AFKATHON-GDG 익명 접근 404(PRIVATE). 심사관이 저장소 URL로 README를 읽는다면 못 읽음
  - 명령(소유자 applekiwiwi4만): `gh repo edit applekiwiwi4/AFKATHON-GDG --visibility public --accept-visibility-change-consequences` 또는 GitHub Settings → Danger Zone → Change visibility
  - 승인 필요 이유: 외부 공개(되돌려도 캐시될 수 있음), 프로젝트 설정에서 `gh repo edit`은 deny. 에이전트는 실행하지 않음
  - 대안: 공개 안 하면 제출 폼에 README 내용을 직접 붙이고, 영상은 재배포 후 https://test-1a91c.web.app/demo.webm 사용
- [ ] [보통·보류] 서버 API 배포(선택) (castle923, 16:47 / 모델·API 설정 변경 보류 지시로 이번 작업 범위 밖)
  - 명령: gcloud 설치·`gcloud auth login` → `gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com` → `npm run deploy:api` → `npm run deploy:web`
  - 승인 필요 이유: GCP 과금($5 크레딧)·API 활성화, 설정상 `gcloud run deploy`·`gcloud services enable`은 ask. 이 PC에 gcloud 없음. 데모 3단계에는 불필요

## Decisions (AFK 중 Claude가 내린 결정)
- 17:00 castle923: 사용자 정정(16:49)에 따라 배포·업로드·공개 전환은 실행하지 않고 배포 직전 산출물만 준비. 모델·API·설정 변경 보류(15:20 모델명 변경분은 되돌리지 않고 현 상태 유지). QA 서버 잔여 프로세스는 강제 종료 금지 지시로 남겨 둠
- 14:55 jds: Google Grounding 검색은 제공 조건의 검색 제안 동반 표시와 저장 제한을 적용한 뒤 공개 사용. 현 제출 데모는 기존 정적 스냅샷 경로로 검증. 공식 조건은 https://aistudio.google.com/docs/terms#grounding-with-google-search.
- 14:53 jds: Gemini 준비 계획에서 이력 관련 내용은 원문과 정확히 일치하는 문장만 초안에 채택. 확인 못 한 경험은 기존 [보완 필요]를 유지. 모델은 404·429·503에만 다른 모델로 넘어가고 동일 시간 제한을 공유.
- 14:51 jds: 검색에는 희망 직무·조건만 보내고 이력 원문은 제외. 키 없는 Cloud Run에서도 실행되게 팀의 확인된 신입 공고 7건에서 원문 전체를 제외한 배포 스냅샷을 생성. 검색 근거가 반환된 공고만 라이브 검색 결과로 허용.
- 14:49 jds: Gemini REST 구조화 응답의 기술은 붙여넣은 원문에 인용이 존재하는지 검증. 날짜가 모호하거나 명시되지 않으면 비워 공고 상세에서 확인 필요로 표시.
- 14:47 jds: Cloud Run 컨테이너가 server만 복사하므로 Node 내장 HTTP와 서버 자체 규칙 계획을 사용. 마감 역산은 KST이며 초안의 개인 경험은 [보완 필요]로 남김.
- 14:44 applekiwiwi4: 예시 공고는 원문에서 '마감된 공고' 배너가 없는 실제 공고만(경력직 위주라도 가상 회사 금지 A4 우선). 마감일 명시 없으면 비움
- 14:34 applekiwiwi4: afkathon-gdg-35 무응답(waiting, AFK 중 권한 대기 추정) → §4-10-5에 따라 S2 상세 /api/plan 연동도 진행. P3 `src/api/`가 아직 없어 `src/features/job/planClient.ts`에서 fetch 직접 호출(계약 `POST /api/plan {profile, job} -> Plan` 그대로). P3가 src/api 만들면 교체 가능
- 14:32 applekiwiwi4: 상세 화면 담당 세션(afkathon-gdg-35)이 waiting(AFK 중 권한 대기 추정)이라 데모 3단계 보호를 위해 S1 JobDetailPage를 대신 구현. S2 /api/plan 연동·상세 375px는 그 세션 몫 유지. 상세는 저장된 계획이 없으면 규칙 계획을 만들어 저장 → 로봇 3단계가 LLM을 기다리지 않음
- 14:29 applekiwiwi4: P2를 두 세션으로 분담 — 이 세션=src/data/·src/features/board/, 세션 afkathon-gdg-35=src/features/job/. 공유 작업 트리라 `git add -A` 금지, 경로 지정 add. store.ts는 cb3da4c에 들어간 버전(clearAll)을 정본으로 하고 subscribe만 추가
- 14:24 [YHS/reviewer] 제품을 JobMate(취업 준비 에이전트)로 확정(YHS 지시). 참고 저장소(applekiwiwi4/ai-agent-portfolio)의 판정 규칙만 참고해 TypeScript로 새로 작성하고, Streamlit·벡터DB·LangGraph는 쓰지 않는다. PRD의 MVP가 CLAUDE.md §4-12의 예전 MVP 문구를 대체한다
- 14:24 [YHS/reviewer] 파트 분담은 연습 때 분담을 기준으로 TEAM.md에 적었다. 팀원 확인 전이므로 맞지 않으면 각자 행을 고친다
- 14:28 applekiwiwi4: 필수만 있는 공고는 필수 충족률×100(PRD는 '필수 없으면 우대만'만 명시 → 대칭 적용). score.ts에 UI용 `deadlineState`·`dDayLabel` 추가
- 14:27 applekiwiwi4: store에 계약 외 `resetAll()`(예시 재시작)과 `setStorage()`(테스트 주입)만 추가. 근거: 계약 변경 없이 추가만 허용
- 14:00 castle923: 주제 미확정 상태에서 앱 스캐폴딩 보류. 근거: D 점수가 곱셈이라 주제 불일치 코드는 손해
- 14:50 [YHS/builder] 예시 공고는 applekiwiwi4가 원문 확인한 4건(`team/applekiwiwi4/sample-run`의 `src/sample/index.ts`)을 그대로 main에 넣었다. 근거: builder5 작업분이 아직 없어 데모 3단계가 막혀 있었고, 예시 실행기는 `src/sample/*.ts`의 Job·Profile 모양 export를 이름과 상관없이 읽으므로 builder5가 파일을 더하거나 바꿔도 충돌하지 않는다.
- 14:50 [YHS/builder5] 예시 공고는 원티드 신입·주니어 공고 7건(`src/sample/jobs.ts`)으로 정하고, 대체본 `src/sample/index.ts`의 경력직 4건(경력 2–14년)은 뺐다(index.ts는 같은 export 이름으로 jobs.ts·profile.ts를 다시 내보냄). 근거: 신입 예시 프로필에서 경력 7–14년 공고가 적합도 100으로 맨 위에 오면 3단계 첫 카드가 어색하고(A4), TASKS 범위가 6–8건이다. 마감일 없는 얇은 공고 1건(토기)도 뺐다: 첫 카드에 D-day와 할 일이 보이게 하려는 선별이며 값은 바꾸지 않았다

## Log

- 17:09 ✅ jds(P3): 행사 키 검증 기록 반영. 로컬 `gemini-3.5-flash-lite` 호출과 `/api/analyze`·`/api/plan` HTTP 200 확인. 최신 통합본에서 `npm run build`, `npm test` 100/100, `node --test server/*.test.mjs` 11/11 통과. 키 없는 로컬 서버에서 `node scripts/eval-extract.mjs`로 예시 8건 43/45(96%) 재확인. 공개 데모는 정적 배포. 서버 계획의 ‘또는’ 필수 요건 누락을 재현해 Backlog에 기록.

- 15:37 ✅ castle923/Codex(P4): `ui-demo`로 공개 예시 3단계 [소개 영상](demo/demo.webm) 녹화. 55.6초·1280×720 WebM, 한국어 자막·커서, `ffmpeg -v error -xerror -i docs/demo/demo.webm -f null NUL` 전체 디코딩과 주요 장면 재생 확인. 녹화 프로세스 종료 및 임시 경로 삭제 확인. 외부 공개 링크와 폼 제출은 대기.

- 15:31 ✅ castle923/Codex(P4): 공개 정적 데모 로봇 리허설 3/3(3.5·3.6·3.4초, 새 Edge 컨텍스트, 콘솔 오류·실패 요청 0건). 375px 네 화면 가로 넘침 0건, 보드 첫 상세 진입 버튼 5/44. `npm run build` PASS, `npm test` 78/78, 서버 11/11, Codex AFK 하네스 3/3. 공개 HTML과 로컬 빌드의 JS·CSS 파일명 일치. `/api/healthz`는 정적 HTML 응답. 작업용 Edge 종료 및 임시 프로필 삭제 확인. 다음은 측정·영상·제출, P2 편집 책임 인수인계 대기.
- 14:58 ✅ jds 리뷰: 최신 정적 빌드에서 Edge 1280px 3.66초·375px 3.15초에 예시 3단계 완료. 원문 인용·출처 링크·[보완 필요]·초안 수정 후 새로고침 유지, API 요청·콘솔 오류·가로 넘침 0. 이 시간은 데모 자동 실행 값이며 C1 사람 측정값이 아님. C4는 브라우저 근거 확인, C1·C3는 측정 3명 대기, 전체 결과물은 README 공개 URL 대기.
- 14:57 ✅ jds(P3): 공고 기간의 끝 날짜와 `[회사명] 직무` 추출 수정. Google 종료 안내 참고해 Flash 기본 모델 변경, `/healthz`에서 키 설정 여부만 표시. `node --test server/*.test.mjs` 11/11, npm run build·npm test 78/78 PASS. 실제 키 없음 → 리뷰 항목 HUMAN QUEUE.
- 14:55 ✅ jds(P3): 검색 품질 `node --test server/agent.test.mjs server/gemini.test.mjs` 9/9 PASS. 마감 근거 없음은 공란, 지난 마감·중복 제외, 최대 8건, 동일 조건 재실행 새 공고 0건. Edge 1280·375px에서 프로필 → 실로컬 `/api/agent/run` → 상세 `/api/plan`, 붙여넣기 `/api/analyze` → 보드 저장 통과, 콘솔 오류/가로 넘침 0, 테스트 서버·브라우저 종료. 추가 1건을 포함한 예시 8건 평가 전체 45/47(96%), 필수 22/22·우대 23/25. 에이전트 라벨이며 실키·공개 배포 미검증.
- 14:53 ✅ jds(P3): 모델 전환, 타임아웃, 근거 없는 경험 제외 검증 `node --test server/gemini.test.mjs` 6/6, npm run build·npm test 76/76 PASS. 실키·배포는 미검증 / 다음: 중복·공고 수·마감 품질 검증.
- 14:52 ✅ jds(P3): [자격요건]·【우대사항】 헤더, 기술 스택 경계, 누락 기술 보완. 키 없는 `/api/analyze` 대상으로 `node scripts/eval-extract.mjs --url <로컬주소>`: 예시 공고 7/7, 에이전트가 만든 기준 라벨 대비 필수 19/19·우대 23/23 일치. 이 7건을 보고 사전을 보완한 결과이며 독립 검증은 아직 없음. 마감 정보가 없는 원문에는 날짜를 부여하지 않음. npm run build·npm test 76/76 PASS.
- 14:51 ✅ jds(P3): /api/agent/run 키 없이 HTTP 200·공고 7건·6단계, 모의 Google 검색 근거 링크·중복 제외·서비스 실패의 스냅샷 대체 확인. npm run build와 npm test 76/76 PASS. 실키 검색·배포 미검증 / 다음: 모델 전환·Gemini 계획.
- 14:49 ✅ jds(P3): /api/analyze 키 없이 실제 공고 기반 문장으로 HTTP 200, 필수 3개·우대 2개와 원문 근거 확인. 가짜 Gemini 응답의 비근거 스킬 제외 및 마감 없는 공고 검증, 빌드·프런트 테스트 68/68 PASS. 실키·배포 미검증 / 다음: 검색·스냅샷.
- 14:47 ✅ jds(P3): /healthz·/api/plan 키 없이 HTTP 200, 잘못된 JSON 400, 큰 요청 413. npm run build 및 npm test 52/52 PASS. 배포·실키 미검증 / 다음: /api/analyze.
<!-- HH:MM ✅ 무엇 / 다음 -->
- 14:24 ✅ [YHS/reviewer] 킥오프 문서: PRD(JobMate), TASKS(세션별 파트·세션 표시), TEAM 담당 표·공용 계약 / 다음: P4 스캐폴딩, P2 공용 계약 커밋
- 2026-12-04 — 프로젝트에 Codex 하네스, 스킬 10개와 심사·QA 역할 4개를 등록했다. Codex CLI 0.173.0 스킬 탐색 10개, AFK 단위 테스트 3개, Windows PowerShell 훅 실행 3개를 확인했다. 실제 AFK 세션은 Codex의 훅 신뢰 검토와 승인된 작업 큐가 준비된 뒤 확인한다. 등록용 임시 폴더와 테스트 상태를 정리했다.
- 13:59 ✅ castle923: 하네스 점검 + /sync (받은 커밋 0, TEAM 코멘트 3) / 다음: /kickoff
- 14:00 ⏸ castle923: 결과물 차단 원인 = 주제 미확정, HUMAN QUEUE 등록 / 다음: /kickoff 대기
- 14:00 ⏸ castle923: 도울 다른 파트 없음(담당 표 비어 있음, PR 0) / 다음: /kickoff 대기
- 14:01 ⏸ castle923: /judge 생략 — 앱·PRD 없어 채점 대상 없음(A=0 자명) / 다음: /kickoff 대기
- 14:02 ✅ castle923: 행사 30분 지연 반영 — config.json·schedule.json·문서 시각 +30분(AFK 14:30/15:30/16:30, 마감 18:00), lib.mjs 마감 표시 하드코딩 제거, Codex 테스트 시간표 고정(3/3 pass) / 다음: /kickoff 대기
- 14:10 ✅ applekiwiwi4: 규칙·루브릭 확인, TEAM 담당표 행 추가, 배포 차단 HUMAN QUEUE 등록, 환경 점검(node/npm/gh OK; gcloud·firebase·vercel 없음; repo PRIVATE) / 다음: 아이디어 확정 → /kickoff
- 14:27 ✅ applekiwiwi4(P2): src/data/types.ts 공용 계약 + store.ts(localStorage jobmate:v1, 손상 JSON·잘못된 필드·예외 storage 방어), vitest 7/7 / 다음: score.ts
- 14:28 ✅ applekiwiwi4(P2): score.ts(별칭 사전 정규화, 보유 기술 섹션 우선 추출, 필수80+우대20, dDay/deadlineState/dDayLabel, rankJobs) vitest 24/24 / 다음: BoardPage
- 14:30 ✅ castle923(P4): Vite+React+TS 스캐폴딩, 해시 라우터 4경로·빈 화면 스텁, build·test(7/7) 통과 / 다음: 각 파트 화면 라우터 연결·Firebase 배포 설정
- 14:36 ✅ castle923(P4): firebase.json(/api→Cloud Run jobmate-api)·Dockerfile·deploy 스크립트, HUMAN QUEUE 배포 항목에 사람 조치 구체화 / 다음: P1·P2 화면 오면 라우터 연결·3단계 확인
- 14:40 ✅ castle923(P4): README를 제품 README 초안으로 교체(첫 3줄·3단계·근거 표·실행법), 하네스 문서는 docs/HARNESS.md로 이동 / 다음: 화면 라우터 연결
- 14:31 ✅ applekiwiwi4(P2): BoardPage(우선순위 카드·적합도 바·D-day·부족 필수 스킬·`준비 계획 보기` button·지원 상태 버튼·추천에서 빠진 공고 접기) + store `subscribe()` 변경 이벤트. 지원 완료/제외/마감 제외는 rankJobs 테스트로 검증, `npm run build` OK / 다음: 보드 375px, P1 AgentRunPanel을 보드 topSlot에 연결(P4)
- 14:37 ✅ castle923(P4): BoardPage(P2) 라우터 연결, topSlot에 P1 AgentRunPanel 자동 연결 준비. build·test 24/24 / 다음: P1 Home·Run·sample, P2 JobDetail 오면 3단계 확인
- 14:32 ✅ applekiwiwi4(P2): JobDetailPage(적합도 대조표·할 일 체크리스트(저장 유지)·지원동기 초안 [보완 필요]·원문 근거·출처) + rulePlan.ts(부족 스킬·마감 역산, 서버 없이 즉시). SSR 테스트 27/27, build OK / 다음: 보드·상세 375px
- 14:34 ✅ applekiwiwi4(P2): 상세 `AI로 계획 다시 만들기`(POST /api/plan, 15초 타임아웃, 실패·형식오류면 규칙 계획+안내 문구, 체크 상태 승계), 지원동기 초안 textarea+`초안 저장`. 테스트 31/31, build OK / 다음: 보드·상세 375px(P1 예시 데이터 들어오면 실제 화면)
- 14:35 ✅ applekiwiwi4(P2): 375px·1280px 검증(Edge+playwright-core, 테스트용 공고 주입) — 보드·상세 가로 넘침 0, 체크 새로고침 유지, 지원 완료 시 추천에서 빠짐, 0건 안내·마감 공고 '마감' 표시 확인. 스크린샷 docs/demo/p2-board-375.png, p2-job-375.png / 다음: P1 예시 데이터 들어오면 실제 3단계 통합 확인
- 14:37 ✅ applekiwiwi4: /sync — 받은 커밋 0(castle923 라우터 연결 6a7a9e4 리뷰), 열린 PR 0, P1·P3 차단 코멘트 갱신, 내 로그 시각 정정(앞서 추정 시각을 적었음) / 다음: 14:55에 P1 푸시 확인, 없으면 sample-run PR
- 14:38 ✅ applekiwiwi4: 결과물 차단 점검 — ①배포: firebase 미로그인(HUMAN QUEUE 보강) ②데모 1·2단계: P1 코드 main에 없음 → TASKS에 조건부 대체 PR 항목 추가 / 다음: 14:55 P1 확인
- 14:42 ✅ applekiwiwi4: 대체본(AgentRunPanel·sampleRunner·HomePage 예시 버튼) 브랜치 team/applekiwiwi4/sample-run 로컬 worktree에 준비, build OK. 실제 공고 스냅샷은 P1 builder5 담당이라 보류 / 다음: 14:55 판단
- 14:43 ✅ castle923(P4): 라우터에 Home·Board+AgentRunPanel·JobDetail 연결, favicon 404 콘솔 에러 제거. 브라우저 확인 1·2단계 통과, 3단계는 src/sample 공고 0건으로 대기(P1) / 다음: sample 오면 3단계 재확인
- 14:44 ✅ applekiwiwi4: 데모 차단 대응 — YHS 06def34 들어와 PR #1(대체본) 닫음. main E2E에서 src/sample 부재로 3단계 실패 확인 → 원문 확인한 실제 공고 4건만 PR #2로 제안(적용 시 3단계 3.45초 완주). favicon 404 P4 코멘트 / 다음: 14:55 PR #2 처리
- 14:43 ✅ [YHS/builder2] ProfilePage(희망 직무·조건·이력·스킬 직접 추가, 입력 4칸 모두 placeholder, 스킬 미리보기 실시간, 빈 값 저장 시 오류 문구, `저장하고 보드로`). Edge 1280·375px 검증: 저장 → 보드 이동 → 새로고침 후 값 유지, 가로 넘침 0, 44px 미만 요소 0. 테스트 35/35, build OK. 스크린샷 docs/demo/p1-profile-375.png / 다음: PasteJob(세션 2)
- 14:44 ✅ applekiwiwi4: /sync — 새 커밋 0(06def34 리뷰: HomePage 핵심 버튼 button·맨 앞, div onClick·select 없음 OK), 전체 테스트 48/48, 열린 PR #2(내 것) / 다음: 14:55 PR #2 처리
- 14:52 ✅ [YHS/builder] HomePage(`예시 프로필로 체험하기` button이 첫 인터랙티브 요소, `내 프로필로 시작하기` 링크)와 AgentRunPanel(6단계 로그 대기·진행·완료·실패, 새로 찾은 공고 N건, `runAgent` 선택 prop, 예시 실행기 기본, AutoRunControl 장착). Chrome 로컬 빌드 검증: 예시 버튼 → #/board + localStorage 프로필, 에이전트 실행 2.9초에 6단계 완료·공고 4건·카드 4개, `준비 계획 보기`(인터랙티브 3번째) → 상세, 다시 실행하면 새 공고 0건, 콘솔 에러 0, 가로 넘침 없음. 테스트 48/48, build OK / 다음: 세션 2 서버(`/api/agent/run`) 연결

- 14:44 ✅ [YHS/builder3] 재방문 자동 실행 부품 main 반영: `src/features/run/autoRun.ts`(24시간 판정·새 공고 수·켜기/끄기 설정) + `AutoRunControl.tsx`(배지 "새로 찾은 공고 N건", `자동 실행 끄기/켜기` 버튼). 테스트 14개 통과, build OK. 패널에 두 줄 연결한 로컬본으로 Playwright 12/12(lastRun 25시간 전 → 보드 진입 시 자동 실행, 끄면 실행 안 됨, 첫 방문은 자동 실행 안 함, 375px 넘침 0, 콘솔 에러 0). 아직 화면에는 안 보임: AgentRunPanel.tsx(builder 파일)에 두 줄 연결을 builder에게 요청함 / 다음: 연결 후 main에서 재검증하고 TASKS 닫기
- 14:45 ✅ [YHS/builder4] 심사 로봇 리허설 스크립트 `scripts/robot-rehearsal.mjs`(button/a만 글자로 찾아 누름, 인터랙티브 앞 60개만 봄, placeholder 없는 입력 칸·select·새 탭·contenteditable·파일 업로드 보고, 콘솔 에러·실패 요청·375px 가로 스크롤 수집, `--url`로 배포본 검사). main b8d8476 로컬 빌드 1회 실행: 3단계 완주 3.6초(1단계 버튼 인터랙티브 #1/2, 2단계 #1/2, 3단계 #3/22), 콘솔 에러 0, placeholder 없는 입력 칸 0, 375px 4개 화면 가로 스크롤 0. 참고: 375px에서 높이 44px 미만 버튼이 보드 16개·상세 5개. `src/sample/`이 없던 06def34에서는 2단계 실패(새 공고 0건)를 잡았음. 공고 0건 빠른 실패 문구는 수정 후 실패 상황에서 다시 돌려 보지 못함. 실행: `npm i --no-save playwright && node scripts/robot-rehearsal.mjs --build` / 다음: 세션 2 통합본 3회 재실행과 스크린샷
- 14:45 ✅ [YHS/builder3] 재방문 자동 실행 완료(builder 연결 c9bd884 포함 main 기준 재검증): Playwright 12/12 — lastRun을 25시간 전으로 바꾸면 보드 진입 시 자동 실행되고 배지 "자동 실행 완료 · 새로 찾은 공고 N건"(빈 보드에서 4건, 이미 본 공고만 있으면 0건), `자동 실행 끄기` 후에는 실행 안 됨, 첫 방문은 자동 실행 안 함, 375px 넘침 0, 콘솔 에러 0. 테스트 52/52, build OK / 다음: reviewer 배정 대기
- 14:46 ✅ castle923(P4): 로컬 빌드(vite preview) 브라우저 3단계 완주 — 예시 프로필→#/board, 에이전트 실행 6단계 완료·카드 표시, 준비 계획 보기→#/job/wanted-375849(적합도표·할 일 3·초안·근거). 콘솔 에러 0 / 다음: 배포(로그인 대기)·README 근거
- 15:00 ✅ [YHS/builder] 에이전트 실행 서버 연결(`src/features/run/serverRunner.ts`): 내 프로필은 `POST /api/agent/run`(45초 제한), 네트워크 오류·2xx 아님·JSON 아님·시간 초과면 예시 실행기로 대체하고 안내 문구 표시. 예시 프로필은 서버를 부르지 않고 스냅샷으로 바로 실행. Chrome 로컬 빌드(서버 꺼짐) 검증: 예시 프로필 2.7초·요청 0건, 내 프로필 2.8초에 대체 실행·안내 문구·공고 4건 → `준비 계획 보기` → 할 일 표시. 테스트 60/60, build OK. 실제 서버 응답으로는 아직 확인 못 함(P3 `server/` 없음) / 다음: P3 서버가 올라오면 실제 응답으로 재확인
- 14:49 ✅ castle923(P4): 배포 설정 검증(build→dist/, test 57/57), Cloud Run 없이도 올릴 수 있게 firebase.static.json·deploy:web:static 추가, README 실행법 보정. 실제 배포는 로그인 대기(HUMAN QUEUE) / 다음: Session 3 README 근거
- 14:50 ✅ applekiwiwi4: ①기술 요건 없는 공고 '적합도 판단 불가'·맨 뒤 정렬 ②YHS 코멘트 skillsFromResume 다음 줄 오독 수정 ③PR #2 중복이라 닫음. 테스트 55/55, build OK, **main 통합 E2E: 예시 프로필로 체험하기→에이전트 실행(4건)→준비 계획 보기 3.46초 완주, 콘솔 에러 0** / 다음: 배포 대기(HUMAN QUEUE)
- 14:47 ✅ [YHS/builder4] main 1d07ebe 로봇 리허설 3회 연속 통과(각 3.7–3.8초, 콘솔 에러 0, placeholder 없는 입력 칸 0, 375px 가로 스크롤 0). 스크린샷을 눈으로 확인해 TEAM.md에 3건 남김: ①3단계 첫 공고가 신입 프로필에 경력 7-14년 공고(sample 두 벌이 합쳐져 11건) ②`적합도 0`+`필수 스킬 모두 충족` 문구 모순 ③보드 인터랙티브 요소 57/60. 세션 2 항목(통합본 재실행)은 서버 연결이 들어온 뒤 다시 돌리고 닫는다 / 다음: 새 커밋 확인 후 재실행

- 14:53 ⏸ castle923(P4): README 근거 표 갱신(로컬 검증 항목·대체재·측정 방법), docs/MEASURE.md 인터뷰·측정 양식, HUMAN QUEUE 등록. 숫자는 사람 측정 대기 → [!] / 다음: 배포(로그인 대기)
- 14:47 ✅ [YHS/builder2] PasteJob(프로필 화면 아래 `공고 직접 추가`): 원문 붙여넣기 → `분석하기`(/api/analyze, 서버 없음·실패 시 브라우저 규칙 추출로 대체하고 안내 문구) → 회사·직무·마감일·필수/우대 스킬 수정 칸 + 적합도·원문 근거 미리보기 → `보드에 저장`. Edge 1280·375px 검증: 저장한 공고가 보드 카드와 상세(대조표·할 일)에 나타나고 새로고침 후 유지, placeholder 없는 입력 칸 0, 가로 넘침 0, 44px 미만 0. 테스트 75/75, build OK. 스크린샷 docs/demo/p1-paste-375.png. 알려진 점: 서버가 없을 때 /api/analyze 실패가 콘솔 에러 1건으로 남음(핵심 3단계 경로 밖) / 다음: 세션 3 모바일 다듬기, 서버 /api/analyze 오면 실제 응답으로 재확인
- 14:50 ✅ [YHS/builder5] `src/sample/`: 예시 프로필 1개(`profile.ts`)와 원티드 실제 공고 스냅샷 7건(`jobs.ts`, 2026-12-05 14:41 수집, 신입·전환형 인턴·주니어). 회사·직무·근무지·마감일·원문은 원티드 공고 상세 응답 값 그대로, 스킬 라벨은 원문에 이름이 적힌 기술만. 7건 모두 `sourceUrl` 있음, 마감일 있는 공고 6건(2026-12-07~2027-01-10), 응답에 마감일이 없는 1건(프로그라운드)은 비움. 검증: 테스트 58/58(근거 문장이 원문에 그대로 있는지, 마감일이 수집일 이후인지, 예시 실행기·첫 화면이 이 데이터를 읽는지), build OK, 로봇 리허설 1회 3단계 완주 3.6초·문제 0건(첫 카드 클린미션 적합도 80, D-8). 확인 못 한 것: 원티드 화면에 보이는 마감일 문구(응답의 마감일 값만 확인) / 다음: 세션 2 `scripts/eval-extract.mjs`(P3 `/api/analyze`가 올라오면)
- 15:05 ✅ [YHS/builder] /sync: 팀원 커밋 리뷰(castle923 정적 배포 경로 b37265b, 라우터 연결), CLAUDE.md §4-12 MVP 문구를 PRD 기준으로 교체(castle923 코멘트 처리), 배포 차단 점검: YHS PC는 firebase 로그인 상태이나 기본 사이트에 예전 앱이 있어 별도 사이트 생성이 필요, 생성 명령이 권한 설정에 막혀 HUMAN QUEUE에 올림 / 다음: P3 서버가 올라오면 서버 연결 실제 응답 확인
- 14:47 ✅ [YHS/builder4] 통합본(main 721a98f, 서버 없이 예시 실행기 경로) 로봇 리허설 재실행: 3단계 완주 3.8초(핵심 버튼 #1/2, #1/2, #3/37), 콘솔 에러 0, placeholder 없는 입력 칸 0, 375px 4개 화면 가로 스크롤 0. 3단계 첫 공고는 클린미션(신입~1년, D-8, 적합도 80)으로 앞서 지적한 경력 공고 문제는 해소. 스크린샷 docs/demo/robot/(1280px 단계별 3장, 375px 첫 화면·프로필·보드·상세 4장). 실패 지점·지적은 TEAM.md의 YHS·applekiwiwi4·전체 대상 코멘트 3건. 서버(`/api/agent/run`) 연결 뒤의 재실행은 세션 3 최종 점검 항목에서 한다 / 다음: 새 커밋마다 재실행
- 14:55 ⏸ castle923(P4): 배포 [!] — Firebase 로그인 필요(사람), 로그인 상태 조회 권한 거부. 남은 P4는 /submit(17:30) / 다음: 자유시간에 로그인 받으면 즉시 배포
- 14:50 ✅ [YHS/builder2] 375px 점검(Edge, 빌드본): 첫 화면·프로필·공고 붙여넣기·실행 패널(실행 전·실행 중·완료) 가로 넘침 0, 44px 미만 버튼·입력 칸 0, placeholder 없는 입력 칸 0, select 0, 콘솔 에러 0. 빈 값 저장·빈 원문 분석 시 오류 문구 확인. 코드 수정은 필요 없었음. 스크린샷 docs/demo/p1-home-375.png, p1-run-375.png, p1-profile-375.png, p1-paste-375.png. 보드 쪽 발견 2건은 TEAM.md에 P2 코멘트 / 다음: 새 배정 대기, 서버 /api/analyze 오면 붙여넣기 재확인
- 14:50 ✅ applekiwiwi4: P3 무진척(커밋 0) → server/index.mjs(healthz·규칙 /api/plan) PR #3 제안, TEAM.md jds 코멘트 / 다음: 14:58 PR #3 처리

- 14:58 ⏸ castle923(P4): docs/SUBMISSION.md(3단계 문구·체크리스트)·docs/VIDEO_SCRIPT.md 초안. 확정은 배포·측정 후 / 다음: 자유시간 로그인·측정 받으면 배포·README 확정
- 14:58 ✅ [YHS/builder5] `scripts/eval-extract.mjs` 작성: 예시 공고 7건의 원문을 `POST /api/analyze`에 넣고 기준 라벨 대비 필수·우대 스킬의 재현율·정밀도·일치율을 출력(`--url`로 배포본 지정). 일부러 불완전하게 답하는 로컬 스텁으로 계산을 확인했고, 서버가 없으면 "측정 불가"로 끝남(종료 코드 2). 실제 일치율은 아직 없음: main의 서버에 `/api/analyze`가 없어 측정하지 못함 / 다음: P3 `/api/analyze`가 올라오면 측정해 숫자 기록
- 14:48 ⏸ [YHS/builder4] 배포본 최종 점검은 배포 URL이 없어 `[!]`로 표시(배포는 사람 로그인 대기). main 8483d26 로컬 빌드는 로봇 리허설 3/3 통과. URL이 생기면 `node scripts/robot-rehearsal.mjs --url <URL> --runs 3`과 `/judge` 실행 / 다음: 새 커밋마다 로컬 재실행
- 15:08 ✅ [YHS/builder] 통합 main(8483d26, builder5 신입 공고 7건 반영) 로컬 빌드를 Chrome으로 재확인: 예시 버튼 → #/board, 에이전트 실행 2.8초에 6단계 완료·새 공고 7건(최고 80점)·서버 요청 0건, `준비 계획 보기`(인터랙티브 3번째/37개) → 클린미션 상세, 콘솔 에러 0, 가로 넘침 없음. 테스트 76/76 / 다음: 배포는 HUMAN QUEUE 대기, P3 서버가 올라오면 서버 연결 실제 응답 확인
- 14:49 ✅ [YHS/builder2] /sync: 받은 커밋 2(문서), 나에게 온 열린 코멘트 0, [@builder2] 새 배정 0. PR #3(server-plan)에는 /api/analyze가 없어 붙여넣기는 규칙 추출 경로 유지. /judge는 builder4 담당이라 실행하지 않음 / 다음: 새 배정·/api/analyze 도착 대기
- 14:52 ✅ castle923: /sync — 팀원 커밋 리뷰(P1 sample·PasteJob·eval, P3 server, P2 fix), favicon 코멘트 처리, 배포 사이트 코멘트에 답(YHS PC에서 deploy:web:static 제안), 로봇 60개 요소 코멘트 확인 / 다음: 사이트 ID·배포 URL 대기
- 14:49 ⏸ [YHS/builder2] 결과물 차단 점검: 남은 차단은 배포 로그인(HUMAN QUEUE 긴급, Firebase login + use --add)과 당일 인터뷰 수치뿐으로 사람 조치 대기. 내 담당(프로필·붙여넣기·375px)에는 열린 항목·버그 없음, TASKS 추가 없음 / 다음: 새 배정·/api/analyze 도착 시 붙여넣기 재확인
- 15:12 ✅ [YHS/builder] /sync: jds 서버(bacc62c 이후 `/api/plan`·`/api/analyze`) 리뷰. `/api/agent/run`은 아직 없어 404 → 클라이언트는 대체 경로로 동작. jds 대상으로 클라이언트가 기대하는 응답 모양을 TEAM.md에 남김 / 다음: `/api/agent/run`이 올라오면 실제 응답으로 확인
- 14:49 ✅ [YHS/builder4] 결과물 차단 점검: 남은 것은 배포 URL뿐(사람 로그인, HUMAN QUEUE에 이미 있음). 그동안 서버 없는 main 05b77af에서 3단계 밖 흐름 2개를 placeholder·버튼만으로 확인: ①내 프로필 입력 → 저장 → 에이전트 실행 → 준비 계획 → `AI로 계획 다시 만들기`(규칙 계획으로 대체, 안내 문구 표시) ②공고 붙여넣기 → 분석하기 → 보드에 저장(`직접 추가` 카드 표시). 둘 다 완주. 서버가 없으면 이 흐름에서만 콘솔에 502가 남음(심사 3단계는 0건) → TEAM.md castle923 대상 코멘트 / 다음: 배포 URL 대기, 새 커밋마다 재실행
- 14:52 ✅ [YHS/builder5] 추출 정확도 측정(`node scripts/eval-extract.mjs`, 로컬 서버 99d13ef, `GEMINI_API_KEY` 없음 = 규칙 기반 추출 경로): 예시 공고 7건 모두 응답. 필수 스킬 재현율 95%(18/19)·정밀도 82%(18/22)·일치율 78%(18/23), 우대 스킬 재현율 48%(11/23)·정밀도 100%(11/11)·일치율 48%, 전체 재현율 69%(29/42)·정밀도 88%(29/33)·일치율 63%(29/46). 놓친 것은 서버 사전에 없는 기술(NestJS, CI/CD, Supabase, Vercel, Prisma, Cloudflare, Sentry, LLM, SEO), 더 나온 4개는 넥스트그라운드 공고의 "기술스택" 목록 줄. 한계: 기준 라벨은 에이전트 작성(사람 확인 전, HUMAN QUEUE), Gemini 경로는 키가 없어 재지 못함, 마감일은 원문에 문장이 없어 비교 대상 아님. 처음 측정은 0%였는데 내가 원문에 넣은 `[자격요건]` 대괄호 제목을 서버가 못 읽은 탓이라 원티드 화면처럼 대괄호 없는 제목으로 고침 / 다음: 키가 설정되면 Gemini 경로 재측정
- 14:49 ✅ applekiwiwi4: judge-engineer 채점 약 5.9(배포 전, A 7.9/B 5.2/C 4.6, 최대 손실=측정 공란·B4·데모 URL). P2분 반영: 필수 없는 공고 문구, 보드 `공고 직접 추가`·프로필 링크, 버튼 44px, AI 대체 사유 문구 한글화. YHS 코멘트 4건 처리. jds가 server/ 직접 푸시해 PR #3 닫음. 테스트 76/76, E2E 3단계 3.48초·콘솔 0·요소 39개 / 다음: 샘플 마감일 위험 YHS 코멘트, 배포 대기
- 14:51 ✅ applekiwiwi4: /sync — 새 커밋 0, PR 0. TEAM.md union-merge 중복 코멘트 정리, 375px·jds 코멘트 닫음, 요소 수 코멘트 답변. 확인: YHS PC에 firebase 로그인 있음(YHS→castle923 코멘트) → 배포는 그쪽 경로 / 다음: 배포 후 배포본 E2E

- 14:55 ✅ castle923(P4): judge-engineer 1회 예상 4.4(A 5.8·B 4.1·C 3.3, 게이트 1.00). 약점=배포·측정·B4. README에 B4 행, MEASURE.md §4(집단·인원·주체·시점) 추가. /api/analyze 404는 P3가 이미 추가 / 다음: 배포 URL·측정 대기
- 14:55 ✅ [YHS/builder5] 예시 공고 8건으로(원티드 티피씨 `웹 프론트엔드 개발자 (신입·주니어)` 추가, 응답에 마감일 없음). 이유: 마감일이 고정값이라 심사가 늦어지면 카드가 줄어든다는 지적. 실제 공고의 마감일을 실행 시점 기준으로 옮기는 안은 쓰지 않음(실제 값이 아니게 됨). 날짜를 바꿔 계산한 추천 카드 수: 12-05 8건(첫 카드 클린미션, 신입~1년, 적합도 80) → 12-14 4건(비누랩스 80) → 12-20 3건(티피씨 53) → 2027-02-01 2건(티피씨 53, 프로그라운드 27). 테스트 76/76, build OK. `src/sample/index.ts`는 지우지 않고 jobs.ts·profile.ts 재-export로 두었고(09eeed1), 실행기·첫 화면이 8건과 sampleProfile만 읽는 것을 테스트로 확인. 8건 기준 추출 재측정(규칙 경로, 키 없음): 필수 일치율 81%(21/26), 우대 44%(11/25), 전체 63%(32/51). 확인 못 한 것: 8건 상태에서 로봇 리허설은 다시 돌리지 않음(7건일 때 통과) / 다음: 배정 대기
- 14:51 ✅ [YHS/builder3] `/api/analyze` 브랜치 제안 항목 중단: jds가 main에 먼저 올림(server/analyze.mjs, 규칙 추출 + Gemini). 키 없이 로컬 서버에 예시 공고 7건을 넣어 7/7 응답 200, 필수 재현율 95%(18/19)·우대 48% 확인. 중복 브랜치·중복 코멘트는 만들지 않음(대괄호 제목·사전 누락은 builder5 코멘트에 있음) / 다음: reviewer 배정 대기
- 14:51 ⏸ applekiwiwi4: 결과물 차단 = 배포 URL뿐(YHS PC firebase 로그인 → castle923 배포 경로 진행 중), 내 쪽 새 작업 없음 / 다음: README 데모 URL 감시 → 배포본 E2E

- 14:51 ⏸ applekiwiwi4: 막힌 파트 없음(YHS·jds·castle923 15분 내 커밋). 샘플 마감일 코멘트(YHS, 14:49)는 15:00에 재확인 / 다음: 데모 URL 감시 중
- 15:20 ✅ [YHS/builder] 서버 연결을 실제 서버로 확인: jds의 `POST /api/agent/run`(04ac55b)을 키 없이 로컬에서 띄워 호출 → 200, 0.2초, `source: 'sample'`, 공고 7건, 6단계 모두 done, `knownJobIds`에 넣은 공고는 빠짐. 응답 모양이 클라이언트(`serverRunner.ts`)가 읽는 필드와 일치(id·company·title 누락 0건). 키가 있는 Gemini 경로와 브라우저에서 서버를 거치는 흐름은 확인 못 함(이 PC에 키 없음, 배포 전) / 다음: 배포 후 배포본에서 내 프로필 경로 확인
- 14:52 ⏸ applekiwiwi4: /judge 재실행 생략(14:49 채점 후 변경은 P2 반영분뿐). 남은 약점은 P2 밖: 측정 공란(B1·C1·C3, 사람), B4 확산 경로(P4 README), 데모 URL(배포), 샘플 마감일 고정(P1 코멘트) / 다음: 데모 URL 감시
- 14:52 ✅ applekiwiwi4: /sync — 새 커밋·PR 0, merge로 되살아난 처리 완료 코멘트 중복 제거 / 다음: 데모 URL·샘플 마감일 응답 대기
- 14:52 ⏸ applekiwiwi4: 결과물 차단 재점검 — 변화 없음(배포 URL만, YHS·castle923 진행). TASKS [!] 0 / 다음: 대기
- 14:53 ⏸ applekiwiwi4: 막힌 파트 없음(전원 15분 내 커밋, YHS 샘플 마감일 코멘트 14:49 → 10분 미경과) / 다음: 대기
- 14:53 ⏸ applekiwiwi4: /judge 생략 — 14:49 채점 이후 main 변경 없음(내 반영분 제외), 새 신호 없음 / 다음: 대기
- 14:53 ⏸ applekiwiwi4: 팀원 대기 — 2분 대기 후 team-sync 점검(14:52 시작)·데모 URL 감시(~15:10) 백그라운드 진행 중 / 다음: 결과 오면 리뷰·배포본 E2E
- 14:54 ✅ [YHS/builder2] 붙여넣기를 실제 서버(/api/analyze, 키 없음 = 서버 규칙 경로)로 재확인. 발견 2건을 클라이언트(src/features/profile/analyzeClient.ts)에서 보정: (1) "접수 기간: 12.01 ~ 12.24"에서 서버가 시작 날짜를 마감으로 줘 저장한 공고가 '마감'으로 보드 추천에서 빠짐 → 근거 문장의 끝 날짜 사용 (2) 회사가 "회사 확인 필요" 문구로 저장됨 → 원문에서 다시 찾고 못 찾으면 빈 칸. Edge 1280·375px에서 분석 → 저장 → 보드 → 상세 통과, 콘솔 에러 0, 테스트 78/78. Gemini 키가 있는 경로는 미확인 / 다음: 새 배정 대기
- 14:54 ✅ applekiwiwi4: 새 커밋 리뷰 — YHS d64637e(profile 붙여넣기 마감일·회사명 보정, P1 폴더만), ee5e4b9(docs). P2 영향 없음, 테스트 78/78·build OK / 다음: 데모 URL 대기
- 15:11 ✅ applekiwiwi4: /sync — jds 서버 4커밋 리뷰: 키 없이 /healthz·/api/plan 200(계약대로 jobId·todos·coverDraft), server 테스트 실행. 내게 온 열린 코멘트 0 / 다음: 데모 URL 대기
- 15:11 ⏸ applekiwiwi4: 차단 재점검 — 데모 URL만(HUMAN QUEUE 'Firebase 사이트 생성 1회', 사람 조치). README URL 감시 재시작 / 다음: URL 생기면 배포본 E2E
- 15:11 ⏸ applekiwiwi4: 막힌 파트 없음(전원 20분 내 커밋). 유일한 차단은 사람 조치(Firebase 사이트) / 다음: URL 감시 중
- 15:11 ⏸ applekiwiwi4: /judge 생략 — 14:49 이후 변경은 P2 밖(server·profile), P2 약점은 반영 완료. 남은 최대 손실은 측정 공란·데모 URL(둘 다 사람 조치) / 다음: URL 감시
- 15:12 ⏸ applekiwiwi4: 팀원·사람 조치 대기 — 2분 후 team-sync 점검 + README URL 감시(~15:30) 백그라운드 / 다음: 결과 오면 리뷰·배포본 E2E
- 15:12 ✅ applekiwiwi4: /sync — 새 커밋·PR 0, 내게 온 열린 코멘트 0(전체 대상 1건은 답변 완료) / 다음: 대기
- 15:12 ⏸ applekiwiwi4: 차단 재점검 — 변화 없음(데모 URL, 사람 조치 대기) / 다음: 대기
- 15:12 ⏸ applekiwiwi4: 막힌 파트 없음(유일한 차단은 사람 조치) / 다음: 대기
- 15:13 ⏸ applekiwiwi4: /judge 생략 — 직전 점검 이후 main 변경 없음 / 다음: 대기
- 15:13 ⏸ applekiwiwi4: 10번째 무작업 점검 — 남은 차단은 사람 조치(Firebase 사이트 생성, HUMAN QUEUE)뿐. team-sync·URL 감시 백그라운드 진행 중 / 다음: URL 생기면 배포본 E2E
- 15:14 ✅ applekiwiwi4: /sync — 새 커밋·PR 0, 내게 온 코멘트 0. P2 세션 분담 정리(수정은 afkathon-gdg-0e만) / 다음: 데모 URL 대기
- 15:14 ⏸ applekiwiwi4: 막힌 파트 없음, 차단은 사람 조치(Firebase 사이트)뿐 / 다음: 대기
- 15:15 ✅ applekiwiwi4: /sync — 새 커밋·PR·내 코멘트 0, README URL 없음 / 다음: 대기
- 15:15 ⏸ applekiwiwi4: 막힌 파트 없음, 차단은 사람 조치뿐 / 다음: 대기
- 15:15 ⏸ applekiwiwi4: 10번째 무작업 점검 — 사람 조치(Firebase 사이트 생성)만 남음. README URL 감시는 15:30까지 백그라운드 진행 / 다음: URL 생기면 배포본 E2E
- 15:16 ⏸ applekiwiwi4: 사용자 '진행' → 이 PC에서 배포 대행 준비. firebase 미로그인이라 사람에게 `! npx -y firebase-tools login` 요청, TASKS에 조건부 배포 항목 추가 / 다음: 로그인 확인 후 배포
- 15:18 ⏸ applekiwiwi4: 배포 대행 [!] — firebase 미로그인, HUMAN QUEUE 등록. 백그라운드로 로그인·README URL 감시(~15:30) / 다음: 로그인되면 재개

- 15:18 ⏸ applekiwiwi4: 대기 — 로그인·README URL 감시 백그라운드 진행 중(~15:30) / 다음: 감지 시 배포 또는 E2E
- 15:19 ✅ applekiwiwi4: /sync — 팀원 새 커밋·내 코멘트 0, README URL 없음 / 다음: firebase 로그인 대기
- 15:19 ⏸ applekiwiwi4: 차단 재점검 — 변화 없음(TASKS [!] 1 = firebase 로그인, HUMAN QUEUE 등록됨) / 다음: 대기
- 15:19 ⏸ applekiwiwi4: 막힌 파트 없음(유일한 차단은 사람 로그인) / 다음: 대기
- 15:20 ✅ castle923(P4): jds 코멘트 4건 처리(모델명 .env.example·deploy:api, MEASURE 종료 기준, README C4 추출 일치율 96%, 스냅샷 데모 명시), applekiwiwi4 배포 대행 동의 / 다음: 배포 URL 나오면 README·배포본 확인
- 15:19 ⏸ applekiwiwi4: /judge 생략 — 14:49 이후 P2 관련 변경 없음, 남은 손실은 사람 조치(로그인·측정) / 다음: 대기
- 15:20 ⏸ applekiwiwi4: 대기 — 백그라운드 감시(로그인·URL) 진행 중 / 다음: 감지 시 재개
- 15:20 ✅ applekiwiwi4: /judge 대신 14:49 채점의 문서 약점 대응 — P2 근거 초안(docs/P2_EVIDENCE.md)을 afkathon-gdg-35 세션에 분담 / 다음: firebase 로그인 대기
- 15:21 ✅ applekiwiwi4: /sync — 팀원 새 커밋·내 코멘트 확인, README URL 없음 / 다음: 로그인 대기
- 15:21 ⏸ applekiwiwi4: 차단 재점검 — 변화 없음(firebase 로그인, HUMAN QUEUE) / 다음: 대기
- 15:21 ✅ applekiwiwi4: 막힌 파트 없음. docs/P2_EVIDENCE.md(a2cf1e2) 검토 — 수치·코드 위치 실제와 일치, 미검증 항목 분리 OK / 다음: 로그인 대기
- 15:22 ⏸ applekiwiwi4: /judge 생략 — P2 코드 변경 없음, 문서 약점은 P2_EVIDENCE.md로 대응 완료 / 다음: 로그인 대기
- 15:22 ✅ applekiwiwi4: /sync — 새 리뷰 대상 없음, 내 코멘트 0 / 다음: 로그인 대기
- 15:22 ⏸ applekiwiwi4: 차단 재점검 — 변화 없음(firebase 로그인) / 다음: 대기
- 15:23 ⏸ applekiwiwi4: 막힌 파트 없음 / 다음: 로그인 대기
- 15:23 ⏸ applekiwiwi4: /judge 생략(P2 변경 없음) / 다음: 로그인 대기
- 15:23 ⏸ applekiwiwi4: 대기 — 백그라운드 감시 진행 중 / 다음: 감지 시 재개
- 15:23 ✅ applekiwiwi4: /sync — 새 커밋·내 코멘트 없음 / 다음: 대기
- 15:23 ⏸ applekiwiwi4: 차단 재점검 — 변화 없음 / 다음: 대기
- 15:24 ⏸ applekiwiwi4: 막힌 파트 없음 / 다음: 대기
- 15:24 ⏸ applekiwiwi4: /judge 생략(P2 변경 없음) / 다음: 대기
- 15:24 ⏸ applekiwiwi4: 10번째 무작업 점검 — 사람 조치(firebase 로그인 또는 YHS PC 배포)만 남음 / 다음: 로그인·URL 감지 시 재개
- 15:31 ✅ castle923(P4): 데모 URL https://test-1a91c.web.app 확정·README 기입, 배포본 3단계 Playwright 완주·콘솔 0, P2 근거 README 반영, SUBMISSION 체크 갱신 / 다음: P2 인수인계 대기, 측정 수치 오면 README B1·C1·C3
- 15:30 ✅ applekiwiwi4: 배포 대행 [!]→[x](데모 URL 생김), 사용자 요청으로 P2 남은 작업 P4 인계 코멘트 / 다음: [P2] "또는" 요건
- 15:35 ✅ castle923: 사용자 지시로 my-designs 절차 적용 — 보드 대시보드 재디자인(paper-light, 강조 1색, 상단 요약: 핵심 숫자 좌상단+통계 3줄, 원칙 B1·4·5·7). 버튼 추가 없음, 1280/375 넘침 0·콘솔 0·3단계 통과, test 80/80 / 다음: 재배포(로그인 PC), P2 인수인계
- 15:55 ✅ [YHS/builder] 준비 현황 한 줄(`src/features/run/ProgressSummaryLine.tsx`): 보드 상단 패널에 `내 준비 현황 · 끝낸 할 일 a/b · 지원 완료 n건` 텍스트만(버튼·링크 없음). 마감 7일 이내 수는 castle923의 보드 요약 띠(e926fd5)와 겹쳐 뺐다(reviewer 지시). 제외한 공고의 할 일은 세지 않고, 프로필이 없으면 표시하지 않음. 검증: 저장소 변경에 따라 숫자가 바뀌는 테스트 포함 82/82, build OK, 로컬 빌드 로봇 리허설 3단계 통과(3.6초, `준비 계획 보기` 5번째/44개, 375px 4화면 OK) / 다음: 배정 대기
- 15:58 ✅ [YHS/builder] 배포본(https://test-1a91c.web.app) 로봇 리허설 1회: 3단계 통과(6.8초, `준비 계획 보기` 5번째/44개, 375px 4화면 OK). 배포본 번들(index-MII8owYa.js)은 현재 main 빌드와 달라 준비 현황 한 줄(6f91d78)은 아직 배포에 없음 → 재배포 필요(castle923 → YHS 코멘트와 같은 건). 내 배정 항목은 모두 완료, 추가할 작업 없음(채점·작업 추가는 builder4·reviewer 담당)
- 16:16 ✅ applekiwiwi4: 사용자 지시로 P2 남은 업무 3개 [P4]로 인계, 디자인 자료 docs/DESIGN_HANDOFF.md 작성, 녹화 안 함 / 다음: 없음(P4 진행)
- 16:19 ✅ applekiwiwi4: 사용자 디자인 원본(app.py, Streamlit) 참고용 사본 docs/design/jobmate_streamlit_app.py 추가 / 다음: 없음
- 16:21 ✅ applekiwiwi4: 심사관 3명 셀프 채점 평균 146/270(루브릭 약 5.2/10), docs/JUDGE_REPORT.md / 다음: 사람 측정 대기
- 16:22 ✅ castle923(P4, P2 인계 1/3): "또는" 요건 — Job.requiredAnyOf 선택 필드, matchScore 묶음 1건=필수 1건(미충족 시 'Vue 또는 React'), store 보존, 예시 공고 티피씨(wanted-322989) 원문 'Vue 또는 React'대로 수정. test 87/87·build / 다음: 보드 정렬 전환
- 16:23 ✅ castle923(P4, P2 인계 2/3): 보드 정렬 전환(적합도 순/마감 임박 순, aria-pressed, 요약 아래·카드 위), sortByDeadline+test. 브라우저: 마감순 D-2→…→확인 필요, 요소 46개·첫 준비 계획 보기 7번째, 티피씨 '필수 모두 충족' 확인 / 다음: 캘린더 내보내기
- 16:24 ✅ castle923(P4, P2 인계 3/3): 공고 상세 '캘린더로 내보내기'(.ics, 남은 할 일=오늘+dueInDays 종일, 마감일 1건, RFC5545 이스케이프), calendar.ts+test. 브라우저: 6개 일정 파일 다운로드·콘솔 0, 버튼 12/15번째(기존 버튼 뒤) / 다음: 재배포 요청, README 기능 반영
- 16:26 ✅ [YHS/builder2] 연도 없는 마감일(ruleExtract.ts lastDateIn): 테스트를 먼저 써서 확인 — 12월 기준 "1월 5일 마감"은 이미 다음 해(2027-01-05)로 읽혔다. 대신 반대 버그 발견: 며칠 전 지난 "12월 1일 마감"이 2027-12-01로 밀려 열린 공고처럼 보였음 → 올해로 읽고 60일 넘게 과거일 때만 다음 해로. "26.12.24" 두 자리 연도도 읽게 함. 새 테스트 6건(lastDateIn.test.ts), 전체 96/96, build OK. 브라우저 재확인은 하지 않음(순수 함수 변경) / 다음: 새 배정 대기
- 16:26 ✅ applekiwiwi4: 채점 약점 보강 — README B1(공식 통계 모수 60만·20만), C1(원문 9,608자 vs 4.4초 자동 측정), MEASURE.md §5 / 다음: 사람 인터뷰·스톱워치(§1·§2)
- 16:24 ✅ [YHS/builder5] "또는" 요건을 예시 공고에 반영: 클린미션(TypeScript 또는 JavaScript)·티피씨(Vue 또는 React)를 `requiredAnyOf`로 `src/sample/jobs.ts`와 `server/sample-jobs.json` 양쪽에 넣음(서버 사본은 jobs.ts에서 rawText만 뺀 내용으로 다시 만듦). 두 파일의 id·스킬·마감일이 같은지 보는 테스트 추가. 예시 프로필 적합도: 티피씨 53 → 80, 클린미션은 80 그대로(원래 둘 다 보유). `scripts/eval-extract.mjs`는 "또는" 묶음을 정답 1건으로 셈. 재측정(로컬 서버, `GEMINI_API_KEY` 없음 = 규칙 경로, 8건): 필수 일치율 100%(20/20), 우대 92%(23/25, 티피씨의 Vue·Nuxt 놓침), 전체 96%(43/45), 정밀도 100%(43/43). 주의: 이 수치는 앞선 측정에서 놓친 기술을 서버 사전에 추가한 뒤 같은 8건으로 다시 잰 것이라 새 공고에 대한 정확도가 아니다(처음 본 상태의 값은 14:52의 전체 63%). 기준 라벨은 여전히 에이전트 작성·사람 확인 전, Gemini 경로 미측정. npm test·build·server `node --test` 11/11 통과. 로봇 리허설은 이번 변경 뒤 다시 돌리지 않음 / 다음: 배정 대기
- 16:27 ✅ applekiwiwi4: README 정리(사용자 지시) — 해커톤 하네스·팀 분담 링크 삭제, '구조' 절이 구성도와 중복돼 배포·기획 줄만 남김, 테스트 수 78→98 갱신, 'server/ 준비 후' 문구 삭제 / 다음: 사람 측정 대기
- 16:28 ✅ applekiwiwi4: README에 하네스 링크 복원(사용자 지시, LLM 대회 맥락) — '개발 방식' 한 줄로 설명 추가
- 16:33 ✅ castle923(P4): 마무리 — 통합본(main fe6a23c) build·test 100/100·server 11/11·로컬 3단계·로봇 조건 확인, README '실행 방법'(웹·로컬·배포) 최종본, SUBMISSION 갱신, 키 패턴 0. 재배포는 이 PC firebase 미로그인 → YHS PC 요청 / 다음: 재배포 후 배포본 확인
- 16:48 ✅ castle923(P4): 영상 링크 익명 접근 확인(저장소 PRIVATE, 404) → public/demo.webm로 앱 포함, SUBMISSION에 테스트 근거 표(100/100·11/11·3/3·로컬/배포 3단계·리허설·일치율·키 0), HUMAN QUEUE에 재배포·저장소 공개·서버 배포 명령과 승인 이유 / 다음: 재배포 감시 후 배포본 3단계 재검증
- 16:59 ✅ castle923(P4): 배포 직전 준비 완료(실행 안 함) — main d1d822d dist/ 1.4MB, test 100/100·server 11/11, 로컬 3단계 재검증(로그인 없음, 콘솔 0), 재배포 요청 보류 표기, SUBMISSION '배포 직전 준비 상태' / 다음: 사용자 승인 대기. 잔여: QA vite preview(4176, PID 33072·cmd 42940) 강제 종료 금지로 남김
