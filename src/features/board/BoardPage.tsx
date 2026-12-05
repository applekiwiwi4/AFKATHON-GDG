import { useState, type ReactNode } from 'react';
import { getProfile, getStatus, listJobs } from '../../data/store';
import { dDayLabel, deadlineState, hasSkillRequirements, matchScore, normalizeSkills, rankJobs, sortByDeadline } from '../../data/score';
import type { AppStatus, Job, Profile } from '../../data/types';
import { StatusButtons, STATUS_LABEL } from './StatusButtons';
import { useStoreValue } from './useStore';
import { summarize } from './summary';
import { AgentTile, Dashboard } from './Dashboard';
import { Count } from './motion';
import './board.css';
import './dashboard.css';

export interface BoardPageProps {
  /** 보드 맨 위에 둘 영역(P1 AgentRunPanel). P4가 라우터에서 넣는다 */
  topSlot?: ReactNode;
  /** 공고 상세로 이동. 기본은 `#/job/:id` */
  onOpenJob?: (id: string) => void;
}

interface Snapshot {
  profile?: Profile;
  jobs: Job[];
  status: Record<string, AppStatus>;
}

function readSnapshot(): Snapshot {
  const jobs = listJobs();
  const status: Record<string, AppStatus> = {};
  for (const j of jobs) status[j.id] = getStatus(j.id);
  return { profile: getProfile(), jobs, status };
}

const openDefault = (id: string) => {
  window.location.hash = `#/job/${encodeURIComponent(id)}`;
};

