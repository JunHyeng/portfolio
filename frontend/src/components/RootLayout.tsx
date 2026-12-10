import { Outlet } from 'react-router';
import useLenis from '../hooks/useLenis';
import Footer from './Footer';
import Header from './Header';
import styles from './RootLayout.module.css';

// 사용자용 공통 틀: 헤더 + 페이지 + 푸터 + 부드러운 스크롤(Lenis)
// (커서·페이지 전환도 이후 작업에서 여기에 추가)
export default function RootLayout() {
  useLenis();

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
