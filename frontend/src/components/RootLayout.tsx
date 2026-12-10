import { Outlet } from 'react-router';
import Footer from './Footer';
import Header from './Header';
import styles from './RootLayout.module.css';

// 사용자용 공통 틀: 헤더 + 페이지 + 푸터
// (커서·페이지 전환·Lenis도 이후 작업에서 여기에 추가)
export default function RootLayout() {
  return (
    <div className={styles.root}>
      <Header />

      <main className={styles.main}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
