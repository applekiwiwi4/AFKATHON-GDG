import { describe, expect, it } from 'vitest';
import { dDay, dDayLabel, deadlineState, hasSkillRequirements, matchScore, normalizeSkills, rankJobs, skillsFromResume, sortByDeadline } from './score';
import type { AppStatus, Job } from './types';

const job = (id: string, req: string[], pref: string[] = [], deadline?: string): Job => ({
  id, company: 'C', title: 'T', requiredSkills: req, preferredSkills: pref, deadline, collectedAt: 0, origin: 'sample',
});
const TODAY = new Date(2026, 11, 5); // 2026-12-05 로컬

describe('normalizeSkills', () => {
  it('maps aliases and dedupes', () => {
    expect(normalizeSkills(['파이썬', 'Python', ' react.js ', 'React', 'TS', '', 'Figma'])).toEqual(['Python', 'React', 'TypeScript', 'Figma']);
  });
  it('keeps unknown skills as-is', () => {
    expect(normalizeSkills(['Zustand', 'zustand'])).toEqual(['Zustand']);
  });
});

describe('skillsFromResume', () => {
  it('reads only the 보유 기술 section when present', () => {
    const text = `경력\nDocker와 Kubernetes를 본 적 있음\n\n보유 기술: 파이썬, React, TypeScript\n\n프로젝트\nAWS 사용`;
    expect(skillsFromResume(text)).toEqual(['Python', 'React', 'TypeScript']);
  });
  it('reads multi-line section list', () => {
    const text = `## 보유 기술\n- JavaScript / React\n- Node.js, Git\n\n## 경험\nDocker`;
    expect(skillsFromResume(text)).toEqual(['JavaScript', 'React', 'Node.js', 'Git']);
  });
  it('falls back to dictionary scan without section', () => {
    expect(skillsFromResume('리액트와 타입스크립트로 쇼핑몰을 만들고 AWS에 배포')).toEqual(['React', 'TypeScript', 'AWS']);
  });
  it('stops at the section line when the list is inline (YHS 재현)', () => {
    expect(skillsFromResume(['보유 기술: React, Git', '프로젝트: 일정 관리 웹앱 (프런트엔드 담당, 3개월)'].join('\n'))).toEqual(['React', 'Git']);
  });
  it('multi-line list stops at a key: value line', () => {
    expect(skillsFromResume(['보유 기술', '- React, Git', '프로젝트: 일정 관리 웹앱, 3개월'].join('\n'))).toEqual(['React', 'Git']);
  });
  it('no false hits from short aliases', () => {
    expect(skillsFromResume('I like to go to the gym, next week')).toEqual([]);
  });
  it('empty', () => expect(skillsFromResume('')).toEqual([]));
});

describe('matchScore', () => {
  it('required 80 + preferred 20', () => {
    const m = matchScore(['React', 'Git'], job('a', ['React', 'TypeScript'], ['Git', 'AWS']));
    expect(m.score).toBe(50); // 1/2*80 + 1/2*20
    expect(m.matchedRequired).toEqual(['React']);
    expect(m.missingRequired).toEqual(['TypeScript']);
    expect(m.matchedPreferred).toEqual(['Git']);
    expect(m.missingPreferred).toEqual(['AWS']);
  });
  it('uses aliases on both sides', () => {
    expect(matchScore(['파이썬'], job('a', ['python'])).score).toBe(100);
  });
  it('preferred only when no required', () => {
    expect(matchScore(['AWS'], job('a', [], ['AWS', 'GCP'])).score).toBe(50);
  });
  it('0 when no skills listed', () => {
    expect(matchScore(['React'], job('a', [])).score).toBe(0);
  });
  it('rounds to int', () => {
    expect(matchScore(['A'], job('a', ['A', 'B', 'C'])).score).toBe(33); // 필수만 있으면 ×100: 1/3*100 = 33.3
  });
});

