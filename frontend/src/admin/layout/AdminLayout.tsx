import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import useHideOnScroll from '../../hooks/useHideOnScroll';
import useRouteFocus from '../../hooks/useRouteFocus';
import useAuth from '../auth/useAuth';
import ServerStatus from '../components/ServerStatus';
import ServerWakeBanner from '../components/ServerWakeBanner';
import { ADMIN_MENU } from './adminMenu';
import styles from './AdminLayout.module.css';

/**
 * 관리자 공통 틀 (3-3) — 왼쪽 사이드바(메뉴·로그아웃) + 위(서버 상태) + 서버 깨우기 안내 + 페이지.
 * 1024px 미만에서는 사이드바가 위쪽 막대로 바뀐다 — 사용자 화면 Header처럼 스크롤을 내리면 숨고 올리면 보임.
 * [메뉴]를 누르면 막대가 화면 높이만큼 펼쳐지고, 그동안 뒤 화면은 스크롤·Tab이 막힌다(inert).
 * 페이지가 바뀌면 h1로 포커스 + 제목 알림 (사용자 화면과 같은 useRouteFocus).
 */
export default function AdminLayout() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const navId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const hidden = useHideOnScroll();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const announcerRef = useRef<HTMLParagraphElement>(null);
  useRouteFocus(announcerRef);

  // 메뉴에서 다른 화면으로 가면 (좁은 화면의) 메뉴를 닫는다
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // 좁은 화면 메뉴가 열려 있는 동안 (사용자 화면 Header와 같은 방식)
  // - 뒤 화면 스크롤 막기, 위쪽 막대 말고는 inert (페이지 이동 알림 칸은 빼고)
  // - 열면 첫 메뉴 링크로 포커스, Esc로 닫으면 [메뉴] 버튼으로 포커스 복귀
  // - 창이 1024px 이상으로 커지면 (사이드바로 바뀌므로) 닫기
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const header = menuButtonRef.current?.closest('header');
    const background = [...(header?.parentElement?.children ?? [])].filter(
      (el) => el !== header && el !== announcerRef.current && !el.hasAttribute('inert'),
    );
    background.forEach((el) => el.setAttribute('inert', ''));
    header?.querySelector<HTMLElement>('nav a')?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = prevOverflow;
      background.forEach((el) => el.removeAttribute('inert'));
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [menuOpen]);

  return (
    <div className={styles.root}>
      <a href="#main" className={styles.skipLink}>
        본문 바로가기
      </a>

      <GlassCard
        as="header"
        className={`${styles.sidebar} ${hidden && !menuOpen ? styles.hidden : ''} ${menuOpen ? styles.menuOpen : ''}`}
        radius="var(--radius-card)"
      >
        <div className={styles.brandRow}>
          <p className={styles.brand}>
            Akin <span className={styles.badge}>ADMIN</span>
          </p>
          <button
            ref={menuButtonRef}
            className={styles.menuButton}
            type="button"
            aria-expanded={menuOpen}
            aria-controls={navId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? '메뉴 닫기' : '메뉴'}
          </button>
        </div>

        <div id={navId} className={`${styles.navArea} ${menuOpen ? styles.open : ''}`}>
          <nav aria-label="관리자 메뉴">
            <ul className={styles.menu}>
              {ADMIN_MENU.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <button className={styles.logout} type="button" onClick={logout}>
            로그아웃
          </button>
        </div>
      </GlassCard>

      <div className={styles.content}>
        <div className={styles.topBar}>
          <ServerStatus />
        </div>
        <main id="main" tabIndex={-1} className={styles.main}>
          <ServerWakeBanner />
          <Outlet />
        </main>
      </div>

      {/* 페이지 이동 알림 (화면 읽기 프로그램용, 내용은 useRouteFocus가 넣음) */}
      <p ref={announcerRef} className="sr-only" role="status" />
    </div>
  );
}
