// 적합도·D-day·우선순위 계산 (LLM 없음, 브라우저에서 즉시 계산)
import type { AppStatus, Job, Match } from './types';

/** 별칭 → 표준 이름. 키는 소문자·공백 제거 형태 */
const ALIASES: Record<string, string> = {
  python: 'Python', 파이썬: 'Python', py: 'Python',
  javascript: 'JavaScript', js: 'JavaScript', 자바스크립트: 'JavaScript', es6: 'JavaScript',
  typescript: 'TypeScript', ts: 'TypeScript', 타입스크립트: 'TypeScript',
  java: 'Java', 자바: 'Java',
  kotlin: 'Kotlin', 코틀린: 'Kotlin',
  go: 'Go', golang: 'Go',
  c: 'C', 'c++': 'C++', cpp: 'C++', 'c#': 'C#', csharp: 'C#',
  swift: 'Swift', rust: 'Rust', dart: 'Dart', ruby: 'Ruby', php: 'PHP', scala: 'Scala',
  react: 'React', 'react.js': 'React', reactjs: 'React', 리액트: 'React',
  'next.js': 'Next.js', nextjs: 'Next.js', next: 'Next.js',
  vue: 'Vue', 'vue.js': 'Vue', vuejs: 'Vue', 뷰: 'Vue',
  angular: 'Angular', svelte: 'Svelte',
  'node.js': 'Node.js', nodejs: 'Node.js', node: 'Node.js', 노드: 'Node.js',
  express: 'Express', nestjs: 'NestJS', 'nest.js': 'NestJS',
  spring: 'Spring', springboot: 'Spring', 스프링: 'Spring', 스프링부트: 'Spring',
  django: 'Django', flask: 'Flask', fastapi: 'FastAPI',
  html: 'HTML', html5: 'HTML', css: 'CSS', css3: 'CSS', tailwind: 'Tailwind CSS', tailwindcss: 'Tailwind CSS',
  sql: 'SQL', mysql: 'MySQL', postgresql: 'PostgreSQL', postgres: 'PostgreSQL', oracle: 'Oracle',
  mongodb: 'MongoDB', mongo: 'MongoDB', redis: 'Redis',
  aws: 'AWS', 'amazonwebservices': 'AWS', gcp: 'GCP', googlecloud: 'GCP', azure: 'Azure',
  docker: 'Docker', 도커: 'Docker', kubernetes: 'Kubernetes', k8s: 'Kubernetes', 쿠버네티스: 'Kubernetes',
  git: 'Git', github: 'GitHub', 깃: 'Git',
  linux: 'Linux', 리눅스: 'Linux',
  'ci/cd': 'CI/CD', cicd: 'CI/CD',
  graphql: 'GraphQL', rest: 'REST API', restapi: 'REST API', 'restfulapi': 'REST API',
  android: 'Android', 안드로이드: 'Android', ios: 'iOS', flutter: 'Flutter', 플러터: 'Flutter', reactnative: 'React Native',
  figma: 'Figma', 피그마: 'Figma',
  tensorflow: 'TensorFlow', pytorch: 'PyTorch', 'scikit-learn': 'scikit-learn', sklearn: 'scikit-learn',
  pandas: 'Pandas', numpy: 'NumPy', 머신러닝: 'Machine Learning', machinelearning: 'Machine Learning', ml: 'Machine Learning',
  딥러닝: 'Deep Learning', deeplearning: 'Deep Learning', llm: 'LLM',
  excel: 'Excel', 엑셀: 'Excel', tableau: 'Tableau', 태블로: 'Tableau',
  jira: 'Jira', 지라: 'Jira', notion: 'Notion', 노션: 'Notion',
};

/** 본문 스캔에서 오탐이 많은 짧은 별칭은 제외 */
const SCAN_SKIP = new Set(['c', 'go', 'ts', 'js', 'py', 'ml', 'next', 'node', 'rest', '뷰', '깃', '자바', '노드']);

