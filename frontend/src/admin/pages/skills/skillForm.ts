import type { Skill, SkillBody, SkillLevel } from '../../api/skills';
import { createRules, type EntryErrors, type EntryFormConfig } from '../../components/entryForm';

/**
 * 기술 폼 (T14-3, 시안 v2-16). 서버 규칙은 SkillSaveRequest와 같다 (3-9 "기술").
 * 시안의 "그룹"은 데이터의 수준 3단계(고정)라 이름 바꾸기·그룹 추가·삭제는 없음 (9-2).
 */
export type SkillForm = SkillBody;

export const SKILL_NAME_MAX = 50;

/** 수준 — 사이트 소개(About) 카드와 같은 순서·이름. tab은 주소 ?tab= 값 */
export const SKILL_LEVELS: { value: SkillLevel; label: string; tab: SkillTab }[] = [
  { value: 'WORK', label: '실무', tab: 'work' },
  { value: 'PROJECT', label: '프로젝트', tab: 'project' },
  { value: 'LEARNING', label: '학습 중', tab: 'learning' },
];

export type SkillTab = 'work' | 'project' | 'learning';

export function skillLevelLabel(level: SkillLevel): string {
  return SKILL_LEVELS.find((item) => item.value === level)?.label ?? level;
}

export function levelOfTab(tab: SkillTab): SkillLevel {
  return SKILL_LEVELS.find((item) => item.tab === tab)?.value ?? 'WORK';
}

/** 같은 기술이 이미 있는지 — 대소문자·앞뒤 공백 무시, 고치는 자기 자신은 뺌 */
export function findDuplicate(name: string, skills: Skill[], selfId: number | null) {
  const key = name.trim().toLowerCase();
  return skills.find((skill) => skill.id !== selfId && skill.name.trim().toLowerCase() === key);
}

export function validateSkill(form: SkillForm): EntryErrors {
  const errors: EntryErrors = {};
  const rules = createRules(errors);
  rules.required('name', form.name, '기술 이름을 입력해 주세요. (예: Spring Boot)');
  rules.max('name', form.name, SKILL_NAME_MAX, '기술 이름');
  if (!SKILL_LEVELS.some((item) => item.value === form.level)) {
    errors.level = '수준을 골라 주세요.';
  }
  return errors;
}

const ORDER = ['name', 'level'];

/**
 * 폼 설정 — 새 기술의 수준은 지금 보고 있는 탭, 중복 검사는 전체 목록에서
 * (시안 메모 "같은 기술 중복 추가 막음" — 서버는 막지 않아 화면에서만 검사, 9-2)
 */
export function skillFormConfig(
  level: SkillLevel,
  skills: Skill[],
): EntryFormConfig<SkillForm, SkillBody, Skill> {
  return {
    empty: { name: '', level },
    fromItem: (skill) => ({ name: skill.name, level: skill.level }),
    toBody: (form) => ({ name: form.name.trim(), level: form.level }),
    validate: (form, id) => {
      const errors = validateSkill(form);
      const duplicate = !errors.name && findDuplicate(form.name, skills, id);
      if (duplicate) {
        errors.name = `'${duplicate.name}'은(는) 이미 ${skillLevelLabel(duplicate.level)}에 있어요.`;
      }
      return errors;
    },
    order: ORDER,
    fromServerField: (field) => (ORDER.includes(field) ? field : null),
  };
}
