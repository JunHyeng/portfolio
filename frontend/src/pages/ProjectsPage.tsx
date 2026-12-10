import { Link } from 'react-router';
import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 (애니메이션 없음) — T6-2에서 호버 이미지 목록·빈 상태로 교체
const { projects } = content;

export default function ProjectsPage() {
  return (
    <div className={styles.stack}>
      <section className={styles.section}>
        <p className={styles.meta}>Projects · {projects.length}</p>
        <h1 className={styles.display}>Projects</h1>
      </section>

      <section className={styles.list}>
        {projects.map((project) => (
          <Link key={project.slug} to={`/projects/${project.slug}`} className={styles.cardLink}>
            <GlassCard className={styles.card}>
              <p className={styles.meta}>
                {String(project.order).padStart(2, '0')} · {project.period}
              </p>
              <h2 className={styles.h2}>{project.title}</h2>
              <p className={styles.sub}>{project.summary}</p>
              <ul className={styles.tags}>
                {project.stack.map((name) => (
                  <li key={name} className={styles.tag}>
                    {name}
                  </li>
                ))}
              </ul>
            </GlassCard>
          </Link>
        ))}
      </section>
    </div>
  );
}
