import { Link } from 'react-router';
import type { Profile } from '../../types/content';
import styles from './AboutTeaser.module.css';

type AboutTeaserProps = {
  profile: Profile;
};

/** 메인 About 요약 — 정적 배치 (문장이 흐림→선명해지는 I-06은 T5-1) */
export default function AboutTeaser({ profile }: AboutTeaserProps) {
  return (
    <section className={styles.about} aria-labelledby="about-teaser-label">
      <div className={styles.inner}>
        <h2 id="about-teaser-label" className={styles.label}>
          (ABOUT)
        </h2>

        <div className={styles.body}>
          {/* I-06에서 단어 단위로 나눌 문장 */}
          <p className={styles.lead} data-text-fill>
            {profile.summary}
          </p>

          <Link to="/about" className={styles.button}>
            More about me
            <span className={styles.arrow} aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
