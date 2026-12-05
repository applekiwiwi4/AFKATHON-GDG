import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { saveProfile, upsertJobs } from '../../data/store';
import { matchScore } from '../../data/score';
import type { Job } from '../../data/types';
import JobDetailPage from './JobDetailPage';
import { rulePlan } from './rulePlan';

const job: Job = {
  id: 'j1', company: '예시회사', title: '프런트엔드 개발자', deadline: '2026-12-20',
  requiredSkills: ['React', 'TypeScript'], preferredSkills: ['AWS'],
  evidence: [{ field: 'required', quote: 'React, TypeScript 실무 경험' }],
  sourceUrl: 'https://example.com/jobs/1', collectedAt: 0, origin: 'sample',
};

describe('rulePlan', () => {
  it('makes todos for missing skills, a submit step, and a draft with [보완 필요]', () => {
    const m = matchScore(['React'], job);
    const p = rulePlan(job, m, { role: '프런트엔드', conditions: '', resumeText: '', skills: ['React'] }, new Date(2026, 11, 5));
    expect(p.source).toBe('rule');
    expect(p.todos.some((t) => t.text.includes('TypeScript'))).toBe(true);
    expect(p.todos.at(-1)?.text).toContain('지원서 제출');
    expect(p.todos.at(-1)?.dueInDays).toBe(14);
    expect(p.todos.every((t) => t.dueInDays === undefined || t.dueInDays <= 14)).toBe(true);
    expect(p.coverDraft).toContain('[보완 필요]');
    expect(p.coverDraft).toContain('React');
  });
});

describe('JobDetailPage', () => {
  it('renders match table, todos and draft for a stored job', () => {
    saveProfile({ role: '프런트엔드', conditions: '', resumeText: '', skills: ['React'] });
    upsertJobs([job]);
    const html = renderToString(<JobDetailPage id="j1" />);
    expect(html).toContain('적합도 대조표');
    expect(html).toContain('TypeScript');
    expect(html).toContain('준비 할 일');
    expect(html).toContain('지원서 제출');
    expect(html).toContain('지원동기 초안');
    expect(html).toContain('React, TypeScript 실무 경험');
  });
  it('shows not-found message for unknown id', () => {
    expect(renderToString(<JobDetailPage id="nope" />)).toContain('공고를 찾을 수 없어요');
  });
});
