import { describe, expect, it } from 'vitest';
import { summarize } from './summary';
import type { Job } from '../../data/types';

const job = (id: string, req: string[], deadline?: string): Job => ({
  id, company: id, title: 'T', requiredSkills: req, preferredSkills: [], deadline, collectedAt: 0, origin: 'sample',
});
const TODAY = new Date(2026, 11, 5);

describe('summarize', () => {
  it('empty board has no top and no gap', () => {
    expect(summarize([], ['React'], TODAY)).toEqual({ top: undefined, count: 0, soon: 0, gap: undefined });
  });
  it('uses first ranked job, counts soon deadlines, finds most common missing required skill', () => {
    const ranked = [job('a', ['React', 'TypeScript'], '2026-12-08'), job('b', ['React', 'Next.js'], '2027-01-30'), job('c', ['Next.js', 'Jest'])];
    const s = summarize(ranked, ['React', 'TypeScript'], TODAY);
    expect(s.top).toMatchObject({ score: 100, metRequired: 2, totalRequired: 2 });
    expect(s.top?.job.id).toBe('a');
    expect(s.count).toBe(3);
    expect(s.soon).toBe(1);
    expect(s.gap).toEqual({ skill: 'Next.js', jobs: 2 });
  });
});
