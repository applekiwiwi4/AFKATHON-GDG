import { beforeEach, describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { clearAll, saveProfile, savePlan, setStatus, upsertJobs } from '../../data/store';
import type { Job } from '../../data/types';
import { ProgressSummaryLine } from './ProgressSummaryLine';
import { progressSummaryText, readProgressSummary } from './progressSummary';

const job = (id: string): Job => ({
  id, company: '회사', title: '직무', requiredSkills: ['React'], preferredSkills: [], collectedAt: 0, origin: 'sample',
});
const plan = (jobId: string, done: boolean[]) => ({
  jobId, coverDraft: '', source: 'rule' as const,
  todos: done.map((d, i) => ({ id: `${jobId}-${i}`, text: `할 일 ${i}`, done: d })),
});

describe('progress summary', () => {
  beforeEach(() => clearAll());

  it('shows nothing without a profile', () => {
    upsertJobs([job('a')]);
    expect(readProgressSummary()).toBeUndefined();
    expect(renderToString(<ProgressSummaryLine />)).toBe('');
  });

  it('follows store changes: todos done/total and applied count', () => {
    saveProfile({ role: '프런트엔드', conditions: '', resumeText: '', skills: ['React'] });
    upsertJobs([job('a'), job('b'), job('c')]);
    expect(readProgressSummary()).toEqual({ todosDone: 0, todosTotal: 0, applied: 0 });
    expect(renderToString(<ProgressSummaryLine />)).toContain('저장된 할 일 없음');

    savePlan(plan('a', [true, false, false]));
    savePlan(plan('b', [true, true]));
    expect(readProgressSummary()).toEqual({ todosDone: 3, todosTotal: 5, applied: 0 });

    setStatus('b', 'applied');
    expect(readProgressSummary()).toEqual({ todosDone: 3, todosTotal: 5, applied: 1 });
    // 제외한 공고의 할 일은 세지 않는다
    setStatus('a', 'excluded');
    expect(readProgressSummary()).toEqual({ todosDone: 2, todosTotal: 2, applied: 1 });

    const html = renderToString(<ProgressSummaryLine />);
    expect(html).toContain(progressSummaryText({ todosDone: 2, todosTotal: 2, applied: 1 }));
    expect(html).toContain('끝낸 할 일 2/2');
    expect(html).toContain('지원 완료 1건');
    expect(html).not.toMatch(/<(button|a)\b/);
  });
});
