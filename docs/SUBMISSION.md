# 제출물 (공개 데모 검증 완료, 제출 전)

## 제출 폼에 넣을 값
- 저장소: https://github.com/applekiwiwi4/AFKATHON-GDG
- 서비스 URL: https://test-1a91c.web.app
- 테스트 계정: 없음 (로그인 없이 사용)
- 소개 영상: [55.6초 자막본](demo/demo.webm). 공개 링크 예정: https://test-1a91c.web.app/demo.webm (재배포 후 활성, 16:47 기준 미배포)

## 심사 로봇용 핵심 플로우 3단계 (그대로 붙여넣기)
1. 첫 화면의 `예시 프로필로 체험하기` 버튼을 누른다 → 프로필이 채워진 보드가 열린다
2. `에이전트 실행` 버튼을 누른다 → 단계 로그가 흐른 뒤 공고 카드가 우선순위순으로 나온다
3. 첫 번째 공고 카드의 `준비 계획 보기` 버튼을 누른다 → 적합도, 부족한 필수 스킬, 할 일 체크리스트, 지원동기 초안이 나온다

## 체크리스트
- [x] 데모 경로 3단계 로컬 PASS, 콘솔 에러 0 (14:46, PROGRESS Log)
- [x] 로봇 리허설 3/3 (P1 builder4, 071a19e)
- [x] 배포 URL에서 새 Edge 컨텍스트로 3단계 리허설 3/3 (3.5초 / 3.6초 / 3.4초, 콘솔 오류·실패 요청 0건)
- [ ] README A/B/C 근거 수치 (docs/MEASURE.md 인터뷰·측정 대기)
- [x] 375px 배포본의 홈·프로필·보드·공고 상세에서 가로 넘침 0건
- [x] 공개 데모 3단계 영상 녹화·재생 검증 (`docs/demo/demo.webm`, 1280×720, 한국어 자막·커서)
- [ ] 소개 영상 외부 공개 링크 — 16:46 익명 접근 확인: 저장소·blob·raw 링크 모두 404(저장소 PRIVATE). 대안으로 `public/demo.webm`을 앱에 포함(main 반영) → 재배포되면 https://test-1a91c.web.app/demo.webm 로 접근 가능
- [x] 로컬 Git 이력의 `.env` 계열은 `.env.example`만 확인. Google/Gemini 키 패턴과 일치한 커밋 없음(값 출력 없이 검색).
- [x] 최종 통합본 검증 (16:35, main fe6a23c): `npm run build`, `npm test` 100/100, `node --test server/*.test.mjs` 11/11, 로컬 미리보기 3단계 완주·콘솔 0, 보드 요소 46개·첫 `준비 계획 보기` 7번째·placeholder 누락 0·가로 넘침 0. 키 패턴 커밋 0
- [ ] 최종 통합본 재배포 — **사용자 승인 대기**(17:00 정정: 에이전트는 실행하지 않음). 준비물은 아래 '배포 직전 준비 상태'
- [x] 최종 커밋·push
- [ ] 제출 폼 입력 (사람)

## 하네스 검증 근거

- A: 공개본 검증 시점의 `npm run build`, `npm test`(78/78), `node --test server/*.test.mjs`(11/11), `node --test .codex/afk/afk.test.mjs`(3/3), `node scripts/robot-rehearsal.mjs --url https://test-1a91c.web.app/ --runs 3 --step-timeout 12`(3/3). 당시 공개 HTML과 로컬 빌드의 JS·CSS 파일명이 일치했다. 이후 보드 개선 소스의 `npm test` 80/80, 공개 반영은 대기 중이다.
- B/D: 가입·설치 없이 공개 URL에서 취업 준비 예시 경로를 시작할 수 있다. 당일 인터뷰와 첫 사용자 집단의 규모·실행 시점은 [측정 기록](MEASURE.md)에 입력 대기 중이다.
- C: 상세의 원문 근거·계산식과 초안 수정 기능은 [P2 검증 근거](P2_EVIDENCE.md)에 정리했다. 같은 공고를 사용한 전후 실측이 들어오면 절감 시간을 계산한다.
- 공개 데모는 스냅샷과 규칙 기반으로 동작한다. `/api/healthz`는 정적 HTML을 반환한다. 행사 키를 사용한 Gemini 공고 분석과 준비 계획 생성은 로컬에서 HTTP 200으로 확인했다. 공개 서버 API와 실시간 공고 검색은 검증 대기 중이다.

