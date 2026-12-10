import GlassCard from '../../components/ui/GlassCard';
import type { Skill, SkillLevel } from '../../types/content';
import styles from './AboutCards.module.css';

type SkillGroupsProps = {
  skills: Skill[];
};

// 시안 04-about: 실무 → 프로젝트 → 학습 중 순서
const LEVELS: { level: SkillLevel; label: string }[] = [
  { level: 'WORK', label: 'WORK · 실무' },
  { level: 'PROJECT', label: 'PROJECT · 프로젝트' },
  { level: 'LEARNING', label: 'LEARNING · 학습 중' },
];

/** About 기술 스택 3단계 — 글래스 카드 3장 + 기술 알약 */
export default function SkillGroups({ skills }: SkillGroupsProps) {
  return (
    <div className={styles.grid3}>
      {LEVELS.map(({ level, label }) => (
        <GlassCard key={level} className={styles.card}>
          <h3 className={styles.cardLabel}>{label}</h3>
          <ul className={styles.pills}>
            {skills
              .filter((skill) => skill.level === level)
              .map((skill) => (
                <li key={skill.name} className={styles.pill}>
                  {skill.name}
                </li>
              ))}
          </ul>
        </GlassCard>
      ))}
    </div>
  );
}
