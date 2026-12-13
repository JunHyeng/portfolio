import type { CertificateBody } from '../../api/careers';
import ChoiceGroup from '../../components/ChoiceGroup';
import type { EntryEditor } from '../../components/EntrySection';
import FormField from '../../components/FormField';
import { CERTIFICATE_LIMITS, CERTIFICATE_TYPES, type CertificateForm } from './certificateForm';

/** 자격증·학력 패널 칸 — 이름·취득 시기·구분(자격증/학력) (시안 메모 순서) */
export default function CertificateFields({
  editor,
}: {
  editor: EntryEditor<CertificateForm, CertificateBody>;
}) {
  const { form, set, errors, register } = editor;

  return (
    <>
      <FormField
        label="이름"
        required
        value={form.name}
        onChange={(value) => set('name', value)}
        max={CERTIFICATE_LIMITS.name}
        placeholder={
          form.type === 'EDUCATION' ? '예: 대진대학교 컴퓨터공학과 학사 졸업' : '예: 정보처리기사'
        }
        error={errors.name}
        inputRef={register('name')}
      />
      <FormField
        label="취득 시기"
        value={form.acquiredAt}
        onChange={(value) => set('acquiredAt', value)}
        max={CERTIFICATE_LIMITS.acquiredAt}
        placeholder="예: 2022"
        hint="비워 두면 사이트에 시기 없이 보여요."
        error={errors.acquiredAt}
        inputRef={register('acquiredAt')}
      />
      <ChoiceGroup
        legend="구분"
        required
        options={CERTIFICATE_TYPES}
        value={form.type}
        onChange={(value) => set('type', value)}
        error={errors.type}
        inputRef={register('type')}
      />
    </>
  );
}
