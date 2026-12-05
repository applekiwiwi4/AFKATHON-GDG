import { describe, expect, it } from 'vitest';
import {
  AUTO_RUN_INTERVAL_MS,
  countNewJobs,
  getAutoRunEnabled,
  lastRunLabel,
  msUntilNextRun,
  newJobIds,
  setAutoRunEnabled,
  shouldAutoRun,
} from './autoRun';

const HOUR = 60 * 60 * 1000;
const now = Date.UTC(2026, 11, 5, 6, 0, 0);
const base = { enabled: true, hasProfile: true, now };

describe('shouldAutoRun', () => {
  it('runs when the last run is 24 hours old or older', () => {
    expect(shouldAutoRun({ ...base, lastRun: now - AUTO_RUN_INTERVAL_MS })).toBe(true);
    expect(shouldAutoRun({ ...base, lastRun: now - 30 * HOUR })).toBe(true);
  });

  it('does not run before 24 hours have passed', () => {
    expect(shouldAutoRun({ ...base, lastRun: now - 23 * HOUR })).toBe(false);
    expect(shouldAutoRun({ ...base, lastRun: now - AUTO_RUN_INTERVAL_MS + 1 })).toBe(false);
  });

  it('does not run on a first visit with no run history', () => {
    expect(shouldAutoRun({ ...base, lastRun: undefined })).toBe(false);
    expect(shouldAutoRun({ ...base, lastRun: Number.NaN })).toBe(false);
  });

  it('does not run when turned off or without a profile', () => {
    const lastRun = now - 48 * HOUR;
    expect(shouldAutoRun({ ...base, lastRun, enabled: false })).toBe(false);
    expect(shouldAutoRun({ ...base, lastRun, hasProfile: false })).toBe(false);
  });

  it('does not run when the last run is in the future (clock moved back)', () => {
    expect(shouldAutoRun({ ...base, lastRun: now + HOUR })).toBe(false);
  });
});

describe('msUntilNextRun', () => {
  it('returns the remaining time, 0 when due, undefined without history', () => {
    expect(msUntilNextRun(now - 23 * HOUR, now)).toBe(HOUR);
    expect(msUntilNextRun(now - 25 * HOUR, now)).toBe(0);
    expect(msUntilNextRun(undefined, now)).toBeUndefined();
  });
});

describe('countNewJobs', () => {
  it('counts only jobs that were not known before', () => {
    const jobs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    expect(countNewJobs(['a'], jobs)).toBe(2);
    expect(newJobIds(['a'], jobs)).toEqual(['b', 'c']);
    expect(countNewJobs(['a', 'b', 'c'], jobs)).toBe(0);
    expect(countNewJobs([], [])).toBe(0);
  });

  it('counts duplicates in the result once and skips empty ids', () => {
    expect(countNewJobs([], [{ id: 'a' }, { id: 'a' }, { id: '' }])).toBe(1);
  });
});

describe('lastRunLabel', () => {
  it('formats the elapsed time in Korean', () => {
    expect(lastRunLabel(undefined, now)).toBe('아직 실행한 적 없음');
    expect(lastRunLabel(now - 20 * 1000, now)).toBe('방금 전');
    expect(lastRunLabel(now - 5 * 60 * 1000, now)).toBe('5분 전');
    expect(lastRunLabel(now - 3 * HOUR, now)).toBe('3시간 전');
    expect(lastRunLabel(now - 50 * HOUR, now)).toBe('2일 전');
  });
});

describe('auto run setting', () => {
  it('is on by default and remembers off and on', () => {
    expect(getAutoRunEnabled()).toBe(true);
    setAutoRunEnabled(false);
    expect(getAutoRunEnabled()).toBe(false);
    setAutoRunEnabled(true);
    expect(getAutoRunEnabled()).toBe(true);
  });
});