## 제출 근거: 통과한 테스트 (2026-12-05 16:47, main 2d08db2 기준)

| 검증 | 명령 | 결과 |
|---|---|---|
| 프런트 단위 테스트 | `npm test` | 16파일 100/100 통과 |
| 서버 테스트 | `node --test server/*.test.mjs` | 11/11 통과 |
| 하네스 테스트 | `node --test .codex/afk/afk.test.mjs` | 3/3 통과 |
| 빌드 | `npm run build` | 통과 (`dist/`) |
| 통합본 로컬 3단계 | Playwright, `vite preview`, 새 localStorage | 완주, 콘솔 오류 0, 보드 인터랙티브 46개·`에이전트 실행` 1번째·첫 `준비 계획 보기` 7번째, placeholder 누락 0, 가로 넘침 0 (16:33) |
| 공개 배포본 3단계 | Playwright (castle923) | 완주, 콘솔 오류 0 (15:29, 16:26 배포본은 15:26 빌드 기준) |
| 공개 배포본 로봇 리허설 | `node scripts/robot-rehearsal.mjs --url https://test-1a91c.web.app/ --runs 3` | 3/3 (3.5·3.6·3.4초), 실패 요청 0 (15:31) |
| 요건 추출 일치율 | `node scripts/eval-extract.mjs` | 로컬 규칙 추출 예시 8건 전체 43/45(96%), 필수 20/20·우대 23/25. ‘또는’ 묶음은 1건으로 집계. 사전 보완에 사용한 표본 포함, 정답 라벨은 에이전트 작성·사람 검수 전 |
| 비밀정보 | `git log -p --all`에서 키 패턴 검색 | 0건 |

주의: 공개 배포본(16:26 빌드)에는 정렬 전환·"또는" 요건·캘린더 내보내기·대시보드 타일(9198a08)이 아직 없다. 재배포 후 배포본 3단계를 다시 검증한다.

## 배포 직전 준비 상태 (17:00, main d1d822d, 실행하지 않음)

| 항목 | 상태 |
|---|---|
| 산출물 | `npm run build` → `dist/` 1.4MB: `index.html`, `assets/index-BuqAmYGH.js`, `assets/index-BKaG-gLT.css`, `demo.webm`(소개 영상 55.6초) |
| 테스트 | `npm test` 100/100, `node --test server/*.test.mjs` 11/11 |
| 로컬 3단계 (예시 데이터, 새 localStorage, 로그인 없음) | `예시 프로필로 체험하기` → `에이전트 실행`(카드 8건) → `준비 계획 보기`(#/job/wanted-401555: 대조표·할 일·초안·캘린더 내보내기) 완주, 콘솔 오류 0, 요소 46개 중 실행 1번째·첫 준비 계획 보기 7번째, 가로 넘침 0, `/demo.webm` 200 video/webm |
| 배포 명령(승인 후, firebase 로그인 PC) | `npm run deploy:web:static` (사이트 test-1a91c, `firebase.static.json`) |
| 배포 후 확인 | 로그인 없이 새 창에서 위 3단계, `https://test-1a91c.web.app/demo.webm` 재생 |
| 남은 승인 | ① 재배포 실행 ② 저장소 공개 여부(현재 PRIVATE, 익명 404) ③ (선택, 보류) 서버 API 배포 |
| 현재 공개본 | 16:26 빌드: 3단계는 통과 상태(15:29·15:31 검증). 정렬·"또는"·캘린더·대시보드 타일·영상 링크는 미포함 |
