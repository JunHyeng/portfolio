import { TICK_COUNT } from './wheelItems';
import styles from './WorksProgress.module.css';

type WorksProgressProps = {
  /** 0부터 세는 현재 카드 */
  activeIndex: number;
  total: number;
  /** 몇 번째 눈금까지 밝힐지 (스크롤 진행률, litFor로 계산) */
  lit: number;
};

/** 왼쪽 아래 01 / 05 + 틱 진행 바 (I-05). 지난 만큼 눈금이 흰색 */
export default function WorksProgress({ activeIndex, total, lit }: WorksProgressProps) {
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className={styles.progress}>
      <p className={styles.count} aria-label={`${total}개 중 ${activeIndex + 1}번째`}>
        <span className={styles.current}>{pad(activeIndex + 1)}</span>
        <span className={styles.total}>/ {pad(total)}</span>
      </p>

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
