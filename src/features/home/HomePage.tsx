import { saveProfile } from '../../data/store';
import { skillsFromResume } from '../../data/score';
import { SAMPLE_PROFILE } from '../../sample';

export default function HomePage() {
  const trySample = () => {
    saveProfile({ ...SAMPLE_PROFILE, skills: SAMPLE_PROFILE.skills.length ? SAMPLE_PROFILE.skills : skillsFromResume(SAMPLE_PROFILE.resumeText) });
    window.location.hash = '#/board';
  };
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: 16 }}>
      <button type="button" onClick={trySample} style={{ width: '100%', minHeight: 52, border: 0, borderRadius: 12, background: '#3949ab', color: '#fff', fontSize: '1.1rem', fontWeight: 700, cursor: 'pointer' }}>
        예시 프로필로 체험하기
      </button>
      <h1 style={{ fontSize: '1.6rem', margin: '20px 0 8px' }}>JobMate — 취업 준비 에이전트</h1>
      <p>희망 조건과 내 경험을 한 번 적어 두면, 에이전트가 새 공고를 찾아 내 경험과 대조하고 공고별 준비 계획까지 만들어 줍니다.</p>
      <a href="#/profile">내 프로필로 시작하기</a>
    </main>
  );
}
