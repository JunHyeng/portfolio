import content from '../content/content';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 (애니메이션 없음) — T6-4에서 이메일 복사 기능으로 교체
const { profile, links } = content;

export default function ContactPage() {
  return (
    <div className={styles.stack}>
      <section className={`${styles.section} ${styles.hero}`}>
        <p className={styles.meta}>Contact</p>
        <h1 className={styles.display}>Let&apos;s talk</h1>
        <a href={`mailto:${profile.email}`} className={styles.lead}>
          {profile.email}
        </a>
        <ul className={styles.tags}>
          {links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className={styles.tag}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
