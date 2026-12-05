// 공고 원문 → Job 규칙 기반 추출. 서버(/api/analyze)가 없거나 실패할 때 쓰는 대체 경로.
// 찾지 못한 값은 지어내지 않고 비운다(마감일은 화면에서 "확인 필요").
import { normalizeSkills, skillsFromResume } from '../../data/score';
import type { Job } from '../../data/types';

type Evidence = NonNullable<Job['evidence']>;

const REQUIRED_RE = /(자격\s*요건|지원\s*자격|필수\s*(요건|사항|역량|조건)?|이런\s*분(을|과)|requirements?|qualifications?|must\s*have)/i;
const PREFERRED_RE = /(우대\s*(사항|조건|요건|역량)?|이런\s*분이면\s*더|preferred|nice\s*to\s*have|plus)/i;
const OTHER_RE = /(주요\s*업무|담당\s*업무|업무\s*내용|하는\s*일|복리\s*후생|혜택|근무\s*(조건|환경|지|형태)|전형\s*절차|채용\s*절차|접수\s*(기간|방법)|마감|회사\s*소개|기타|responsibilities|benefits|about)/i;
const DEADLINE_LINE_RE = /(마감|접수|기간|까지|deadline|due|~)/i;

/** 한 줄에서 스킬 사전에 있는 단어만 찾는다("보유 기술" 섹션 해석을 피하려고 앞에 낱말을 붙인다) */
function skillsInLine(line: string): string[] {
  return skillsFromResume(`요건 ${line}`).filter((s) => !/[:：]/.test(s));
}

const isHeading = (l: string) => l.length <= 30 && !/[.。]$/.test(l);

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function validDate(y: number, m: number, d: number): string | undefined {
  const t = new Date(Date.UTC(y, m - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return undefined;
  return `${y}-${pad(m)}-${pad(d)}`;
}

const PAST_DAYS_NEXT_YEAR = 60;

/** 줄 안의 마지막 날짜(기간이면 끝 날짜). 연도가 없으면 올해, 60일 넘게 과거면 다음 해로 본다 */
export function lastDateIn(line: string, today: Date = new Date()): string | undefined {
  const found: { at: number; date: string }[] = [];
  const full = /(20\d{2})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/g;
  let m: RegExpExecArray | null;
  const taken: [number, number][] = [];
  while ((m = full.exec(line))) {
    const d = validDate(+m[1], +m[2], +m[3]);
    if (d) found.push({ at: m.index, date: d });
    taken.push([m.index, m.index + m[0].length]);
  }
  // "26.12.24"처럼 점으로 쓴 두 자리 연도
  const yy = /(\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})/g;
  while ((m = yy.exec(line))) {
    const at = m.index;
    if (taken.some(([a, b]) => at >= a && at < b)) continue;
    if (/[\d.]/.test(line[at - 1] ?? '') || /\d/.test(line[at + m[0].length] ?? '')) continue;
    const d = validDate(2000 + +m[1], +m[2], +m[3]);
    if (!d) continue;
    found.push({ at, date: d });
    taken.push([at, at + m[0].length]);
  }
  const short = /(\d{1,2})\s*(?:월\s*|[./]\s*)(\d{1,2})\s*일?/g;
  while ((m = short.exec(line))) {
    const at = m.index;
    if (taken.some(([a, b]) => at >= a && at < b)) continue;
    if (/\d/.test(line[at - 1] ?? '') || /[\d:]/.test(line[at + m[0].length] ?? '')) continue;
    // 연도가 없으면 올해로 읽되, 오늘보다 60일 넘게 과거면 다음 해로 본다(12월에 본 "1월 5일 마감").
    // 며칠 전에 지난 날짜는 그대로 둬서 '마감'으로 보이게 한다(1년 뒤로 밀면 열린 공고처럼 보인다).
    const y = today.getFullYear();
    let d = validDate(y, +m[1], +m[2]);
    if (d) {
      const daysAgo = (Date.UTC(y, today.getMonth(), today.getDate()) - Date.UTC(y, +m[1] - 1, +m[2])) / 86_400_000;
      if (daysAgo > PAST_DAYS_NEXT_YEAR) d = validDate(y + 1, +m[1], +m[2]);
    }
    if (d) found.push({ at, date: d });
  }
  found.sort((a, b) => a.at - b.at);
  return found.at(-1)?.date;
}

function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function pasteId(text: string): string {
  return `paste-${hash(text.replace(/\s+/g, ' ').trim())}`;
}

function guessCompany(lines: string[]): string {
  for (const l of lines) {
    const m = /^(?:회사명|기업명|회사|company)\s*[:：]\s*(.+)$/i.exec(l);
    if (m) return m[1].trim();
  }
  for (const l of lines.slice(0, 5)) {
    const b = /^[[【(]\s*([^\]】)]{2,30})\s*[\]】)]/.exec(l);
    if (b) return b[1].trim();
    const c = /((?:\(주\)|㈜|주식회사)\s*[가-힣A-Za-z0-9&.]+|[가-힣A-Za-z0-9&.]+\s*(?:\(주\)|㈜|주식회사))/.exec(l);
    if (c) return c[1].trim();
  }
  return '';
}

