import { describe, expect, it } from 'vitest';
import { getLastRun, listJobs } from '../../data/store';
import type { AgentStep, Job, Profile } from '../../data/types';
import { applyRunResult } from './AgentRunPanel';
import { createSampleRunner, loadSampleJobs } from './sampleRunner';

const job = (id: string, required: string[]): Job => ({
  id, company: `회사 ${id}`, title: '프런트엔드 개발자', requiredSkills: required, preferredSkills: [],
  collectedAt: 0, origin: 'sample',
});
const profile: Profile = { role: '프런트엔드 개발자', conditions: '', resumeText: '', skills: ['React', 'TypeScript'] };
const jobs = [job('a', ['React']), job('b', ['React', 'Java']), job('c', ['Python'])];

describe('sample runner', () => {
  it('runs six steps in order, excludes known jobs, and finishes within 5 seconds', async () => {
    const seen: AgentStep[][] = [];
    const startedAt = Date.now();
    const result = await createSampleRunner({ jobs })(profile, ['b'], (s) => seen.push(s));
    expect(Date.now() - startedAt).toBeLessThan(5000);
    expect(result.steps.map((s) => s.key)).toEqual(['parse', 'search', 'dedupe', 'extract', 'match', 'plan']);
    expect(result.steps.every((s) => s.status === 'done' && s.detail)).toBe(true);
    expect(result.jobs.map((j) => j.id)).toEqual(['a', 'c']);
    expect(result.source).toBe('sample');
    // 진행 로그: 단계마다 진행 → 완료가 한 번씩
    expect(seen).toHaveLength(12);
    expect(seen[0][0].status).toBe('running');
    expect(seen[0][1].status).toBe('pending');
  });

  it('stores new jobs and the run time, and reports only newly added jobs', async () => {
    const run = createSampleRunner({ jobs, stepDelayMs: 0 });
    const first = await run(profile, listJobs().map((j) => j.id));
    expect(applyRunResult(first, 1000)).toBe(3);
    expect(getLastRun()).toBe(1000);
    const second = await run(profile, listJobs().map((j) => j.id));
    expect(second.jobs).toHaveLength(0);
    expect(applyRunResult(second, 2000)).toBe(0);
    expect(listJobs()).toHaveLength(3);
  });

  it('collects job-shaped exports from sample modules regardless of export name', () => {
    const found = loadSampleJobs({
      './x.ts': { anything: [job('a', []), job('b', [])], profile: { role: 'r', resumeText: '', skills: [] } },
      './y.ts': { single: job('c', []), dup: [job('a', [])] },
    });
    expect(found.map((j) => j.id)).toEqual(['a', 'b', 'c']);
  });
});
