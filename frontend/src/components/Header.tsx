import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import GlassCard from './ui/GlassCard';
import styles from './Header.module.css';

// 전역 헤더 — 둥근 글래스 바 + 메뉴 3개 (docs 1-4 전역 요소, 3-3 Header)
// 스크롤 숨김은 일단 간단한 JS로 처리 (GSAP 적용은 이후 작업)
const navItems = [
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

/** 이 거리(px)보다 위에서는 항상 헤더를 보여 준다 */
const SHOW_ZONE = 80;
/** 이 거리(px) 이상 움직였을 때만 방향을 판단 (작은 떨림 무시) */
const DELTA = 6;

export default function Header() {
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  // 스크롤 내리면 숨기고, 올리면 다시 보이기
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      if (y < SHOW_ZONE) {
        setHidden(false);
      } else if (Math.abs(y - lastY) >= DELTA) {
        setHidden(y > lastY);
      }
      if (Math.abs(y - lastY) >= DELTA || y < SHOW_ZONE) lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 모바일 메뉴가 열려 있는 동안 (Q-09)
  // - 뒤 화면 스크롤 막기, 헤더·메뉴 말고는 inert → Tab이 뒤 화면으로 빠져나가지 않음
  // - 열면 첫 메뉴 링크로 포커스, Esc로 닫으면 Menu 버튼으로 포커스 복귀
  // - 창이 768px 이상으로 커지면 (메뉴가 사라지므로) 닫기
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const header = headerRef.current;
    const overlay = overlayRef.current;
    const background = [...(header?.parentElement?.children ?? [])].filter(
      (el) => el !== header && el !== overlay && !el.hasAttribute('inert'),
    );
    background.forEach((el) => el.setAttribute('inert', ''));

    overlay?.querySelector<HTMLElement>('a')?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const wide = window.matchMedia('(min-width: 768px)');
    const onWide = () => wide.matches && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = prevOverflow;
      background.forEach((el) => el.removeAttribute('inert'));
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive ? `${styles.link} ${styles.active}` : styles.link;

  return (
    <>
      <header
        ref={headerRef}
        className={`${styles.header} ${hidden && !menuOpen ? styles.hidden : ''}`}
      >
        <GlassCard className={styles.bar} radius="var(--radius-pill)">
          <Link to="/" className={styles.logo} onClick={closeMenu}>
            Akin
          </Link>

          {/* 데스크톱 메뉴 (768px 이상) */}
          <nav className={styles.nav} aria-label="주요 메뉴">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* 모바일 메뉴 버튼 (768px 미만) */}
          <button
            ref={menuButtonRef}
            type="button"
            className={styles.menuButton}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </GlassCard>
      </header>

      {/* 전체 화면 글래스 메뉴: 헤더(backdrop-filter) 밖에 두어야 화면 전체를 덮는다 */}
      <div
        ref={overlayRef}
        id="mobile-menu"
        className={`${styles.overlay} ${menuOpen ? styles.open : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className={styles.overlayNav} aria-label="모바일 메뉴">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} onClick={closeMenu}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </>
  );
}