function guessTitle(lines: string[], company: string): string {
  for (const l of lines) {
    const m = /^(?:모집\s*(?:부문|분야|직무)|포지션|직무|position|job\s*title)\s*[:：]\s*(.+)$/i.exec(l);
    if (m) return m[1].trim();
  }
  const first = lines.find((l) => l && !/^(?:회사명|기업명|회사|company)\s*[:：]/i.test(l)) ?? '';
  const t = first.replace(/^[[【(][^\]】)]*[\]】)]\s*/, '').replace(company, '').replace(/^[\s\-|·:]+/, '').trim();
  return (t || first).slice(0, 80);
}

/** 원문에서 회사·직무·마감일·필수/우대 스킬과 근거 문장을 뽑는다 */
export function ruleExtract(text: string, today: Date = new Date()): Job {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/^[\s\-*•·▶■□●○✔✓>]+/, '').trim()).filter(Boolean);
  const required: string[] = [];
  const preferred: string[] = [];
  const unsorted: string[] = [];
  const evidence: Evidence = [];
  let deadline: string | undefined;
  let section: 'required' | 'preferred' | 'other' | undefined;

  for (const l of lines) {
    if (isHeading(l) || /[:：]/.test(l.slice(0, 14))) {
      const head = l.split(/[:：]/)[0];
      if (PREFERRED_RE.test(head)) section = 'preferred';
      else if (REQUIRED_RE.test(head)) section = 'required';
      else if (OTHER_RE.test(head) && isHeading(head)) section = 'other';
    }
    if (!deadline && DEADLINE_LINE_RE.test(l)) {
      const d = lastDateIn(l, today);
      if (d) {
        deadline = d;
        evidence.push({ field: 'deadline', quote: l.slice(0, 200) });
      }
    }
    const found = skillsInLine(l);
    if (!found.length) continue;
    // 같은 줄에 "우대"가 있으면 구역과 무관하게 우대로 본다
    const target = /우대|preferred|plus/i.test(l) ? 'preferred' : section;
    if (target === 'required') {
      required.push(...found);
      evidence.push({ field: 'required', quote: l.slice(0, 200) });
    } else if (target === 'preferred') {
      preferred.push(...found);
      evidence.push({ field: 'preferred', quote: l.slice(0, 200) });
    } else unsorted.push(...found);
  }

  let requiredSkills = normalizeSkills(required);
  // 자격 요건 구역을 못 찾았으면 본문에서 찾은 스킬을 필수로 둔다(사용자가 미리보기에서 고칠 수 있다)
  if (!requiredSkills.length) requiredSkills = normalizeSkills(unsorted);
  const reqKeys = new Set(requiredSkills.map((s) => s.toLowerCase()));
  const preferredSkills = normalizeSkills(preferred).filter((s) => !reqKeys.has(s.toLowerCase()));
  const company = guessCompany(lines);

  return {
    id: pasteId(text),
    company,
    title: guessTitle(lines, company),
    deadline,
    requiredSkills,
    preferredSkills,
    evidence: evidence.slice(0, 12),
    rawText: text.trim().slice(0, 8000),
    collectedAt: Date.now(),
    origin: 'paste',
  };
}
