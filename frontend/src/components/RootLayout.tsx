import { useCallback, useRef, useState } from 'react';
import { Outlet } from 'react-router';
import useLenis from '../hooks/useLenis';
import useRouteFocus from '../hooks/useRouteFocus';
import useTrackPageView from '../hooks/useTrackPageView';
import Cursor from './Cursor';
import PageTransition from './transition/PageTransition';
import Footer from './Footer';
import Header from './Header';
import IntroLoader from './intro/IntroLoader';
import { sessionStore, shouldPlayIntro } from './intro/introGate';
import { releaseIntro } from './intro/introSignal';
import styles from './RootLayout.module.css';

// 첫 화면을 그리기 전에 정해야 사이트가 먼저 번쩍 보이지 않는다
function initialIntro() {
  // 빌드 때 프리렌더링(서버)에는 window가 없다 — 커튼 없이 본문만 그린다 (브라우저는 새로 그림, T16-4)
  if (typeof window === 'undefined') return false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = shouldPlayIntro(sessionStore(), reduced);
  // 인트로가 없으면 Hero 리빌이 기다릴 필요가 없다
  if (!play) releaseIntro();
  return play;
}

// 사용자용 공통 틀: 인트로 커튼 + 헤더 + 페이지 + 푸터 + 페이지 전환 커튼 + 커스텀 커서 + 부드러운 스크롤(Lenis)
export default function RootLayout() {
  useLenis();
  // 전환 커튼이 덮는 동안 이 영역 전체를 inert로 (키보드·클릭 막기)
  const rootRef = useRef<HTMLDivElement>(null);
  // 페이지가 바뀌면 h1로 포커스 + 새 제목 알림 (Q-07)
  const routeAnnouncerRef = useRef<HTMLParagraphElement>(null);
  useRouteFocus(routeAnnouncerRef);
  // 페이지를 볼 때마다 방문 기록 (TA-4, 보내고 잊기 — 개발 환경·관리자 브라우저는 안 보냄)
  useTrackPageView();
  const [showIntro, setShowIntro] = useState(initialIntro);
  const hideIntro = useCallback(() => {
    releaseIntro(); // 보통은 이미 보냈지만, 혹시 빠졌어도 Hero가 숨은 채로 남지 않게
    setShowIntro(false);
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      {showIntro && <IntroLoader onComplete={hideIntro} />}

      {/* 건너뛰기 링크: 키보드 사용자가 Tab 한 번으로 메뉴를 건너뛰고 본문으로 (평소엔 숨김) */}
      <a href="#main" className={styles.skipLink}>
        본문 바로가기
      </a>

      <Header />

      {/* tabIndex -1: 건너뛰기 링크로 왔을 때 포커스가 본문으로 옮겨 가게 */}
      <main id="main" tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>

      <Footer />

      {/* 페이지 이동 알림: 화면에는 안 보이고 화면 읽기 프로그램만 읽음 (내용은 useRouteFocus가 넣음) */}
      <p ref={routeAnnouncerRef} className={styles.srOnly} role="status" />

      {/* 페이지 전환 커튼 (I-10) — 덮고 → 이동 → 걷힘. 이동 뒤 h1 포커스·제목 알림(useRouteFocus)은 그대로 */}
      <PageTransition contentRef={rootRef} />

      {/* 장식용 커서 (마우스 기기 + 모션 축소 아닐 때만 보임) */}
      <Cursor />
    </div>
  );
}
