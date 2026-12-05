// 규칙 기반 준비 계획 (LLM 없이 즉시). 서버/Gemini가 없거나 실패할 때도 데모 3단계가 끝까지 돈다.
import { dDay } from '../../data/score';
import type { Job, Match, Plan, Profile } from '../../data/types';

const MARK = '[보완 필요]';

/** 마감까지 남은 일수를 할 일 개수에 맞춰 나눠 각 할 일의 기한(오늘 기준 일수)을 정한다 */
function spread(n: number, daysLeft: number | undefined): (number | undefined)[] {
  if (daysLeft === undefined) return Array.from({ length: n }, (_, i) => (i + 1) * 2);
  const last = Math.max(daysLeft - 1, 0); // 제출은 마감 하루 전
  return Array.from({ length: n }, (_, i) => Math.max(0, Math.round(((i + 1) * last) / (n + 1))));
}

export function rulePlan(job: Job, match: Match, profile?: Profile, today: Date = new Date()): Plan {
  const left = dDay(job.deadline, today);
  const texts: string[] = [];
  for (const s of match.missingRequired.slice(0, 4)) texts.push(`필수 스킬 ${s}: 핵심 개념 정리 후 작은 예제로 증빙 자료 만들기`);
  for (const s of match.missingPreferred.slice(0, 2)) texts.push(`우대 스킬 ${s}: 공식 튜토리얼 1개 따라 하고 이력서 한 줄 추가`);
  if (match.matchedRequired.length) {
    texts.push(`이력서에서 ${match.matchedRequired.slice(0, 3).join(', ')} 경험을 공고 문구에 맞춰 위로 올리기`);
  }
  texts.push(`${job.company} 지원동기 초안의 ${MARK} 부분 채우기`);
  const due = spread(texts.length, left);
  const todos = texts.map((text, i) => ({ id: `t${i + 1}`, text, dueInDays: due[i], done: false }));
  todos.push({
    id: `t${todos.length + 1}`,
    text: job.deadline ? `지원서 제출 (마감 ${job.deadline})` : '지원서 제출 (마감일 확인 필요)',
    dueInDays: left === undefined ? undefined : Math.max(left - 1, 0),
    done: false,
  });
  return { jobId: job.id, todos, coverDraft: coverDraft(job, match, profile), source: 'rule' };
}

/** 이력에 없는 경험은 지어내지 않고 [보완 필요]로 남긴다 */
export function coverDraft(job: Job, match: Match, profile?: Profile): string {
  const role = profile?.role?.trim() || job.title;
  const have = match.matchedRequired.concat(match.matchedPreferred);
  const lines = [
    `${job.company}의 ${job.title} 포지션에 지원합니다.`,
    '',
    have.length
      ? `저는 ${have.slice(0, 4).join(', ')}을(를) 활용해 본 경험이 있으며, 이를 바탕으로 ${role}로서 바로 기여할 수 있습니다. ${MARK}: 이 스킬을 쓴 구체적 프로젝트와 성과(숫자)`
      : `${MARK}: 공고의 요구 역량과 연결되는 내 경험이 이력에 없습니다. 관련 경험을 적어 주세요.`,
  ];
  if (match.missingRequired.length) {
    lines.push('', `${match.missingRequired.join(', ')}은(는) 현재 학습 중이며, ${MARK}: 학습 계획이나 진행 상황`);
  }
  lines.push('', `${job.company}에 지원하는 이유는 ${MARK}: 회사·서비스에 관심을 가진 계기입니다.`);
  return lines.join('\n');
}
