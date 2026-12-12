import { Link } from 'react-router';
import usePageMeta from '../hooks/usePageMeta';
import styles from './pages.module.css';

export default function NotFoundPage() {
  usePageMeta({ title: '페이지를 찾을 수 없음', description: '요청한 페이지를 찾을 수 없습니다.' });

  return (
    <section className={styles.page}>
      <p className={styles.meta}>404</p>
      <h1>
        Page <em>not found</em>
      </h1>
      <p className={styles.sub}>요청한 페이지를 찾을 수 없습니다.</p>
      <Link to="/" className={styles.link}>
        홈으로 돌아가기
      </Link>
    </section>
  );
}
