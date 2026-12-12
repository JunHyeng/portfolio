import { useRef } from 'react';
import { whenPageVisible } from '../components/transition/pageSignal';
import BlobBackground, { type Blob } from '../components/ui/BlobBackground';
import SplitHeading from '../components/ui/SplitHeading';
import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import { gsap, useGSAP } from '../lib/gsap';
import EmailCard from '../sections/contact/EmailCard';
import styles from './ContactPage.module.css';

// T2-D3 정적 구현 — 시안 docs/2-화면설계/svg-v2/07-contact.svg, 등장 애니메이션은 T6-4
const { profile, links } = content;

// 시안 07-contact.svg (1920×1080) 블롭 위치를 % / vw로 옮김
const CONTACT_BLOBS: Blob[] = [
  { x: '67.7%', y: '51.9%', size: '72.9vw', tone: 1 },
  { x: '85.9%', y: '72.2%', size: '39.6vw', tone: 2 },
  { x: '36.5%', y: '27.8%', size: '33.3vw', tone: 3 },
];

/** 제목 글자가 올라오기 시작하고 몇 초 뒤 안내 문장·이메일 카드가 나올지 (Hero와 같은 리듬) */
const REST_DELAY = 0.45;

/**
 * 등장 애니메이션 (T6-4): 인트로·전환 커튼 신호(whenPageVisible) 뒤
 * (CONTACT) 라벨 떠오름 → 제목 "Let's work" → "together."(0.15초 뒤) 글자 리빌(I-03)
 * → 0.45초 뒤 안내 문장·이메일 카드가 차례로 떠오름. 모션 축소면 페이드만.
 */
export default function ContactPage() {
  const rootRef = useRef<HTMLElement>(null);
  usePageMeta({
    title: 'Contact',
    description: `채용·협업 제안은 이메일로 연락 주세요 — ${profile.email}`,
  });

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const hidden = { opacity: 0, y: reduce ? 0 : 24 };
      const shown = {
        opacity: 1,
        y: 0,
        duration: reduce ? 0.6 : 0.9,
        clearProps: 'transform,opacity',
      };
      // 멈춘 채 만들어 두면 첫 그림 전에 바로 숨긴다 (깜빡임 없음).
      // fromTo: 끝값을 명시 — 개발 모드에서 두 번 만들어져도 숨긴 값을 끝값으로 읽지 않게 (SplitHeading과 같은 이유)
      const tl = gsap
        .timeline({ paused: true })
        .fromTo(`.${styles.label}`, hidden, shown, 0)
        .fromTo(
          [`.${styles.sub}`, `.${styles.card}`],
          hidden,
          { ...shown, stagger: 0.1 },
          REST_DELAY,
        );
      return whenPageVisible(() => tl.play());
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className={styles.contact} aria-labelledby="contact-title">
      <BlobBackground blobs={CONTACT_BLOBS} />

      <div className={styles.inner}>
        <div className={styles.text}>
          <p className={styles.label}>(CONTACT)</p>
          <h1 id="contact-title" className={styles.title}>
            {/* 두 줄 글자 리빌 — 화면 읽기 프로그램엔 숨긴 원문 "Let's work together."만 */}
            <SplitHeading
              as="span"
              className={styles.italic}
              text="Let's work"
              italicWords={["Let's", 'work']}
            />{' '}
            <SplitHeading as="span" className={styles.together} text="together." delay={0.15} />
          </h1>
          <p className={styles.sub}>채용·협업 제안 모두 환영합니다. 메일로 편하게 연락 주세요.</p>
        </div>

        <div className={styles.card}>
          <EmailCard email={profile.email} links={links} resumeUrl={profile.resumeUrl} />
        </div>
      </div>
    </section>
  );
}
