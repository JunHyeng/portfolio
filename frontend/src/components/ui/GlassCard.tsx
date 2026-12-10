import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode } from 'react';
import styles from './GlassCard.module.css';

type GlassCardProps<T extends ElementType> = {
  /** 렌더링할 태그 (기본 div) */
  as?: T;
  /** 강조 카드: 테두리만 accent 1.5px */
  strong?: boolean;
  /** 빈 카드용 점선 테두리 */
  dashed?: boolean;
  /** 모서리 반경 (px 숫자 또는 CSS 값, 기본 --radius-card) */
  radius?: number | string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children'>;

/** 글래스모피즘 공통 카드 (그라데이션 배경 + 테두리 + backdrop-filter) */
export default function GlassCard<T extends ElementType = 'div'>({
  as,
  strong = false,
  dashed = false,
  radius,
  className,
  style,
  children,
  ...rest
}: GlassCardProps<T>) {
  const Tag: ElementType = as ?? 'div';
  const classes = [styles.card, strong && styles.strong, dashed && styles.dashed, className]
    .filter(Boolean)
    .join(' ');
  const radiusStyle =
    radius === undefined
      ? undefined
      : ({ '--card-radius': typeof radius === 'number' ? `${radius}px` : radius } as CSSProperties);

  return (
    <Tag className={classes} style={{ ...radiusStyle, ...style }} {...rest}>
      {children}
    </Tag>
  );
}
