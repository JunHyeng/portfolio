import content from '../content/content';
import Timeline, { type TimelineItem } from '../sections/about/Timeline';
import type { CertificateType, SkillLevel } from '../types/content';
import styles from './pages.module.css';

// T2-3b 샘플 데이터 섹션 자리 — 경력·학력·자격증은 스크롤 게이지 타임라인 적용,
// 나머지(사진·이력서 버튼)는 T6-1에서 교체
const { profile, careers, certificates, skills } = content;

const certTypeLabel: Record<CertificateType, string> = {
  EDUCATION: '학력',
  CERTIFICATE: '자격증',
};

const careerItems: TimelineItem[] = careers.map((career) => ({
  key: `${career.company}-${career.period}`,
  meta: career.period,
  title: career.company,
  sub: career.role,
  body: career.description,
}));

const certificateItems: TimelineItem[] = certificates.map((cert) => ({
  key: cert.name,
  meta: [certTypeLabel[cert.type], cert.acquiredAt].filter(Boolean).join(' · '),
  title: cert.name,
}));

const levelLabel: Record<SkillLevel, string> = {
  WORK: '실무',
  PROJECT: '프로젝트',
  LEARNING: '학습 중',
};

export default function AboutPage() {
  return (
    <div className={styles.stack}>
      <section className={styles.section}>
        <p className={styles.meta}>About</p>
        <h1 className={styles.display}>{profile.nameKo}</h1>
        <p className={styles.lead}>{profile.summary}</p>
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Career</p>
        <Timeline items={careerItems} label="경력" />
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Certificates · Education</p>
        <Timeline items={certificateItems} label="학력·자격증" />
      </section>

      <section className={styles.section}>
        <p className={styles.meta}>Skills</p>
        <ul className={styles.tags}>
          {skills.map((skill) => (
            <li key={skill.name} className={styles.tag}>
              {skill.name} · {levelLabel[skill.level]}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
