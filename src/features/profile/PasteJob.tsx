import { useState, type FormEvent } from 'react';
import { getProfile, upsertJobs } from '../../data/store';
import { dDayLabel, matchScore, normalizeSkills } from '../../data/score';
import type { Job } from '../../data/types';
import { analyzeJob, type AnalyzeResult } from './analyzeClient';
import { parseExtra } from './profileForm';
import './profile.css';

export interface PasteJobProps {
  /** 테스트·서버 연결 교체용. 기본은 /api/analyze + 규칙 추출 대체 */
  analyze?: (text: string) => Promise<AnalyzeResult>;
}

interface Draft {
  company: string;
  title: string;
  deadline: string;
  required: string;
  preferred: string;
}

const MIN_CHARS = 30;

const toDraft = (j: Job): Draft => ({
  company: j.company,
  title: j.title,
  deadline: j.deadline ?? '',
  required: j.requiredSkills.join(', '),
  preferred: j.preferredSkills.join(', '),
});

/** 미리보기에서 고친 값을 반영한 Job */
export function applyDraft(base: Job, d: Draft): Job {
  const deadline = d.deadline.trim();
  const requiredSkills = parseExtra(d.required);
  const have = new Set(requiredSkills.map((s) => s.toLowerCase()));
  return {
    ...base,
    company: d.company.trim(),
    title: d.title.trim(),
    deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : undefined,
    requiredSkills,
    preferredSkills: parseExtra(d.preferred).filter((s) => !have.has(s.toLowerCase())),
  };
}

