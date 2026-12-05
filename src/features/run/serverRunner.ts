// 서버 실행기: `/api/agent/run`을 부르고, 실패·시간 초과·잘못된 응답이면 예시 실행기로 넘어간다.
// 예시 프로필은 서버를 기다리지 않고 항상 스냅샷으로 바로 응답한다(PRD 대체 경로).
import type { AgentRunResult, AgentStep, Job, Profile } from '../../data/types';
import { initialSteps, sampleRunAgent, STEP_DEFS, type RunAgent } from './sampleRunner';

export const FALLBACK_NOTICE =
  '에이전트 서버에 연결하지 못해 예시 공고 스냅샷으로 대신 실행했습니다. 잠시 뒤 다시 실행하면 실제 검색을 시도합니다.';

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const STATUSES: AgentStep['status'][] = ['pending', 'running', 'done', 'failed'];

function cleanJob(v: unknown, now: number): Job | undefined {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id || typeof v.company !== 'string' || typeof v.title !== 'string') {
    return undefined;
  }
  return {
    ...(v as unknown as Job),
    requiredSkills: strArr(v.requiredSkills),
    preferredSkills: strArr(v.preferredSkills),
    collectedAt: typeof v.collectedAt === 'number' && Number.isFinite(v.collectedAt) ? v.collectedAt : now,
    origin: v.origin === 'sample' || v.origin === 'paste' ? v.origin : 'agent',
  };
}

/** 서버 응답을 계약(AgentRunResult)에 맞게 다듬는다. 모양이 다르면 undefined */
export function parseRunResponse(body: unknown, now: number = Date.now()): AgentRunResult | undefined {
  if (!isObj(body) || !Array.isArray(body.jobs)) return undefined;
  const jobs = body.jobs.map((j) => cleanJob(j, now)).filter((j): j is Job => j !== undefined);
  const fromServer = new Map<string, Record<string, unknown>>();
  if (Array.isArray(body.steps)) {
    for (const s of body.steps) if (isObj(s) && typeof s.key === 'string') fromServer.set(s.key, s);
  }
  // 서버가 단계를 일부만 보내도 화면에는 항상 6단계를 같은 순서로 보여 준다
  const steps: AgentStep[] = STEP_DEFS.map((d) => {
    const s = fromServer.get(d.key);
    const status = s && STATUSES.includes(s.status as AgentStep['status']) ? (s.status as AgentStep['status']) : 'done';
    const detail = s && typeof s.detail === 'string' && s.detail ? s.detail : undefined;
    return { key: d.key, label: d.label, status: status === 'pending' || status === 'running' ? 'done' : status, detail };
  });
  return { steps, jobs, source: body.source === 'gemini' ? 'gemini' : 'sample' };
}

export interface ServerRunnerOptions {
  endpoint?: string;
  /** 서버 타임아웃(40초)보다 조금 길게 기다린다 */
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  /** 서버 실패 시 대신 돌릴 실행기 */
  fallback?: RunAgent;
}

export function createServerRunner({
  endpoint = '/api/agent/run',
  timeoutMs = 45_000,
  fetchImpl,
  fallback = sampleRunAgent,
}: ServerRunnerOptions = {}): RunAgent {
  return async (profile, knownJobIds, onProgress) => {
    const waiting = initialSteps();
    waiting[0] = { ...waiting[0], status: 'done', detail: `${profile.role || '희망 직무 미입력'} · 보유 스킬 ${profile.skills.length}개` };
    waiting[1] = { ...waiting[1], status: 'running', detail: '조건에 맞는 공고를 찾는 중입니다. 최대 40초쯤 걸립니다.' };
    onProgress?.(waiting);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const doFetch = fetchImpl ?? fetch;
      const res = await doFetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, knownJobIds }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const parsed = parseRunResponse(await res.json());
      if (!parsed) throw new Error('bad response');
      // 서버가 걸러 주지 않았더라도 이미 본 공고는 새 공고로 세지 않는다
      const known = new Set(knownJobIds);
      return { ...parsed, jobs: parsed.jobs.filter((j) => !known.has(j.id)) };
    } catch {
      const result = await fallback(profile, knownJobIds, onProgress);
      return { ...result, notice: FALLBACK_NOTICE };
    } finally {
      clearTimeout(timer);
    }
  };
}

export interface DefaultRunnerOptions {
  /** 예시 프로필인지 판정. 예시 프로필이면 서버를 부르지 않는다 */
  isExample: (profile: Profile) => boolean;
  server?: RunAgent;
  sample?: RunAgent;
}

export function createDefaultRunner({ isExample, server = createServerRunner(), sample = sampleRunAgent }: DefaultRunnerOptions): RunAgent {
  return (profile, knownJobIds, onProgress) =>
    (isExample(profile) ? sample : server)(profile, knownJobIds, onProgress);
}
