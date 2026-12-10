import { Link } from 'react-router';
import BlobBackground, { type Blob } from '../../components/ui/BlobBackground';
import GlassCard from '../../components/ui/GlassCard';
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

/** 메인 첫 화면 — 정적 배치 (리빌 애니메이션은 T3-2) */
export default function Hero({ profile, skills, year }: HeroProps) {
  // "Backend Developer" → 첫 단어는 이탤릭 세리프, 나머지는 산세리프
  const [roleFirst, ...roleRest] = profile.title.split(' ');
  const techLine = [
    roleFirst,
    ...FEATURED_SKILLS.filter((name) => skills.some((skill) => skill.name === name)),
  ];

  return (
    <section className={styles.hero} aria-label="소개">
      <BlobBackground blobs={HERO_BLOBS} />

      <div className={styles.inner}>
        <div className={styles.metaRow}>
          <span>(PORTFOLIO — {year})</span>
          <span>SEOUL, KR</span>
        </div>

        <h1 className={styles.heading}>
          <span className={styles.name}>{profile.nameEn}</span>
          <span className={styles.role}>
            <em className={styles.roleItalic}>{roleFirst}</em> {roleRest.join(' ')}
          </span>
        </h1>

        <div className={styles.bottom}>
          <p className={styles.tech}>{techLine.join(' · ')}</p>

          <a href="#works" className={styles.scroll}>
            <GlassCard as="span" radius="var(--radius-pill)" className={styles.scrollPill}>
              SCROLL
            </GlassCard>
          </a>

          {/* 소개 카드 전체가 About 페이지 링크 */}
          <GlassCard
            as={Link}
            to="/about"
            className={styles.card}
            radius={28}
            aria-label={`About — ${profile.tagline}`}
          >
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
