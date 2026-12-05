import { useEffect, useState, type ComponentType } from 'react';
import HomePage from './features/home/HomePage';
import ProfilePage from './features/profile/ProfilePage';
import BoardPage from './features/board/BoardPage';
import JobDetailPage from './features/job/JobDetailPage';

// shortcut: P1 AgentRunPanel이 아직 없을 수 있어 glob으로 선택 로드. 파일이 생기면 자동 연결, 이후 일반 import로 교체
const runPanelMod = Object.values(
  import.meta.glob<{ default: ComponentType }>('./features/run/AgentRunPanel.tsx', { eager: true }),
)[0];
const AgentRunPanel = runPanelMod?.default;

// 해시 라우터: #/ · #/profile · #/board · #/job/:id
function useHash() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  useEffect(() => {
    const onChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHash();
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/profile') return <ProfilePage />;
  if (path === '/board') return <BoardPage topSlot={AgentRunPanel ? <AgentRunPanel /> : undefined} />;
  const job = path.match(/^\/job\/(.+)$/);
  if (job) return <JobDetailPage id={decodeURIComponent(job[1])} />;
  return <HomePage />;
}
