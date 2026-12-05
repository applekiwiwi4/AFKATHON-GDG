import { useState, type FormEvent } from 'react';
import { getProfile, saveProfile } from '../../data/store';
import PasteJob from './PasteJob';
import { previewSkills, toForm, toProfile, validate, type ProfileForm } from './profileForm';
import './profile.css';

export interface ProfilePageProps {
  /** 저장 후 이동. 기본은 `#/board` */
  onSaved?: () => void;
}

const goBoard = () => {
  window.location.hash = '#/board';
};

export default function ProfilePage({ onSaved = goBoard }: ProfilePageProps) {
  const [form, setForm] = useState<ProfileForm>(() => toForm(getProfile()));
  const [error, setError] = useState<string>();
  const hadProfile = useState(() => getProfile() !== undefined)[0];
  const { fromResume, extra } = previewSkills(form);
  const total = fromResume.length + extra.length;

  const set = (k: keyof ProfileForm) => (e: { target: { value: string } }) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError(undefined);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) {
      setError(problem);
      return;
    }
    saveProfile(toProfile(form));
    onSaved();
  };

  return (
    <main className="pf">
      <nav className="pf__nav" aria-label="이동">
        <a href="#/">처음으로</a>
        <a href="#/board">추천 공고 보드</a>
      </nav>
      <h1>내 프로필</h1>
      <p className="pf__lead">
        한 번만 적어 두면 에이전트가 이 내용으로 공고를 찾고, 공고의 요구 스킬과 내 스킬을 대조합니다.
        {hadProfile && ' 저장된 프로필을 불러왔어요.'}
      </p>

      <form className="pf__form" onSubmit={submit} noValidate>
        <label className="pf__field">
          <span className="pf__label">희망 직무</span>
          <input
            name="role"
            value={form.role}
            onChange={set('role')}
            placeholder="희망 직무 (예: 프런트엔드 개발자 신입)"
            autoComplete="off"
          />
        </label>

        <label className="pf__field">
          <span className="pf__label">희망 조건</span>
          <input
            name="conditions"
            value={form.conditions}
            onChange={set('conditions')}
            placeholder="희망 조건 (예: 서울·판교, 정규직, 신입 또는 경력 1년 이하)"
            autoComplete="off"
          />
        </label>

        <label className="pf__field">
          <span className="pf__label">이력·경험</span>
          <textarea
            name="resumeText"
            rows={9}
            value={form.resumeText}
            onChange={set('resumeText')}
            placeholder={'이력·경험을 붙여넣으세요.\n예)\n보유 기술: React, TypeScript, Git\n프로젝트: 동아리 일정 관리 웹앱 (프런트엔드 담당, 3개월)'}
          />
          <p className="pf__hint">"보유 기술:" 줄이 있으면 그 목록만 읽습니다. 본문 전체를 읽으면 적합도가 실제보다 높게 나오기 때문입니다.</p>
        </label>

        <label className="pf__field">
          <span className="pf__label">스킬 직접 추가 (선택)</span>
          <input
            name="extraSkills"
            value={form.extraSkills}
            onChange={set('extraSkills')}
            placeholder="추가할 스킬을 쉼표로 구분 (예: Figma, SQL)"
            autoComplete="off"
          />
        </label>

        <section className="pf__preview" aria-live="polite">
          <h2>적합도 계산에 쓰일 내 스킬 {total}개</h2>
          <p className="pf__hint">입력하는 대로 바뀝니다. 틀린 스킬이 있으면 이력을 고치고, 빠진 스킬은 위 칸에 추가하세요.</p>
          {total === 0 ? (
            <p className="pf__empty">아직 찾은 스킬이 없어요. 이력에 "보유 기술: React, TypeScript"처럼 적어 보세요.</p>
          ) : (
            <ul className="pf__chips">
              {fromResume.map((s) => (
                <li key={`r-${s}`}>{s}</li>
              ))}
              {extra.map((s) => (
                <li key={`e-${s}`} className="is-extra">
                  {s} · 직접 추가
                </li>
              ))}
            </ul>
          )}
        </section>

        {error && (
          <p className="pf__error" role="alert">
            {error}
          </p>
        )}
        <div className="pf__actions">
          <button type="submit" className="pf__primary">
            저장하고 보드로
          </button>
        </div>
      </form>

      <PasteJob />
    </main>
  );
}
