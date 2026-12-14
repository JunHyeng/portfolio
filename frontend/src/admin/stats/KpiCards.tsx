import GlassCard from '../../components/ui/GlassCard';
import type { Delta } from './statsMath';
import styles from './KpiCards.module.css';

export type Kpi = {
  label: string;
  /** 이미 쉼표를 넣은 글자 (불러오는 중이면 '–') */
  value: string;
  /** 단위 — 화면 읽기 프로그램이 "342회"로 읽게 (숨김 글자) */
  unit: string;
  delta?: Delta | null;
  /** 순방문자처럼 설명이 필요한 숫자 (aria-describedby로 연결) */
  description?: { id: string; text: string };
};

/**
 * 숫자 카드 4개 (시안 v2-11·12 위 줄). ▲▼는 색만이 아니라 화살표·글자로도 (3-10 6장),
 * 화면 읽기 프로그램에는 "지난 7일보다 23% 늘었어요" 문장으로.
 */
export default function KpiCards({ items, label }: { items: Kpi[]; label: string }) {
  return (
    <ul className={styles.cards} aria-label={label}>
      {items.map((item) => (
        <GlassCard as="li" key={item.label} className={styles.card}>
          <p className={styles.label}>{item.label}</p>
          <p className={styles.value} aria-describedby={item.description?.id}>
            {item.value}
            <span className="sr-only">{item.unit}</span>
          </p>
          {item.delta && (
            <p className={`${styles.delta} ${styles[item.delta.direction]}`}>
              <span aria-hidden="true">
                {item.delta.direction === 'up'
                  ? '▲ '
                  : item.delta.direction === 'down'
                    ? '▼ '
                    : '= '}
                {item.delta.text}
              </span>
              <span className="sr-only">{item.delta.label}</span>
            </p>
          )}
          {item.description && (
            <p id={item.description.id} className="sr-only">
              {item.description.text}
            </p>
          )}
        </GlassCard>
      ))}
    </ul>
  );
}
