// localStorage `jobmate:v1` 저장소. 손상·구버전 데이터는 버리고 빈 상태로 시작한다.
import type { AppStatus, Job, Plan, Profile } from './types';

export const STORAGE_KEY = 'jobmate:v1';

interface State {
  profile?: Profile;
  jobs: Job[];
  status: Record<string, AppStatus>;
  plans: Record<string, Plan>;
  lastRun?: number;
}

type KV = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const STATUSES: AppStatus[] = ['none', 'interested', 'planned', 'applied', 'excluded'];

function memoryKV(): KV {
  const m = new Map<string, string>();
  return {
    getItem: (k) => (m.has(k) ? m.get(k)! : null),
    setItem: (k, v) => void m.set(k, String(v)),
    removeItem: (k) => void m.delete(k),
  };
}

function defaultKV(): KV {
  try {
    if (typeof localStorage !== 'undefined') {
      const t = '__jobmate_test__';
      localStorage.setItem(t, '1');
      localStorage.removeItem(t);
      return localStorage;
    }
  } catch {
    /* 사파리 사생활 보호 모드 등: 메모리로 대체 */
  }
  return memoryKV();
}

let kv: KV = defaultKV();

/** 테스트용: 저장소 백엔드 교체 */
export function setStorage(next: KV): void {
  kv = next;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

function cleanProfile(v: unknown): Profile | undefined {
  if (!isObj(v)) return undefined;
  return {
    role: typeof v.role === 'string' ? v.role : '',
    conditions: typeof v.conditions === 'string' ? v.conditions : '',
    resumeText: typeof v.resumeText === 'string' ? v.resumeText : '',
    skills: strArr(v.skills),
  };
}

function cleanJob(v: unknown): Job | undefined {
  if (!isObj(v) || typeof v.id !== 'string' || !v.id) return undefined;
  if (typeof v.company !== 'string' || typeof v.title !== 'string') return undefined;
  const origin = v.origin === 'agent' || v.origin === 'paste' ? v.origin : 'sample';
  return {
    ...(v as unknown as Job),
    requiredSkills: strArr(v.requiredSkills),
    preferredSkills: strArr(v.preferredSkills),
    collectedAt: typeof v.collectedAt === 'number' ? v.collectedAt : Date.now(),
    origin,
  };
}

function cleanPlan(v: unknown): Plan | undefined {
  if (!isObj(v) || typeof v.jobId !== 'string' || !Array.isArray(v.todos)) return undefined;
  const todos = v.todos.filter((t): t is Plan['todos'][number] => isObj(t) && typeof t.id === 'string' && typeof t.text === 'string');
  return {
    jobId: v.jobId,
    todos,
    coverDraft: typeof v.coverDraft === 'string' ? v.coverDraft : '',
    source: v.source === 'gemini' ? 'gemini' : 'rule',
  };
}

function load(): State {
  const empty: State = { jobs: [], status: {}, plans: {} };
  let raw: string | null = null;
  try {
    raw = kv.getItem(STORAGE_KEY);
  } catch {
    return empty;
  }
  if (!raw) return empty;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return empty;
  }
  if (!isObj(data)) return empty;
  const jobs = Array.isArray(data.jobs) ? data.jobs.map(cleanJob).filter((j): j is Job => !!j) : [];
  const status: Record<string, AppStatus> = {};
  if (isObj(data.status)) {
    for (const [k, s] of Object.entries(data.status)) if (STATUSES.includes(s as AppStatus)) status[k] = s as AppStatus;
  }
  const plans: Record<string, Plan> = {};
  if (isObj(data.plans)) {
    for (const [k, p] of Object.entries(data.plans)) {
      const c = cleanPlan(p);
      if (c) plans[k] = c;
    }
  }
  return {
    profile: cleanProfile(data.profile),
    jobs,
    status,
    plans,
    lastRun: typeof data.lastRun === 'number' && Number.isFinite(data.lastRun) ? data.lastRun : undefined,
  };
}

function save(s: State): void {
  try {
    kv.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    /* 용량 초과 등: 화면은 계속 동작 */
  }
}

function update(fn: (s: State) => void): void {
  const s = load();
  fn(s);
  save(s);
}

export function getProfile(): Profile | undefined {
  return load().profile;
}

export function saveProfile(p: Profile): void {
  update((s) => {
    s.profile = cleanProfile(p);
  });
}

export function listJobs(): Job[] {
  return load().jobs;
}

export function getJob(id: string): Job | undefined {
  return load().jobs.find((j) => j.id === id);
}

/** 새 공고는 추가, 같은 id는 갱신. 새로 추가된 개수를 반환한다. */
export function upsertJobs(jobs: Job[]): number {
  let added = 0;
  update((s) => {
    const idx = new Map(s.jobs.map((j, i) => [j.id, i]));
    for (const j of jobs) {
      const c = cleanJob(j);
      if (!c) continue;
      const i = idx.get(c.id);
      if (i === undefined) {
        idx.set(c.id, s.jobs.length);
        s.jobs.push(c);
        added++;
      } else {
        s.jobs[i] = c;
      }
    }
  });
  return added;
}

export function getStatus(jobId: string): AppStatus {
  return load().status[jobId] ?? 'none';
}

export function setStatus(jobId: string, st: AppStatus): void {
  if (!STATUSES.includes(st)) return;
  update((s) => {
    if (st === 'none') delete s.status[jobId];
    else s.status[jobId] = st;
  });
}

export function getPlan(jobId: string): Plan | undefined {
  return load().plans[jobId];
}

export function savePlan(p: Plan): void {
  const c = cleanPlan(p);
  if (!c) return;
  update((s) => {
    s.plans[c.jobId] = c;
  });
}

export function getLastRun(): number | undefined {
  return load().lastRun;
}

export function setLastRun(at: number): void {
  update((s) => {
    s.lastRun = at;
  });
}

/** 전체 초기화 (예시 체험 재시작용) */
export function resetAll(): void {
  try {
    kv.removeItem(STORAGE_KEY);
  } catch {
    /* noop */
  }
}
