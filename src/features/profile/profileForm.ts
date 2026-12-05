// 프로필 입력값 ↔ 저장 형식 변환 (화면과 분리해 테스트한다)
import { normalizeSkills, skillsFromResume } from '../../data/score';
import type { Profile } from '../../data/types';

export interface ProfileForm {
  role: string;
  conditions: string;
  resumeText: string;
  /** 이력에 적지 못한 스킬을 쉼표로 추가 */
  extraSkills: string;
}

const key = (s: string) => s.toLowerCase().replace(/\s+/g, '');

const INLINE_SECTION_RE = /(보유\s*기술|기술\s*스택|보유\s*스킬|skills?|tech\s*stack)\s*[\])】]*\s*[:：]\s*\S/i;

/**
 * score.ts의 skillsFromResume은 "보유 기술: A, B" 다음 줄("프로젝트: ... (담당, 3개월)")까지 스킬로 읽는다.
 * P2 수정 전까지: 목록이 같은 줄에 있으면 그 줄에서 끊고, "이름: 내용" 꼴 항목은 걸러 낸다(TEAM.md 코멘트 참고).
 */
export function resumeSkills(text: string): string[] {
  const cut = text
    .split(/\r?\n/)
    .map((l) => (INLINE_SECTION_RE.test(l) ? `${l}\n` : l))
    .join('\n');
  return skillsFromResume(cut).filter((s) => !/[:：]/.test(s));
}

export function parseExtra(text: string): string[] {
  return normalizeSkills(text.split(/[,，\n;/·|]+/));
}

/** 이력에서 뽑은 스킬과 직접 추가한 스킬(이력과 겹치면 제외) */
export function previewSkills(form: Pick<ProfileForm, 'resumeText' | 'extraSkills'>): { fromResume: string[]; extra: string[] } {
  const fromResume = resumeSkills(form.resumeText);
  const have = new Set(fromResume.map(key));
  return { fromResume, extra: parseExtra(form.extraSkills).filter((s) => !have.has(key(s))) };
}

export function toProfile(form: ProfileForm): Profile {
  const { fromResume, extra } = previewSkills(form);
  return {
    role: form.role.trim(),
    conditions: form.conditions.trim(),
    resumeText: form.resumeText.trim(),
    skills: normalizeSkills([...fromResume, ...extra]),
  };
}

/** 저장된 프로필을 입력 칸으로 되돌린다. 이력에서 다시 뽑히지 않는 스킬은 직접 추가한 것으로 본다 */
export function toForm(p?: Profile): ProfileForm {
  if (!p) return { role: '', conditions: '', resumeText: '', extraSkills: '' };
  const have = new Set(resumeSkills(p.resumeText).map(key));
  return {
    role: p.role,
    conditions: p.conditions,
    resumeText: p.resumeText,
    extraSkills: normalizeSkills(p.skills).filter((s) => !have.has(key(s))).join(', '),
  };
}

/** 저장 전 확인. 문제가 없으면 undefined */
export function validate(form: ProfileForm): string | undefined {
  if (!form.role.trim()) return '희망 직무를 입력해 주세요.';
  if (toProfile(form).skills.length === 0)
    return '보유 스킬을 찾지 못했어요. 이력에 "보유 기술: React, TypeScript"처럼 적거나 아래 칸에 직접 추가해 주세요.';
  return undefined;
}
