import { TICK_COUNT } from './wheelItems';
import styles from './WorksProgress.module.css';

type WorksProgressProps = {
  /** 0부터 세는 현재 카드 */
  activeIndex: number;
  total: number;
  /** 몇 번째 눈금까지 밝힐지 (스크롤 진행률, litFor로 계산) */
  lit: number;
  /** 이전·다음 카드로 (-1 / +1) — 키보드로도 프로젝트를 고를 수 있게 (Q-02) */
  onStep: (delta: -1 | 1) => void;
};

/**
 * 왼쪽 아래 01 / 05 + 이전·다음 버튼 + 틱 진행 바 (I-05). 지난 만큼 눈금이 흰색.
 * 끝에서는 버튼을 disabled 대신 aria-disabled로 — 포커스가 사라지지 않게.
 */
export default function WorksProgress({ activeIndex, total, lit, onStep }: WorksProgressProps) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === total - 1;

  return (
    <div className={styles.progress}>
      <div className={styles.row}>
        {/* 보이는 01 / 05는 숨기고 "5개 중 1번째"로 읽게 (Q-13: p에는 aria-label이 안 먹힘) */}
        <p className={styles.count}>
          <span className={styles.current} aria-hidden="true">
            {pad(activeIndex + 1)}
          </span>
          <span className={styles.total} aria-hidden="true">
            / {pad(total)}
          </span>
          <span className="sr-only">
            {total}개 중 {activeIndex + 1}번째
          </span>
        </p>

        <div className={styles.nav}>
          <button
            type="button"
            className={styles.navButton}
            aria-label="이전 프로젝트"
            aria-disabled={isFirst}
            onClick={() => !isFirst && onStep(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            className={styles.navButton}
            aria-label="다음 프로젝트"
            aria-disabled={isLast}
            onClick={() => !isLast && onStep(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>

      <div className={styles.ticks} aria-hidden="true">
        {Array.from({ length: TICK_COUNT + 1 }, (_, i) => (
          <span
            key={i}
            className={[styles.tick, i % 5 === 0 && styles.major, i <= lit && styles.lit]
              .filter(Boolean)
              .join(' ')}
          />
        ))}
      </div>

      <p className={styles.label}>SELECTED WORKS</p>
    </div>
  );
}
