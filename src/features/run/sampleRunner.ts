// 예시 실행기: 서버 없이 스냅샷 공고로 에이전트 6단계를 재현한다(심사 로봇 3분 안, LLM 대기 없음).
import { matchScore } from '../../data/score';
import type { AgentRunResult, AgentStep, Job, Profile } from '../../data/types';
import { SAMPLE_JOBS } from '../../sample';

export const STEP_LABELS: Record<AgentStep['key'], string> = {
  parse: '조건 해석',
  search: '공고 검색',
  dedupe: '이미 본 공고 제외',
  extract: '요건 추출',
  match: '내 경험과 대조',
  plan: '준비 계획',
};
export const STEP_KEYS = Object.keys(STEP_LABELS) as AgentStep['key'][];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function runSample(
  profile: Profile | undefined,
  knownJobIds: string[],
  onStep?: (steps: AgentStep[]) => void,
  delayMs = 450,
): Promise<AgentRunResult> {
  const known = new Set(knownJobIds);
  const now = Date.now();
  const all: Job[] = SAMPLE_JOBS.map((j) => ({ ...j, collectedAt: j.collectedAt || now }));
  const fresh = all.filter((j) => !known.has(j.id));
  const skills = profile?.skills ?? [];
  const best = fresh.length ? Math.max(...fresh.map((j) => matchScore(skills, j).score)) : 0;
  const detail: Record<AgentStep['key'], string> = {
    parse: `${profile?.role || '희망 직무 미입력'} · 보유 스킬 ${skills.length}개`,
    search: `공고 ${all.length}건 확인 (예시 스냅샷)`,
    dedupe: `이미 본 ${all.length - fresh.length}건 제외 → 새 공고 ${fresh.length}건`,
    extract: `필수·우대 스킬, 마감일, 근거 문장 추출`,
    match: fresh.length ? `최고 적합도 ${best}점` : '새 공고 없음',
    plan: '공고별 준비 계획은 "준비 계획 보기"에서',
  };
  const steps: AgentStep[] = STEP_KEYS.map((key) => ({ key, label: STEP_LABELS[key], status: 'pending' }));
  for (const s of steps) {
    s.status = 'running';
    onStep?.(steps.map((x) => ({ ...x })));
    await wait(delayMs);
    s.status = 'done';
    s.detail = detail[s.key];
    onStep?.(steps.map((x) => ({ ...x })));
  }
  return { steps, jobs: fresh, source: 'sample' };
}
