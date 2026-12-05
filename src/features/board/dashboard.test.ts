import { describe, expect, it } from 'vitest';
import { statusCounts, topGaps } from './Dashboard';
import type { AppStatus, Job } from '../../data/types';

const job = (id: string, req: string[]): Job => ({
  id, company: id, title: 'T', requiredSkills: req, preferredSkills: [], collectedAt: 0, origin: 'sample',
});

describe('dashboard data', () => {
  it('topGaps lists missing required skills by job count', () => {
    const ranked = [job('a', ['React', 'Next.js']), job('b', ['Next.js', 'Jest']), job('c', ['Jest', 'Next.js'])];
    expect(topGaps(ranked, ['React'], 2)).toEqual([{ skill: 'Next.js', jobs: 3 }, { skill: 'Jest', jobs: 2 }]);
  });
  it('statusCounts groups none and excluded as rest', () => {
    const st: Record<string, AppStatus> = { a: 'applied', b: 'planned', c: 'excluded' };
    expect(statusCounts([job('a', []), job('b', []), job('c', []), job('d', [])], (id) => st[id] ?? 'none'))
      .toEqual({ applied: 1, planned: 1, interested: 0, rest: 2 });
  });
});
