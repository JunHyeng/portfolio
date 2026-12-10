import { useSearchParams } from 'react-router';
import BlobBackground, { type Blob } from '../../../components/ui/BlobBackground';
import type { Project } from '../../../types/content';
import WheelCard from './WheelCard';
import WorksInfoPanel from './WorksInfoPanel';
import WorksProgress from './WorksProgress';
import { buildWheelItems, parseActiveParam, wheelOffset } from './wheelItems';
import styles from './WorksWheel.module.css';

type WorksWheelProps = {
  projects: Project[];
};

// 시안 03-works-b.svg (1920×1080) 블롭 위치
const WORKS_BLOBS: Blob[] = [
  { x: '76%', y: '52%', size: '64vw', tone: 1 },
  { x: '88.5%', y: '33%', size: '37.5vw', tone: 2 },
  { x: '22%', y: '65%', size: '39.6vw', tone: 3 },
];

/** 메인 Selected Works — B안 카드 휠, 정적 배치 (pin·회전 애니메이션은 T4-2) */
export default function WorksWheel({ projects }: WorksWheelProps) {
  const items = buildWheelItems(projects, 5);
  const [searchParams] = useSearchParams();

  // 개발 확인용: ?active=3 → 3번 카드가 정면 (배포 빌드에서는 무시)
  const devActive = import.meta.env.DEV
    ? parseActiveParam(searchParams.get('active'), items.length)
    : null;
  const activeIndex = devActive ?? 0;

  return (
    <section id="works" className={styles.works} aria-label="Selected Works">
      <BlobBackground blobs={WORKS_BLOBS} />

      <div className={styles.left}>
        <WorksInfoPanel item={items[activeIndex]} index={activeIndex} />
      </div>

      <div className={styles.divider} aria-hidden="true" />

      <div className={styles.track}>
        {items.map((item, i) => (
          <WheelCard
            key={item.key}
            item={item}
            offset={wheelOffset(i, activeIndex, items.length)}
          />
        ))}
      </div>

      <WorksProgress activeIndex={activeIndex} total={items.length} />

      <span className={styles.scrollHint} aria-hidden="true">
        SCROLL ↓
      </span>
    </section>
  );
}
