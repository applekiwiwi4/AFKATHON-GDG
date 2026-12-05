# P2 근거 초안 (데이터·적합도·보드·공고 상세)

> README에 옮겨 붙일 P2 파트 근거다(P4 castle923 대상). 모든 항목은 코드 위치나 측정 방법을 적었다. 새로 측정하지 않은 값은 "추정"으로 표시한다.
> 작성: applekiwiwi4(P2), 2026-12-05 15:22. 값은 아래 각 출처의 기록 시점 기준이다.

## A. 의도대로 작동 — 검증 수치

| 항목 | 값 | 측정 방법·출처 |
|---|---|---|
| 단위 테스트 | 78/78 통과 | `npm test`(vitest), 15:14 main에서 실행 |
| 데모 3단계 E2E (로컬) | 3.48초 완주, 콘솔 에러 0 | `예시 프로필로 체험하기` → `에이전트 실행` → `준비 계획 보기`, Edge + playwright-core, main 통합본, 14:49 (docs/PROGRESS.md) |
| 심사 로봇 한도 | 보드 인터랙티브 요소 39개, 첫 `준비 계획 보기`는 5번째 | 로봇이 읽는 앞 60개 한도 안. 예시 실행 직후 보드에서 `button`/`a` 개수를 셈 |
| 모바일 375px | 가로 넘침 0 | 보드·상세 스크린샷 `docs/demo/p2-board-375.png`, `docs/demo/p2-job-375.png` |

## 판정 규칙 (코드 그대로)

- **적합도 = 필수 충족률 × 80 + 우대 충족률 × 20** — `src/data/score.ts` `matchScore`. 필수가 없으면 우대만 ×100으로 계산한다.
- **보유 기술 섹션만 읽기** — 이력에 "보유 기술 / 기술 스택 / Skills" 섹션이 있으면 그 목록만 스킬로 인정한다. 본문 전체를 훑으면 적합도가 부풀려지기 때문이다. `src/data/score.ts` `skillsFromResume`
- **추천에서 제외** — 지원 완료(`applied`)·제외(`excluded`) 상태, 마감이 지난 공고. `src/data/score.ts` `rankJobs`
- **정렬** — 적합도 내림차순, 같으면 마감 임박순. 기술 요건이 없는 공고는 맨 뒤.

## C4. 신뢰성 장치 (화면에서 바로 확인 가능)

| 장치 | 화면에서 보이는 것 | 코드 |
|---|---|---|
| 원문 근거 문장·출처 링크 | 필수·우대·마감별 원문 인용과 `출처: <도메인>` 링크 | `src/features/job/JobDetailPage.tsx` |
| 지어내지 않는 지원동기 초안 | 이력에 없는 경험은 `[보완 필요]`로 남김 | `src/features/job/rulePlan.ts` |
| 판단 불가 표시 | 기술 요건이 없는 공고는 적합도 대신 '판단 불가'와 원문 확인 안내 | `src/data/score.ts` `hasSkillRequirements`, `JobDetailPage.tsx` |
| 계산식 공개 | "적합도 = 필수 충족률×80 + 우대 충족률×20. 내 스킬: …" 문구 | `JobDetailPage.tsx` |
| 사람이 최종 수정 | 지원동기 초안 textarea 수정·저장, 할 일 체크 상태 저장(새로고침 후 유지) | `JobDetailPage.tsx`, `src/data/store.ts` |
| 실패해도 계속 동작 | `AI로 계획 다시 만들기`가 실패하면 규칙 기반 계획으로 대체하고 사유를 화면에 안내 | `JobDetailPage.tsx`, `src/features/job/planClient.ts` |
| 데이터 손상 방어 | localStorage `jobmate:v1`이 깨져도 빈 상태로 복구, 형식이 틀린 항목만 버림 | `src/data/store.ts`, `src/data/store.test.ts` |

## 미검증·추정

- 배포본(공개 URL) E2E: 미검증. 배포 후 P2(afkathon-gdg-0e)가 재측정 예정.
- 실제 Gemini 키로 만든 계획 품질: 미검증(키 없음, HUMAN QUEUE). 위 수치는 모두 규칙 기반·예시 스냅샷 경로 기준이다.
