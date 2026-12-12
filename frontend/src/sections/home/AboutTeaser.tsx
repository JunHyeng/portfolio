import { useRef } from 'react';
import { Link } from 'react-router';
import { gsap, useGSAP } from '../../lib/gsap';
import type { Profile } from '../../types/content';
import styles from './AboutTeaser.module.css';

type AboutTeaserProps = {
  profile: Profile;
};

/**
 * 메인 About 요약 — I-06 텍스트 채움: 스크롤에 맞춰 문장이 단어 순서대로 흐림(0.2) → 선명(1).
 * 문장이 화면 아래 85%에 들어올 때 시작해, 문장 끝이 화면 50%에 오면 다 채워진다.
 * 모션 축소면 처음부터 선명하게 둔다.
 */
export default function AboutTeaser({ profile }: AboutTeaserProps) {
  const leadRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const lead = leadRef.current!;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          lead.querySelectorAll('[data-fill-word]'),
          { opacity: 0.2 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.1,
            scrollTrigger: { trigger: lead, start: 'top 85%', end: 'bottom 50%', scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: leadRef, dependencies: [profile.summary] },
  );

  // 단어마다 span (사이 공백은 그대로 글자로 남겨 줄바꿈·읽기가 원래 문장과 같게)
  const words = profile.summary.split(' ');

  return (
    <section className={styles.about} aria-labelledby="about-teaser-label">
      <div className={styles.inner}>
        <h2 id="about-teaser-label" className={styles.label}>
          (ABOUT)
        </h2>

        <div className={styles.body}>
          <p ref={leadRef} className={styles.lead} data-text-fill>
            {words.map((word, i) => (
              <span key={i}>
                {i > 0 && ' '}
                <span data-fill-word>{word}</span>
              </span>
            ))}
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
