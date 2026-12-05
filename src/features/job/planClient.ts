// /api/plan 호출. 서버가 없거나 느리거나 실패하면 규칙 기반 계획으로 대체한다(데모가 끊기지 않게).
import type { Job, Match, Plan, Profile } from '../../data/types';
import { rulePlan } from './rulePlan';

const TIMEOUT_MS = 15_000;

function isPlan(v: unknown, jobId: string): v is Plan {
  if (typeof v !== 'object' || v === null) return false;
  const p = v as Plan;
  return Array.isArray(p.todos) && p.todos.length > 0 && typeof p.coverDraft === 'string' && (p.jobId === jobId || p.jobId === undefined);
}

export interface PlanResult {
  plan: Plan;
  /** 서버 계획을 못 받아 규칙 계획으로 대체했으면 그 이유 */
  fallbackReason?: string;
}

export async function requestPlan(profile: Profile | undefined, job: Job, match: Match): Promise<PlanResult> {
  const fallback = (reason: string): PlanResult => ({ plan: rulePlan(job, match, profile), fallbackReason: reason });
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const timer = setTimeout(() => ctrl?.abort(), TIMEOUT_MS);
  try {
    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profile, job }),
      signal: ctrl?.signal,
    });
    if (!res.ok) return fallback(`서버 응답 ${res.status}`);
    const data: unknown = await res.json();
    if (!isPlan(data, job.id)) return fallback('서버 응답 형식 오류');
    const todos = data.todos
      .filter((t) => t && typeof t.text === 'string' && t.text.trim())
      .map((t, i) => ({ id: typeof t.id === 'string' && t.id ? t.id : `s${i + 1}`, text: t.text, dueInDays: typeof t.dueInDays === 'number' ? t.dueInDays : undefined, done: false }));
    if (!todos.length) return fallback('서버 계획이 비어 있음');
    return { plan: { jobId: job.id, todos, coverDraft: data.coverDraft, source: data.source === 'gemini' ? 'gemini' : 'rule' } };
  } catch (e) {
    return fallback((e as Error)?.name === 'AbortError' ? '서버 응답 시간 초과' : '서버에 연결할 수 없음');
  } finally {
    clearTimeout(timer);
  }
}
