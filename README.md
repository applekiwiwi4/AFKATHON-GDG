# JobMate: 취업 준비 에이전트

희망 조건과 내 경험을 한 번 적어 두면, 에이전트가 공고를 찾아 내 경험과 대조하고 공고별 준비 계획까지 만들어 주는 웹앱.
대상은 신입·주니어 취업 준비생. 공고마다 요구 역량을 읽고 내 경험과 하나씩 비교하는 반복 작업을 줄인다.
설치·가입·본인 API 키 없이 URL만 열면 쓴다.

데모 URL: https://test-1a91c.web.app

공개 데모는 정적 배포이며, 예시 프로필 경로는 공고 스냅샷과 규칙 기반 계획으로 동작합니다. 공개 서버 API와 Gemini 실키 호출은 검증 대기 중입니다.

## 핵심 플로우 3단계 (심사 로봇용)
1. 첫 화면의 `예시 프로필로 체험하기` 버튼을 누른다 → 프로필이 채워진 보드가 열린다
2. `에이전트 실행` 버튼을 누른다 → 단계 로그가 흐른 뒤 공고 카드가 우선순위순으로 나온다
3. 첫 번째 공고 카드의 `준비 계획 보기` 버튼을 누른다 → 적합도, 부족한 필수 스킬, 할 일 체크리스트, 지원동기 초안이 나온다

## 심사 기준별 근거
> 구현·검증된 기능만 적는다. 숫자는 측정 방법을 함께 적고, 측정 전에는 "추정"으로 표시한다. 기준: [docs/RUBRIC.md](docs/RUBRIC.md)

