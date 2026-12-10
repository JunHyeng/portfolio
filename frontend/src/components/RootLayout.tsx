import { Link, NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

// 사용자용 공통 틀. 임시 헤더·푸터는 T2-2에서 Header/Footer 컴포넌트로 교체
// (커서·페이지 전환·Lenis도 이후 작업에서 여기에 추가)
const navItems = [
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function RootLayout() {
  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Akin
        </Link>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? styles.active : undefined)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className={styles.main}>
        <Outlet />
      </main>

      <footer className={styles.footer}>© 2026 Akin</footer>
    </div>
  );
}