const key = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/** 이름 하나 정규화: 별칭이면 표준명, 아니면 앞뒤 공백 정리한 원문 */
export function normalizeSkill(name: string): string {
  const t = name.trim();
  return ALIASES[key(t)] ?? t;
}

/** 정규화 + 빈값 제거 + 중복 제거(대소문자 무시), 입력 순서 유지 */
export function normalizeSkills(names: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const n of names) {
    if (typeof n !== 'string') continue;
    const s = normalizeSkill(n);
    if (!s) continue;
    const k = key(s);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
  }
  return out;
}

const SECTION_RE = /^\s*[#\-*\[(【]*\s*(보유\s*기술|기술\s*스택|보유\s*스킬|skills?|tech\s*stack)\s*[\])】]*\s*[:：]?\s*(.*)$/i;
const HEADING_RE = /^\s*(#{1,6}\s|\[.+\]\s*$|【.+】\s*$|[가-힣A-Za-z ]{2,20}\s*[:：]\s*$)/;

/**
 * 이력 텍스트에서 스킬 추출.
 * "보유 기술" 섹션이 있으면 그 목록만 읽는다(본문 전체를 훑으면 적합도가 부풀려짐).
 * 없으면 본문에서 별칭 사전에 있는 단어만 찾는다.
 */
export function skillsFromResume(text: string): string[] {
  if (!text) return [];
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => SECTION_RE.test(l));
  if (start >= 0) {
    const chunk: string[] = [];
    const inline = lines[start].match(SECTION_RE)?.[2] ?? '';
    if (inline.trim()) chunk.push(inline);
    // 섹션 줄에 목록이 같이 있으면 그 줄에서 끝낸다(다음 줄은 다른 항목)
    for (let i = start + 1; !inline.trim() && i < lines.length; i++) {
      const l = lines[i];
      if (!l.trim()) {
        if (chunk.length) break;
        continue;
      }
      if (HEADING_RE.test(l) && !/[,，/·|]/.test(l)) break;
      if (/^[^:：]{1,20}[:：]\s*\S/.test(l.replace(/^[\s\-*•]+/, ''))) break; // '프로젝트: ...' 같은 다른 항목
      chunk.push(l);
    }
    const items = chunk
      .join(',')
      .split(/[,，/·|\n;•]+/)
      .map((s) => s.replace(/^[\s\-*•]+/, '').replace(/\(.*?\)/g, '').trim())
      .filter((s) => s && s.length <= 30);
    return normalizeSkills(items);
  }
  // 섹션이 없으면 사전에 있는 단어만 (한글은 조사가 붙으므로 부분 일치, 영문은 단어 경계)
  const hits: { at: number; name: string }[] = [];
  const lower = text.toLowerCase();
  for (const [alias, name] of Object.entries(ALIASES)) {
    if (SCAN_SKIP.has(alias)) continue;
    let at = -1;
    if (/[가-힣]/.test(alias)) at = lower.indexOf(alias);
    else {
      const esc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = new RegExp(`(^|[^a-z0-9+#])${esc}(?![a-z0-9+#])`).exec(lower);
      if (m) at = m.index + m[1].length;
    }
    if (at >= 0) hits.push({ at, name });
  }
  hits.sort((a, b) => a.at - b.at);
  const found = hits.map((h) => h.name);
  return normalizeSkills(found);
}

function split(want: string[], have: Set<string>) {
  const matched: string[] = [];
  const missing: string[] = [];
  for (const s of normalizeSkills(want)) (have.has(key(s)) ? matched : missing).push(s);
  return { matched, missing };
}

/** 적합도 = 필수 충족률×80 + 우대 충족률×20. 필수가 없으면 우대만(×100), 둘 다 없으면 0 */
export function matchScore(skills: string[], job: Job): Match {
  const have = new Set(normalizeSkills(skills).map(key));
  const r = split(job.requiredSkills ?? [], have);
  for (const group of job.requiredAnyOf ?? []) {
    const names = normalizeSkills(group);
    if (!names.length) continue;
    const held = names.find((n) => have.has(key(n)));
    if (held) r.matched.push(held);
    else r.missing.push(names.join(' 또는 '));
  }
  const p = split(job.preferredSkills ?? [], have);
  const rTotal = r.matched.length + r.missing.length;
  const pTotal = p.matched.length + p.missing.length;
  let score = 0;
  if (rTotal && pTotal) score = (r.matched.length / rTotal) * 80 + (p.matched.length / pTotal) * 20;
  else if (rTotal) score = (r.matched.length / rTotal) * 100;
  else if (pTotal) score = (p.matched.length / pTotal) * 100;
  return {
    score: Math.round(score),
    matchedRequired: r.matched,
    missingRequired: r.missing,
    matchedPreferred: p.matched,
    missingPreferred: p.missing,
  };
}

/** 공고에 대조할 기술 요건(필수·우대)이 하나라도 있는가. 없으면 적합도는 '판단 불가' */
export function hasSkillRequirements(job: Job): boolean {
  return normalizeSkills([...(job.requiredSkills ?? []), ...(job.requiredAnyOf ?? []).flat(), ...(job.preferredSkills ?? [])]).length > 0;
}

/** 마감까지 남은 일수(오늘=0, 지남=음수). 마감일 없거나 형식 오류면 undefined */
export function dDay(deadline?: string, today: Date = new Date()): number | undefined {
  if (!deadline) return undefined;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deadline.trim());
  if (!m) return undefined;
  const d = Date.UTC(+m[1], +m[2] - 1, +m[3]);
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  if (Number.isNaN(d)) return undefined;
  return Math.round((d - t) / 86_400_000);
}

