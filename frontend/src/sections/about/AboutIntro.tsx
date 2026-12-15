import { useRef } from 'react';
import { whenPageVisible } from '../../components/transition/pageSignal';
import GlassCard from '../../components/ui/GlassCard';
import SplitHeading from '../../components/ui/SplitHeading';
import { gsap, useGSAP } from '../../lib/gsap';
import type { Profile } from '../../types/content';
import styles from './AboutIntro.module.css';

type AboutIntroProps = {
  profile: Profile;
};

// About 큰 문장 (시안 04-about 자리, 문구는 2026-12-15 사용자 요청으로 바꿈). 관리자 데이터(3-5)에 필드가 없어서 코드에 둔다
const HEADING_LINES = ['잠시 멈췄던 시간 위에서,', '다시 한 층씩', '쌓아 올리는 개발자.'];

/** 제목 줄마다 리빌 시작을 몇 초씩 늦출지 */
const LINE_GAP = 0.15;
/** 제목 글자가 올라오기 시작하고 몇 초 뒤 소개 문장·사진 카드가 나올지 (Hero·Contact와 같은 리듬) */
const REST_DELAY = 0.45;

/**
 * About 상단 — 왼쪽 큰 문장·소개, 오른쪽 사진 글래스 카드.
 * 등장 애니메이션(T6-1): 인트로·전환 커튼 신호(whenPageVisible) 뒤
 * (ABOUT) 라벨 떠오름 → 제목 3줄 글자 리빌(I-03, 0.15초 간격) → 0.45초 뒤 소개 문장·사진 카드가 차례로 떠오름.
 * 모션 축소면 페이드만. 사진·이력서는 profile 데이터에 주소가 들어오면 그대로 보인다 (관리자 업로드 T14-1).
 */
export default function AboutIntro({ profile }: AboutIntroProps) {
  const rootRef = useRef<HTMLElement>(null);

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
      // 멈춘 채 만들어 두면 첫 그림 전에 바로 숨긴다. fromTo: 개발 모드에서 두 번 만들어져도 끝값을 숨긴 값으로 읽지 않게
      const tl = gsap
        .timeline({ paused: true })
        .fromTo(`.${styles.label}`, hidden, shown, 0)
        .fromTo(
          [`.${styles.summary}`, `.${styles.photoCard}`],
          hidden,
          { ...shown, stagger: 0.1 },
          REST_DELAY,
        );
      return whenPageVisible(() => tl.play());
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className={styles.intro} aria-labelledby="about-title">
      <div className={styles.text}>
        <p className={styles.label}>(ABOUT)</p>
        <h1 id="about-title" className={styles.heading}>
          {/* 줄마다 글자 리빌 — 화면 읽기 프로그램엔 숨긴 원문만 (줄 사이 공백 유지) */}
          {HEADING_LINES.map((line, i) => (
            <span key={line}>
              {i > 0 && <span className="sr-only"> </span>}
              <SplitHeading as="span" text={line} delay={i * LINE_GAP} />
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
