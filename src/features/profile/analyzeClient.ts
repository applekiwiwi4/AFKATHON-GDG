// POST /api/analyze { text } -> { job }. 서버가 없거나 실패하면 규칙 기반 추출로 대체한다.
import { normalizeSkills } from '../../data/score';
import type { Job } from '../../data/types';
import { pasteId, ruleExtract } from './ruleExtract';

const TIMEOUT_MS = 20_000;

export interface AnalyzeResult {
  job: Job;
  /** 'server' = /api/analyze 결과, 'rule' = 브라우저 규칙 추출 */
  source: 'server' | 'rule';
  fallbackReason?: string;
}

const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/** 서버 응답을 Job으로 다듬는다. 쓸 수 없는 응답이면 undefined */
export function fromServer(data: unknown, text: string): Job | undefined {
  const j = (data as { job?: unknown } | null)?.job;
  if (typeof j !== 'object' || j === null) return undefined;
  const r = j as Record<string, unknown>;
  const requiredSkills = normalizeSkills(strArr(r.requiredSkills));
  const preferredSkills = normalizeSkills(strArr(r.preferredSkills));
  if (!str(r.title) && !requiredSkills.length && !preferredSkills.length) return undefined;
  const deadline = str(r.deadline);
  const evidence = (Array.isArray(r.evidence) ? r.evidence : [])
    .filter((e): e is { field: 'required' | 'preferred' | 'deadline'; quote: string } =>
      typeof e === 'object' && e !== null && ['required', 'preferred', 'deadline'].includes((e as { field?: string }).field ?? '') && typeof (e as { quote?: unknown }).quote === 'string')
    .map((e) => ({ field: e.field, quote: e.quote }));
  return {
    id: pasteId(text),
    company: str(r.company),
    title: str(r.title),
    location: str(r.location) || undefined,
    employmentType: str(r.employmentType) || undefined,
    experience: str(r.experience) || undefined,
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : undefined,
    requiredSkills,
    preferredSkills,
    sourceUrl: /^https?:\/\//.test(str(r.sourceUrl)) ? str(r.sourceUrl) : undefined,
    evidence,
    rawText: text.trim().slice(0, 8000),
    collectedAt: Date.now(),
    origin: 'paste',
  };
}

export async function analyzeJob(text: string, fetchFn: typeof fetch = fetch): Promise<AnalyzeResult> {
  const fallback = (reason: string): AnalyzeResult => ({ job: ruleExtract(text), source: 'rule', fallbackReason: reason });
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : undefined;
  const timer = setTimeout(() => ctrl?.abort(), TIMEOUT_MS);
  try {
    const res = await fetchFn('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: ctrl?.signal,
    });
    if (!res.ok) return fallback(`서버 응답 ${res.status}`);
    const job = fromServer(await res.json(), text);
    if (!job) return fallback('서버 응답 형식 오류');
    return { job, source: 'server' };
  } catch (e) {
    return fallback((e as Error)?.name === 'AbortError' ? '서버 응답 시간 초과' : '서버에 연결할 수 없음');
  } finally {
    clearTimeout(timer);
  }
}