| 기준 | 근거 | 상태 |
|---|---|---|
| 주제 적합성 | 취업 준비(공고 탐색·요건 대조·준비 계획)의 수고를 줄이는 것이 제품의 핵심 목적 | — |
| A 작동 | 공개 배포본 로봇 리허설 3/3(3.4–3.6초), 콘솔 오류·실패 요청 0건. 보드 요소 44개 중 첫 `준비 계획 보기`는 5번째(로봇 한도 60개), 375px 네 화면 가로 넘침 0. `npm test` 78/78 | 배포본 확인 |
| B1 보편성 | 대상: 신입·주니어 취업 준비생. 모수: 2026년 5월 청년층(15–29세) 취업시험 준비자 **60만 명**, 이 중 일반기업체 준비 34.0% ≈ **20만 명** (국가데이터처 경제활동인구조사 청년층 부가조사, 2026-07-23 발표, [뉴시스](https://www.newsis.com/view/NISX20260723_0003720080)). 당일 인터뷰(공고 확인 빈도) → [docs/MEASURE.md](docs/MEASURE.md) | 모수 공식 통계, 인터뷰 측정 전 |
| B2 진입 장벽 | 버튼 3번(`예시 프로필로 체험하기` → `에이전트 실행` → `준비 계획 보기`)으로 준비 계획 도달 | 배포본 확인 |
| B3 환경 독립성 | 가입·설치·본인 API 키 없음. 저장은 브라우저 localStorage, 키는 서버 환경변수에만 | 배포본 확인 |
| B4 도달·확산 | 첫 사용자: 대학 취업 준비 커뮤니티·GDG Campus 챕터 (집단·인원·시점은 [docs/MEASURE.md](docs/MEASURE.md) §4에서 확정). 확산: 로그인 없이 URL 하나로 끝나므로 스터디원에게 링크로 공유 | 계획 |
| C1 측정 | **자동 측정(사람 측정 아님):** 예시 공고 8건의 원문은 **9,608자**(1건 평균 1,201자)다. 손으로 하면 이걸 다 읽고 필수 스킬 20개·우대 스킬 25개를 내 이력과 하나씩 대조해야 한다. JobMate는 버튼 3번, **4.4초**(배포본, Edge, 16:17)에 적합도 순 카드와 부족 필수 스킬·할 일을 보여 준다. 사람 스톱워치 비교(3명 이상) → [docs/MEASURE.md](docs/MEASURE.md) | 자동 측정 완료, 사람 측정 전 |
| C2 대체재 | 채용 사이트 알림: 키워드 매칭만, 내 경험과 대조 없음 / 범용 AI 챗봇: 매번 공고·이력 붙여넣기, 본 공고·지원 상태를 기억 못 함 → JobMate는 프로필 1회 입력, 본 공고 제외, 지원 상태 버튼 | — |
| C3 1인당 임팩트 | 주 확인 횟수 × 1회 공고 수 × 1건당 절감 시간 (숫자는 MEASURE.md에서) | 측정 전 |
| C4 신뢰성 | 공고 상세에 원문 근거 문장·출처 링크, 적합도 계산식 표시, 이력에 없는 경험은 초안에 `[보완 필요]`, 초안 직접 수정. 공고 요건 규칙 추출 일치율: 예시 공고 8건 필수 22/22·우대 23/25, 전체 45/47(96%) (`node scripts/eval-extract.mjs`, 정답 라벨은 에이전트가 원문에서 작성·사람 검수 전). 기술 요건 없는 공고는 '판단 불가', 저장 데이터 손상 시 복구. 상세: [docs/P2_EVIDENCE.md](docs/P2_EVIDENCE.md) | 배포본 확인 |

## 실행
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 적합도·저장소 단위 테스트
npm run build      # dist/
npm run server     # API 서버(:8080, server/ 준비 후). 서버가 없어도 3단계는 예시 스냅샷·규칙 기반으로 동작
```

## 시스템 구성도
실선은 공개 데모(정적 배포)에서 지금 동작하는 경로, 점선은 코드는 있으나 서버·키가 배포되지 않아 공개 데모에서는 동작하지 않는 경로다.

```mermaid
flowchart LR
  U["사용자 · 심사 로봇<br/>브라우저"]
  subgraph FH["Firebase Hosting · test-1a91c.web.app"]
    SPA["React + Vite SPA<br/>해시 라우터 #/ #/profile #/board #/job/:id"]
  end
  subgraph BR["브라우저 안에서 실행"]
    HOME["첫 화면 · 프로필<br/>공고 붙여넣기"]
    RUN["에이전트 실행 패널<br/>6단계 로그 · 재방문 자동 실행"]
    BOARD["공고 보드<br/>적합도 · D-day · 지원 상태"]
    JOB["공고 상세<br/>대조표 · 할 일 · 지원동기 초안 · 원문 근거"]
    RULE["규칙 엔진<br/>적합도 계산 · 규칙 기반 계획 · 규칙 요건 추출"]
    SAMPLE[("예시 공고 스냅샷 8건<br/>src/sample")]
    LS[("localStorage<br/>jobmate:v1")]
  end
  subgraph CR["Cloud Run · jobmate-api (미배포)"]
    API["Node 서버<br/>/api/agent/run · /api/analyze · /api/plan · /healthz"]
    SNAP[("서버 스냅샷<br/>server/sample-jobs.json")]
  end
  GEM["Gemini Flash<br/>+ Google 검색 그라운딩"]

  U --> SPA --> HOME --> RUN --> BOARD --> JOB
  RUN --> SAMPLE
  BOARD --> RULE
  JOB --> RULE
  HOME --> RULE
  HOME --> LS
  RUN --> LS
  BOARD --> LS
  JOB --> LS
  RUN -. "/api/agent/run" .-> API
  HOME -. "/api/analyze" .-> API
  JOB -. "/api/plan" .-> API
  API -.-> GEM
  API -.-> SNAP
```

- 공개 데모: `에이전트 실행`은 예시 공고 스냅샷을 읽고, 적합도·준비 계획·요건 추출은 브라우저의 규칙 엔진이 계산한다. 서버 호출이 실패하면 같은 화면에서 규칙 경로로 대체한다
- 서버 경로: `firebase.json`이 `/api/**`를 Cloud Run `jobmate-api`로 넘기도록 설정돼 있다. 서버는 키가 있으면 Gemini(검색 그라운딩 포함)를 쓰고, 없거나 실패하면 서버 스냅샷·규칙으로 대체한다. 키 없는 경로만 로컬에서 확인했고 Gemini 실키 호출은 미검증이다
- 데이터: 프로필·공고·지원 상태·계획은 모두 브라우저 localStorage에만 저장한다(계정·DB 없음)

## 구조
- 프런트: React + Vite + TypeScript, 해시 라우터, 저장은 브라우저 localStorage. 배포 데모의 예시 경로는 출처 링크가 있는 실제 공고 스냅샷으로 동작
- 서버: Node(Cloud Run) + Gemini Flash. 키는 서버 환경변수에만 둔다
- 배포: Firebase Hosting(`dist/`) + `/api/**` → Cloud Run (`npm run deploy`). 서버 배포 전에는 `npm run deploy:web:static`(정적만)
- 기획: [docs/PRD.md](docs/PRD.md), 팀 분담: [docs/TEAM.md](docs/TEAM.md), 해커톤 하네스: [docs/HARNESS.md](docs/HARNESS.md)
