import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { analyzeJob, fromServer } from './analyzeClient';
import PasteJob, { applyDraft } from './PasteJob';
import { lastDateIn, ruleExtract } from './ruleExtract';

const today = new Date(2026, 11, 5);
const posting = `[테스트컴퍼니] 프런트엔드 개발자 신입 채용
주요 업무
- 서비스 웹 화면 개발 (Figma 시안 기반)
자격 요건
- React, TypeScript 사용 경험
- Git을 이용한 협업 경험
우대 사항
- AWS 배포 경험
- Next.js 경험자 우대
접수 기간: 2026.12.01 ~ 2026.12.24 18:00`;

describe('ruleExtract', () => {
  it('splits required and preferred skills by section and keeps evidence quotes', () => {
    const j = ruleExtract(posting, today);
    expect(j.company).toBe('테스트컴퍼니');
    expect(j.title).toBe('프런트엔드 개발자 신입 채용');
    expect(j.requiredSkills).toEqual(['React', 'TypeScript', 'Git']);
    expect(j.preferredSkills).toEqual(['AWS', 'Next.js']);
    expect(j.deadline).toBe('2026-12-24');
    expect(j.origin).toBe('paste');
    expect(j.evidence?.find((e) => e.field === 'deadline')?.quote).toContain('2026.12.24');
    expect(j.evidence?.some((e) => e.field === 'required' && e.quote.includes('React'))).toBe(true);
  });

  it('leaves the deadline empty when the text has none, and gives the same id for the same text', () => {
    const j = ruleExtract('백엔드 개발자\n필수: Python, Django\n상시 채용', today);
    expect(j.deadline).toBeUndefined();
    expect(j.requiredSkills).toEqual(['Python', 'Django']);
    expect(j.company).toBe('');
    expect(ruleExtract('백엔드 개발자\n필수: Python, Django\n상시 채용', today).id).toBe(j.id);
  });

  it('reads dates without a year as the next upcoming one', () => {
    expect(lastDateIn('마감: 12월 31일', today)).toBe('2026-12-31');
    expect(lastDateIn('~ 1/15 까지', today)).toBe('2027-01-15');
    expect(lastDateIn('마감 2026-13-40', today)).toBeUndefined();
  });
});

describe('analyzeJob', () => {
  it('falls back to rule extraction when the server is down or answers badly', async () => {
    const down = await analyzeJob(posting, (() => Promise.reject(new TypeError('fetch failed'))) as typeof fetch);
    expect(down.source).toBe('rule');
    expect(down.job.requiredSkills).toContain('React');
    const bad = await analyzeJob(posting, (async () => new Response('{"job":null}', { status: 200 })) as typeof fetch);
    expect(bad.source).toBe('rule');
    const err = await analyzeJob(posting, (async () => new Response('x', { status: 500 })) as typeof fetch);
    expect(err.fallbackReason).toContain('500');
  });

  it('uses a valid server job and normalizes it', async () => {
    const body = { job: { id: 'x', company: 'A사', title: '개발자', deadline: '12/31', requiredSkills: ['리액트', 3], preferredSkills: [], evidence: [{ field: 'required', quote: 'React 경험' }, { field: 'bad', quote: 'x' }] } };
    const ok = await analyzeJob(posting, (async () => new Response(JSON.stringify(body), { status: 200 })) as typeof fetch);
    expect(ok.source).toBe('server');
    expect(ok.job.requiredSkills).toEqual(['React']);
    expect(ok.job.deadline).toBeUndefined();
    expect(ok.job.origin).toBe('paste');
    expect(ok.job.evidence).toHaveLength(1);
    expect(fromServer({ job: {} }, posting)).toBeUndefined();
  });
});

describe('fromServer corrections', () => {
  it('uses the end date of a range and recovers a missing company from the text', () => {
    const j = fromServer({ job: { company: '회사 확인 필요', title: '[테스트컴퍼니] 프런트엔드 개발자 신입 채용', deadline: '2026-12-01', requiredSkills: ['React'], preferredSkills: [], evidence: [{ field: 'deadline', quote: '접수 기간: 2026.12.01 ~ 2026.12.24 18:00' }] } }, posting);
    expect(j?.deadline).toBe('2026-12-24');
    expect(j?.company).toBe('테스트컴퍼니');
    expect(j?.title).toBe('프런트엔드 개발자 신입 채용');
  });

  it('keeps a server company and a single-date deadline as they are', () => {
    const j = fromServer({ job: { company: 'A사', title: '개발자', deadline: '2026-12-20', requiredSkills: ['React'], preferredSkills: [], evidence: [{ field: 'deadline', quote: '마감: 2026-12-20' }] } }, posting);
    expect(j?.company).toBe('A사');
    expect(j?.deadline).toBe('2026-12-20');
  });
});

describe('PasteJob', () => {
  it('applies edits from the preview', () => {
    const j = applyDraft(ruleExtract(posting, today), { company: ' B사 ', title: '웹 개발자', deadline: '2026/12/24', required: '리액트, SQL', preferred: 'react, AWS' });
    expect(j.company).toBe('B사');
    expect(j.deadline).toBeUndefined();
    expect(j.requiredSkills).toEqual(['React', 'SQL']);
    expect(j.preferredSkills).toEqual(['AWS']);
  });

  it('renders a textarea with a placeholder and the analyze button', () => {
    const html = renderToString(createElement(PasteJob));
    expect(html).toContain('분석하기');
    expect(/<textarea[^>]*placeholder="[^"]+"/.test(html)).toBe(true);
  });
});
