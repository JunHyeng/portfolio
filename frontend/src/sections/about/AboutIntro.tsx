import GlassCard from '../../components/ui/GlassCard';
import type { Profile } from '../../types/content';
import styles from './AboutIntro.module.css';

type AboutIntroProps = {
  profile: Profile;
};

// 시안 04-about 큰 문장. 관리자 데이터(3-5)에 아직 필드가 없어서 코드에 둔다
const HEADING_LINES = ['데이터를 정리하고,', '화면을 만들고,', '서버를 짓는 개발자.'];

/** About 상단 — 왼쪽 큰 문장·소개, 오른쪽 사진 글래스 카드 (정적, 리빌은 T6-1) */
export default function AboutIntro({ profile }: AboutIntroProps) {
  return (
    <section className={styles.intro} aria-labelledby="about-title">
      <div className={styles.text}>
        <p className={styles.label}>(ABOUT)</p>
        <h1 id="about-title" className={styles.heading}>
          {HEADING_LINES.map((line) => (
            <span key={line} className={styles.line}>
              {line}
            </span>
          ))}
        </h1>
        <p className={styles.summary}>{profile.summary}</p>
      </div>

      <GlassCard as="figure" className={styles.photoCard} radius="var(--radius-card-lg)">
        <div className={styles.photo}>
          {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={`${profile.nameKo} 사진`} className={styles.img} />
          ) : (
            <span className={styles.placeholder}>PHOTO</span>
          )}
        </div>
        <figcaption className={styles.caption}>
          <p className={styles.names}>
            <strong className={styles.nameKo}>{profile.nameKo}</strong>
            <span className={styles.nameEn}>{profile.nameEn}</span>
          </p>
          <p className={styles.role}>{profile.title} · Seoul</p>
        </figcaption>
      </GlassCard>
    </section>
  );
}
