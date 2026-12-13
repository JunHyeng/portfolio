import { useId } from 'react';
import type { CareerBody } from '../../api/careers';
import type { EntryEditor } from '../../components/EntrySection';
import FormField from '../../components/FormField';
import { CAREER_LIMITS, type CareerForm } from './careerForm';
import styles from './Careers.module.css';

/** 경력 패널 칸 (시안 v2-15) — 회사·직무·시작·종료·재직 중·설명 */
export default function CareerFields({ editor }: { editor: EntryEditor<CareerForm, CareerBody> }) {
  const { form, set, errors, register } = editor;
  const currentId = useId();

  return (
    <>
      <FormField
        label="회사"
        required
        value={form.company}
        onChange={(value) => set('company', value)}
        max={CAREER_LIMITS.company}
        hint="교육 과정이면 기관·과정 이름"
        error={errors.company}
        inputRef={register('company')}
      />
      <FormField
        label="직무"
        required
        value={form.role}
        onChange={(value) => set('role', value)}
        max={CAREER_LIMITS.role}
        placeholder="예: 웹퍼블리셔"
        error={errors.role}
        inputRef={register('role')}
      />
      <div className={styles.pair}>
        <FormField
          label="시작"
          required
          value={form.start}
          onChange={(value) => set('start', value)}
          placeholder="2022.08"
          hint="연도.월 (연도만도 돼요)"
          error={errors.start}
          inputRef={register('start')}
        />
        <FormField
          label="종료"
          value={form.current ? '' : form.end}
          onChange={(value) => set('end', value)}
          placeholder={form.current ? '재직 중' : '2023.10'}
          hint={form.current ? '재직 중이라 비워 둬요' : '비우면 시작만 보여요'}
          disabled={form.current}
          error={errors.end}
          inputRef={register('end')}
        />
      </div>
      <div className={styles.check}>
        <input
          id={currentId}
          type="checkbox"
          checked={form.current}
          onChange={(event) => set('current', event.target.checked)}
        />
        <label htmlFor={currentId}>재직 중 (사이트에는 &ldquo;시작 – 현재&rdquo;로 보여요)</label>
      </div>
      <FormField
        label="설명"
        rows={4}
        value={form.description}
        onChange={(value) => set('description', value)}
        max={CAREER_LIMITS.description}
        hint="소개(About) 경력 카드에 그대로 보여요. 줄바꿈 없이 한두 줄이 보기 좋아요."
        error={errors.description}
        inputRef={register('description')}
      />
    </>
  );
}
