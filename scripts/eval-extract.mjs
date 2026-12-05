#!/usr/bin/env node
// 추출 정확도 측정: 예시 공고(src/sample/jobs.ts)의 원문을 POST /api/analyze 에 넣고,
// 돌아온 필수·우대 스킬을 기준 라벨(같은 파일의 requiredSkills·preferredSkills)과 비교한다.
//
//   node scripts/eval-extract.mjs                      # http://127.0.0.1:8080 (npm run server)
//   node scripts/eval-extract.mjs --url https://...    # 배포본
//   node scripts/eval-extract.mjs --json               # 결과를 JSON으로도 출력
//
// 숫자의 뜻
//   재현율 = 기준 라벨 중 서버가 찾아낸 비율, 정밀도 = 서버가 낸 스킬 중 기준 라벨에 있는 비율
//   일치율 = 교집합 / 합집합 (양쪽이 완전히 같으면 100%)
//   "A 또는 B" 요건(requiredAnyOf)은 묶음 하나를 정답 1건으로 센다
// 스킬 이름은 앱과 같은 별칭 사전(src/data/score.ts normalizeSkills)으로 맞춘 뒤 대소문자·공백을 무시하고 비교한다.
// Node 23.6 이상 필요(.ts 파일을 그대로 읽는다).
import { normalizeSkills } from '../src/data/score.ts';
import { sampleJobs } from '../src/sample/jobs.ts';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const base = opt('--url', process.env.EVAL_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');
const timeoutMs = Number(opt('--timeout', '40000'));
const asJson = args.includes('--json');

const key = (s) => s.toLowerCase().replace(/\s+/g, '');
const toSet = (list) => new Map(normalizeSkills(Array.isArray(list) ? list : []).map((s) => [key(s), s]));
const pct = (n, d) => (d === 0 ? '-' : `${Math.round((n / d) * 100)}%`);

/**
 * 기준(expected)과 추출(got)을 비교해 맞음·놓침·더 나옴을 센다.
 * anyOf("A 또는 B" 묶음)는 묶음 하나를 정답 1건으로 센다: 서버가 묶음의 스킬을 하나라도 내면 맞음이고,
 * 묶음에 속한 스킬을 여러 개 내도 1건으로 친다(더 나옴으로 세지 않음).
 */
function compare(expected, got, anyOf = []) {
  const groups = (Array.isArray(anyOf) ? anyOf : []).map((group) => normalizeSkills(group)).filter((group) => group.length > 0);
  const unitOf = new Map();
  for (const group of groups) for (const name of group) unitOf.set(key(name), group.join(' 또는 '));
  const units = (list) => {
    const out = new Map();
    for (const [k, v] of toSet(list)) {
      const label = unitOf.get(k);
      out.set(label ? key(label) : k, label ?? v);
    }
    return out;
  };
  const e = units([...(Array.isArray(expected) ? expected : []), ...groups.flat()]);
  const g = units(got);
  const hit = [...e.keys()].filter((k) => g.has(k));
  return {
    expected: e.size,
    got: g.size,
    hit: hit.length,
    missed: [...e.entries()].filter(([k]) => !g.has(k)).map(([, v]) => v),
    extra: [...g.entries()].filter(([k]) => !e.has(k)).map(([, v]) => v),
  };
}

async function analyze(text) {
  const res = await fetch(`${base}/api/analyze`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  const job = body?.job ?? body;
  if (!job || !Array.isArray(job.requiredSkills)) throw new Error('응답에 job.requiredSkills 없음');
  return { job, source: body?.source ?? job.source };
}

const rows = [];
const failures = [];
for (const sample of sampleJobs) {
  try {
    const { job, source } = await analyze(sample.rawText ?? '');
    rows.push({
      id: sample.id,
      company: sample.company,
      source,
      // 서버가 "또는" 묶음을 requiredAnyOf로 돌려주면 그 안의 스킬도 추출한 것으로 본다
      required: compare(
        sample.requiredSkills,
        [...job.requiredSkills, ...(Array.isArray(job.requiredAnyOf) ? job.requiredAnyOf.flat() : [])],
        sample.requiredAnyOf,
      ),
      preferred: compare(sample.preferredSkills, job.preferredSkills),
      deadlineExpected: sample.deadline ?? null,
      deadlineGot: job.deadline ?? null,
    });
  } catch (err) {
    failures.push({ id: sample.id, company: sample.company, error: err?.cause?.code || err?.message || String(err) });
  }
}

const sum = (field, k) => rows.reduce((n, r) => n + r[field][k], 0);
const total = (field) => {
  const expected = sum(field, 'expected');
  const got = sum(field, 'got');
  const hit = sum(field, 'hit');
  return { expected, got, hit, union: expected + got - hit };
};
const req = total('required');
const pref = total('preferred');
const all = { expected: req.expected + pref.expected, got: req.got + pref.got, hit: req.hit + pref.hit, union: req.union + pref.union };

console.log(`추출 정확도 측정: ${base}/api/analyze · 공고 ${sampleJobs.length}건 중 응답 ${rows.length}건, 실패 ${failures.length}건`);
for (const r of rows) {
  const part = (label, c) =>
    `${label} ${c.hit}/${c.expected}` +
    (c.missed.length ? ` 놓침[${c.missed.join(', ')}]` : '') +
    (c.extra.length ? ` 더 나옴[${c.extra.join(', ')}]` : '');
  console.log(`- ${r.company} (${r.id})${r.source ? ` [${r.source}]` : ''}: ${part('필수', r.required)} · ${part('우대', r.preferred)}`);
}
for (const f of failures) console.log(`- 실패 ${f.company} (${f.id}): ${f.error}`);

if (rows.length > 0) {
  const line = (label, t) =>
    `${label}: 재현율 ${pct(t.hit, t.expected)} (${t.hit}/${t.expected}) · 정밀도 ${pct(t.hit, t.got)} (${t.hit}/${t.got}) · 일치율 ${pct(t.hit, t.union)} (${t.hit}/${t.union})`;
  console.log(line('필수 스킬', req));
  console.log(line('우대 스킬', pref));
  console.log(line('전체', all));
  // 마감일은 원문에 적혀 있지 않은 공고가 많다(원티드는 별도 항목). 참고용으로만 센다.
  const withDeadline = rows.filter((r) => r.deadlineExpected);
  const deadlineHit = withDeadline.filter((r) => r.deadlineGot === r.deadlineExpected).length;
  const invented = rows.filter((r) => r.deadlineGot && r.deadlineGot !== r.deadlineExpected).length;
  console.log(`마감일(참고): 기준과 같은 값 ${deadlineHit}/${withDeadline.length}건, 기준과 다른 값을 낸 공고 ${invented}건 (원문에는 마감일 문장이 없음)`);
}
if (asJson) console.log(JSON.stringify({ base, rows, failures, required: req, preferred: pref, all }, null, 2));

if (rows.length === 0) {
  console.log('측정 불가: 서버 응답이 없습니다. `npm run server`로 서버를 띄우거나 --url 로 주소를 지정하세요.');
  process.exit(2);
}
process.exit(failures.length ? 1 : 0);
