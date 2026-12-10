import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import type { SkillLevel } from '../types/content';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 (애니메이션 없음) — T6-1에서 사진·타임라인·이력서 버튼으로 교체
const { profile, careers, certificates, skills } = content;

const levelLabel: Record<SkillLevel, string> = {
  WORK: '실무',
  PROJECT: '프로젝트',
  LEARNING: '학습 중',
};

export default function AboutPage() {
  return (
    <div className={styles.stack}>
      <section className={styles.section}>
        <p className={styles.meta}>About</p>
        <h1 className={styles.display}>{profile.nameKo}</h1>
        <p className={styles.lead}>{profile.summary}</p>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Career</p>
        <div className={styles.list}>
          {careers.map((career) => (
            <GlassCard key={`${career.company}-${career.period}`} className={styles.card}>
              <p className={styles.meta}>{career.period}</p>
              <h2 className={styles.h2}>{career.company}</h2>
              <p>{career.role}</p>
              <p className={styles.body}>{career.description}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Certificates · Education</p>
        <ul className={styles.list}>
          {certificates.map((cert) => (
            <li key={cert.name} className={styles.row}>
              <span className={styles.sub}>{cert.acquiredAt}</span>
              <span>{cert.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Skills</p>
        <ul className={styles.tags}>
          {skills.map((skill) => (
            <li key={skill.name} className={styles.tag}>
              {skill.name} · {levelLabel[skill.level]}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
