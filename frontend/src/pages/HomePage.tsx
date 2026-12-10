import styles from './pages.module.css';

// 빈 페이지 틀 — 내용은 이후 스프린트에서 구현
export default function HomePage() {
  return (
    <section className={styles.page}>
      <p className={styles.meta}>Home</p>
      <h1>
        Akin <em>Portfolio</em>
      </h1>
    </section>
  );
}
