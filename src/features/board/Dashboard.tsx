import { getLastRun } from '../../data/store';
import { dDay, dDayLabel, hasSkillRequirements, matchScore } from '../../data/score';
import type { AppStatus, Job } from '../../data/types';
import { useStoreValue } from './useStore';
import { AgentOrb, Count, useAgentStatus } from './motion';

/** 추천 공고에서 부족한 필수 스킬을 공고 수가 많은 순으로 n개 (막대 그래프용) */
export function topGaps(ranked: Job[], skills: string[], n = 4): { skill: string; jobs: number }[] {
  const counts = new Map<string, number>();
  for (const job of ranked) for (const s of matchScore(skills, job).missingRequired) counts.set(s, (counts.get(s) ?? 0) + 1);
  return [...counts].map(([skill, jobs]) => ({ skill, jobs })).sort((a, b) => b.jobs - a.jobs || a.skill.localeCompare(b.skill)).slice(0, n);
}

/** 지원 상태별 공고 수 (도넛용) */
export function statusCounts(jobs: Job[], statusOf: (id: string) => AppStatus) {
  const c = { applied: 0, planned: 0, interested: 0, rest: 0 };
  for (const j of jobs) {
    const s = statusOf(j.id);
    if (s === 'applied' || s === 'planned' || s === 'interested') c[s]++;
    else c.rest++;
  }
  return c;
}

export interface DashboardProps {
  jobs: Job[];
  ranked: Job[];
  skills: string[];
  statusOf: (id: string) => AppStatus;
}

const TRACK_DAYS = 30;