export function BoardPage({ topSlot, onOpenJob = openDefault }: BoardPageProps) {
  const { profile, jobs, status } = useStoreValue(readSnapshot);
  const [showHidden, setShowHidden] = useState(false);
  const [order, setOrder] = useState<'fit' | 'deadline'>('fit');
  const skills = normalizeSkills(profile?.skills ?? []);
  const statusOf = (id: string) => status[id] ?? 'none';
  const ranked = rankJobs(jobs, skills, statusOf);
  const rankedIds = new Set(ranked.map((j) => j.id));
  const hidden = jobs.filter((j) => !rankedIds.has(j.id));
  const shown = order === 'deadline' ? sortByDeadline(ranked) : ranked;

  return (
    <main className="jm-board">
      {topSlot}

      <header className="jm-board__head">
        <h1>추천 공고</h1>
        <p className="jm-muted">
          {profile
            ? `${profile.role || '희망 직무 미입력'} · 보유 스킬 ${skills.length}개 기준 ${order === 'deadline' ? '마감 가까운 순' : '적합도 높은 순 → 마감 가까운 순'}`
            : '프로필이 없어요. 프로필을 입력하면 내 경험과 대조해 드려요.'}
        </p>
        <nav className="jm-board__links">
          <a className="jm-pill" href="#/profile">{profile ? '프로필 수정' : '프로필 입력하기'}</a>
          <a className="jm-pill" href="#/profile">공고 직접 추가</a>
        </nav>
      </header>

      {ranked.length > 0 && <BoardSummaryStrip ranked={ranked} skills={skills} />}
      <AgentTile />
      <Dashboard jobs={jobs} ranked={ranked} skills={skills} statusOf={statusOf} />

      {ranked.length > 1 && (
        <div className="jm-sort" role="group" aria-label="정렬">
          <button type="button" className="jm-chip" aria-pressed={order === 'fit'} onClick={() => setOrder('fit')}>적합도 순</button>
          <button type="button" className="jm-chip" aria-pressed={order === 'deadline'} onClick={() => setOrder('deadline')}>마감 임박 순</button>
        </div>
      )}

      {ranked.length === 0 ? (
        <section className="jm-empty">
          {jobs.length === 0 ? (
            <p>아직 공고가 없어요. 위의 <b>에이전트 실행</b> 버튼을 누르면 공고를 찾아 내 경험과 대조해 드려요.</p>
          ) : (
            <p>추천할 공고가 없어요. 지원 완료·제외·마감된 공고는 아래 목록에 있어요.</p>
          )}
        </section>
      ) : (
        <ol className="jm-cards">
          {shown.map((job, i) => (
            <JobCard key={job.id} job={job} rank={i + 1} skills={skills} status={statusOf(job.id)} onOpen={onOpenJob} />
          ))}
        </ol>
      )}

      {hidden.length > 0 && (
        <section className="jm-hidden">
          <button type="button" className="jm-link" onClick={() => setShowHidden((v) => !v)}>
            {showHidden ? '숨긴 공고 접기' : `추천에서 빠진 공고 ${hidden.length}건 보기`}
          </button>
          {showHidden && (
            <ul>
              {hidden.map((j) => {
                const st = statusOf(j.id);
                const reason = st === 'applied' || st === 'excluded' ? STATUS_LABEL[st] : '마감';
                return (
                  <li key={j.id}>
                    <span className="jm-tag">{reason}</span> {j.company} · {j.title}{' '}
                    <button type="button" className="jm-link" onClick={() => onOpenJob(j.id)}>
                      상세
                    </button>
                    <StatusButtons jobId={j.id} status={st} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </main>
  );
}

/** 대시보드 원칙: 핵심 숫자 하나를 왼쪽 위에 크게, 나머지는 한 줄 요약. 버튼 없음(로봇 60개 한도 유지) */
function BoardSummaryStrip({ ranked, skills }: { ranked: Job[]; skills: string[] }) {
  const s = summarize(ranked, skills);
  if (!s.top) return null;
  const { job, score, metRequired, totalRequired } = s.top;
  return (
    <section className="jm-summary" aria-label="추천 요약">
      <div className="jm-summary__hero">
        <span className="jm-summary__label">지금 먼저 준비할 공고</span>
        <span className="jm-summary__value">{hasSkillRequirements(job) ? <Count value={score} /> : '–'}<small>/100</small></span>
        <span className="jm-summary__sub">{job.company} · {job.title}</span>
        {totalRequired > 0 && <span className="jm-summary__chip">필수 {metRequired}/{totalRequired} 충족</span>}
      </div>
      <dl className="jm-summary__stats">
        <div><dt>추천 공고</dt><dd>{s.count}건</dd></div>
        <div><dt>마감 7일 이내</dt><dd className={s.soon ? 'is-accent' : undefined}>{s.soon}건</dd></div>
        <div><dt>가장 많이 부족한 필수 스킬</dt><dd>{s.gap ? `${s.gap.skill} (${s.gap.jobs}건)` : '없음'}</dd></div>
      </dl>
    </section>
  );
}

function JobCard({
  job, rank, skills, status, onOpen,
}: { job: Job; rank: number; skills: string[]; status: AppStatus; onOpen: (id: string) => void }) {
  const m = matchScore(skills, job);
  const hasReq = hasSkillRequirements(job);
  const dState = deadlineState(job.deadline);
  return (
    <li className="jm-card" style={{ ['--i' as string]: Math.min(rank - 1, 8) }}>
      <div className="jm-card__top">
        <span className="jm-rank">{rank}</span>
        <div className="jm-card__title">
          <strong>{job.company}</strong>
          <span>{job.title}</span>
        </div>
        <span className={`jm-dday is-${dState}`} title={job.deadline ? `마감 ${job.deadline}` : '원문에서 마감일을 찾지 못함'}>
          {dDayLabel(job.deadline)}
        </span>
      </div>

      <div className="jm-card__meta">
        {hasReq ? (
          <>
            <span className="jm-score" aria-label={`적합도 ${m.score}점`}>
              <span className="jm-score__bar" style={{ width: `${m.score}%` }} />
              <span className="jm-score__num">적합도 <Count value={m.score} /></span>
            </span>
            {m.matchedRequired.length + m.missingRequired.length === 0 ? (
              <span className="jm-muted" style={{ margin: 0 }}>필수 스킬 정보 없음 · 우대 기준</span>
            ) : (
              <span className={m.missingRequired.length ? 'jm-warn' : 'jm-ok'}>
                {m.missingRequired.length ? `부족한 필수 스킬 ${m.missingRequired.length}개` : '필수 스킬 모두 충족'}
              </span>
            )}
          </>
        ) : (
          <span className="jm-muted" style={{ margin: 0 }}>적합도 판단 불가 · 원문에 기술 요건 없음</span>
        )}
        {job.origin === 'paste' && <span className="jm-tag">직접 추가</span>}
      </div>

      {m.missingRequired.length > 0 && (
        <p className="jm-missing">부족: {m.missingRequired.slice(0, 4).join(', ')}{m.missingRequired.length > 4 ? ' 외' : ''}</p>
      )}

      <div className="jm-card__actions">
        <button type="button" className="jm-primary" onClick={() => onOpen(job.id)}>
          준비 계획 보기
        </button>
        <StatusButtons jobId={job.id} status={status} />
      </div>
    </li>
  );
}

export default BoardPage;
