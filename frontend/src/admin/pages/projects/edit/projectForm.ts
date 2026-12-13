import type { ProjectDetail, ProjectImage, ProjectSaveBody } from '../../../api/projects';

/**
 * 프로젝트 작성·수정 폼의 값과 검사 (T13-2).
 * 검사 규칙은 서버(ProjectSaveRequest, 3-9)와 같게 — 서버도 다시 검사하므로 여기선 빨리 알려 주는 용도.
 */

/** 입력칸 값 (모두 글자 — null 없음) */
export type ProjectForm = {
  slug: string;
  title: string;
  summary: string;
  period: string;
  team: string;
  role: string;
  stack: string[];
  problem: string;
  contributions: string;
  troubleshooting: string;
  results: string;
  githubUrl: string;
  demoUrl: string;
  /** 대표 이미지 주소 ('' = 없음) — ImageUploader */
  coverUrl: string;
  /** 갤러리 — ImageGallery (첫 장이 사이트 메인 카드) */
  images: ProjectImage[];
};

export type FieldName = Exclude<keyof ProjectForm, 'coverUrl' | 'images'>;
export type FormErrors = Partial<Record<FieldName | 'images', string>>;

/** 칸 하나 바꾸기 — 값, 또는 이전 값을 받아 새 값을 돌려주는 함수 */
export type SetField = <K extends keyof ProjectForm>(
  name: K,
  value: ProjectForm[K] | ((previous: ProjectForm[K]) => ProjectForm[K]),
) => void;

/** 화면 위→아래 순서 — 첫 오류 칸으로 포커스할 때 */
export const FIELD_ORDER: FieldName[] = [
  'slug',
  'title',
  'summary',
  'period',
  'team',
  'role',
  'stack',
  'problem',
  'contributions',
  'troubleshooting',
  'results',
  'githubUrl',
  'demoUrl',
];

export const LIMITS = {
  slug: 100,
  title: 100,
  summary: 300,
  period: 50,
  team: 100,
  role: 200,
  markdown: 20_000,
  url: 500,
  tags: 20,
  tag: 50,
  images: 10,
  alt: 200,
} as const;

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const URL_PATTERN = /^https?:\/\/\S+$/;

export const EMPTY_FORM: ProjectForm = {
  slug: '',
  title: '',
  summary: '',
  period: '',
  team: '',
  role: '',
  stack: [],
  problem: '',
  contributions: '',
  troubleshooting: '',
  results: '',
  githubUrl: '',
  demoUrl: '',
  coverUrl: '',
  images: [],
};

export function toForm(detail: ProjectDetail): ProjectForm {
  return {
    slug: detail.slug,
    title: detail.title,
    summary: detail.summary,
    period: detail.period,
    team: detail.team,
    role: detail.role,
    stack: [...detail.stack],
    problem: detail.problem,
    contributions: detail.contributions,
    troubleshooting: detail.troubleshooting,
    results: detail.results,
    githubUrl: detail.githubUrl ?? '',
    demoUrl: detail.demoUrl ?? '',
    coverUrl: detail.coverUrl ?? '',
    images: detail.images.map((image) => ({ ...image })),
  };
}

/** 요청 본문 — 앞뒤 공백 정리, 빈 주소는 null */
export function toRequest(form: ProjectForm): ProjectSaveBody {
  const url = (value: string) => value.trim() || null;
  return {
    slug: form.slug.trim(),
    title: form.title.trim(),
    summary: form.summary.trim(),
    period: form.period.trim(),
    team: form.team.trim(),
    role: form.role.trim(),
    stack: form.stack.map((tag) => tag.trim()).filter(Boolean),
    coverUrl: url(form.coverUrl),
    images: form.images.map((image) => ({ url: image.url, alt: image.alt.trim() })),
    problem: form.problem,
    contributions: form.contributions,
    troubleshooting: form.troubleshooting,
    results: form.results,
    githubUrl: url(form.githubUrl),
    demoUrl: url(form.demoUrl),
  };
}

