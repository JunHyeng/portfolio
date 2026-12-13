import { Link } from 'react-router';
import useAuth from '../auth/useAuth';
import useAdminMeta from '../useAdminMeta';
import styles from './DashboardPage.module.css';

/**
 * 대시보드 자리 (T12-1) — 로그인 흐름을 확인하기 위한 최소 화면.
 * 사이드바·통계·[사이트에 반영]은 T12-2에서 AdminLayout·PublishButton으로 채운다.
 */
export default function DashboardPage() {
  useAdminMeta('대시보드');
  const { logout } = useAuth();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>대시보드</h1>
      <p className={styles.text}>
        로그인되었습니다. 대시보드 화면은 다음 작업(T12-2)에서 만듭니다.
      </p>
      <div className={styles.actions}>
        <Link className={styles.link} to="/">
          사이트로 가기
        </Link>
        <button className={styles.button} type="button" onClick={logout}>
          로그아웃
        </button>
      </div>
    </main>
  );
}
