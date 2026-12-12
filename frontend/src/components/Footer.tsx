import type { Link } from '../types/content';
import content from '../content/content.sample.json';
import NewTabHint from './ui/NewTabHint';
import styles from './Footer.module.css';

// 전역 푸터 — 이메일, 링크 목록(content.links), © (docs 3-3 Footer)
// 지금은 샘플 데이터 사용. 빌드 때 받는 content.json이 생기면 그쪽으로 교체
const email: string = content.profile.email;
const links: Link[] = content.links;

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <a href={`mailto:${email}`} className={styles.email}>
          {email}
        </a>

        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                {link.label}
                <NewTabHint />
              </a>
            </li>
          ))}
        </ul>

        <p className={styles.copy}>© 2026 Akin</p>
      </div>
    </footer>
  );
}
