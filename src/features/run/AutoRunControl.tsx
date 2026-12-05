// 재방문 자동 실행 UI(P1): 보드에 들어왔을 때 마지막 실행 후 24시간이 지났으면 onRun을 한 번 부르고,
// "새로 찾은 공고 N건" 배지와 자동 실행 켜기·끄기 버튼을 보여 준다.
// 사용: <AutoRunControl onRun={실행 함수} running={실행 중 여부} /> 를 `에이전트 실행` 버튼 아래에 둔다.
import { useEffect, useRef, useState } from 'react';
import { getLastRun, getProfile, listJobs, subscribe } from '../../data/store';
import {
  AUTO_RUN_EVENT,
  autoRunIfDue,
  getAutoRunEnabled,
  lastRunLabel,
  setAutoRunEnabled,
} from './autoRun';
import './autoRun.css';

export interface AutoRunControlProps {
  /** 에이전트 실행(수동 버튼과 같은 함수). 끝나면 resolve. 결과 저장은 이 함수가 한다 */
  onRun: () => Promise<unknown> | unknown;
  /** 수동 실행이 진행 중이면 true (자동 실행 배지 문구에만 쓴다) */
  running?: boolean;
  /** 테스트용 현재 시각 */
  now?: () => number;
}

type AutoState = { phase: 'idle' } | { phase: 'running' } | { phase: 'done'; newCount: number; failed?: boolean };

export function AutoRunControl({ onRun, running = false, now = Date.now }: AutoRunControlProps) {
  const [enabled, setEnabled] = useState(getAutoRunEnabled);
  const [lastRun, setLastRunState] = useState(getLastRun);
  const [auto, setAuto] = useState<AutoState>({ phase: 'idle' });
  const started = useRef(false);
  const onRunRef = useRef(onRun);
  onRunRef.current = onRun;

  useEffect(() => {
    const sync = () => setLastRunState(getLastRun());
    const syncEnabled = () => setEnabled(getAutoRunEnabled());
    const off = subscribe(sync);
    window.addEventListener(AUTO_RUN_EVENT, syncEnabled);
    return () => {
      off();
      window.removeEventListener(AUTO_RUN_EVENT, syncEnabled);
    };
  }, []);

  // 보드 진입 시 한 번만 판정한다(StrictMode의 이중 effect도 ref로 막는다)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    let alive = true;
    void autoRunIfDue({
      enabled: getAutoRunEnabled(),
      hasProfile: getProfile() !== undefined,
      lastRun: getLastRun(),
      now: now(),
      listJobIds: () => listJobs().map((j) => j.id),
      run: async () => {
        if (alive) setAuto({ phase: 'running' });
        const before = getLastRun();
        await onRunRef.current();
        // 실행 함수가 오류를 스스로 처리해도, 마지막 실행 시각이 안 바뀌었으면 실패로 본다
        if (getLastRun() === before) throw new Error('auto run did not finish');
      },
    }).then((r) => {
      if (alive && r.ran) setAuto({ phase: 'done', newCount: r.newCount, failed: r.failed });
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="jm-autorun">
      {auto.phase === 'running' && (
        <p className="jm-autorun__badge" role="status">
          마지막 실행 후 24시간이 지나 자동으로 새 공고를 찾는 중…
        </p>
      )}
      {auto.phase === 'done' && (
        <p className="jm-autorun__badge is-done" role="status">
          {auto.failed
            ? '자동 실행에 실패했어요. 에이전트 실행 버튼으로 다시 시도해 주세요.'
            : `자동 실행 완료 · 새로 찾은 공고 ${auto.newCount}건`}
        </p>
      )}
      <p className="jm-autorun__row">
        <span className="jm-autorun__text">
          마지막 실행: {running ? '실행 중' : lastRunLabel(lastRun, now())} · 재방문 자동 실행(24시간마다){' '}
          <strong>{enabled ? '켜짐' : '꺼짐'}</strong>
        </span>
        <button
          type="button"
          className="jm-autorun__toggle"
          aria-pressed={enabled}
          onClick={() => setAutoRunEnabled(!enabled)}
        >
          {enabled ? '자동 실행 끄기' : '자동 실행 켜기'}
        </button>
      </p>
    </div>
  );
}

export default AutoRunControl;
