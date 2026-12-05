import { beforeEach, describe, expect, it } from 'vitest';
import * as store from './store';
import type { Job } from './types';

function fakeKV() {
  const m = new Map<string, string>();
  return {
    m,
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

const job = (id: string, extra: Partial<Job> = {}): Job => ({
  id, company: 'C', title: 'T', requiredSkills: ['React'], preferredSkills: [], collectedAt: 1, origin: 'sample', ...extra,
});

let kv: ReturnType<typeof fakeKV>;
beforeEach(() => {
  kv = fakeKV();
  store.setStorage(kv);
});

describe('store', () => {
  it('profile round-trip', () => {
    expect(store.getProfile()).toBeUndefined();
    store.saveProfile({ role: 'FE', conditions: '서울', resumeText: 'r', skills: ['React'] });
    expect(store.getProfile()).toEqual({ role: 'FE', conditions: '서울', resumeText: 'r', skills: ['React'] });
    expect(kv.m.has(store.STORAGE_KEY)).toBe(true);
  });

  it('upsertJobs returns only newly added count and updates existing', () => {
    expect(store.upsertJobs([job('a'), job('b')])).toBe(2);
    expect(store.upsertJobs([job('a', { title: 'T2' }), job('c')])).toBe(1);
    expect(store.listJobs().map((j) => j.id)).toEqual(['a', 'b', 'c']);
    expect(store.getJob('a')?.title).toBe('T2');
    expect(store.getJob('zz')).toBeUndefined();
  });

  it('status defaults to none and can be reset', () => {
    expect(store.getStatus('a')).toBe('none');
    store.setStatus('a', 'applied');
    expect(store.getStatus('a')).toBe('applied');
    store.setStatus('a', 'none');
    expect(store.getStatus('a')).toBe('none');
  });

  it('plan and lastRun round-trip', () => {
    store.savePlan({ jobId: 'a', todos: [{ id: 't1', text: 'x', done: true }], coverDraft: 'd', source: 'rule' });
    expect(store.getPlan('a')?.todos[0].done).toBe(true);
    store.setLastRun(123);
    expect(store.getLastRun()).toBe(123);
  });

  it('survives corrupted JSON', () => {
    kv.setItem(store.STORAGE_KEY, '{not json');
    expect(store.listJobs()).toEqual([]);
    expect(store.getProfile()).toBeUndefined();
    store.saveProfile({ role: 'x', conditions: '', resumeText: '', skills: [] });
    expect(store.getProfile()?.role).toBe('x');
  });

  it('drops malformed entries but keeps valid ones', () => {
    kv.setItem(store.STORAGE_KEY, JSON.stringify({
      profile: 'bad',
      jobs: [null, { id: 'ok', company: 'C', title: 'T', requiredSkills: 'nope' }, { title: 'no id' }],
      status: { ok: 'applied', bad: 'whatever' },
      plans: { p: { jobId: 'p', todos: [{ id: 1 }, { id: 't', text: 'y' }] }, q: 5 },
      lastRun: 'yesterday',
    }));
    expect(store.getProfile()).toBeUndefined();
    expect(store.listJobs()).toHaveLength(1);
    expect(store.listJobs()[0].requiredSkills).toEqual([]);
    expect(store.getStatus('ok')).toBe('applied');
    expect(store.getStatus('bad')).toBe('none');
    expect(store.getPlan('p')?.todos).toHaveLength(1);
    expect(store.getPlan('q')).toBeUndefined();
    expect(store.getLastRun()).toBeUndefined();
  });

  it('survives a throwing storage', () => {
    store.setStorage({
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => { throw new Error('x'); },
    });
    expect(store.listJobs()).toEqual([]);
    expect(() => store.saveProfile({ role: '', conditions: '', resumeText: '', skills: [] })).not.toThrow();
    expect(() => store.resetAll()).not.toThrow();
  });
});