export type DeadlineState = 'closed' | 'soon' | 'open' | 'unknown';

/** 마감(지남) / 임박(7일 이내) / 진행 / 확인 필요 */
export function deadlineState(deadline?: string, today: Date = new Date()): DeadlineState {
  const d = dDay(deadline, today);
  if (d === undefined) return 'unknown';
  if (d < 0) return 'closed';
  if (d <= 7) return 'soon';
  return 'open';
}

/** 'D-3', 'D-Day', '마감', '확인 필요' */
export function dDayLabel(deadline?: string, today: Date = new Date()): string {
  const d = dDay(deadline, today);
  if (d === undefined) return '확인 필요';
  if (d < 0) return '마감';
  if (d === 0) return 'D-Day';
  return `D-${d}`;
}

/** 추천 목록: 지원 완료·제외·마감 지난 공고 제외 → 적합도 높은 순(기술 요건 없는 공고는 맨 뒤) → 마감 가까운 순(마감 미상은 뒤) */
export function rankJobs(
  jobs: Job[],
  skills: string[],
  statusOf: (id: string) => AppStatus,
  today: Date = new Date(),
): Job[] {
  return jobs
    .filter((j) => {
      const s = statusOf(j.id);
      if (s === 'applied' || s === 'excluded') return false;
      const d = dDay(j.deadline, today);
      return d === undefined || d >= 0;
    })
    .map((j) => ({ j, score: hasSkillRequirements(j) ? matchScore(skills, j).score : -1, d: dDay(j.deadline, today) ?? Number.POSITIVE_INFINITY }))
    .sort((a, b) => b.score - a.score || a.d - b.d)
    .map((x) => x.j);
}

/** 마감 임박 순(안정 정렬). 마감일을 모르는 공고는 맨 뒤 */
export function sortByDeadline(jobs: Job[], today: Date = new Date()): Job[] {
  const d = (j: Job) => dDay(j.deadline, today) ?? Number.POSITIVE_INFINITY;
  return [...jobs].sort((a, b) => d(a) - d(b));
}
