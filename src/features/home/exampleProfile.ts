// 예시 프로필. `src/sample/`(예시 데이터 담당)에 Profile 모양의 export가 있으면 그것을 쓰고,
// 없으면 아래 기본값을 쓴다. export 이름에 묶이지 않도록 모양으로 찾는다.
import { skillsFromResume } from '../../data/score';
import type { Profile } from '../../data/types';

const FALLBACK_RESUME = `컴퓨터공학 전공, 2027년 2월 졸업 예정

보유 기술
JavaScript, TypeScript, React, HTML, CSS, Git

프로젝트
- 교내 동아리 일정 관리 웹앱: React와 TypeScript로 화면 개발, 4인 팀에서 프런트엔드 담당
- 개인 블로그: 정적 사이트로 직접 만들어 배포

활동
- 교내 개발 동아리 2년, 신입 부원 대상 React 스터디 진행`;

const isProfile = (v: unknown): v is Profile => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return typeof o.role === 'string' && typeof o.resumeText === 'string' && Array.isArray(o.skills);
};

const sampleModules = import.meta.glob<Record<string, unknown>>('../../sample/*.ts', { eager: true });

function findSampleProfile(): Profile | undefined {
  for (const mod of Object.values(sampleModules)) {
    for (const value of Object.values(mod)) {
      if (isProfile(value)) return value;
    }
  }
  return undefined;
}

/** 저장된 프로필이 예시 프로필 그대로인지(예시 체험 경로는 서버를 기다리지 않는다) */
export function isExampleProfile(profile: Profile): boolean {
  const ex = exampleProfile();
  return profile.role === ex.role && profile.conditions === ex.conditions && profile.resumeText === ex.resumeText;
}

export function exampleProfile(): Profile {
  const found = findSampleProfile();
  if (found) {
    const skills = found.skills.length > 0 ? found.skills : skillsFromResume(found.resumeText);
    return { role: found.role, conditions: found.conditions ?? '', resumeText: found.resumeText, skills };
  }
  return {
    role: '프런트엔드 개발자 (신입)',
    conditions: '서울·경기, 정규직 또는 전환형 인턴',
    resumeText: FALLBACK_RESUME,
    skills: skillsFromResume(FALLBACK_RESUME),
  };
}
