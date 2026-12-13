import { describe, expect, it } from 'vitest';
import {
  firstProfileError,
  isProfileDirty,
  toProfileBody,
  toProfileField,
  toProfileForm,
  validateProfile,
  type ProfileForm,
} from './profileForm';

const valid: ProfileForm = {
  nameKo: '이준형',
  nameEn: 'JunHyung Lee',
  title: 'Backend Developer',
  tagline: '',
  summary: '',
  email: 'name@example.com',
  photoUrl: '',
  resumeUrl: '',
};

describe('프로필 폼 (서버 ProfileUpdateRequest와 같은 규칙)', () => {
  it('필수 4칸 — 공백만도 빈 칸', () => {
    expect(validateProfile(valid)).toEqual({});
    const errors = validateProfile({ ...valid, nameKo: '  ', nameEn: '', title: '', email: '' });
    expect(Object.keys(errors)).toEqual(['nameKo', 'nameEn', 'title', 'email']);
  });

  it('글자 수와 이메일 형식', () => {
    expect(validateProfile({ ...valid, nameKo: '가'.repeat(51) }).nameKo).toMatch(/50자/);
    expect(validateProfile({ ...valid, tagline: 'a'.repeat(201) }).tagline).toMatch(/200자/);
    expect(validateProfile({ ...valid, summary: 'a'.repeat(2001) }).summary).toMatch(/2,000자/);
    expect(validateProfile({ ...valid, email: 'name@example' }).email).toMatch(/형식/);
    expect(validateProfile({ ...valid, email: 'a b@x.dev' }).email).toMatch(/형식/);
  });

  it('보낼 값: 공백 정리, 빈 주소는 null / 받은 null은 빈 칸', () => {
    expect(toProfileBody({ ...valid, nameKo: ' 이준형 ', photoUrl: ' ' })).toMatchObject({
      nameKo: '이준형',
      photoUrl: null,
      resumeUrl: null,
    });
    const form = toProfileForm({ ...toProfileBody(valid), updatedAt: '' });
    expect(form.photoUrl).toBe('');
    expect(isProfileDirty(form, valid)).toBe(false);
    expect(isProfileDirty({ ...form, summary: '새 소개' }, valid)).toBe(true);
  });

  it('첫 오류 칸은 화면 순서, 서버 칸 이름 연결', () => {
    expect(firstProfileError({ email: 'x', nameEn: 'y' })).toBe('nameEn');
    expect(firstProfileError({})).toBeNull();
    expect(toProfileField('email')).toBe('email');
    expect(toProfileField('updatedAt')).toBeNull();
  });
});
