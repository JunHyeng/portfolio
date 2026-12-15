import { Link } from 'react-router';
import BlobBackground, { type Blob } from '../components/ui/BlobBackground';
import GlassCard from '../components/ui/GlassCard';
import NewTabHint from '../components/ui/NewTabHint';
import content from '../content/content';
import usePageMeta from '../hooks/usePageMeta';
import { aboutMeta } from '../seo/pageMeta';
import AboutIntro from '../sections/about/AboutIntro';
import EducationCards from '../sections/about/EducationCards';
import SkillGroups from '../sections/about/SkillGroups';
import Timeline, { type TimelineItem } from '../sections/about/Timeline';
import styles from './AboutPage.module.css';

// T2-D4 정적 구현 — 시안 docs/2-화면설계/svg-v2/04-about.svg (1920×2600)
// 경력은 시안의 글래스 줄 카드 + 스크롤 게이지(I-13). 상단 리빌 등 나머지 애니메이션은 T6-1
const { profile, careers, certificates, skills } = content;

// 시안 블롭 5개 (세로 위치는 페이지 전체 높이 2600 기준 %)
const ABOUT_BLOBS: Blob[] = [
  { x: '80.7%', y: '20%', size: '64.6vw', tone: 1 },
  { x: '15.6%', y: '46.2%', size: '52vw', tone: 2 },
  { x: '83.3%', y: '57.7%', size: '39.6vw', tone: 3 },
  { x: '26%', y: '84.6%', size: '62.5vw', tone: 1 },
  { x: '78%', y: '88.5%', size: '43.75vw', tone: 2 },
];

const careerItems: TimelineItem[] = careers.map((career) => ({
  key: `${career.company}-${career.period}`,
  meta: career.period,
  title: career.company,
  sub: career.role,
  body: career.description,
}));

export default function AboutPage() {
  usePageMeta(aboutMeta(profile));

  return (
    <div className={styles.page}>
      <BlobBackground blobs={ABOUT_BLOBS} />

      <div className={styles.inner}>
        <AboutIntro profile={profile} />

        <section className={`${styles.section} ${styles.first}`} aria-labelledby="about-experience">
          <h2 id="about-experience" className={styles.heading}>
            EXPERIENCE
          </h2>
          <Timeline items={careerItems} label="경력" variant="card" />
        </section>

        <section className={styles.section} aria-labelledby="about-education">
          <h2 id="about-education" className={styles.heading}>
            EDUCATION &amp; CERTIFICATES
          </h2>
          <EducationCards certificates={certificates} />
        </section>

        <section className={styles.section} aria-labelledby="about-skills">
          <h2 id="about-skills" className={styles.heading}>
            SKILLS
          </h2>
          <SkillGroups skills={skills} />
        </section>

        <div className={styles.actions}>
          {profile.resumeUrl ? (
            // 새 창으로 열기 — 다른 주소(Cloudinary)라 download 속성이 무시돼 지금 창에서 열렸음 (9-2)
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.resume}
            >
              이력서 PDF 다운로드 <span aria-hidden="true">↗</span>
              <NewTabHint />
            </a>
          ) : (
            // 이력서 파일이 아직 없음 → 누를 수 없는 버튼으로 표시 (관리자에서 올리면 링크가 됨)
            <span className={`${styles.resume} ${styles.disabled}`} aria-disabled="true">
              이력서 PDF 준비 중
            </span>
          )}
          <GlassCard as={Link} to="/contact" radius="var(--radius-pill)" className={styles.contact}>
            Contact <span aria-hidden="true">→</span>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
