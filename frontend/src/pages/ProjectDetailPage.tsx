import { Link, useParams } from 'react-router';
import GlassCard from '../components/ui/GlassCard';
import content from '../content/content';
import NotFoundPage from './NotFoundPage';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 (애니메이션 없음)
// T6-3에서 마크다운 표시·패럴랙스로 교체. 지금 본문은 마크다운 원문 그대로 보여 준다
const sections = [
  { key: 'problem', label: 'Problem' },
  { key: 'contributions', label: 'Contributions' },
  { key: 'troubleshooting', label: 'Troubleshooting' },
  { key: 'results', label: 'Results' },
] as const;

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const project = content.projects.find((p) => p.slug === slug);

  if (!project) return <NotFoundPage />;

  return (
    <div className={styles.stack}>
      <section className={styles.section}>
        <p className={styles.meta}>{project.period}</p>
        <h1 className={styles.display}>{project.title}</h1>
        <p className={styles.lead}>{project.summary}</p>
        <ul className={styles.list}>
          <li className={styles.row}>
            <span className={styles.sub}>Team</span>
            <span>{project.team}</span>
          </li>
          <li className={styles.row}>
            <span className={styles.sub}>Role</span>
            <span>{project.role}</span>
          </li>
          <li className={styles.row}>
            <span className={styles.sub}>Stack</span>
            <span>{project.stack.join(' · ')}</span>
          </li>
        </ul>
        <div className={styles.cover} />
      </section>

      {sections.map(({ key, label }) => (
        <section key={key} className={styles.section}>
          <p className={styles.meta}>{label}</p>
          <GlassCard className={styles.card}>
            <p className={styles.body}>{project[key]}</p>
          </GlassCard>
        </section>
      ))}

      <section className={styles.section}>
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noreferrer" className={styles.link}>
            GitHub
          </a>
        )}
        {project.demoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noreferrer" className={styles.link}>
            Demo
          </a>
        )}
        <Link to="/projects" className={styles.link}>
          목록으로
        </Link>
      </section>
    </div>
  );
}
