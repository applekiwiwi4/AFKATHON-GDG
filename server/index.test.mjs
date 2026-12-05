import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start } from './index.mjs';
import { rulePlan } from './plan.mjs';

const job = { id: 'j', company: 'C', title: 'FE', requiredSkills: ['React', 'TypeScript'], preferredSkills: ['AWS'], deadline: '2026-12-20' };

test('rulePlan: missing skills, submit step, [보완 필요]', () => {
  const p = rulePlan({ role: 'FE', skills: ['react'] }, job, new Date(2026, 11, 5));
  assert.equal(p.source, 'rule');
  assert.equal(p.jobId, 'j');
  assert.ok(p.todos.some((t) => t.text.includes('TypeScript')));
  assert.equal(p.todos.at(-1).dueInDays, 14);
  assert.ok(p.coverDraft.includes('[보완 필요]'));
});

test('http: healthz 200, plan 200, bad input 400, unknown 404', async () => {
  const srv = start(0);
  await new Promise((r) => srv.once('listening', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  try {
    assert.equal((await fetch(base + '/healthz')).status, 200);
    const r = await fetch(base + '/api/plan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile: { skills: ['React'] }, job }) });
    assert.equal(r.status, 200);
    const plan = await r.json();
    assert.ok(plan.todos.length > 0 && typeof plan.coverDraft === 'string');
    assert.equal((await fetch(base + '/api/plan', { method: 'POST', body: '{bad' })).status, 400);
    assert.equal((await fetch(base + '/api/plan', { method: 'POST', body: '{}' })).status, 400);
    assert.equal((await fetch(base + '/nope')).status, 404);
  } finally {
    srv.close();
  }
});
