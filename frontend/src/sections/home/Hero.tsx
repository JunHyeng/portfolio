import { useRef } from 'react';
import { Link } from 'react-router';
import { whenPageVisible } from '../../components/transition/pageSignal';
import BlobBackground, { type Blob } from '../../components/ui/BlobBackground';
import GlassCard from '../../components/ui/GlassCard';
import GlowBackground from '../../components/ui/GlowBackground';
import SplitHeading from '../../components/ui/SplitHeading';
import { gsap, useGSAP } from '../../lib/gsap';
import type { Profile, Skill } from '../../types/content';
import styles from './Hero.module.css';

type HeroProps = {
  profile: Profile;
  skills: Skill[];
  /** (PORTFOLIO — 연도) 에 표시할 연도 */
  year: number;
};

// 시안 01-hero.svg (1920×1080) 블롭 위치를 % / vw로 옮김
const HERO_BLOBS: Blob[] = [
  { x: '70%', y: '48%', size: '62vw', tone: 1 },
  { x: '82%', y: '28%', size: '36vw', tone: 2 },
  { x: '58%', y: '70%', size: '26vw', tone: 3 },
];

// 아래 기술 줄에 보여 줄 대표 기술 (skills에 있는 것만 표시)
const FEATURED_SKILLS = ['Spring Boot', 'JPA', 'React'];

/** 이름·직함 글자가 올라오기 시작하고 몇 초 뒤 메타 줄·아래 줄이 나올지 */
const REST_DELAY = 0.45;

/**
 * 메인 첫 화면 — 인트로 커튼이 열리는 끝부분(다른 페이지에서 오면 전환 커튼이 걷힐 때)에 리빌(I-03) 시작.
 * 이름 → 직함(0.15초 뒤) 글자 리빌, 이어서 메타 줄·아래 줄(기술·SCROLL·카드)이 살짝 떠오른다.
 */
export default function Hero({ profile, skills, year }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // 멈춘 채 만들어 두면 from()이 첫 그림 전에 바로 숨긴다
      const tl = gsap.timeline({ paused: true }).from(
        [`.${styles.metaRow}`, `.${styles.bottom}`],
        {
          opacity: 0,
          y: reduce ? 0 : 24,
          duration: reduce ? 0.6 : 0.9,
          stagger: 0.1,
          clearProps: 'transform,opacity',
        },
        REST_DELAY,
      );
      return whenPageVisible(() => tl.play());
    },
    { scope: rootRef },
  );

  // "Backend Developer" → 첫 단어는 이탤릭 세리프, 나머지는 산세리프
  const roleFirst = profile.title.split(' ')[0];
  const techLine = [
    roleFirst,
    ...FEATURED_SKILLS.filter((name) => skills.some((skill) => skill.name === name)),
  ];

  return (
    <section ref={rootRef} className={styles.hero} aria-label="소개">
      <BlobBackground blobs={HERO_BLOBS} />
      <GlowBackground homeX={0.66} homeY={0.46} />

      <div className={styles.inner}>
        <div className={styles.metaRow}>
          <span>(PORTFOLIO — {year})</span>
          <span>SEOUL, KR</span>
        </div>

        <h1 className={styles.heading}>
          <SplitHeading as="span" className={styles.name} text={profile.nameEn} />
          <SplitHeading
            as="span"
            className={styles.role}
            text={profile.title}
            italicWords={[roleFirst]}
            delay={0.15}
          />
        </h1>

        <div className={styles.bottom}>
          <p className={styles.tech}>{techLine.join(' · ')}</p>

          <a href="#works" className={styles.scroll}>
            <GlassCard as="span" radius="var(--radius-pill)" className={styles.scrollPill}>
              SCROLL
            </GlassCard>
          </a>

          {/* 소개 카드 전체가 About 페이지 링크 */}
          <GlassCard as={Link} to="/about" className={styles.card} radius={28}>
            {/* aria-label 없음: 보이는 글자(ABOUT · 소개 문장 · Open to work)가 그대로 링크 이름 (Q-10, 음성으로 "About"이라고 불러도 눌림) */}
            <p className={styles.cardLabel}>
              ABOUT
              <span className={styles.cardArrow} aria-hidden="true">
                →
              </span>
            </p>
            <p className={styles.cardText}>{profile.tagline}</p>
            <p className={styles.status}>
              <span className={styles.dot} aria-hidden="true" />
              Open to work
            </p>
          </GlassCard>
        </div>
      </div>
    </section>
  );
}
