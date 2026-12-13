import { useMemo } from 'react';
import { skillsApi } from '../api/skills';
import EntrySection from '../components/EntrySection';
import EntryTabs from '../components/EntryTabs';
import PageHeader from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import useEntryTabs from '../components/useEntryTabs';
import useAdminMeta from '../useAdminMeta';
import SkillFields from './skills/SkillFields';
import {
  SKILL_LEVELS,
  levelOfTab,
  skillFormConfig,
  skillLevelLabel,
  type SkillTab,
} from './skills/skillForm';

const TABS: readonly SkillTab[] = SKILL_LEVELS.map((item) => item.tab);
const LABELS = Object.fromEntries(SKILL_LEVELS.map((item) => [item.tab, item.label])) as Record<
  SkillTab,
  string
>;
const PENDING = { key: 'skills', label: '기술 스택 수정' };

/**
 * 기술 스택 /admin/skills (T14-3, 시안 v2-16, 1-8 "목록 + 단계 선택").
 * 수준 탭 3개(주소 ?tab=project 등) — 그 수준의 카드 목록(끌어서 순서 = 사이트 순서) + 옆 편집 패널.
 * 목록은 하나라 순서는 같은 수준끼리 바꾸고 전체 순서에 합쳐 저장한다.
 */
export default function SkillsPage() {
  useAdminMeta('기술 스택');
  const { tab, changeTab, handleDirty, regionProps } = useEntryTabs(TABS, 'skill');
  const skills = skillsApi.useList();
  const level = levelOfTab(tab);
  const list = skills.data;
  const config = useMemo(() => skillFormConfig(level, list ?? []), [level, list]);

  const counts = Object.fromEntries(
    SKILL_LEVELS.map((item) => [
      item.tab,
      list ? list.filter((skill) => skill.level === item.value).length : undefined,
    ]),
  ) as Record<SkillTab, number | undefined>;

  return (
    <>
      <PageHeader title="기술 스택">
        <PublishButton />
      </PageHeader>

      <EntrySection
        key={tab}
        resource={skillsApi}
        query={skills}
        config={config}
        pending={PENDING}
        noun="기술"
        // 탭이 이미 수준이라 카드에는 이름만
        toCard={(skill) => ({ id: skill.id, title: skill.name })}
        renderFields={(editor) => <SkillFields editor={editor} />}
        toolbar={
          <EntryTabs
            tabs={TABS}
            value={tab}
            onChange={changeTab}
            labels={LABELS}
            counts={counts}
            label="기술 수준"
            idPrefix="skill"
          />
        }
        regionProps={regionProps}
        onDirtyChange={handleDirty}
        filter={(skill) => skill.level === level}
        hint="같은 수준 안에서 끌어서 순서 변경(메인 Skills 띠·소개 화면 순서)"
        hiddenNote={(skill) => `[${skillLevelLabel(skill.level)}] 탭으로 옮겼어요.`}
      />
    </>
  );
}
