import { Link } from 'react-router';
import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 (애니메이션 없음)
// Hero → T3, Works 휠 → T4, About·Skills·Contact → T5 에서 실제 컴포넌트로 교체
const { profile, projects, skills } = content;

export default function HomePage() {
  return (
    <div className={styles.stack}>
      <section className={`${styles.section} ${styles.hero}`}>
        <p className={styles.meta}>{profile.title}</p>
        <h1 className={styles.display}>{profile.nameEn}</h1>
        <p className={styles.lead}>{profile.tagline}</p>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Selected Works</p>
        <div className={styles.grid}>
          {projects.map((project) => (
            <Link key={project.slug} to={`/projects/${project.slug}`} className={styles.cardLink}>
              <GlassCard className={styles.card}>
                <div className={styles.cover} />
                <p className={styles.meta}>{project.period}</p>
                <h2 className={styles.h2}>{project.title}</h2>
                <p className={styles.sub}>{project.summary}</p>
              </GlassCard>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>About</p>
        <p className={styles.lead}>{profile.summary}</p>
        <Link to="/about" className={styles.link}>
          더 알아보기
        </Link>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Skills</p>
        <ul className={styles.tags}>
          {skills.map((skill) => (
            <li key={skill.name} className={styles.tag}>
              {skill.name}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Contact</p>
        <h2 className={styles.display}>Let&apos;s talk</h2>
        <a href={`mailto:${profile.email}`} className={styles.link}>
          {profile.email}
        </a>
      </section>
    </div>
  );
}
