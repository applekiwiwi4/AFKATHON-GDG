import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzePosting } from './analyze.mjs';

test('uses the last date in the application range and retains original proof', async () => {
  const line = '접수 기간: 2026.12.01 ~ 2026.12.24';
  const result = await analyzePosting(`[클린미션] 프런트엔드 개발자\n[자격요건] React 경험\n${line}`);
  assert.equal(result.deadline, '2026-12-24');
  assert.equal(result.company, '클린미션');
  assert.equal(result.title, '프런트엔드 개발자');
  assert.ok(result.evidence.some(({ field, quote }) => field === 'deadline' && quote === line));
});

test('omits unknown company and refuses unverified or invalid deadlines', async () => {
  const result = await analyzePosting('[채용] 프런트엔드\n마감일: 2027-02-30\n작성일: 2027-02-10');
  assert.equal(result.company, '');
  assert.equal(result.deadline, undefined);
});