/** 보드 대시보드: 에이전트 상태 오브, 지원 현황 도넛, 공고별 적합도 막대, 마감 타임라인, 부족 스킬 막대. 버튼·링크 없음(로봇 60개 한도 유지), 값은 모두 저장소에서 계산 */
export function Dashboard({ jobs, ranked, skills, statusOf }: DashboardProps) {
  const c = statusCounts(jobs, statusOf);
  const total = Math.max(1, jobs.length);
  const seg = [
    { key: 'applied', label: '지원 완료', n: c.applied },
    { key: 'planned', label: '지원 예정', n: c.planned },
    { key: 'interested', label: '관심', n: c.interested },
    { key: 'rest', label: '미분류·제외', n: c.rest },
  ];
  let acc = 0;
  const arcs = seg.map((s) => {
    const pct = (s.n / total) * 100;
    const a = { ...s, pct, start: acc };
    acc += pct;
    return a;
  });
  const bars = ranked.slice(0, 6).map((job, i) => ({ job, rank: i + 1, score: hasSkillRequirements(job) ? matchScore(skills, job).score : 0 }));
  const dots = ranked
    .map((job, i) => ({ job, rank: i + 1, d: dDay(job.deadline) }))
    .filter((x): x is { job: Job; rank: number; d: number } => x.d !== undefined && x.d >= 0);
  const gaps = topGaps(ranked, skills);
  if (jobs.length === 0) return null;

  return (
    <section className="jm-dash" aria-label="대시보드">
      {jobs.length > 0 && (
      <div className="jm-tile jm-tile--donut">
        <span className="jm-donut">
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <mask id="jm-donut-reveal">
              <circle className="jm-donut__reveal" cx="21" cy="21" r="15.915" pathLength={100} />
            </mask>
            <circle className="jm-donut__base" cx="21" cy="21" r="15.915" />
            <g mask="url(#jm-donut-reveal)">
              {arcs.filter((a) => a.key !== 'rest' && a.pct > 0).map((a) => (
                <circle key={a.key} className={`jm-donut__arc is-${a.key}`} cx="21" cy="21" r="15.915" pathLength={100}
                  strokeDasharray={`${a.pct} ${100 - a.pct}`} strokeDashoffset={-a.start} />
              ))}
            </g>
          </svg>
          <span className="jm-donut__num"><Count value={c.applied} /><small>지원 완료</small></span>
        </span>
        <ul className="jm-legend" aria-label="지원 현황">
          {seg.map((s) => (
            <li key={s.key}><i className={`is-${s.key}`} />{s.label}<b><Count value={s.n} /></b></li>
          ))}
        </ul>
      </div>
      )}

      {bars.length > 0 && (
        <div className="jm-tile jm-tile--bars">
          <span className="jm-tile__label">공고별 적합도 <b>상위 {bars.length}건 / 전체 <Count value={ranked.length} />건</b></span>
          <ul className="jm-gaps jm-gaps--fit">
            {bars.map((b) => (
              <li key={b.job.id} style={{ ['--i' as string]: b.rank - 1 }}>
                <span className="jm-gaps__name"><i>{b.rank}</i>{b.job.company}</span>
                <span className="jm-gaps__bar"><span style={{ width: `${Math.max(2, b.score)}%` }} /></span>
                <span className="jm-gaps__num">{b.score}점</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {dots.length > 0 && (
        <div className="jm-tile jm-tile--track">
          <span className="jm-tile__label">마감 타임라인 <b>{dots.filter((x) => x.d <= 7).length}건이 7일 이내</b></span>
          <div className="jm-track__line">
            {dots.map(({ job, rank, d }) => (
              <span key={job.id} className={`jm-track__dot${rank === 1 ? ' is-top' : ''}${d <= 7 ? ' is-soon' : ''}`}
                style={{ left: `${(Math.min(d, TRACK_DAYS) / TRACK_DAYS) * 100}%`, ['--i' as string]: rank - 1 }}
                title={`${rank}순위 ${job.company} · ${dDayLabel(job.deadline)}`}>
                {rank}
              </span>
            ))}
          </div>
          <div className="jm-track__axis"><span>오늘</span><span>D-15</span><span>D-30 이후</span></div>
          <ul className="jm-track__list">
            {[...dots].sort((x, y) => x.d - y.d).slice(0, 4).map(({ job, rank, d }) => (
              <li key={job.id} className={d <= 7 ? 'is-soon' : undefined}><b>{dDayLabel(job.deadline)}</b><i>{rank}</i>{job.company}</li>
            ))}
          </ul>
        </div>
      )}

      {gaps.length > 0 && (
        <div className="jm-tile jm-tile--gaps">
          <span className="jm-tile__label">먼저 갖출 필수 요건 (기술·자격)</span>
          <ul className="jm-gaps">
            {gaps.map((g, i) => (
              <li key={g.skill} style={{ ['--i' as string]: i }}>
                <span className="jm-gaps__name">{g.skill}</span>
                <span className="jm-gaps__bar"><span style={{ width: `${(g.jobs / ranked.length) * 100}%` }} /></span>
                <span className="jm-gaps__num">{g.jobs}건</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/** 에이전트 상태 타일: 지금 하는 일을 큰 글씨와 오브로 보여 준다. 글은 role="status"라 화면 낭독기도 단계 변화를 읽는다. 버튼·링크 없음 */
export function AgentTile() {
  const agent = useAgentStatus();
  const lastRun = useStoreValue(getLastRun);
  const mode = agent.busy ? 'busy' : agent.result ? 'done' : 'idle';
  const lastText = lastRun
    ? `마지막 실행 ${new Date(lastRun).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}`
    : '아직 실행 전';
  return (
    <section className={`jm-tile jm-tile--agent is-${mode}`} aria-label="에이전트 상태">
      <AgentOrb mode={mode} step={agent.no} size={128} />
      <div role="status">
        <span className="jm-tile__label">에이전트가 지금 하는 일</span>
        <strong className="jm-tile__state">{mode === 'busy' ? agent.label || '공고를 찾아 대조하는 중' : mode === 'done' ? '분석 완료' : '대기 중'}</strong>
        <span className="jm-tile__sub">
          {mode === 'busy' ? agent.detail || '끝나면 아래 목록이 바뀝니다' : mode === 'done' ? `${agent.result} · ${lastText}` : lastText}
        </span>
        {mode === 'busy' && agent.total > 0 && (
          <span className="jm-pips">
            {Array.from({ length: agent.total }, (_, i) => (
              <i key={i} className={i + 1 < agent.no ? 'is-done' : i + 1 === agent.no ? 'is-now' : undefined} />
            ))}
            <b>{agent.total}단계 중 {agent.no}단계</b>
          </span>
        )}
      </div>
    </section>
  );
}
