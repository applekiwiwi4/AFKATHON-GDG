// 예시 실행기: 서버 없이 `src/sample/`의 공고 스냅샷으로 에이전트 6단계를 수행한다.
// 검색·추출은 스냅샷을 쓰고, 중복 제외와 적합도 대조는 브라우저에서 실제로 계산한다.
import { matchScore, normalizeSkills } from '../../data/score';
import type { AgentRunResult, AgentStep, Job, Profile } from '../../data/types';

/** 실행 결과. `notice`는 대체 경로로 실행했을 때 사용자에게 보여 줄 안내 문구 */
export type RunResult = AgentRunResult & { notice?: string };

export type RunAgent = (
  profile: Profile,
  knownJobIds: string[],
  onProgress?: (steps: AgentStep[]) => void,
) => Promise<RunResult>;

export const STEP_DEFS: { key: AgentStep['key']; label: string }[] = [
  { key: 'parse', label: '조건 해석' },
  { key: 'search', label: '공고 검색' },
  { key: 'dedupe', label: '이미 본 공고 제외' },
  { key: 'extract', label: '공고별 요건 추출' },
  { key: 'match', label: '내 경험과 대조' },
  { key: 'plan', label: '준비 계획' },
];

export const initialSteps = (): AgentStep[] => STEP_DEFS.map((d) => ({ ...d, status: 'pending' }));

const isJob = (v: unknown): v is Job => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.company === 'string' &&
    typeof o.title === 'string' &&
    Array.isArray(o.requiredSkills)
  );
};

const sampleModules = import.meta.glob<Record<string, unknown>>('../../sample/*.ts', { eager: true });

/** `src/sample/`의 export 중 Job 모양인 것을 모은다(export 이름에 묶이지 않음). */
export function loadSampleJobs(modules: Record<string, Record<string, unknown>> = sampleModules): Job[] {
  const byId = new Map<string, Job>();
  for (const mod of Object.values(modules)) {
    for (const value of Object.values(mod)) {
      const items = Array.isArray(value) ? value : [value];
      for (const item of items) {
        if (isJob(item) && !byId.has(item.id)) {
          byId.set(item.id, { ...item, preferredSkills: item.preferredSkills ?? [] });
        }
      }
    }
  }
  return [...byId.values()];
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export interface SampleRunnerOptions {
  /** 스냅샷 공고. 기본은 `src/sample/` */
  jobs?: Job[];
  /** 단계당 표시 시간(ms). 6단계 합이 5초를 넘지 않게 한다 */
  stepDelayMs?: number;
}

export function createSampleRunner({ jobs, stepDelayMs = 450 }: SampleRunnerOptions = {}): RunAgent {
  return async (profile, knownJobIds, onProgress) => {
    const steps = initialSteps();
    const emit = () => onProgress?.(steps.map((s) => ({ ...s })));
    const run = async (i: number, work: () => string) => {
      steps[i] = { ...steps[i], status: 'running' };
      emit();
      await wait(stepDelayMs);
      steps[i] = { ...steps[i], status: 'done', detail: work() };
      emit();
    };

    const skills = normalizeSkills(profile.skills);
    const snapshot = jobs ?? loadSampleJobs();
    const known = new Set(knownJobIds);
    let fresh: Job[] = [];

    await run(0, () => `${profile.role || '희망 직무 미입력'} · 보유 스킬 ${skills.length}개`);
    await run(1, () => `예시 공고 스냅샷 ${snapshot.length}건 (미리 수집한 실제 공고)`);
    await run(2, () => {
      fresh = snapshot.filter((j) => !known.has(j.id));
      return `이미 본 공고 ${snapshot.length - fresh.length}건 제외, 새 공고 ${fresh.length}건`;
    });
    await run(3, () => {
      const required = fresh.reduce((n, j) => n + j.requiredSkills.length, 0);
      const preferred = fresh.reduce((n, j) => n + j.preferredSkills.length, 0);
      return `필수 스킬 ${required}개, 우대 스킬 ${preferred}개`;
    });
    await run(4, () => {
      if (fresh.length === 0) return '대조할 새 공고 없음';
      const best = Math.max(...fresh.map((j) => matchScore(skills, j).score));
      return `적합도 계산 ${fresh.length}건, 최고 ${best}점`;
    });
    await run(5, () =>
      fresh.length === 0 ? '새 공고가 없어 만들 계획 없음' : '공고 카드의 준비 계획 보기에서 할 일과 초안 확인',
    );

    return { steps: steps.map((s) => ({ ...s })), jobs: fresh, source: 'sample' };
  };
}

export const sampleRunAgent: RunAgent = createSampleRunner();
