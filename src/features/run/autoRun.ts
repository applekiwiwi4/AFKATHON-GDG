// 재방문 자동 실행 판정(P1). 순수 함수와 켜기·끄기 설정만 둔다. 실행 자체는 AgentRunPanel이 한다.
import type { Job } from '../../data/types';

/** 마지막 실행 후 이 시간이 지나면 보드 진입 시 자동 실행한다 */
export const AUTO_RUN_INTERVAL_MS = 24 * 60 * 60 * 1000;

export interface AutoRunInput {
  /** 자동 실행 켜짐 여부 */
  enabled: boolean;
  /** 프로필이 있어야 실행할 수 있다 */
  hasProfile: boolean;
  /** 마지막 실행 시각(epoch ms). 한 번도 실행하지 않았으면 undefined */
  lastRun?: number;
  now: number;
  intervalMs?: number;
}

/**
 * 보드에 들어왔을 때 자동 실행할지 판정한다.
 * 한 번도 실행하지 않은 첫 방문은 자동 실행하지 않는다(첫 실행은 사용자가 `에이전트 실행` 버튼으로 한다).
 * 시계가 뒤로 가서 lastRun이 미래면 실행하지 않는다.
 */
export function shouldAutoRun({ enabled, hasProfile, lastRun, now, intervalMs = AUTO_RUN_INTERVAL_MS }: AutoRunInput): boolean {
  if (!enabled || !hasProfile) return false;
  if (typeof lastRun !== 'number' || !Number.isFinite(lastRun) || !Number.isFinite(now)) return false;
  return now - lastRun >= intervalMs;
}

/** 다음 자동 실행까지 남은 ms. 이미 지났으면 0, 실행 기록이 없으면 undefined */
export function msUntilNextRun(lastRun: number | undefined, now: number, intervalMs = AUTO_RUN_INTERVAL_MS): number | undefined {
  if (typeof lastRun !== 'number' || !Number.isFinite(lastRun)) return undefined;
  return Math.max(0, lastRun + intervalMs - now);
}

/** 실행 결과 중 이미 알고 있던 공고를 뺀 새 공고의 id(결과 안의 중복도 한 번만 센다) */
export function newJobIds(knownJobIds: Iterable<string>, jobs: Pick<Job, 'id'>[]): string[] {
  const known = new Set(knownJobIds);
  const out: string[] = [];
  for (const j of jobs) {
    if (!j || typeof j.id !== 'string' || j.id === '' || known.has(j.id)) continue;
    known.add(j.id);
    out.push(j.id);
  }
  return out;
}

/** "새로 찾은 공고 N건"의 N */
export function countNewJobs(knownJobIds: Iterable<string>, jobs: Pick<Job, 'id'>[]): number {
  return newJobIds(knownJobIds, jobs).length;
}

export interface AutoRunDeps extends AutoRunInput {
  /** 지금 보드에 있는 공고 id (실행 전후에 한 번씩 읽는다) */
  listJobIds: () => string[];
  /** 에이전트 실행. 결과 저장(upsertJobs·setLastRun)은 실행하는 쪽이 한다 */
  run: () => Promise<unknown> | unknown;
}

export interface AutoRunOutcome {
  ran: boolean;
  /** 자동 실행으로 보드에 새로 들어온 공고 수 */
  newCount: number;
  failed?: boolean;
}

/** 조건이 맞으면 한 번 실행하고, 실행 전후 보드를 비교해 새 공고 수를 돌려준다. 실행이 실패해도 던지지 않는다 */
export async function autoRunIfDue(deps: AutoRunDeps): Promise<AutoRunOutcome> {
  if (!shouldAutoRun(deps)) return { ran: false, newCount: 0 };
  const before = deps.listJobIds();
  try {
    await deps.run();
  } catch {
    return { ran: true, newCount: countNewJobs(before, deps.listJobIds().map((id) => ({ id }))), failed: true };
  }
  return { ran: true, newCount: countNewJobs(before, deps.listJobIds().map((id) => ({ id }))) };
}

/** "3시간 전" 같은 마지막 실행 표시 */
export function lastRunLabel(lastRun: number | undefined, now: number): string {
  if (typeof lastRun !== 'number' || !Number.isFinite(lastRun)) return '아직 실행한 적 없음';
  const min = Math.floor(Math.max(0, now - lastRun) / 60000);
  if (min < 1) return '방금 전';
  if (min < 60) return `${min}분 전`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours}시간 전`;
  return `${Math.floor(hours / 24)}일 전`;
}

// ---- 켜기·끄기 설정 (P2 store와 별도 키. 기본은 켜짐) ----

export const AUTO_RUN_KEY = 'jobmate:autorun:v1';
export const AUTO_RUN_EVENT = 'jobmate:autorun';

let memory: string | null = null;

function storage(): Pick<Storage, 'getItem' | 'setItem'> | undefined {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage ?? undefined;
  } catch {
    return undefined;
  }
}

export function getAutoRunEnabled(): boolean {
  let raw: string | null = memory;
  try {
    const ls = storage();
    if (ls) raw = ls.getItem(AUTO_RUN_KEY);
  } catch {
    // 저장소가 막혀 있으면 메모리 값을 쓴다
  }
  return raw !== 'off';
}

export function setAutoRunEnabled(enabled: boolean): void {
  const raw = enabled ? 'on' : 'off';
  memory = raw;
  try {
    storage()?.setItem(AUTO_RUN_KEY, raw);
  } catch {
    // 용량 초과·차단: 메모리 값으로 계속 동작
  }
  try {
    const w = globalThis as { dispatchEvent?: (e: Event) => boolean };
    if (typeof w.dispatchEvent === 'function' && typeof Event === 'function') w.dispatchEvent(new Event(AUTO_RUN_EVENT));
  } catch {
    // 무시
  }
}
