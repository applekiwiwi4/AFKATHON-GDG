import { afterEach, describe, expect, it, vi } from 'vitest';
import { matchScore } from '../../data/score';
import { getPlan, savePlan } from '../../data/store';
import type { Job } from '../../data/types';
import { requestPlan } from './planClient';

const job: Job = { id: 'p1', company: 'C', title: 'FE', requiredSkills: ['React', 'Vue'], preferredSkills: [], collectedAt: 0, origin: 'sample' };
const m = matchScore(['React'], job);

afterEach(() => vi.unstubAllGlobals());

describe('requestPlan', () => {
  it('uses server plan when valid', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ jobId: 'p1', todos: [{ id: 'a', text: 'Vue 공부' }], coverDraft: 'hi', source: 'gemini' }), { status: 200 })));
    const r = await requestPlan(undefined, job, m);
    expect(r.fallbackReason).toBeUndefined();
    expect(r.plan.source).toBe('gemini');
    expect(r.plan.todos[0].text).toBe('Vue 공부');
  });
  it('falls back to rule plan on server error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('x', { status: 503 })));
    const r = await requestPlan(undefined, job, m);
    expect(r.fallbackReason).toContain('응답하지 않아요');
    expect(r.plan.source).toBe('rule');
    expect(r.plan.todos.some((t) => t.text.includes('Vue'))).toBe(true);
  });
  it('falls back when network fails or payload is bad', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fail'); }));
    expect((await requestPlan(undefined, job, m)).fallbackReason).toContain('연결');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ todos: [] }), { status: 200 })));
    expect((await requestPlan(undefined, job, m)).plan.source).toBe('rule');
  });
});

describe('plan persistence (새로고침 = store 재로드)', () => {
  it('keeps checked todos and edited draft', () => {
    savePlan({ jobId: 'p1', todos: [{ id: 't1', text: 'a', done: true }, { id: 't2', text: 'b' }], coverDraft: '수정한 초안', source: 'rule' });
    const p = getPlan('p1')!;
    expect(p.todos[0].done).toBe(true);
    expect(p.coverDraft).toBe('수정한 초안');
  });
});
