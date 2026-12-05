const kstDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});
const dayMs = 86_400_000;

export function validDeadline(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const instant = new Date(value);
  return Number.isNaN(+instant) || instant.toISOString().slice(0, 10) !== value ? undefined : value;
}

function skillKey(value) {
  return value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
}

const skillAliases = new Map(Object.entries({
  js: 'javascript', 자바스크립트: 'javascript', ts: 'typescript', 타입스크립트: 'typescript',
  py: 'python', 파이썬: 'python', reactjs: 'react', 'react.js': 'react', 리액트: 'react',
  nextjs: 'next.js', nodejs: 'node.js', 자바: 'java', 깃: 'git',
}));

export const canonicalKey = (value) => skillAliases.get(skillKey(value)) ?? skillKey(value);

export function createRulePlan(profile, job, today = new Date()) {
  const held = new Set((profile?.skills ?? []).map(canonicalKey));
  const missing = (skills) => [...new Map(skills.map((skill) => [canonicalKey(skill), skill]))]
    .filter(([key]) => !held.has(key)).map(([, skill]) => skill);
  const required = missing(job.requiredSkills).slice(0, 4);
  const requiredKeys = new Set(job.requiredSkills.map(canonicalKey));
  const preferred = missing(job.preferredSkills).filter((skill) => !requiredKeys.has(canonicalKey(skill))).slice(0, 2);
  const matched = job.requiredSkills.filter((skill) => held.has(canonicalKey(skill)));
  const deadline = validDeadline(job.deadline);
  const dateParts = Object.fromEntries(kstDate.formatToParts(today).map(({ type, value }) => [type, value]));
  const currentDay = Date.parse(`${dateParts.year}-${dateParts.month}-${dateParts.day}`);
  const daysLeft = deadline ? (Date.parse(deadline) - currentDay) / dayMs : undefined;
  const submitOn = daysLeft === undefined ? undefined : Math.max(daysLeft - 1, 0);
  const tasks = [
    ...required.map((skill) => `필수 스킬 ${skill}: 핵심 개념을 정리하고 작은 예제로 증빙을 만드세요.`),
    ...preferred.map((skill) => `우대 스킬 ${skill}: 튜토리얼을 따라 하고 이력에 넣을 결과를 정리하세요.`),
  ];
  if (matched.length) tasks.push(`이력에서 ${matched.slice(0, 3).join(', ')}에 해당하는 구체적인 사례를 골라 정리하세요.`);
  tasks.push('지원동기 초안의 [보완 필요] 항목을 실제 경험으로 채우세요.');
  const todos = tasks.map((task, index) => ({
    id: `t${index + 1}`, text: task, done: false,
    dueInDays: submitOn === undefined ? (index + 1) * 2 : Math.round(((index + 1) * submitOn) / (tasks.length + 1)),
  }));
  todos.push({
    id: `t${todos.length + 1}`, done: false, dueInDays: submitOn,
    text: daysLeft < 0 ? `공고 마감 여부를 확인하세요 (${deadline}).`
      : deadline ? `지원서를 제출하세요 (마감 ${deadline}).` : '공고 원문에서 마감일을 확인한 뒤 지원서를 제출하세요.',
  });
  const focus = matched.length ? matched.slice(0, 3).join(', ') : '공고의 필수 역량';
  const coverDraft = [
    `${job.company}의 ${job.title} 포지션에 지원합니다.`,
    `${focus}과 연결되는 경험은 [보완 필요: 실제 프로젝트, 맡은 역할, 검증할 수 있는 결과]입니다.`,
    `이 역할을 선택한 이유는 [보완 필요: 회사 또는 제품에 관심을 갖게 된 계기]입니다.`,
  ].join('\n\n');
  return { jobId: job.id, todos, coverDraft, source: 'rule' };
}
