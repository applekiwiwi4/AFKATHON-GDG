import { describe, expect, it } from 'vitest';
import { buildIcs } from './calendar';
import type { Job, Plan } from '../../data/types';

const job: Job = { id: 'j1', company: 'A, Inc', title: 'FE', requiredSkills: [], preferredSkills: [], deadline: '2026-12-20', collectedAt: 0, origin: 'sample' };
const plan: Plan = { jobId: 'j1', source: 'rule', coverDraft: '', todos: [
  { id: 't1', text: 'React 정리', dueInDays: 3 },
  { id: 't2', text: '제출', done: true },
  { id: 't3', text: '이력서 수정' },
] };
const TODAY = new Date(2026, 11, 5);

describe('buildIcs', () => {
  it('open todos + deadline as all-day events', () => {
    const ics = buildIcs(job, plan, TODAY);
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(3);
    expect(ics).toContain('DTSTART;VALUE=DATE:20261208');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261205');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261220\r\nDTEND;VALUE=DATE:20261221');
    expect(ics).toContain(String.raw`SUMMARY:[A\, Inc] 지원 마감 · FE`);
    expect(ics).not.toContain('제출');
  });
  it('no deadline → only todos', () => {
    expect(buildIcs({ ...job, deadline: undefined }, plan, TODAY).match(/BEGIN:VEVENT/g)).toHaveLength(2);
  });
});