/** 저장 안 한 변경이 있는지 */
export function isDirty(form: ProjectForm, saved: ProjectForm): boolean {
  return JSON.stringify(toRequest(form)) !== JSON.stringify(toRequest(saved));
}

const tooLong = (label: string, max: number) =>
  `${label}은(는) ${max.toLocaleString('ko-KR')}자 이하로 입력해 주세요.`;

/** 서버와 같은 규칙으로 검사 — 오류가 없으면 빈 객체 */
export function validate(form: ProjectForm): FormErrors {
  const body = toRequest(form);
  const errors: FormErrors = {};

  if (!body.slug) errors.slug = 'slug를 입력해 주세요.';
  else if (body.slug.length > LIMITS.slug) errors.slug = tooLong('slug', LIMITS.slug);
  else if (!SLUG_PATTERN.test(body.slug))
    errors.slug = 'slug는 영문 소문자·숫자·하이픈만 쓸 수 있습니다. (예: my-portfolio)';

  if (!body.title) errors.title = '제목을 입력해 주세요.';
  else if (body.title.length > LIMITS.title) errors.title = tooLong('제목', LIMITS.title);

  if (body.summary.length > LIMITS.summary) errors.summary = tooLong('요약', LIMITS.summary);
  if (body.period.length > LIMITS.period) errors.period = tooLong('기간', LIMITS.period);
  if (body.team.length > LIMITS.team) errors.team = tooLong('인원', LIMITS.team);
  if (body.role.length > LIMITS.role) errors.role = tooLong('역할', LIMITS.role);

  if (body.stack.length > LIMITS.tags)
    errors.stack = `기술 태그는 ${LIMITS.tags}개까지 넣을 수 있습니다.`;
  else if (body.stack.some((tag) => tag.length > LIMITS.tag))
    errors.stack = tooLong('기술 태그', LIMITS.tag);

  for (const name of ['problem', 'contributions', 'troubleshooting', 'results'] as const) {
    if (body[name].length > LIMITS.markdown) errors[name] = tooLong('본문', LIMITS.markdown);
  }

  for (const name of ['githubUrl', 'demoUrl'] as const) {
    const value = body[name];
    if (value === null) continue;
    if (value.length > LIMITS.url) errors[name] = tooLong('주소', LIMITS.url);
    else if (!URL_PATTERN.test(value))
      errors[name] = 'http:// 또는 https:// 로 시작하는 주소를 입력해 주세요.';
  }
  if (body.images.length > LIMITS.images)
    errors.images = `갤러리 이미지는 ${LIMITS.images}장까지 넣을 수 있습니다.`;
  else {
    const empty = body.images.findIndex((image) => !image.alt);
    const long = body.images.findIndex((image) => image.alt.length > LIMITS.alt);
    if (empty >= 0) errors.images = `${empty + 1}번 이미지의 설명(대체 텍스트)을 입력해 주세요.`;
    else if (long >= 0)
      errors.images = `${long + 1}번 이미지 설명은 ${LIMITS.alt}자 이하로 입력해 주세요.`;
  }
  return errors;
}

/** 서버 칸 이름(stack[1], images[0].alt …) → 폼 칸 이름 */
export function toFieldName(serverField: string): FieldName | 'images' | null {
  const base = serverField.replace(/\[.*$/, '');
  if (base === 'images' || base === 'coverUrl') return 'images';
  return (FIELD_ORDER as string[]).includes(base) ? (base as FieldName) : null;
}

/** 첫 오류 칸 (화면 순서 — 오른쪽 카드는 이미지 → GitHub → 배포 주소) */
export function firstError(errors: FormErrors): FieldName | 'images' | null {
  const order: (FieldName | 'images')[] = [...FIELD_ORDER];
  order.splice(order.indexOf('githubUrl'), 0, 'images');
  return order.find((name) => errors[name]) ?? null;
}
