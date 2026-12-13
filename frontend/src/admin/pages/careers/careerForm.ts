import type { Career, CareerBody } from '../../api/careers';
import { createRules, type EntryErrors, type EntryFormConfig } from '../../components/entryForm';

/**
 * 경력 폼 (T14-2, 시안 v2-15). 서버 규칙은 CareerSaveRequest와 같다 (3-9 "경력").
 * 서버는 기간을 글자 하나(period)로 받지만, 화면은 시작·종료·재직 중으로 나눠 받고 저장할 때 합친다 (9-2).
 *   시작만 → "2024" / 종료까지 → "2022.08 – 2023.10" / 재직 중 → "2025.07 – 현재"
 */
export type CareerForm = {
  company: string;
  role: string;
  start: string;
  end: string;
  current: boolean;
  description: string;
};

export const CAREER_LIMITS = { company: 100, role: 100, description: 1000 } as const;

/** 기간 사이 표시 — 사이트 샘플과 같은 앞뒤 띄운 en dash */
const DASH = ' – ';
export const CURRENT_LABEL = '현재';
const CURRENT_WORDS = [CURRENT_LABEL, '재직 중', '재직중', 'present'];

/** "2024" 또는 "2024.08" (월 01~12) */
const PART = /^(\d{4})(?:\.(0[1-9]|1[0-2]))?$/;

export function parsePeriod(period: string): Pick<CareerForm, 'start' | 'end' | 'current'> {
  const text = period.trim();
  const parts = text.split(/\s*[–—~]\s*|\s+-\s+/);
  if (parts.length === 1) return { start: text, end: '', current: false };
  if (parts.length === 2 && parts[0]) {
    const [start, end] = parts;
    if (CURRENT_WORDS.includes(end.toLowerCase())) return { start, end: '', current: true };
    return { start, end, current: false };
  }
  // 알 수 없는 모양은 시작 칸에 그대로 — 저장하려면 형식 오류를 고쳐야 함
  return { start: text, end: '', current: false };
}

export function composePeriod(form: Pick<CareerForm, 'start' | 'end' | 'current'>): string {
  const start = form.start.trim();
  const end = form.end.trim();
  if (form.current) return `${start}${DASH}${CURRENT_LABEL}`;
  return end ? `${start}${DASH}${end}` : start;
}

/** 비교용 숫자 — 월이 없으면 시작은 1월, 종료는 12월로 봄 (2024 – 2024.03 허용) */
function rank(value: string, side: 'start' | 'end'): number | null {
  const match = PART.exec(value.trim());
  if (!match) return null;
  const month = match[2] ? Number(match[2]) : side === 'start' ? 1 : 12;
  return Number(match[1]) * 100 + month;
}

const FORMAT_HINT = '2022.08처럼 연도.월로 입력해 주세요. (연도만도 돼요)';

export function validateCareer(form: CareerForm): EntryErrors {
  const errors: EntryErrors = {};
  const rules = createRules(errors);
  rules.required('company', form.company, '회사(또는 기관) 이름을 입력해 주세요.');
  rules.required('role', form.role, '직무를 입력해 주세요. (예: 웹퍼블리셔)');
  rules.required('start', form.start, '시작을 입력해 주세요. (예: 2022.08)');
  rules.max('company', form.company, CAREER_LIMITS.company, '회사');
  rules.max('role', form.role, CAREER_LIMITS.role, '직무');
  rules.max('description', form.description, CAREER_LIMITS.description, '설명');

  const start = rank(form.start, 'start');
  if (!errors.start && start === null) errors.start = FORMAT_HINT;
  if (!form.current && form.end.trim()) {
    const end = rank(form.end, 'end');
    if (end === null) errors.end = FORMAT_HINT;
    else if (start !== null && end < start) errors.end = '종료가 시작보다 빨라요.';
  }
  return errors;
}

const ORDER = ['company', 'role', 'start', 'end', 'description'];

export const careerFormConfig: EntryFormConfig<CareerForm, CareerBody, Career> = {
  empty: { company: '', role: '', start: '', end: '', current: false, description: '' },
  fromItem: (career) => ({
    company: career.company,
    role: career.role,
    ...parsePeriod(career.period),
    description: career.description,
  }),
  toBody: (form) => ({
    company: form.company.trim(),
    role: form.role.trim(),
    period: composePeriod(form),
    description: form.description.trim(),
  }),
  validate: validateCareer,
  order: ORDER,
  // 서버의 period 오류는 시작 칸에
  fromServerField: (field) => (field === 'period' ? 'start' : ORDER.includes(field) ? field : null),
};
