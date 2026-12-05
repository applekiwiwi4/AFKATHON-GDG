// localStorage `jobmate:v1` 저장소 (P2). 손상·누락 데이터는 버리고 계속 동작한다.
import type { AppStatus, Job, Plan, Profile } from './types';

export const STORAGE_KEY = 'jobmate:v1';

interface State {
  profile?: Profile;
  jobs: Job[];
  statuses: Record<string, AppStatus>;
  plans: Record<string, Plan>;
  lastRun?: number;
}

const STATUSES: AppStatus[] = ['none', 'interested', 'planned', 'applied', 'excluded'];
const ORIGINS: Job['origin'][] = ['sample', 'agent', 'paste'];

// localStorage가 없거나(SSR·테스트) 막혀 있으면(사파리 사생활 모드 등) 메모리에 저장한다.
let memory: string | null = null;

function storage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined {
  try {
    const ls = (globalThis as { localStorage?: Storage }).localStorage;
    return ls ?? undefined;
  } catch {
    return undefined;
  }
}

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter(isStr) : []);
const optStr = (v: unknown): string | undefined => (isStr(v) && v !== '' ? v : undefined);

function cleanProfile(v: unknown): Profile | undefined {
  if (!isObj(v)) return undefined;
  return {
    role: isStr(v.role) ? v.role : '',
    conditions: isStr(v.conditions) ? v.conditions : '',
    resumeText: isStr(v.resumeText) ? v.resumeText : '',
    skills: strArr(v.skills),
  };
}

function cleanJob(v: unknown): Job | undefined {
  if (!isObj(v) || !isStr(v.id) || v.id === '' || !isStr(v.company) || !isStr(v.title)) return undefined;
  const evidence = Array.isArray(v.evidence)
    ? v.evidence
        .filter(isObj)
        .filter(
          (e) => (e.field === 'required' || e.field === 'preferred' || e.field === 'deadline') && isStr(e.quote),
        )
        .map((e) => ({ field: e.field as 'required' | 'preferred' | 'deadline', quote: e.quote as string }))
    : undefined;
  const deadline = optStr(v.deadline);
  return {
    id: v.id,
    company: v.company,
    title: v.title,
    location: optStr(v.location),
    employmentType: optStr(v.employmentType),
    experience: optStr(v.experience),
    deadline: deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : undefined,
    requiredSkills: strArr(v.requiredSkills),
    requiredAnyOf: Array.isArray(v.requiredAnyOf) ? v.requiredAnyOf.map(strArr).filter((g) => g.length > 0) : undefined,
    preferredSkills: strArr(v.preferredSkills),
    sourceUrl: optStr(v.sourceUrl),
    evidence,
    rawText: optStr(v.rawText),
    collectedAt: typeof v.collectedAt === 'number' && Number.isFinite(v.collectedAt) ? v.collectedAt : Date.now(),
    origin: ORIGINS.includes(v.origin as Job['origin']) ? (v.origin as Job['origin']) : 'paste',
  };
}

function cleanPlan(v: unknown): Plan | undefined {
  if (!isObj(v) || !isStr(v.jobId) || !Array.isArray(v.todos)) return undefined;
  const todos = v.todos
    .filter(isObj)
    .filter((t) => isStr(t.id) && isStr(t.text))
    .map((t) => ({
      id: t.id as string,
      text: t.text as string,
      dueInDays: typeof t.dueInDays === 'number' && Number.isFinite(t.dueInDays) ? t.dueInDays : undefined,
      done: t.done === true,
    }));
  return {
    jobId: v.jobId,
    todos,
    coverDraft: isStr(v.coverDraft) ? v.coverDraft : '',
    source: v.source === 'gemini' ? 'gemini' : 'rule',
  };
}

function empty(): State {
  return { jobs: [], statuses: {}, plans: {} };
}