export default function PasteJob({ analyze = analyzeJob }: PasteJobProps) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<AnalyzeResult>();
  const [draft, setDraft] = useState<Draft>();
  const [savedId, setSavedId] = useState<string>();

  const onAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (text.trim().length < MIN_CHARS) {
      setError(`공고 원문을 ${MIN_CHARS}자 이상 붙여넣어 주세요. 자격 요건과 우대 사항이 들어 있어야 대조할 수 있어요.`);
      return;
    }
    setBusy(true);
    setError(undefined);
    setSavedId(undefined);
    try {
      const r = await analyze(text);
      setResult(r);
      setDraft(toDraft(r.job));
    } catch {
      setError('분석하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  };

  const set = (k: keyof Draft) => (e: { target: { value: string } }) => {
    setDraft((d) => (d ? { ...d, [k]: e.target.value } : d));
    setSavedId(undefined);
    setError(undefined);
  };

  const job = result && draft ? applyDraft(result.job, draft) : undefined;
  const profile = getProfile();
  const skills = normalizeSkills(profile?.skills ?? []);
  const match = job ? matchScore(skills, job) : undefined;
  const deadlineTyped = draft?.deadline.trim() ?? '';
  const deadlineBad = deadlineTyped !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(deadlineTyped);

  const onSave = () => {
    if (!job) return;
    if (!job.company || !job.title) {
      setError('회사 이름과 직무 이름을 채워 주세요. 원문에서 찾지 못한 값은 직접 적어야 해요.');
      return;
    }
    if (deadlineBad) {
      setError('마감일은 2026-12-31 형식으로 적거나, 모르면 비워 두세요.');
      return;
    }
    upsertJobs([job]);
    setSavedId(job.id);
    setError(undefined);
  };

  return (
    <section className="pf__paste" aria-labelledby="pf-paste-title">
      <h2 id="pf-paste-title">공고 직접 추가</h2>
      <p className="pf__hint">
        에이전트가 찾지 못한 공고는 원문을 붙여넣으면 요건을 뽑아 내 스킬과 바로 대조합니다.
      </p>
      <form className="pf__form" onSubmit={onAnalyze} noValidate>
        <textarea
          name="jobText"
          rows={7}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(undefined);
          }}
          placeholder={'채용 공고 원문을 붙여넣으세요.\n예)\n[○○회사] 프런트엔드 개발자 신입\n자격 요건: React, TypeScript\n우대 사항: AWS 경험\n접수 마감: 2026-12-31'}
        />
        <div className="pf__actions">
          <button type="submit" className="pf__primary" disabled={busy}>
            {busy ? '분석하는 중…' : '분석하기'}
          </button>
        </div>
      </form>

      {job && draft && match && result && (
        <div className="pf__preview pf__result" aria-live="polite">
          <h3>추출 결과 확인</h3>
          <p className="pf__hint">
            {result.source === 'server'
              ? '분석 서버가 원문에서 뽑은 값입니다.'
              : '분석 서버에 연결하지 못해 규칙 기반으로 뽑았습니다.'}{' '}
            틀린 값은 아래 칸에서 고친 뒤 저장하세요.
          </p>

          <div className="pf__grid">
            <label className="pf__field">
              <span className="pf__label">회사</span>
              <input value={draft.company} onChange={set('company')} placeholder="회사 이름 (원문에서 못 찾으면 직접 입력)" autoComplete="off" />
            </label>
            <label className="pf__field">
              <span className="pf__label">직무</span>
              <input value={draft.title} onChange={set('title')} placeholder="직무 이름 (예: 프런트엔드 개발자 신입)" autoComplete="off" />
            </label>
            <label className="pf__field">
              <span className="pf__label">마감일</span>
              <input value={draft.deadline} onChange={set('deadline')} placeholder="마감일 2026-12-31 형식 (모르면 비워 두기)" autoComplete="off" inputMode="numeric" />
            </label>
            <label className="pf__field">
              <span className="pf__label">필수 스킬</span>
              <input value={draft.required} onChange={set('required')} placeholder="필수 스킬을 쉼표로 구분 (예: React, TypeScript)" autoComplete="off" />
            </label>
            <label className="pf__field">
              <span className="pf__label">우대 스킬</span>
              <input value={draft.preferred} onChange={set('preferred')} placeholder="우대 스킬을 쉼표로 구분 (예: AWS, Docker)" autoComplete="off" />
            </label>
          </div>

          <div className="pf__match">
            <p className="pf__score">
              적합도 <strong>{match.score}점</strong>
              <span> · 마감 {deadlineBad ? '형식 확인' : dDayLabel(job.deadline)}</span>
            </p>
            {!profile || skills.length === 0 ? (
              <p className="pf__hint">프로필에 스킬이 없어 0점으로 나옵니다. 위에서 프로필을 먼저 저장하면 다시 계산돼요.</p>
            ) : (
              <>
                <p className="pf__line">
                  <span className="pf__ok">충족</span>{' '}
                  {[...match.matchedRequired, ...match.matchedPreferred].join(', ') || '없음'}
                </p>
                <p className="pf__line">
                  <span className="pf__bad">부족한 필수</span> {match.missingRequired.join(', ') || '없음'}
                </p>
                {match.missingPreferred.length > 0 && (
                  <p className="pf__line">
                    <span className="pf__muted">부족한 우대</span> {match.missingPreferred.join(', ')}
                  </p>
                )}
              </>
            )}
            {job.requiredSkills.length + job.preferredSkills.length === 0 && (
              <p className="pf__hint">원문에서 스킬을 찾지 못했어요. 필수·우대 스킬 칸에 직접 적으면 적합도가 계산됩니다.</p>
            )}
          </div>

          {job.evidence && job.evidence.length > 0 && (
            <div className="pf__evidence">
              <h4>원문 근거</h4>
              <ul>
                {job.evidence.slice(0, 6).map((ev, i) => (
                  <li key={i}>
                    <span className="pf__tag">{ev.field === 'required' ? '필수' : ev.field === 'preferred' ? '우대' : '마감'}</span> “{ev.quote}”
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pf__actions">
            <button type="button" className="pf__primary" onClick={onSave}>
              보드에 저장
            </button>
            {savedId && (
              <p className="pf__saved" role="status">
                보드에 저장했어요. <a href={`#/job/${encodeURIComponent(savedId)}`}>준비 계획 보기</a>{' '}
                <a href="#/board">추천 공고 보드로</a>
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <p className="pf__error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
