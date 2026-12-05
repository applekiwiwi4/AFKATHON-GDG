import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { createElement } from 'react';
import { getProfile, saveProfile } from '../../data/store';
import ProfilePage from './ProfilePage';
import { previewSkills, toForm, toProfile, validate } from './profileForm';

const form = {
  role: ' 프런트엔드 개발자 ',
  conditions: '서울, 신입',
  resumeText: '보유 기술: 리액트, TypeScript, Git\n프로젝트: 일정 관리 웹앱 (프런트엔드 담당, 3개월)',
  extraSkills: 'figma, react, SQL',
};

describe('profileForm', () => {
  it('extracts skills from the resume and keeps only non-duplicate extras', () => {
    expect(previewSkills(form)).toEqual({ fromResume: ['React', 'TypeScript', 'Git'], extra: ['Figma', 'SQL'] });
  });

  it('round-trips through the store (save → reload → same inputs)', () => {
    saveProfile(toProfile(form));
    const saved = getProfile();
    expect(saved?.role).toBe('프런트엔드 개발자');
    expect(saved?.skills).toEqual(['React', 'TypeScript', 'Git', 'Figma', 'SQL']);
    const back = toForm(saved);
    expect(back.resumeText).toBe(form.resumeText);
    expect(back.extraSkills).toBe('Figma, SQL');
    expect(toProfile(back)).toEqual(saved);
  });

  it('blocks saving without a role or without any skill', () => {
    expect(validate({ ...form, role: ' ' })).toContain('희망 직무');
    expect(validate({ ...form, resumeText: '성실합니다', extraSkills: '' })).toContain('보유 스킬');
    expect(validate(form)).toBeUndefined();
  });
});

describe('ProfilePage', () => {
  it('renders saved values, a placeholder on every input, and the save button', () => {
    saveProfile(toProfile(form));
    const html = renderToString(createElement(ProfilePage));
    expect(html).toContain('저장하고 보드로');
    expect(html).toContain('프런트엔드 개발자');
    const fields = html.match(/<(input|textarea)\b[^>]*>/g) ?? [];
    expect(fields.length).toBe(5);
    expect(fields.every((f) => /placeholder="[^"]+"/.test(f))).toBe(true);
    expect(html).not.toContain('<select');
  });
});
