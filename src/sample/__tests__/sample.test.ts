// 예시 데이터 검증: 출처·근거·마감일 규칙(TASKS)과 공용 계약을 지키는지 확인한다.
import { describe, expect, it } from 'vitest';
import { matchScore, rankJobs, skillsFromResume } from '../../data/score';
import type { Job } from '../../data/types';
import { sampleJobs } from '../jobs';
import { sampleProfile } from '../profile';

const COLLECTED_DAY = '2026-12-05';

describe('sample jobs', () => {
  it('has 6-8 real postings with unique ids and a source link', () => {
    expect(sampleJobs.length).toBeGreaterThanOrEqual(6);
    expect(sampleJobs.length).toBeLessThanOrEqual(8);
    expect(new Set(sampleJobs.map((j) => j.id)).size).toBe(sampleJobs.length);
    for (const j of sampleJobs) {
      expect(j.sourceUrl).toMatch(/^https:\/\/www\.wanted\.co\.kr\/wd\/\d+$/);
      expect(j.origin).toBe('sample');
      expect(j.collectedAt).toBeGreaterThan(Date.UTC(2026, 11, 1));
      expect(j.company && j.title).toBeTruthy();
    }
  });

  it('deadline is empty or on/after the collection day', () => {
    for (const j of sampleJobs) {
      if (j.deadline === undefined) continue;
      expect(j.deadline).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(j.deadline >= COLLECTED_DAY).toBe(true);
    }
  });

  it('every evidence quote appears verbatim in the posting text', () => {
    for (const j of sampleJobs) {
      expect(j.requiredSkills.length + j.preferredSkills.length).toBeGreaterThan(0);
      expect(j.evidence?.length).toBeGreaterThan(0);
      for (const e of j.evidence ?? []) {
        if (e.field === 'deadline') expect(e.quote).toContain(j.deadline);
        else expect(j.rawText).toContain(e.quote);
      }
    }
  });
});

describe('sample profile', () => {
  it('skills match the resume skill section', () => {
    expect(skillsFromResume(sampleProfile.resumeText)).toEqual(sampleProfile.skills);
  });

  it('ranks postings with a spread of scores and a top card that has a plan to show', () => {
    const today = new Date(2026, 11, 5);
    const ranked = rankJobs(sampleJobs, sampleProfile.skills, () => 'none', today);
    expect(ranked.length).toBe(sampleJobs.length);
    const scores = ranked.map((j) => matchScore(sampleProfile.skills, j).score);
    console.log(ranked.map((j, i) => `${scores[i]} ${j.company} ${j.deadline ?? '-'}`).join('\n'));
    expect(scores[0]).toBeGreaterThanOrEqual(60);
    expect(new Set(scores).size).toBeGreaterThanOrEqual(3);
  });
});

describe('app wiring', () => {
  it('the sample runner and the home screen pick up exactly this data', async () => {
    const { loadSampleJobs } = await import('../../features/run/sampleRunner');
    const { exampleProfile } = await import('../../features/home/exampleProfile');
    expect(loadSampleJobs().map((j) => j.id).sort()).toEqual(sampleJobs.map((j) => j.id).sort());
    expect(exampleProfile()).toEqual(sampleProfile);
  });
});

describe('server copy', () => {
  it('server/sample-jobs.json lists the same postings and skills as jobs.ts', () => {
    const found = import.meta.glob<Job[]>('../../../server/sample-jobs.json', { eager: true, import: 'default' });
    const serverJobs = Object.values(found)[0];
    expect(serverJobs).toBeDefined();
    const pick = (j: Job) => ({
      id: j.id,
      requiredSkills: j.requiredSkills,
      requiredAnyOf: j.requiredAnyOf ?? [],
      preferredSkills: j.preferredSkills,
      deadline: j.deadline ?? null,
    });
    expect(serverJobs.map(pick)).toEqual(sampleJobs.map(pick));
  });

  it('either-or requirements count as one requirement the example profile meets', () => {
    for (const id of ['wanted-401555', 'wanted-322989']) {
      const job = sampleJobs.find((j) => j.id === id)!;
      expect(job.requiredAnyOf?.length).toBe(1);
      const m = matchScore(sampleProfile.skills, job);
      expect(m.missingRequired).toEqual([]);
    }
  });
});
