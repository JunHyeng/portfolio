import type { Certificate, CertificateBody, CertificateType } from '../../api/careers';
import { createRules, type EntryErrors, type EntryFormConfig } from '../../components/entryForm';

/**
 * 자격증·학력 폼 (T14-2). 서버 규칙은 CertificateSaveRequest와 같다 (3-9 "자격증·학력").
 * 시안의 발급기관 칸은 데이터에 없어 뺌 (9-2).
 */
export type CertificateForm = {
  name: string;
  type: CertificateType;
  acquiredAt: string;
};

export const CERTIFICATE_LIMITS = { name: 200, acquiredAt: 20 } as const;

export const CERTIFICATE_TYPES: { value: CertificateType; label: string }[] = [
  { value: 'CERTIFICATE', label: '자격증' },
  { value: 'EDUCATION', label: '학력' },
];

export function certificateTypeLabel(type: CertificateType): string {
  return CERTIFICATE_TYPES.find((item) => item.value === type)?.label ?? type;
}

export function validateCertificate(form: CertificateForm): EntryErrors {
  const errors: EntryErrors = {};
  const rules = createRules(errors);
  rules.required('name', form.name, '이름을 입력해 주세요. (예: 정보처리기사)');
  rules.max('name', form.name, CERTIFICATE_LIMITS.name, '이름');
  rules.max('acquiredAt', form.acquiredAt, CERTIFICATE_LIMITS.acquiredAt, '취득 시기');
  if (!CERTIFICATE_TYPES.some((item) => item.value === form.type)) {
    errors.type = '자격증인지 학력인지 골라 주세요.';
  }
  return errors;
}

const ORDER = ['name', 'acquiredAt', 'type'];

export const certificateFormConfig: EntryFormConfig<CertificateForm, CertificateBody, Certificate> =
  {
    empty: { name: '', type: 'CERTIFICATE', acquiredAt: '' },
    fromItem: (item) => ({ name: item.name, type: item.type, acquiredAt: item.acquiredAt }),
    toBody: (form) => ({
      name: form.name.trim(),
      type: form.type,
      acquiredAt: form.acquiredAt.trim(),
    }),
    validate: validateCertificate,
    order: ORDER,
    fromServerField: (field) => (ORDER.includes(field) ? field : null),
  };
