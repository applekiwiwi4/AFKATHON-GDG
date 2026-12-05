import { useEffect, useRef, useState } from 'react';
import { getProfile, listJobs, setLastRun, upsertJobs } from '../../data/store';
import type { AgentRunResult, AgentStep } from '../../data/types';
import { AutoRunControl } from './AutoRunControl';
import { ProgressSummaryLine } from './ProgressSummaryLine';
import { isExampleProfile } from '../home/exampleProfile';
import { initialSteps, type RunAgent } from './sampleRunner';
import { createDefaultRunner } from './serverRunner';
import './run.css';

export interface AgentRunPanelProps {
  /** 에이전트 실행기. 기본: 예시 프로필은 스냅샷으로 바로, 내 프로필은 서버(`/api/agent/run`)로 실행하고 실패하면 스냅샷으로 대체 */
  runAgent?: RunAgent;
  /** 화면에 들어오면 바로 한 번 실행(재방문 자동 실행용) */
  autoStart?: boolean;
  /** 실행이 끝나 저장까지 마쳤을 때 */
  onFinished?: (added: number, result: AgentRunResult) => void;
}

type Phase = 'idle' | 'running' | 'done' | 'failed';

const STATUS_TEXT: Record<AgentStep['status'], string> = {
  pending: '대기',
  running: '진행 중',
  done: '완료',
  failed: '실패',
};

const defaultRunAgent = createDefaultRunner({ isExample: isExampleProfile });

/** 실행 결과를 저장소에 반영하고 새로 추가된 공고 수를 돌려준다. 보드는 store 구독으로 갱신된다. */
export function applyRunResult(result: AgentRunResult, now: number = Date.now()): number {
  const added = upsertJobs(result.jobs);
  setLastRun(now);
  return added;
}

export default function AgentRunPanel({ runAgent = defaultRunAgent, autoStart = false, onFinished }: AgentRunPanelProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [steps, setSteps] = useState<AgentStep[]>(initialSteps);
  const [added, setAdded] = useState(0);
  const [source, setSource] = useState<AgentRunResult['source']>('sample');
  const [message, setMessage] = useState('');
  const [notice, setNotice] = useState('');
  const busy = useRef(false);
  const alive = useRef(true);

  const start = async () => {
    if (busy.current) return;
    const profile = getProfile();
    if (!profile) {
      setPhase('failed');
      setMessage('프로필이 없습니다. 첫 화면에서 예시 프로필로 체험하거나 내 프로필을 먼저 입력해 주세요.');
      return;
    }
    busy.current = true;
    setPhase('running');
    setMessage('');
    setNotice('');
    setSteps(initialSteps());
    try {
      const result = await runAgent(
        profile,
        listJobs().map((j) => j.id),
        (next) => alive.current && setSteps(next),
      );
      const count = applyRunResult(result);
      if (alive.current) {
        if (result.steps.length > 0) setSteps(result.steps);
        setAdded(count);
        setSource(result.source);
        setNotice(result.notice ?? '');
        setPhase('done');
      }
      onFinished?.(count, result);
    } catch {
      if (alive.current) {
        setSteps((prev) => {
          const failAt = prev.findIndex((s) => s.status !== 'done');
          return prev.map((s, i) => (i === failAt ? { ...s, status: 'failed' } : s));
        });
        setPhase('failed');
        setMessage('실행 중 문제가 생겼습니다. 잠시 뒤 다시 실행해 주세요.');
      }
    } finally {
      busy.current = false;
    }
  };

  useEffect(() => {
    alive.current = true;
    if (autoStart) void start();
    return () => {
      alive.current = false;
    };
    // 진입 시 한 번만
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const running = phase === 'running';

  return (
    <section className="jm-run" aria-label="에이전트 실행">
      <div className="jm-run__head">
        <div>
          <h2>취업 준비 에이전트</h2>
          <p className="jm-run__desc">내 조건으로 새 공고를 찾아 요건을 뽑고, 내 경험과 대조합니다.</p>
        </div>
        <button type="button" className="jm-run__button" onClick={() => void start()} disabled={running}>
          {running ? '실행 중…' : phase === 'idle' ? '에이전트 실행' : '에이전트 다시 실행'}
        </button>
      </div>

      {phase !== 'idle' && (
        <ol className="jm-run__steps">
          {steps.map((s, i) => (
            <li key={s.key} className={`jm-run__step is-${s.status}`}>
              <span className="jm-run__no" aria-hidden="true">{i + 1}</span>
              <span className="jm-run__label">{s.label}</span>
              <span className="jm-run__status">{STATUS_TEXT[s.status]}</span>
              {s.detail && <span className="jm-run__detail">{s.detail}</span>}
            </li>
          ))}
        </ol>
      )}

      <div aria-live="polite">
        {phase === 'done' && (
          <p className="jm-run__result">
            <strong>새로 찾은 공고 {added}건</strong>
            {added > 0
              ? ' · 아래 첫 번째 공고의 준비 계획 보기를 눌러 보세요.'
              : ' · 이미 본 공고는 다시 추천하지 않습니다.'}
            {source === 'sample' && !notice && <span className="jm-run__source"> 예시 공고 스냅샷으로 실행했습니다.</span>}
          </p>
        )}
        {phase === 'done' && notice && <p className="jm-run__notice">{notice}</p>}
        {phase === 'failed' && message && (
          <p className="jm-run__error">
            {message} <a href="#/">첫 화면으로</a>
          </p>
        )}
      </div>

      <AutoRunControl onRun={start} running={running} />
      <ProgressSummaryLine />
    </section>
  );
}
