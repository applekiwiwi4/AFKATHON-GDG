import { useState } from 'react';
import { getProfile, listJobs, setLastRun, upsertJobs } from '../../data/store';
import type { AgentRunResult, AgentStep, Profile } from '../../data/types';
import { runSample, STEP_KEYS, STEP_LABELS } from './sampleRunner';
import './run.css';

export interface AgentRunPanelProps {
  /** 실제 실행기(서버). 없거나 실패하면 예시 실행기로 대체 */
  runAgent?: (profile: Profile | undefined, knownJobIds: string[], onStep?: (s: AgentStep[]) => void) => Promise<AgentRunResult>;
}

const ICON: Record<AgentStep['status'], string> = { pending: '○', running: '◐', done: '●', failed: '✕' };

export default function AgentRunPanel({ runAgent }: AgentRunPanelProps) {
  const [steps, setSteps] = useState<AgentStep[]>(STEP_KEYS.map((key) => ({ key, label: STEP_LABELS[key], status: 'pending' })));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();

  const run = async () => {
    setBusy(true);
    setMsg(undefined);
    const profile = getProfile();
    const known = listJobs().map((j) => j.id);
    let res: AgentRunResult;
    let note = '';
    try {
      res = runAgent ? await runAgent(profile, known, setSteps) : await runSample(profile, known, setSteps);
    } catch {
      note = ' (서버 연결 실패로 예시 데이터를 사용했어요)';
      res = await runSample(profile, known, setSteps);
    }
    const added = upsertJobs(res.jobs);
    setLastRun(Date.now());
    setMsg(`새로 찾은 공고 ${added}건${res.source === 'sample' ? ' · 예시 스냅샷' : ''}${note}`);
    setBusy(false);
  };

  return (
    <section className="jm-run">
      <button type="button" className="jm-run__btn" onClick={run} disabled={busy}>
        {busy ? '에이전트 실행 중…' : '에이전트 실행'}
      </button>
      <ol className="jm-run__steps">
        {steps.map((s) => (
          <li key={s.key} className={`is-${s.status}`}>
            <span aria-hidden>{ICON[s.status]}</span> {s.label}
            {s.detail && <small> — {s.detail}</small>}
          </li>
        ))}
      </ol>
      {msg && <p className="jm-run__msg" role="status">{msg}</p>}
    </section>
  );
}
