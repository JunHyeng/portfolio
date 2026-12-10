import { Link } from 'react-router';
import content from '../content/content';
import Hero from '../sections/home/Hero';
import WorksWheel from '../sections/home/works/WorksWheel';
import styles from './pages.module.css';

// Hero는 T2-D1, WorksWheel은 T2-D2 정적 구현 (애니메이션은 T3-2 · T4-2)
// 아래는 T2-3b 샘플 자리: About·Skills·Contact → T5 에서 교체
const { profile, projects, skills } = content;
const year = new Date(content.generatedAt).getFullYear();

export default function HomePage() {
  return (
    <>
      <Hero profile={profile} skills={skills} year={year} />
      <WorksWheel projects={projects} />

      <div className={styles.stack}>
        <section className={styles.section}>
          <p className={styles.meta}>About</p>
          <p className={styles.lead}>{profile.summary}</p>
          <Link to="/about" className={styles.button}>
            더 알아보기 →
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
