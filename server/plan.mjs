// 규칙 기반 준비 계획 (키 없이 동작). 클라이언트 src/features/job/rulePlan.ts와 같은 규칙.
const MARK = '[보완 필요]';
const key = (s) => String(s).toLowerCase().replace(/\s+/g, '');

export function dDay(deadline, today = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(deadline ?? '').trim());
  if (!m) return undefined;
  const d = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((d - t) / 86_400_000);
}

export function match(skills, job) {
  const have = new Set((skills ?? []).map(key));
  const split = (list) => {
    const out = { matched: [], missing: [] };
    for (const s of list ?? []) if (typeof s === 'string' && s.trim()) (have.has(key(s)) ? out.matched : out.missing).push(s.trim());
    return out;
  };
  const r = split(job.requiredSkills);
  const p = split(job.preferredSkills);
  return { matchedRequired: r.matched, missingRequired: r.missing, matchedPreferred: p.matched, missingPreferred: p.missing };
}

function spread(n, left) {
  if (left === undefined) return Array.from({ length: n }, (_, i) => (i + 1) * 2);
  const last = Math.max(left - 1, 0);
  return Array.from({ length: n }, (_, i) => Math.max(0, Math.round(((i + 1) * last) / (n + 1))));
}

export function rulePlan(profile, job, today = new Date()) {
  const m = match(profile?.skills, job);
  const left = dDay(job.deadline, today);
  const texts = [];
  for (const s of m.missingRequired.slice(0, 4)) texts.push(`필수 스킬 ${s}: 핵심 개념 정리 후 작은 예제로 증빙 자료 만들기`);
  for (const s of m.missingPreferred.slice(0, 2)) texts.push(`우대 스킬 ${s}: 공식 튜토리얼 1개 따라 하고 이력서 한 줄 추가`);
  if (m.matchedRequired.length) texts.push(`이력서에서 ${m.matchedRequired.slice(0, 3).join(', ')} 경험을 공고 문구에 맞춰 위로 올리기`);
  texts.push(`${job.company} 지원동기 초안의 ${MARK} 부분 채우기`);
  const due = spread(texts.length, left);
  const todos = texts.map((text, i) => ({ id: `t${i + 1}`, text, dueInDays: due[i], done: false }));
  todos.push({
    id: `t${todos.length + 1}`,
    text: job.deadline ? `지원서 제출 (마감 ${job.deadline})` : '지원서 제출 (마감일 확인 필요)',
    dueInDays: left === undefined ? undefined : Math.max(left - 1, 0),
    done: false,
  });
  const have = m.matchedRequired.concat(m.matchedPreferred);
  const role = profile?.role?.trim() || job.title;
  const lines = [
    `${job.company}의 ${job.title} 포지션에 지원합니다.`,
    '',
    have.length
      ? `저는 ${have.slice(0, 4).join(', ')}을(를) 활용해 본 경험이 있으며, 이를 바탕으로 ${role}로서 바로 기여할 수 있습니다. ${MARK}: 이 스킬을 쓴 구체적 프로젝트와 성과(숫자)`
      : `${MARK}: 공고의 요구 역량과 연결되는 내 경험이 이력에 없습니다. 관련 경험을 적어 주세요.`,
  ];
  if (m.missingRequired.length) lines.push('', `${m.missingRequired.join(', ')}은(는) 현재 학습 중이며, ${MARK}: 학습 계획이나 진행 상황`);
  lines.push('', `${job.company}에 지원하는 이유는 ${MARK}: 회사·서비스에 관심을 가진 계기입니다.`);
  return { jobId: job.id, todos, coverDraft: lines.join('\n'), source: 'rule' };
}
