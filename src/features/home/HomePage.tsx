import { getProfile, saveProfile } from '../../data/store';
import { exampleProfile } from './exampleProfile';
import './home.css';

export interface HomePageProps {
  /** 화면 이동. 기본은 해시 라우터 */
  navigate?: (hash: string) => void;
}

const go = (hash: string) => {
  window.location.hash = hash;
};

const STEPS = [
  { n: 1, title: '조건과 경험을 한 번만 적기', body: '희망 직무, 근무 조건, 이력을 적어 두면 다음부터는 다시 입력하지 않습니다.' },
  { n: 2, title: '에이전트가 공고를 찾아 대조', body: '새 공고를 찾고, 필수·우대 요건을 뽑아 내 경험과 맞춰 적합도를 계산합니다.' },
  { n: 3, title: '공고별 준비 계획 받기', body: '부족한 스킬, 마감에서 거꾸로 계산한 할 일, 지원동기 초안을 근거 문장과 함께 보여 줍니다.' },
];

export default function HomePage({ navigate = go }: HomePageProps) {
  const hasProfile = Boolean(getProfile());

  const startWithExample = () => {
    saveProfile(exampleProfile());
    navigate('#/board');
  };

  return (
    <main className="jm-home">
      <header className="jm-home__hero">
        <p className="jm-home__brand">JobMate</p>
        <h1>공고 찾기부터 준비 계획까지, 취업 준비를 대신 정리해 주는 에이전트</h1>
        <p className="jm-home__lead">
          희망 조건과 내 경험을 한 번 적어 두면 새 공고를 찾아 내 경험과 대조하고, 공고마다 무엇을 준비해야 하는지 알려 줍니다.
        </p>
        <div className="jm-home__actions">
          <button type="button" className="jm-home__primary" onClick={startWithExample}>
            예시 프로필로 체험하기
          </button>
          <a className="jm-home__secondary" href="#/profile">
            내 프로필로 시작하기
          </a>
        </div>
        <p className="jm-home__note">가입과 설치 없이 바로 씁니다. 입력한 내용은 이 브라우저에만 저장됩니다.</p>
        {hasProfile && (
          <p className="jm-home__note">
            저장된 프로필이 있습니다. <a href="#/board">내 공고 보드 열기</a>
          </p>
        )}
      </header>

      <section aria-label="사용 방법">
        <h2>이렇게 동작합니다</h2>
        <ol className="jm-home__steps">
          {STEPS.map((s) => (
            <li key={s.n}>
              <span className="jm-home__num" aria-hidden="true">{s.n}</span>
              <div>
                <strong>{s.title}</strong>
                <p>{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
