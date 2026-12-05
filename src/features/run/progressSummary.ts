// 준비 현황 한 줄 요약(보드 상단 패널): 끝낸 할 일 수/전체, 지원 완료 수.
// 추천 공고 수·마감 임박 수·부족 스킬은 보드 요약 띠(src/features/board/summary.ts)가 보여 주므로 여기서는 다루지 않는다.
import { getPlan, getProfile, getStatus, listJobs } from '../../data/store';

export interface ProgressSummary {
  todosDone: number;
  todosTotal: number;
  applied: number;
}

/** 저장소에서 준비 현황을 읽는다. 프로필이 없으면 undefined(표시하지 않음). 제외한 공고의 할 일은 세지 않는다 */
export function readProgressSummary(): ProgressSummary | undefined {
  if (!getProfile()) return undefined;
  const summary: ProgressSummary = { todosDone: 0, todosTotal: 0, applied: 0 };
  for (const job of listJobs()) {
    const status = getStatus(job.id);
    if (status === 'applied') summary.applied += 1;
    if (status === 'excluded') continue;
    const todos = getPlan(job.id)?.todos ?? [];
    summary.todosTotal += todos.length;
    summary.todosDone += todos.filter((t) => t.done).length;
  }
  return summary;
}

export function progressSummaryText(s: ProgressSummary): string {
  const todos = s.todosTotal > 0 ? `끝낸 할 일 ${s.todosDone}/${s.todosTotal}` : '저장된 할 일 없음';
  return `내 준비 현황 · ${todos} · 지원 완료 ${s.applied}건`;
}
