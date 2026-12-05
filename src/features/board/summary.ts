import { deadlineState, matchScore } from '../../data/score';
import type { Job } from '../../data/types';

export interface BoardSummary {
  top?: { job: Job; score: number; metRequired: number; totalRequired: number };
  count: number;
  soon: number;
  /** 추천 공고에서 가장 많이 부족한 필수 스킬과 그 공고 수 */
  gap?: { skill: string; jobs: number };
}

/** 보드 상단 요약: 화면에 보이는 추천 공고(ranked)에서만 계산한다. 지어낸 값 없음. */
export function summarize(ranked: Job[], skills: string[], today: Date = new Date()): BoardSummary {
  const counts = new Map<string, number>();
  let soon = 0;
  for (const job of ranked) {
    if (deadlineState(job.deadline, today) === 'soon') soon++;
    for (const s of matchScore(skills, job).missingRequired) counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  let gap: BoardSummary['gap'];
  for (const [skill, jobs] of counts) if (!gap || jobs > gap.jobs) gap = { skill, jobs };
  const first = ranked[0];
  const m = first && matchScore(skills, first);
  return {
    top: first && m && {
      job: first,
      score: m.score,
      metRequired: m.matchedRequired.length,
      totalRequired: m.matchedRequired.length + m.missingRequired.length,
    },
    count: ranked.length,
    soon,
    gap,
  };
}
