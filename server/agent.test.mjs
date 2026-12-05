import assert from 'node:assert/strict';
import test from 'node:test';
import { runAgent, uniqueJobs } from './agent.mjs';
import snapshots from './sample-jobs.json' with { type: 'json' };

const newProfile = { role: 'Frontend', conditions: '신입', skills: ['React'], resumeText: 'not sent to search' };

test('excludes previously known, duplicate, and expired jobs and caps the result at eight', () => {
  const job = { company: 'JobMate', title: 'Frontend', id: 'known' };
  const jobs = [
    job, { ...job, id: 'expired', title: 'Expired', deadline: '2026-12-04' },
    { ...job, id: 'first', title: 'Same role' }, { ...job, id: 'duplicate', title: 'Same-role' },
    ...Array.from({ length: 10 }, (_, i) => ({ ...job, id: `job-${i}`, title: `Role ${i}` })),
  ];
  const result = uniqueJobs(jobs, ['known'], '2026-12-05');
  assert.deepEqual(result.map(({ id }) => id), ['first', 'job-0', 'job-1', 'job-2', 'job-3', 'job-4', 'job-5', 'job-6']);
});

test('keyless search returns snapshots and returns zero new jobs on a second run', async () => {
  const first = await runAgent(newProfile, []);
  assert.equal(first.source, 'sample');
  assert.equal(first.steps.length, 6);
  assert.ok(first.jobs.length > 0 && first.jobs.length <= 8);
  assert.ok(first.jobs.every((job) => job.sourceUrl.startsWith('https://')));
  const second = await runAgent(newProfile, first.jobs.map(({ id }) => id));
  assert.equal(second.jobs.length, 0);
  assert.ok(snapshots.some((job) => job.deadline === undefined));
});

test('uses cited search results and leaves unsupported dates empty', async () => {
  const posting = { company: 'Example Co', title: 'Frontend', sourceUrl: 'https://example.org/careers/123', requiredQuote: 'React experience' };
  const fakeGemini = async (request) => {
    assert.equal(request.search, true);
    assert.ok(!request.input.includes(newProfile.resumeText));
    return {
      data: { jobs: [posting, { ...posting, title: 'Uncited', sourceUrl: 'https://example.net/unknown' }] },
      grounding: { groundingChunks: [{ web: { uri: posting.sourceUrl } }] },
    };
  };
  const first = await runAgent(newProfile, [], fakeGemini);
  assert.equal(first.source, 'gemini');
  assert.equal(first.jobs.length, 1);
  assert.equal(first.jobs[0].sourceUrl, posting.sourceUrl);
  assert.equal(first.jobs[0].deadline, undefined);
  assert.deepEqual(first.jobs[0].requiredSkills, ['React']);
  assert.equal((await runAgent(newProfile, [first.jobs[0].id], fakeGemini)).jobs.length, 0);
});
