import { useRef } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import styles from './Timeline.module.css';

export type TimelineItem = {
  key: string;
  /** 위 작은 글씨 (기간, 구분 등) */
  meta: string;
  title: string;
  /** 제목 옆(카드형은 아래) 보조 글씨 (역할 등) */
  sub?: string;
  body?: string;
};

type TimelineProps = {
  items: TimelineItem[];
  /** 목록 이름 (스크린 리더용) */
  label: string;
  /**
   * line: 글자만 (기본)
   * card: 항목마다 글래스 줄 카드 — 기간 | 제목·보조 | 설명 (시안 04-about Experience)
   */
  variant?: 'line' | 'card';
};

/** 점이 선에 닿는 기준: 화면 위에서 60% 지점 */
const TRIGGER_LINE = '60%';

/** 항목 위에서 점 중심까지 거리(px). CSS --dot-y 하나만 기준으로 삼는다 (카드형·화면 폭마다 다름) */
function dotY(list: HTMLElement): number {
  return parseFloat(getComputedStyle(list).getPropertyValue('--dot-y')) || 0;
}

/**
 * 스크롤 게이지 타임라인 (I-13, About 경력).
 * 왼쪽 선이 스크롤만큼 보라색으로 차오르고, 선 끝이 점에 닿으면 점이 채워지며 그 항목이 또렷해진다.
 * 위로 되돌리면 거꾸로 비워진다. 모션 축소면 처음부터 전부 채운 상태.
 */
export default function Timeline({ items, label, variant = 'line' }: TimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const isCard = variant === 'card';

  useGSAP(
    () => {
      const list = listRef.current;
      if (!list) return;
      const rows = gsap.utils.toArray<HTMLElement>('[data-item]', list);
      const fills = gsap.utils.toArray<HTMLElement>('[data-fill]', list);

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // JS가 돌 때만 "아직 안 지난 항목"을 흐리게 (JS 없이도 내용은 보이게)
        list.classList.add(styles.animated);
        // 화면 폭이 바뀌면 --dot-y도 바뀌므로 함수로 (refresh 때 다시 계산)
        const from = (edge: 'top' | 'bottom') => () => `${edge}+=${dotY(list)} ${TRIGGER_LINE}`;

        rows.forEach((row) => {
          // 점: 기준선에 닿으면 채움, 그 위로 되돌아갈 때만 비움 (지나간 뒤에도 채운 채로)
          ScrollTrigger.create({
            trigger: row,
            start: from('top'),
            end: 'max',
            onEnter: () => row.classList.add(styles.active),
            onLeaveBack: () => row.classList.remove(styles.active),
          });

          // 선: 이 점에서 다음 점까지 스크롤만큼 차오름 (마지막 항목은 선 없음)
          const fill = row.querySelector<HTMLElement>('[data-fill]');
          if (!fill) return;
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: from('top'),
                end: from('bottom'),
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        return () => {
          list.classList.remove(styles.animated);
          rows.forEach((row) => row.classList.remove(styles.active));
        };
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        rows.forEach((row) => row.classList.add(styles.active));
        gsap.set(fills, { scaleY: 1 });
        return () => rows.forEach((row) => row.classList.remove(styles.active));
      });
    },
    { scope: listRef, dependencies: [items.length] },
  );

  const content = (item: TimelineItem) => (
    <>
      <p className={styles.meta}>{item.meta}</p>
      <div className={styles.head}>
        <h3 className={styles.title}>{item.title}</h3>
        {item.sub && <p className={styles.sub}>{item.sub}</p>}
      </div>
      {item.body && <p className={styles.body}>{item.body}</p>}
    </>
  );

  return (
    <ol
      ref={listRef}
      className={`${styles.timeline} ${isCard ? styles.cards : ''}`}
      aria-label={label}
    >
      {items.map((item, i) => (
        <li key={item.key} className={styles.item} data-item>
          <span className={styles.dot} aria-hidden="true" />
          {i < items.length - 1 && (
            <span className={styles.rail} aria-hidden="true">
              <span className={styles.fill} data-fill />
            </span>
          )}

          {isCard ? (
            <GlassCard className={`${styles.content} ${styles.card}`} radius={20}>
              {content(item)}
            </GlassCard>
          ) : (
            <div className={styles.content}>{content(item)}</div>
          )}
        </li>
      ))}
    </ol>
  );
}
