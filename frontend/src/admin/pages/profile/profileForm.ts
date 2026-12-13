import type { Profile, ProfileBody } from '../../api/profile';

/**
 * 프로필 폼 값·검사 (T14-1). 규칙은 서버 ProfileUpdateRequest와 같다 (3-9 "프로필").
 * 화면에서 먼저 막아 왕복을 줄이고, 서버 400이 와도 같은 칸에 보여 준다.
 */
export type ProfileForm = {
  nameKo: string;
  nameEn: string;
  title: string;
  tagline: string;
  summary: string;
  email: string;
  photoUrl: string;
  resumeUrl: string;
};

export type ProfileFieldName = keyof ProfileForm;
export type ProfileErrors = Partial<Record<ProfileFieldName, string>>;

export const PROFILE_LIMITS = {
  nameKo: 50,
  nameEn: 100,
  title: 100,
  tagline: 200,
  summary: 2000,
  email: 255,
} as const;

/** 화면 순서 — 첫 오류 칸으로 포커스할 때 */
const ORDER: ProfileFieldName[] = [
  'photoUrl',
  'resumeUrl',
  'nameKo',
  'nameEn',
  'title',
  'tagline',
  'summary',
  'email',
];

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function toProfileForm(profile: Profile): ProfileForm {
  return {
    nameKo: profile.nameKo,
    nameEn: profile.nameEn,
    title: profile.title,
    tagline: profile.tagline,
    summary: profile.summary,
    email: profile.email,
    photoUrl: profile.photoUrl ?? '',
    resumeUrl: profile.resumeUrl ?? '',
  };
}

/** 서버에 보낼 값 — 앞뒤 공백 정리, 빈 주소는 null */
export function toProfileBody(form: ProfileForm): ProfileBody {
  return {
    nameKo: form.nameKo.trim(),
    nameEn: form.nameEn.trim(),
    title: form.title.trim(),
    tagline: form.tagline.trim(),
    summary: form.summary.trim(),
    email: form.email.trim(),
    photoUrl: form.photoUrl.trim() || null,
    resumeUrl: form.resumeUrl.trim() || null,
  };
}

export function isProfileDirty(form: ProfileForm, saved: ProfileForm): boolean {
  return ORDER.some((name) => form[name] !== saved[name]);
}

export function validateProfile(form: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {};
  const value = (name: ProfileFieldName) => form[name].trim();
  const required = (name: ProfileFieldName, message: string) => {
    if (!value(name)) errors[name] = message;
  };
  const max = (name: keyof typeof PROFILE_LIMITS, label: string) => {
    const limit = PROFILE_LIMITS[name];
    if (!errors[name] && value(name).length > limit) {
      errors[name] = `${label}은(는) ${limit.toLocaleString('ko-KR')}자 이하로 입력해 주세요.`;
    }
  };

  required('nameKo', '한글 이름을 입력해 주세요.');
  required('nameEn', '영문 이름을 입력해 주세요.');
  required('title', '직함을 입력해 주세요. (예: Backend Developer)');
  required('email', '이메일을 입력해 주세요.');
  max('nameKo', '한글 이름');
  max('nameEn', '영문 이름');
  max('title', '직함');
  max('tagline', '한 줄 소개');
  max('summary', '소개');
  max('email', '이메일');
  if (!errors.email && !EMAIL.test(value('email'))) {
    errors.email = '이메일 형식을 확인해 주세요. (예: name@example.com)';
  }
  return errors;
}

export function firstProfileError(errors: ProfileErrors): ProfileFieldName | null {
  return ORDER.find((name) => errors[name]) ?? null;
}

/** 서버 오류 칸 이름 → 폼 칸 (모르는 칸은 null) */
export function toProfileField(field: string): ProfileFieldName | null {
  return (ORDER as string[]).includes(field) ? (field as ProfileFieldName) : null;
}
