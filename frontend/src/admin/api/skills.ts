import { createListResource, type ListItem } from './listResource';

/** 기술 수준 (3-9 "기술" — 대문자만) */
export type SkillLevel = 'WORK' | 'PROJECT' | 'LEARNING';

/** 기술 저장 본문 (3-9 "기술") */
export type SkillBody = {
  name: string;
  level: SkillLevel;
};

export type Skill = ListItem<SkillBody>;

export const skillsApi = createListResource<SkillBody>('/api/admin/skills', 'skills');
