import { useEffect, useState } from 'react';
import { getJob, getPlan, getProfile, getStatus, savePlan } from '../../data/store';
import { dDayLabel, deadlineState, hasSkillRequirements, matchScore, normalizeSkills } from '../../data/score';
import type { AppStatus, Job, Plan, Profile } from '../../data/types';
import { StatusButtons } from '../board/StatusButtons';
import { useStoreValue } from '../board/useStore';
import { rulePlan } from './rulePlan';
import { requestPlan } from './planClient';
import { downloadIcs } from './calendar';
import './job.css';

interface Snap {
  job?: Job;
  profile?: Profile;
  plan?: Plan;
  status: AppStatus;
}

const back = () => {
  window.location.hash = '#/board';
};

export default function JobDetailPage({ id }: { id: string }) {
  const { job, profile, plan: saved, status } = useStoreValue<Snap>(() => ({
    job: getJob(id),
    profile: getProfile(),
    plan: getPlan(id),
    status: getStatus(id),
  }));

  const skills = normalizeSkills(profile?.skills ?? []);
  const match = job ? matchScore(skills, job) : undefined;
  const plan = saved ?? (job && match ? rulePlan(job, match, profile) : undefined);

  // 처음 열면 규칙 기반 계획을 저장해 두어 체크 상태가 유지되게 한다
  useEffect(() => {
    if (!saved && plan) savePlan(plan);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, !!saved, !!job]);

  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string>();
  const [draft, setDraft] = useState<string>();
  useEffect(() => setDraft(undefined), [id]);

  if (!job || !match || !plan) {
    return (
      <main className="jm-job">
        <button type="button" className="jm-link" onClick={back}>← 보드로</button>
        <p className="jm-empty">공고를 찾을 수 없어요. 보드에서 다시 골라 주세요.</p>
      </main>
    );
  }

  const toggle = (todoId: string) =>
    savePlan({ ...plan, todos: plan.todos.map((t) => (t.id === todoId ? { ...t, done: !t.done } : t)) });
  const regenerate = async () => {
    setBusy(true);
    setNote(undefined);
    const r = await requestPlan(profile, job, match);
    // 이미 체크한 할 일은 같은 문장이면 체크 상태를 이어받는다
    const doneTexts = new Set(plan.todos.filter((t) => t.done).map((t) => t.text));
    savePlan({ ...r.plan, todos: r.plan.todos.map((t) => ({ ...t, done: doneTexts.has(t.text) })) });
    setDraft(undefined);
    setNote(r.fallbackReason ? `${r.fallbackReason}. 부족 스킬과 마감일로 계산한 계획으로 다시 만들었어요.` : 'AI가 계획을 다시 만들었어요.');
    setBusy(false);
  };
  const draftValue = draft ?? plan.coverDraft;
  const draftDirty = draft !== undefined && draft !== plan.coverDraft;
  const saveDraft = () => {
    savePlan({ ...plan, coverDraft: draftValue });
    setDraft(undefined);
    setNote('초안을 저장했어요.');
  };
  const doneCount = plan.todos.filter((t) => t.done).length;
  const ev = (f: 'required' | 'preferred' | 'deadline') => (job.evidence ?? []).filter((e) => e.field === f);
  const dState = deadlineState(job.deadline);
  const hasReq = hasSkillRequirements(job);

  return (
    <main className="jm-job">
      <button type="button" className="jm-link" onClick={back}>← 보드로</button>

      <header className="jm-job__head">
        <div>
          <h1>{job.company}</h1>
          <p className="jm-job__title">{job.title}</p>
          <p className="jm-muted">
            {[job.location, job.employmentType, job.experience].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="jm-job__score">
          <strong>{hasReq ? match.score : '—'}</strong>
          <span>{hasReq ? '적합도' : '판단 불가'}</span>
          <span className={`jm-dday is-${dState}`}>{dDayLabel(job.deadline)}</span>
        </div>
      </header>

      <StatusButtons jobId={job.id} status={status} />

      <section className="jm-sec">
        <h2>적합도 대조표</h2>
        <table className="jm-table">
          <thead>
            <tr><th>구분</th><th>충족</th><th>부족</th></tr>
          </thead>
          <tbody>
            <tr>
              <th>필수 ({match.matchedRequired.length}/{match.matchedRequired.length + match.missingRequired.length})</th>
              <td>{chips(match.matchedRequired, 'ok')}</td>
              <td>{chips(match.missingRequired, 'miss')}</td>
            </tr>
            <tr>
              <th>우대 ({match.matchedPreferred.length}/{match.matchedPreferred.length + match.missingPreferred.length})</th>
              <td>{chips(match.matchedPreferred, 'ok')}</td>
              <td>{chips(match.missingPreferred, 'miss')}</td>
            </tr>
          </tbody>
        </table>
        {!hasReq && <p className="jm-warn">원문에 필수·우대 기술 요건이 적혀 있지 않아 적합도를 계산하지 않았어요. 아래 원문 근거를 직접 확인하세요.</p>}
        <p className="jm-muted">적합도 = 필수 충족률×80 + 우대 충족률×20. 내 스킬: {skills.join(', ') || '없음'}</p>
      </section>

      <section className="jm-sec">
        <h2>준비 할 일 <span className="jm-muted">{doneCount}/{plan.todos.length}</span></h2>
        <ul className="jm-todos">
          {plan.todos.map((t) => (
            <li key={t.id} className={t.done ? 'is-done' : ''}>
              <label>
                <input type="checkbox" checked={!!t.done} onChange={() => toggle(t.id)} />
                <span>{t.text}</span>
              </label>
              {t.dueInDays !== undefined && <span className="jm-tag">{t.dueInDays === 0 ? '오늘' : `${t.dueInDays}일 안에`}</span>}
            </li>
          ))}
        </ul>
        <div className="jm-row">
          <span className="jm-muted">{plan.source === 'gemini' ? 'Gemini가 만든 계획' : '부족 스킬과 마감일로 역산한 규칙 기반 계획'}</span>
          <button type="button" className="jm-secondary" onClick={regenerate} disabled={busy}>
            {busy ? '만드는 중…' : 'AI로 계획 다시 만들기'}
          </button>
          <button type="button" className="jm-secondary" onClick={() => downloadIcs(job, plan)}>
            캘린더로 내보내기
          </button>
        </div>
        {note && <p className="jm-note" role="status">{note}</p>}
      </section>

      <section className="jm-sec">
        <h2>지원동기 초안</h2>
        <textarea
          className="jm-draft"
          rows={10}
          value={draftValue}
          placeholder="지원동기 초안을 직접 고쳐 쓰세요"
          onChange={(e) => setDraft(e.target.value)}
        />
        <div className="jm-row">
          <span className="jm-muted">이력에 없는 경험은 지어내지 않고 <b>[보완 필요]</b>로 표시했어요.</span>
          <button type="button" className="jm-secondary" onClick={saveDraft} disabled={!draftDirty}>
            {draftDirty ? '초안 저장' : '저장됨'}
          </button>
        </div>
      </section>

      <section className="jm-sec">
        <h2>공고 원문 근거</h2>
        {(['required', 'preferred', 'deadline'] as const).map((f) =>
          ev(f).length ? (
            <div key={f}>
              <h3>{f === 'required' ? '필수 요건' : f === 'preferred' ? '우대 사항' : '마감일'}</h3>
              {ev(f).map((e, i) => <blockquote key={i}>{e.quote}</blockquote>)}
            </div>
          ) : null,
        )}
        {!job.evidence?.length && <p className="jm-muted">원문 근거 문장이 없어요.</p>}
        {!job.deadline && <p className="jm-warn">마감일: 확인 필요 (원문에서 찾지 못함)</p>}
        <p className="jm-muted">
          {job.sourceUrl ? <>출처: <a href={job.sourceUrl} target="_blank" rel="noreferrer">{host(job.sourceUrl)}</a> · </> : null}
          수집 {new Date(job.collectedAt).toLocaleDateString('ko-KR')}
        </p>
      </section>
    </main>
  );
}

function chips(list: string[], kind: 'ok' | 'miss') {
  if (!list.length) return <span className="jm-muted">—</span>;
  return list.map((s) => <span key={s} className={`jm-skill is-${kind}`}>{s}</span>);
}

function host(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