describe('dDay', () => {
  it('counts days', () => {
    expect(dDay('2026-12-05', TODAY)).toBe(0);
    expect(dDay('2026-12-12', TODAY)).toBe(7);
    expect(dDay('2026-12-04', TODAY)).toBe(-1);
    expect(dDay('2027-01-01', TODAY)).toBe(27);
  });
  it('undefined for missing or bad', () => {
    expect(dDay(undefined, TODAY)).toBeUndefined();
    expect(dDay('상시채용', TODAY)).toBeUndefined();
  });
  it('state and label', () => {
    expect(deadlineState('2026-12-04', TODAY)).toBe('closed');
    expect(deadlineState('2026-12-12', TODAY)).toBe('soon');
    expect(deadlineState('2026-12-13', TODAY)).toBe('open');
    expect(deadlineState(undefined, TODAY)).toBe('unknown');
    expect(dDayLabel('2026-12-05', TODAY)).toBe('D-Day');
    expect(dDayLabel('2026-12-08', TODAY)).toBe('D-3');
    expect(dDayLabel('2026-12-01', TODAY)).toBe('마감');
    expect(dDayLabel(undefined, TODAY)).toBe('확인 필요');
  });
});

describe('rankJobs', () => {
  const jobs = [
    job('low', ['React', 'Vue'], [], '2026-12-10'),
    job('highLate', ['React'], [], '2026-12-30'),
    job('highSoon', ['React'], [], '2026-12-08'),
    job('highUnknown', ['React']),
    job('applied', ['React'], [], '2026-12-07'),
    job('excluded', ['React'], [], '2026-12-07'),
    job('closed', ['React'], [], '2026-12-01'),
  ];
  const st: Record<string, AppStatus> = { applied: 'applied', excluded: 'excluded' };
  it('filters and sorts by score then deadline', () => {
    const r = rankJobs(jobs, ['React'], (id) => st[id] ?? 'none', TODAY).map((j) => j.id);
    expect(r).toEqual(['highSoon', 'highLate', 'highUnknown', 'low']);
  });
  it('interested/planned stay in list', () => {
    const r = rankJobs([job('x', ['React'], [], '2026-12-20')], ['React'], () => 'planned', TODAY);
    expect(r).toHaveLength(1);
  });
});

describe('jobs without skill requirements', () => {
  it('are detected and ranked after scored jobs, even 0-score ones', () => {
    const none = job('none', [], [], '2026-12-06');
    const zero = job('zero', ['Vue'], [], '2026-12-30');
    expect(hasSkillRequirements(none)).toBe(false);
    expect(hasSkillRequirements(zero)).toBe(true);
    expect(rankJobs([none, zero], ['React'], () => 'none', TODAY).map((j) => j.id)).toEqual(['zero', 'none']);
  });
});


describe('requiredAnyOf ("A 또는 B")', () => {
  const base = job('x', ['TypeScript']);
  const anyJob = { ...base, requiredAnyOf: [['Vue', 'React']] };
  it('one of the group held → that requirement is met', () => {
    const m = matchScore(['React', 'TypeScript'], anyJob);
    expect(m.missingRequired).toEqual([]);
    expect(m.matchedRequired).toEqual(['TypeScript', 'React']);
    expect(m.score).toBe(100);
  });
  it('none held → one missing requirement labelled with 또는', () => {
    const m = matchScore(['TypeScript'], anyJob);
    expect(m.missingRequired).toEqual(['Vue 또는 React']);
    expect(m.score).toBe(50);
  });
  it('jobs without the field score as before', () => {
    expect(matchScore(['TypeScript'], base)).toEqual(matchScore(['TypeScript'], { ...base, requiredAnyOf: undefined }));
  });
  it('anyOf alone counts as a skill requirement', () => {
    expect(hasSkillRequirements({ ...job('y', []), requiredAnyOf: [['Vue', 'React']] })).toBe(true);
  });
});

describe('sortByDeadline', () => {
  it('nearest deadline first, unknown last, input untouched', () => {
    const input = [job('none', []), job('far', [], [], '2026-12-30'), job('near', [], [], '2026-12-07')];
    expect(sortByDeadline(input, TODAY).map((j) => j.id)).toEqual(['near', 'far', 'none']);
    expect(input.map((j) => j.id)).toEqual(['none', 'far', 'near']);
  });
});
