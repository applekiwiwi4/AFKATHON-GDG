// 예시 프로필과 실제 공고 스냅샷 (P1 src/sample/ 대체본). 공고는 출처 확인된 것만 넣는다.
import type { Job, Profile } from '../data/types';

export const SAMPLE_PROFILE: Profile = {
  role: '프런트엔드 개발자 (신입)',
  conditions: '서울·판교, 정규직, 신입~1년',
  resumeText: '보유 기술: JavaScript, TypeScript, React, HTML, CSS, Git\n\n프로젝트\n- React와 TypeScript로 팀 일정 관리 웹앱 개발(4인, 3개월)\n- REST API 연동, 반응형 UI 구현',
  skills: ['JavaScript', 'TypeScript', 'React', 'HTML', 'CSS', 'Git'],
};

const COLLECTED = Date.UTC(2026, 11, 5, 5, 40); // 2026-12-05 14:40 KST 확인

// 2026-12-05 14:40 KST에 원문 페이지에서 직접 확인한 공고. 마감 배너가 붙은 공고는 제외했다.
// 페이지에 자격요건으로 적힌 기술만 넣었고, 없는 값(우대사항·명시 마감일)은 비웠다.
export const SAMPLE_JOBS: Job[] = [
  {
    id: 'wanted-397325', company: '스탯', title: 'Product Engineer (Frontend)',
    location: '서울 강남구', experience: '경력 3년 이상', deadline: '2027-01-08',
    requiredSkills: ['TypeScript', 'React', 'Next.js'], preferredSkills: [],
    sourceUrl: 'https://www.wanted.co.kr/wd/397325',
    evidence: [
      { field: 'required', quote: 'TypeScript, React, Next.js 기반의 웹 서비스 설계 및 개발 경험이 있으며' },
      { field: 'deadline', quote: '마감일 2027.01.08' },
    ],
    collectedAt: COLLECTED, origin: 'sample',
  },
  {
    id: 'wanted-350601', company: '스펙터', title: 'Frontend Engineer (React / Nextjs)',
    location: '서울 강남구', experience: '경력 2-7년',
    requiredSkills: ['React', 'TypeScript', 'Next.js', 'React Query', 'Zustand', 'Tailwind CSS', 'Git'], preferredSkills: [],
    sourceUrl: 'https://www.wanted.co.kr/wd/350601',
    evidence: [{ field: 'required', quote: 'React + TypeScript 기반 프론트엔드 실무 개발 경험이 3년+ 있으신 분' }],
    collectedAt: COLLECTED, origin: 'sample',
  },
  {
    id: 'wanted-375849', company: '링크알파(LinqAlpha)', title: 'Frontend Engineer, AI Agent Product',
    location: '서울 서초구', experience: '경력 7-14년',
    requiredSkills: ['React', 'TypeScript'], preferredSkills: [],
    sourceUrl: 'https://www.wanted.co.kr/wd/375849',
    evidence: [{ field: 'required', quote: 'React와 TypeScript 기반 대규모 애플리케이션의 아키텍처를 직접 설계하고' }],
    collectedAt: COLLECTED, origin: 'sample',
  },
  {
    id: 'toss-5622038003', company: '토스뱅크', title: 'Frontend Developer (Product)',
    employmentType: '정규직',
    requiredSkills: [], preferredSkills: [],
    sourceUrl: 'https://toss.im/career/job-detail?gh_jid=5622038003',
    evidence: [{ field: 'required', quote: 'SSR 및 인앱 웹앱 개발 경험이 있으신 분을 찾고 있어요.' }],
    collectedAt: COLLECTED, origin: 'sample',
  },
];
