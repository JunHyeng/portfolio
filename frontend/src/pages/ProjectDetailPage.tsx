import { useParams } from 'react-router';
import styles from './pages.module.css';

// 빈 페이지 틀 — 이후 content.json에서 slug로 프로젝트를 찾고, 없으면 404 표시
export default function ProjectDetailPage() {
  const { slug } = useParams();

  return (
    <section className={styles.page}>
      <p className={styles.meta}>Project</p>
      <h1>{slug}</h1>
    </section>
  );
}
