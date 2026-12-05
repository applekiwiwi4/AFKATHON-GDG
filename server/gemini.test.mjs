import assert from 'node:assert/strict';
import test from 'node:test';
import { createGemini } from './gemini.mjs';
import { createPlan } from './plan.mjs';

const fixture = { GEMINI_API_KEY: 'test-fixture', GEMINI_MODEL: 'first', GEMINI_FALLBACKS: 'first, second, third' };
const query = { instruction: 'Return JSON.', input: 'test' };
const response = (data) => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(data) }] } }] });

for (const status of [429, 503, 404]) {
  test(`Gemini ${status} tries a different model once under the same timeout`, async () => {
    const models = [];
    const signals = [];
    const gemini = createGemini({ env: fixture, fetchImpl: async (url, options) => {
      models.push(new URL(url).pathname.split('/').at(-1).split(':')[0]);
      signals.push(options.signal);
      return models.length === 1 ? new Response('failed', { status }) : response({ ok: true });
    } });
    assert.deepEqual((await gemini(query)).data, { ok: true });
    assert.deepEqual(models, ['first', 'second']);
    assert.equal(signals[0], signals[1]);
  });
}

test('a non-retryable HTTP response never tries another model', async () => {
  let calls = 0;
  const gemini = createGemini({ env: fixture, fetchImpl: async () => {
    calls += 1;
    return new Response('invalid', { status: 400 });
  } });
  await assert.rejects(gemini(query), /Gemini HTTP 400/);
  assert.equal(calls, 1);
});

test('a timed-out request never tries another model', async () => {
  let calls = 0;
  const gemini = createGemini({ env: fixture, fetchImpl: async (_, { signal }) => {
    calls += 1;
    await new Promise((resolve) => setTimeout(resolve, 10));
    signal.throwIfAborted();
  } });
  await assert.rejects(gemini({ ...query, timeout: 1 }), { name: 'TimeoutError' });
  assert.equal(calls, 1);
});

test('Gemini can add tasks and verbatim experience without inventing personal claims', async () => {
  const job = { id: 'one', title: 'Frontend', company: 'Demo', requiredSkills: ['React'], preferredSkills: [] };
  const experience = 'React로 접근성 개선 프로젝트를 진행했습니다.';
  const profile = { skills: ['React'], resumeText: experience };
  const planWithQuote = await createPlan(profile, job, async () => ({ data: { nextActions: ['키보드 탐색 사례 정리'], experienceQuote: experience } }));
  assert.equal(planWithQuote.source, 'gemini');
  assert.ok(planWithQuote.coverDraft.includes(experience));
  assert.ok(planWithQuote.coverDraft.includes('[보완 필요'));
  assert.equal(planWithQuote.todos.at(-2).text, '키보드 탐색 사례 정리');
  assert.match(planWithQuote.todos.at(-1).text, /제출/);

  const invented = '매출을 10배 높였습니다.';
  const planWithoutQuote = await createPlan(profile, job, async () => ({ data: { nextActions: [], experienceQuote: invented } }));
  assert.equal(planWithoutQuote.source, 'rule');
  assert.ok(!planWithoutQuote.coverDraft.includes(invented));
});
