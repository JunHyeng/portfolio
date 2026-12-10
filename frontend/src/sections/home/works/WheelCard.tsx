import { Link } from 'react-router';
import GlassCard from '../../../components/ui/GlassCard';
import type { WheelItem } from './wheelItems';
import styles from './WheelCard.module.css';

type WheelCardProps = {
  item: WheelItem;
  /** 정면 카드인지 (보라 테두리, 클릭 가능) */
  isFront: boolean;
};

/**
 * 휠 위 카드 한 장. 위치(--x, --y, --r, --s)는 useWorksWheelMotion이 직접 넣는다.
 * 태그가 바뀌면 GSAP가 넣은 위치가 사라지므로 프로젝트 카드는 늘 Link로 두고,
 * 정면이 아닐 때는 클릭·포커스만 막는다.
 */
export default function WheelCard({ item, isFront }: WheelCardProps) {
  const className = [styles.card, !isFront && styles.inactive].filter(Boolean).join(' ');

  if (item.kind === 'placeholder') {
    return (
      <GlassCard dashed radius={20} className={className} data-wheel-card>
        <span className={styles.soon}>Coming soon</span>
      </GlassCard>
    );
  }

  const { project, imageUrl, imageAlt } = item;
  return (
    <GlassCard
      as={Link}
      to={`/projects/${project.slug}`}
      strong={isFront}
      radius={20}
      className={className}
      data-wheel-card
      aria-label={`${project.title} 자세히 보기`}
      aria-hidden={isFront ? undefined : true}
      tabIndex={isFront ? undefined : -1}
    >
      <span className={styles.image}>
        {imageUrl ? (
          <img src={imageUrl} alt={imageAlt} className={styles.img} loading="lazy" />
        ) : (
          <span className={styles.noImage}>{project.title}</span>
        )}
      </span>
    </GlassCard>
  );
}
