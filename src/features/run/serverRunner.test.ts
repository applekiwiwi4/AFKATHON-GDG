import { describe, expect, it, vi } from 'vitest';
import type { AgentStep, Job, Profile } from '../../data/types';
import { exampleProfile, isExampleProfile } from '../home/exampleProfile';
import { createSampleRunner } from './sampleRunner';
import { createDefaultRunner, createServerRunner, FALLBACK_NOTICE, parseRunResponse } from './serverRunner';

const profile: Profile = { role: '백엔드 개발자', conditions: '', resumeText: '', skills: ['Java'] };
const job = (id: string): Job => ({
  id, company: '회사', title: '직무', requiredSkills: ['Java'], preferredSkills: [], collectedAt: 1, origin: 'sample',
});
const fallback = createSampleRunner({ jobs: [job('s1')], stepDelayMs: 0 });
const json = (body: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

describe('server runner', () => {
  it('posts profile and known ids, returns server jobs without known ones', async () => {
    const fetchImpl = json({
      steps: [{ key: 'search', label: 'x', status: 'done', detail: '검색 5건' }],
      jobs: [{ id: 'g1', company: 'A', title: 'T', requiredSkills: ['Java'] }, { id: 'old', company: 'B', title: 'T' }, { bad: true }],
      source: 'gemini',
    });
    const seen: AgentStep[][] = [];
    const result = await createServerRunner({ fetchImpl, fallback })(profile, ['old'], (s) => seen.push(s));
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/agent/run');
    expect(JSON.parse(String(init.body))).toEqual({ profile, knownJobIds: ['old'] });
    expect(seen[0][1].status).toBe('running');
    expect(result.jobs.map((j) => j.id)).toEqual(['g1']);
    expect(result.jobs[0]).toMatchObject({ origin: 'agent', preferredSkills: [] });
    expect(result.steps).toHaveLength(6);
    expect(result.steps[1].detail).toBe('검색 5건');
    expect(result.source).toBe('gemini');
    expect(result.notice).toBeUndefined();
  });

  it.each([
    ['network error', vi.fn(async () => { throw new TypeError('Failed to fetch'); })],
    ['HTTP 500', json({ error: 'x' }, 500)],
    ['HTML instead of JSON', vi.fn(async () => new Response('<!doctype html><html></html>', { status: 200 }))],
    ['wrong shape', json({ ok: true })],
  ])('falls back to the sample runner with a notice on %s', async (_name, fetchImpl) => {
    const result = await createServerRunner({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback })(profile, []);
    expect(result.jobs.map((j) => j.id)).toEqual(['s1']);
    expect(result.source).toBe('sample');
    expect(result.notice).toBe(FALLBACK_NOTICE);
    expect(result.steps.every((s) => s.status === 'done')).toBe(true);
  });

  it('falls back when the server does not answer in time', async () => {
    const fetchImpl = vi.fn((_url: string, init?: RequestInit) => new Promise<Response>((_res, rej) => {
      init?.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError')));
    }));
    const result = await createServerRunner({ fetchImpl: fetchImpl as unknown as typeof fetch, fallback, timeoutMs: 20 })(profile, []);
    expect(result.notice).toBe(FALLBACK_NOTICE);
  });

  it('never calls the server for the example profile', async () => {
    const server = vi.fn(createServerRunner({ fetchImpl: json({ jobs: [] }), fallback }));
    const run = createDefaultRunner({ isExample: isExampleProfile, server, sample: fallback });
    expect((await run(exampleProfile(), [])).jobs.map((j) => j.id)).toEqual(['s1']);
    expect(server).not.toHaveBeenCalled();
    await run(profile, []);
    expect(server).toHaveBeenCalledOnce();
  });

  it('rejects responses without a jobs array', () => {
    expect(parseRunResponse(null)).toBeUndefined();
    expect(parseRunResponse({ steps: [] })).toBeUndefined();
    expect(parseRunResponse({ jobs: [] })?.steps).toHaveLength(6);
  });
});
