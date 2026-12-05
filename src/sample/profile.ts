// 예시 프로필: `예시 프로필로 체험하기`에서 쓰는 가상의 취업 준비생 1명(실존 인물 아님).
// skills는 resumeText의 "보유 기술" 줄과 같은 목록이다(src/data/score.ts의 skillsFromResume 결과와 일치).
import type { Profile } from '../data/types';

export const sampleProfile: Profile = {
  role: '웹 프런트엔드 개발자 (신입)',
  conditions: '서울, 정규직 또는 전환형 인턴, 신입 지원 가능',
  resumeText: `컴퓨터공학 전공, 2027년 2월 졸업 예정

보유 기술
JavaScript, TypeScript, React, HTML, CSS, Git, SQL, Python, Figma

프로젝트
- 교내 동아리 일정 관리 웹앱 (4인 팀, 프런트엔드 담당): React와 TypeScript로 화면을 만들고 REST API를 연동, 동아리원 약 40명이 한 학기 동안 사용
- 중고 교재 거래 게시판 (개인): React 화면과 SQL 데이터베이스를 연결해 글 등록·검색 기능을 구현하고 직접 배포
- 수강 후기 데이터 분석 (수업 과제): Python으로 후기 3천 건을 정리하고 SQL로 집계

활동
- 교내 개발 동아리 2년, 신입 부원 대상 React 스터디 진행
- 팀 프로젝트에서 Git 브랜치 전략과 코드 리뷰 규칙 정리`,
  skills: ['JavaScript', 'TypeScript', 'React', 'HTML', 'CSS', 'Git', 'SQL', 'Python', 'Figma'],
};
