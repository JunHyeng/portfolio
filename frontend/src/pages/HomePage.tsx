import { Link } from 'react-router';
import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import Hero from '../sections/home/Hero';
import styles from './pages.module.css';

// Hero는 T2-D1 정적 구현 (리빌 애니메이션은 T3-2)
// 아래는 T2-3b 샘플 자리: Works 휠 → T4, About·Skills·Contact → T5 에서 교체
const { profile, projects, skills } = content;
const year = new Date(content.generatedAt).getFullYear();

export default function HomePage() {
  return (
    <>
      <Hero profile={profile} skills={skills} year={year} />

      <div className={styles.stack}>
        <section id="works" className={styles.section}>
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
    </>
  );
}
