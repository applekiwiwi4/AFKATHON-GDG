import { beforeEach, describe, expect, it } from 'vitest';
import * as store from './store';
import type { Job } from './types';

class MemStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.has(k) ? this.data.get(k)! : null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, String(v));
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

let ls: MemStorage;

const job = (id: string, extra: Partial<Job> = {}): Job => ({
  id,
  company: '회사' + id,
  title: '프론트엔드 개발자',
  requiredSkills: ['React'],
  preferredSkills: ['TypeScript'],
  collectedAt: 1,
  origin: 'sample',
  ...extra,
});

beforeEach(() => {
  ls = new MemStorage();
  (globalThis as { localStorage?: unknown }).localStorage = ls;
  store.clearAll();
});

describe('store', () => {
  it('빈 저장소 기본값', () => {
    expect(store.getProfile()).toBeUndefined();
    expect(store.listJobs()).toEqual([]);
    expect(store.getStatus('x')).toBe('none');
    expect(store.getPlan('x')).toBeUndefined();
    expect(store.getLastRun()).toBeUndefined();
  });

  it('프로필 저장·조회가 jobmate:v1 키에 남는다', () => {
    const p = { role: '프론트엔드', conditions: '서울', resumeText: 'React 2년', skills: ['React'] };
    store.saveProfile(p);
    expect(store.getProfile()).toEqual(p);
    expect(ls.getItem(store.STORAGE_KEY)).toContain('프론트엔드');
  });

  it('upsertJobs는 새 공고 수만 센다', () => {
    expect(store.upsertJobs([job('a'), job('b')])).toBe(2);
    expect(store.upsertJobs([job('b', { title: '수정됨' }), job('c')])).toBe(1);
    expect(store.listJobs().map((j) => j.id)).toEqual(['a', 'b', 'c']);
    expect(store.getJob('b')?.title).toBe('수정됨');
    expect(store.getJob('zz')).toBeUndefined();
  });

  it('상태·계획·마지막 실행 저장', () => {
    store.setStatus('a', 'applied');
    expect(store.getStatus('a')).toBe('applied');
    store.setStatus('a', 'none');
    expect(store.getStatus('a')).toBe('none');

    const plan = { jobId: 'a', todos: [{ id: 't1', text: 'Docker 학습', dueInDays: 3, done: true }], coverDraft: '초안', source: 'rule' as const };
    store.savePlan(plan);
    expect(store.getPlan('a')).toEqual(plan);

    store.setLastRun(123);
    expect(store.getLastRun()).toBe(123);
  });

  it('손상된 JSON이면 빈 상태로 복구하고 다시 저장할 수 있다', () => {
    ls.setItem(store.STORAGE_KEY, '{not json');
    expect(store.listJobs()).toEqual([]);
    expect(store.upsertJobs([job('a')])).toBe(1);
    expect(store.listJobs()).toHaveLength(1);
  });

  it('형식이 틀린 항목만 버린다', () => {
    ls.setItem(
      store.STORAGE_KEY,
      JSON.stringify({
        profile: { role: 1, skills: ['React', 3] },
        jobs: [job('ok', { deadline: '12월 31일' }), { id: 'bad' }, null, job('ok')],
        statuses: { ok: 'applied', x: 'weird' },
        plans: { ok: { jobId: 'ok', todos: [{ id: 't', text: 'a' }, { nope: 1 }] }, bad: 5 },
        lastRun: 'yesterday',
      }),
    );
    expect(store.getProfile()).toEqual({ role: '', conditions: '', resumeText: '', skills: ['React'] });
    expect(store.listJobs().map((j) => j.id)).toEqual(['ok']);
    expect(store.getJob('ok')?.deadline).toBeUndefined();
    expect(store.getStatus('ok')).toBe('applied');
    expect(store.getStatus('x')).toBe('none');
    expect(store.getPlan('ok')?.todos).toHaveLength(1);
    expect(store.getPlan('ok')?.source).toBe('rule');
    expect(store.getLastRun()).toBeUndefined();
  });

  it('localStorage가 없거나 setItem이 실패해도 메모리로 동작한다', () => {
    (globalThis as { localStorage?: unknown }).localStorage = undefined;
    store.upsertJobs([job('m')]);
    expect(store.getJob('m')).toBeDefined();

    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
      removeItem: () => {},
    };
    expect(() => store.setLastRun(5)).not.toThrow();
  });
});

describe('requiredAnyOf persistence', () => {
  it('keeps "또는" groups and drops empty ones', () => {
    store.upsertJobs([job('a', { requiredAnyOf: [['Vue', 'React'], []] })]);
    expect(store.getJob('a')?.requiredAnyOf).toEqual([['Vue', 'React']]);
  });
});
