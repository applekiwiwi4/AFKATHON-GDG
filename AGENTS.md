# DevFest AFK 해커톤

## 운영과 검증

- [PRD](docs/PRD.md), [작업 큐](docs/TASKS.md), [진행 기록](docs/PROGRESS.md), [공식 루브릭](docs/RUBRIC.md)을 사용한다. [README](README.md)에 Codex 사용법과 검증 명령이 있다.
- KST 기준 AFK 구간은 14:30–15:10, 15:30–16:10, 16:30–16:40이다. 16:40부터 새 기능을 시작하지 않는다. 17:00부터 코드 프리즈, 18:00 제출 마감이다. 행사일과 정확한 구간은 Codex 시간표를 따른다.
- 심사 공식은 (A+B+C)×D다. A는 작동, B는 확장성, C는 생산성 개선, D는 주제 적합성이다. README에 각각의 검증 증거를 적는다. 공식 루브릭의 세부 기준이 있으면 우선한다.
- 데모 핵심 경로, 주제 적합성, 생산성 근거, 확장성, 다듬기 순으로 우선한다. 행사 크레딧 $5를 전제로 Gemini Flash와 정적 호스팅 또는 scale-to-zero를 검토한다.

## AFK

1. 사용자가 독립 메시지로 `$afk`를 호출하고 훅이 활성화를 확인한 세션에서만 작업한다. 항목을 시작하기 전 루트에서 `node .codex/afk/afk.mjs status`를 실행한다. 자유시간이면 진행 중인 작업을 안전한 지점에서 멈추고 PROGRESS 상단에 완료, 막힘, 다음 작업을 적는다.
2. TASKS에서 위쪽 미완료 항목부터 처리한다. 항목 맨 앞의 `[P1]`–`[P4]`는 파트 표시이고, 훅은 내 파트(TEAM.md 담당 표의 git user.name)와 표시 없는 항목만 넘긴다. 항목은 15분 이내의 검증 가능한 단위로 쓴다. 통과하면 `[x]`, 막히면 `[!]`와 사유를 적는다. 합리적인 기본값은 Decisions에, 검증 명령과 결과는 Log에 기록한다.
3. 로그인, 결제, 배포 및 권한이 필요한 작업은 HUMAN QUEUE에 넣는다. **git 커밋·푸시·PR·병합은 팀 합의로 승인됐으므로 직접 한다**(아래 "팀 동기화"). 비밀 값은 읽어 출력하거나 커밋하지 않고 `.env.example`만 준비한다.
4. `$verification-loop`로 검증하고 웹 데모는 `$browser-qa`를 활용한다. 작업이 끝나면 직접 띄운 테스트 서버와 브라우저를 정상 종료한다. 실행 중인 명령은 훅이 중단할 수 없으므로 적절한 제한 시간을 적용한다.

## 팀 동기화 (Claude Code·Codex 공통, 자세한 건 CLAUDE.md §4-9·10과 `.claude/skills/sync/SKILL.md`)

1. 항목을 시작하기 전에 `node .claude/hooks/team-sync.mjs --force`로 팀원 커밋을 받아오고, `docs/TEAM.md`에서 나(`git config user.name`) 또는 `전체` 대상 열린 코멘트를 확인한다. 열린 코멘트와 나에게 온 PR(`gh pr list`)을 TASKS보다 먼저 본다.
2. 항목 하나를 커밋할 때마다 `git pull --rebase origin main` → `git push origin HEAD:main`. 사람 승인을 기다리지 않는다. `--force` 푸시, 브랜치 삭제, `reset --hard`, `gh pr merge --admin`은 금지.
3. 20분마다 다른 사람의 커밋을 A/B/C/D 기준으로 리뷰해 부족한 파트를 `docs/TEAM.md`에 `- [ ] 내이름 → 대상|전체 | 영역 | 내용 (파일:줄)`으로 남기고 푸시한 뒤 `node .claude/hooks/team-sync.mjs --mark-reviewed`.
4. 충돌은 늦게 푸시한 쪽이 해결한다. 문서는 양쪽 줄을 모두 남기고, 코드는 두 의도를 모두 살린다. 5분 안에 못 풀면 `rebase --abort` → `team/<내이름>/<주제>` 브랜치 푸시 → `gh pr create`(충돌 파일·양쪽 의도·제안안) → TEAM.md에 담당자 대상 코멘트 → main에서 계속. 담당자가 결정하고, 10분간 응답이 없으면 PR 작성자가 데모를 깨지 않는 쪽으로 병합하고 Decisions에 남긴다.
5. 그래도 안 되는 것만 PROGRESS.md HUMAN QUEUE에 해결 제안서(문제/시도/제안 해결책·소요 시간/대안)로 올리고 우회해서 계속한다.
6. **심사 결과물(앱 코드 `package.json` build + README `데모 URL: https://...`)이 생길 때까지 멈추지 않는다.** 내 파트 TASKS가 비어도 `/sync`식 리뷰·코멘트 → 결과물을 막는 것 찾기 → 막힌 파트 돕기(브랜치+PR) → 셀프 채점 → 대기 시 `sleep 120` 후 `node .claude/hooks/team-sync.mjs --force`를 반복한다. 결과물 상태는 `node -e "import('./.claude/hooks/lib.mjs').then(m=>console.log(m.deliverable()))"`로 확인한다.
7. **스코프 동결**(CLAUDE.md §4-12): MVP(데모 경로 + 기록 + 통계 + 배포 URL) 밖의 새 기능은 만들지 않고 TASKS.md `## Backlog`에 `- 💡`로만 적는다. 공용 계약과 화면 구조는 바꾸지 않는다.
