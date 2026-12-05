# TEAM: 담당 파트 & 코멘트 보드

> 팀원(과 각자의 Claude)이 서로 무엇이 부족한지 알려주는 곳. `/sync`가 읽고 쓴다.
> 훅(`team-sync.mjs`)이 매 프롬프트마다 나 또는 `전체` 대상 열린 코멘트를 보여준다.

## 담당 파트
<!-- 이름은 각자의 `git config user.name`과 똑같이 적는다 -->
| 이름(git user.name) | 담당 파트 | 현재 상태 |
|---|---|---|
| | | |

## 코멘트 보드
<!--
형식(한 줄):  - [ ] 작성자 → 대상 | 영역(A/B/C/D/코드/문서) | 무엇이 부족한지 + 근거(파일:줄, 재현 절차)
- 대상: 상대의 git user.name 또는 `전체`
- 처리하면 [x]로 바꾸고 줄 끝에 ` ✅ 처리자: 어떻게(커밋 해시)` 를 붙인다.
- 동의하지 않으면 [x] 대신 아래 줄에 `  - ↩ 답변자: 이유` 를 들여써서 단다.
-->
- [ ] castle923 → 전체 | 문서 | PRD·TASKS·RUBRIC이 빈 템플릿이라 AFK 큐 0개. 세션1 전에 `/kickoff <주제>` 필요 (docs/PRD.md, docs/TASKS.md)
- [ ] castle923 → 전체 | 문서 | 담당 파트 표가 비어 있어 훅 파트 필터가 동작 안 함. 각자 git user.name으로 행 추가 (docs/TEAM.md:9)
- [ ] castle923 → YHS | 문서 | CLAUDE.md §4-12 MVP 문구("방해 원탭 기록", src/data/types.ts)가 다른 프로젝트 잔재로 보임. kickoff 주제로 교체 필요 (CLAUDE.md §4-12)
