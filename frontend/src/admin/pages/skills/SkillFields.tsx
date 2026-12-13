import type { SkillBody } from '../../api/skills';
import ChoiceGroup from '../../components/ChoiceGroup';
import type { EntryEditor } from '../../components/EntrySection';
import FormField from '../../components/FormField';
import { SKILL_LEVELS, SKILL_NAME_MAX, type SkillForm } from './skillForm';

/** 기술 패널 칸 — 이름·수준(실무/프로젝트/학습 중) */
export default function SkillFields({ editor }: { editor: EntryEditor<SkillForm, SkillBody> }) {
  const { form, set, errors, register } = editor;

  return (
    <>
      <FormField
        label="기술 이름"
        required
        value={form.name}
        onChange={(value) => set('name', value)}
        max={SKILL_NAME_MAX}
        placeholder="예: Spring Boot"
        hint="메인 Skills 띠와 소개(About)에 이 이름 그대로 보여요."
        error={errors.name}
        inputRef={register('name')}
      />
      <ChoiceGroup
        legend="수준"
        required
        options={SKILL_LEVELS}
        value={form.level}
        onChange={(value) => set('level', value)}
        hint="소개 화면의 실무 · 프로젝트 · 학습 중 카드 중 어디에 넣을지"
        error={errors.level}
        inputRef={register('level')}
      />
    </>
  );
}
