import type { CSSProperties } from 'react';
import { Link } from 'react-router';
import GlassCard from '../../../components/ui/GlassCard';
import { cardPose, type WheelItem } from './wheelItems';
import styles from './WheelCard.module.css';

type WheelCardProps = {
  item: WheelItem;
  /** 정면에서 몇 칸 떨어졌는지 (0 = 정면, + 오른쪽, - 왼쪽) */
  offset: number;
};

/** 휠 위 카드 한 장. 정면 프로젝트 카드만 상세로 이동하는 링크 */
export default function WheelCard({ item, offset }: WheelCardProps) {
  const pose = cardPose(offset);
  const isFront = offset === 0;
  const poseStyle = {
    '--x': pose.x,
    '--y': pose.y,
    '--r': `${pose.rotate}deg`,
    '--s': pose.scale,
    zIndex: 10 - Math.abs(offset),
    // 바퀴 위쪽 호(정면 ±2칸)에 있는 카드만 보이기
    visibility: Math.abs(offset) > 2 ? 'hidden' : undefined,
  } as CSSProperties;

  if (item.kind === 'placeholder') {
    return (
      <GlassCard dashed radius={20} className={styles.card} style={poseStyle}>
        <span className={styles.soon}>Coming soon</span>
      </GlassCard>
    );
  }

  const { project, imageUrl, imageAlt } = item;
  const inner = (
    <span className={styles.image}>
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt} className={styles.img} />
      ) : (
        <span className={styles.noImage}>{project.title}</span>
      )}
    </span>
  );

  if (isFront) {
    return (
      <GlassCard
        as={Link}
        to={`/projects/${project.slug}`}
        strong
        radius={20}
        className={styles.card}
        style={poseStyle}
        aria-label={`${project.title} 자세히 보기`}
      >
        {inner}
      </GlassCard>
    );
  }

  return (
    <GlassCard radius={20} className={styles.card} style={poseStyle} aria-hidden="true">
      {inner}
    </GlassCard>
  );
}
