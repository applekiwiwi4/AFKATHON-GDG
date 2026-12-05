# Hackathon-AFK-GDG

2026 DevFest **AFK (Away From Keyboard)** 해커톤용 Codex·Claude Code 하네스.
세션 시간(40분×3)에는 사람이 키보드를 쓸 수 없으므로, 에이전트가 승인된 작업 큐를 처리하도록 구성했다.

## Codex에서 시작하기

1. 저장소 루트에서 Codex를 연다. Windows PowerShell에서 npm의 `codex.ps1` 실행이 차단되면 `codex.cmd`를 사용한다. Node.js 18 이상이 필요하다.
2. 프로젝트를 신뢰한 뒤 CLI의 `/hooks` 또는 Codex 앱 설정의 Hooks에서 이 저장소 훅을 검토하고 활성화한다. 새 세션에서 `/skills` 또는 `$` 선택기로 프로젝트 스킬을 확인한다.
3. `$kickoff 주제 | 아이디어`로 PRD와 작업 큐를 준비한다. 행사일과 KST 구간은 [Codex 시간표](../.codex/afk/schedule.json)에서 확인한다.
4. 시작 2분 전부터 같은 세션에서 `$afk`를 독립 메시지로 보내고 활성화 메시지를 확인한다. 상태는 `$afk status`와 `node .codex/afk/afk.mjs status`로 볼 수 있다. 수동 종료는 시작한 세션에서 `$afk off`를 보낸다. 행사일 외 연습은 `$afk practice`로 시작하며 최대 40분이다.
5. 자유시간에는 [PROGRESS](PROGRESS.md)의 사람 조치와 `$judge` 결과를 검토한다. 17:00부터 `$submit`으로 제출물을 정리한다.

- [AGENTS.md](../AGENTS.md)는 프로젝트 운영 규칙이고, `.agents/skills/`에는 스킬 10개가 있다. `.codex/agents/`에는 심사 역할 3개와 `demo-qa`가 있다.
- [Codex 훅](../.codex/hooks.json)은 KST 시간과 큐를 알려주고, 활성 세션에서만 다음 턴을 요청한다. 실행 중인 명령은 시간 경계에서 자동 종료되지 않는다. 사용 중인 Codex 권한 및 승인 설정을 따른다.
- 훅 자체 테스트는 `node --test .codex/afk/afk.test.mjs`로 실행한다. 테스트 데이터와 실제 작업 큐는 서로 분리된다.

## Claude Code 당일 흐름
| 시간 | 할 일 |
|---|---|
| 행사 전 | `.claude/afk/config.json`의 `eventDate`를 행사일(`YYYY-MM-DD`)로 설정. `gcloud auth login`, GCP 크레딧·프로젝트 연결, Gemini API 키를 `.env`에 |
| 13:00–14:30 | `/kickoff <주제> \| <아이디어>` → PRD·TASKS 확정, 스캐폴딩, 의존성 설치 |
| 13:58 | `/afk` 실행 후 손 떼기 |
| xx:40–xx:00 (자유 20분) | `docs/PROGRESS.md`의 "사람이 볼 것"과 HUMAN QUEUE 처리, `/judge`, 다음 세션 직전에 `/afk` |
| 17:30 | `/afk off` → `/submit` |
| 18:00 | **제출 마감** (결과물과 소개 영상) |

## 구성
- `CLAUDE.md`: 행사 규칙, 심사 공식 `(A+B+C)×D`, AFK 운영 규칙
- `.claude/settings.json`: AFK 중 프롬프트가 뜨지 않게 하는 allow 목록, 위험 명령 deny, 훅 연결
- `.claude/hooks/`
  - `afk-clock.mjs`: 매 프롬프트마다 현재 단계(KICKOFF/AFK/FREE/SUBMIT)와 마감까지 남은 시간을 주입
  - `afk-continue.mjs`: Stop 훅. AFK ON이고 `docs/TASKS.md`에 `- [ ]`가 남아 있으면 멈추지 않고 다음 작업을 넘긴다. 같은 작업이 4회 반복되면 `[!]`로 건너뛰게 하고, 자동 계속은 60회까지, 행사일 18:00 이후에는 멈춘다
  - `afk-toggle.mjs`: `on|off|status`
- `.claude/agents/`: `judge-founder`·`judge-engineer`·`judge-investor`(AI 심사관 모의), `demo-qa`(데모 경로 검증)
- `.claude/skills/`: `/kickoff`, `/afk`, `/judge`, `/submit`
  - ECC(Everything Claude Code, MIT)에서 가져온 스킬: `product-lens`, `market-research`, `search-first`, `verification-loop`, `browser-qa`, `ui-demo`. 출처는 `_ecc/SOURCE.md`, 해커톤용 조정은 `CLAUDE.md` §7
- `docs/`: PRD, TASKS(작업 큐), PROGRESS(로그·HUMAN QUEUE), RUBRIC(공식 루브릭 붙여넣기)

## 테스트
```bash
AFK_NOW=14:40 node .claude/hooks/afk-clock.mjs < /dev/null   # 시각을 가정해 단계 확인
node .claude/hooks/afk-toggle.mjs status
```