function load(): State {
  let raw: string | null = null;
  const ls = storage();
  try {
    raw = ls ? ls.getItem(STORAGE_KEY) : memory;
  } catch {
    raw = memory;
  }
  if (!raw) return empty();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return empty();
  }
  if (!isObj(parsed)) return empty();

  const state = empty();
  state.profile = cleanProfile(parsed.profile);

  const seen = new Set<string>();
  for (const j of Array.isArray(parsed.jobs) ? parsed.jobs : []) {
    const job = cleanJob(j);
    if (job && !seen.has(job.id)) {
      seen.add(job.id);
      state.jobs.push(job);
    }
  }
  if (isObj(parsed.statuses)) {
    for (const [id, s] of Object.entries(parsed.statuses)) {
      if (STATUSES.includes(s as AppStatus)) state.statuses[id] = s as AppStatus;
    }
  }
  if (isObj(parsed.plans)) {
    for (const p of Object.values(parsed.plans)) {
      const plan = cleanPlan(p);
      if (plan) state.plans[plan.jobId] = plan;
    }
  }
  if (typeof parsed.lastRun === 'number' && Number.isFinite(parsed.lastRun)) state.lastRun = parsed.lastRun;
  return state;
}

export const CHANGE_EVENT = 'jobmate:change';

function emit(): void {
  try {
    const w = globalThis as { dispatchEvent?: (e: Event) => boolean };
    if (typeof w.dispatchEvent === 'function' && typeof Event === 'function') w.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // 무시
  }
}

/** 저장소가 바뀔 때마다 호출(같은 탭 저장 + 다른 탭 storage 이벤트). 해제 함수를 반환 */
export function subscribe(fn: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === STORAGE_KEY) fn();
  };
  window.addEventListener(CHANGE_EVENT, fn);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, fn);
    window.removeEventListener('storage', onStorage);
  };
}

function save(state: State): void {
  const raw = JSON.stringify(state);
  memory = raw;
  const ls = storage();
  try {
    ls?.setItem(STORAGE_KEY, raw);
  } catch {
    // 용량 초과·차단: 메모리 사본으로 계속 동작
  }
  emit();
}

function update(fn: (s: State) => void): void {
  const s = load();
  fn(s);
  save(s);
}

// ---- 공용 계약 API ----

export function getProfile(): Profile | undefined {
  return load().profile;
}

export function saveProfile(p: Profile): void {
  const profile = cleanProfile(p);
  if (!profile) return;
  update((s) => {
    s.profile = profile;
  });
}

export function listJobs(): Job[] {
  return load().jobs;
}

export function getJob(id: string): Job | undefined {
  return load().jobs.find((j) => j.id === id);
}

/** 같은 id는 덮어쓰고, 새로 추가된 개수를 돌려준다. */
export function upsertJobs(jobs: Job[]): number {
  let added = 0;
  update((s) => {
    const index = new Map(s.jobs.map((j, i) => [j.id, i]));
    for (const j of Array.isArray(jobs) ? jobs : []) {
      const job = cleanJob(j);
      if (!job) continue;
      const i = index.get(job.id);
      if (i === undefined) {
        index.set(job.id, s.jobs.length);
        s.jobs.push(job);
        added++;
      } else {
        s.jobs[i] = job;
      }
    }
  });
  return added;
}

export function getStatus(jobId: string): AppStatus {
  return load().statuses[jobId] ?? 'none';
}

export function setStatus(jobId: string, st: AppStatus): void {
  if (!STATUSES.includes(st)) return;
  update((s) => {
    if (st === 'none') delete s.statuses[jobId];
    else s.statuses[jobId] = st;
  });
}

export function getPlan(jobId: string): Plan | undefined {
  return load().plans[jobId];
}

export function savePlan(p: Plan): void {
  const plan = cleanPlan(p);
  if (!plan) return;
  update((s) => {
    s.plans[plan.jobId] = plan;
  });
}

export function getLastRun(): number | undefined {
  return load().lastRun;
}

export function setLastRun(at: number): void {
  if (!Number.isFinite(at)) return;
  update((s) => {
    s.lastRun = at;
  });
}

/** 전체 초기화(데모 리셋·테스트용). 계약 외 추가 함수. */
export function clearAll(): void {
  memory = null;
  const ls = storage();
  try {
    ls?.removeItem(STORAGE_KEY);
  } catch {
    // 무시
  }
  emit();
}
