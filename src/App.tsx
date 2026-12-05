import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import HomePage from './features/home/HomePage';
import ProfilePage from './features/profile/ProfilePage';
import BoardPage from './features/board/BoardPage';
import JobDetailPage from './features/job/JobDetailPage';
import AgentRunPanel from './features/run/AgentRunPanel';

// 해시 라우터: #/ · #/profile · #/board · #/job/:id
function useHash() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  useEffect(() => {
    const onChange = () => {
      const next = window.location.hash || '#/';
      // 화면 전환 효과(View Transitions). 지원하지 않는 브라우저는 바로 바꾼다. 모양은 styles/theme.css
      const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
      if (typeof doc.startViewTransition === 'function') doc.startViewTransition(() => flushSync(() => setHash(next)));
      else setHash(next);
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/profile') return <ProfilePage />;
  if (path === '/board') return <BoardPage topSlot={<AgentRunPanel />} />;
  const job = path.match(/^\/job\/(.+)$/);
  if (job) return <JobDetailPage id={decodeURIComponent(job[1])} />;
  return <HomePage />;
}
