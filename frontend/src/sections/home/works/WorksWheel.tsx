import { useRef, useState } from 'react';
import type { GoTo } from './goTo';
import { useSearchParams } from 'react-router';
import BlobBackground, { type Blob } from '../../../components/ui/BlobBackground';
import useMediaQuery from '../../../hooks/useMediaQuery';
import type { Project } from '../../../types/content';
import WheelCard from './WheelCard';
import WorksInfoPanel from './WorksInfoPanel';
import WorksProgress from './WorksProgress';
import useWorksWheelMotion from './useWorksWheelMotion';
import { buildWheelItems, litFor, parseActiveParam } from './wheelItems';
import styles from './WorksWheel.module.css';

type WorksWheelProps = {
  projects: Project[];
};

/** 메인 휠 카드 수: 프로젝트가 적으면 Coming soon으로 채우고, 많으면 앞의 5개만 */
const WHEEL_SIZE = 5;

// 시안 03-works-b.svg (1920×1080) 블롭 위치
const WORKS_BLOBS: Blob[] = [
  { x: '76%', y: '52%', size: '64vw', tone: 1 },
  { x: '88.5%', y: '33%', size: '37.5vw', tone: 2 },
  { x: '22%', y: '65%', size: '39.6vw', tone: 3 },
];

/** 메인 Selected Works — B안 카드 휠 (I-04, I-05). 회전·pin은 useWorksWheelMotion */
export default function WorksWheel({ projects }: WorksWheelProps) {
  // 메인 휠은 최대 5장: 5번째 카드 다음에 고정이 풀리고 아래로 스크롤 (나머지는 /projects에서)
  const items = buildWheelItems(projects, WHEEL_SIZE, WHEEL_SIZE);
  const [searchParams] = useSearchParams();

  // 개발 확인용: ?active=3 → 3번 카드가 정면 (배포 빌드에서는 무시)
  const devActive = import.meta.env.DEV
    ? parseActiveParam(searchParams.get('active'), items.length)
    : null;
  const initialIndex = devActive ?? 0;

  // 1024px 이하: 휠 대신 가로 스와이프 목록 (CSS·useWorksWheelMotion과 같은 기준)
  const listMode = useMediaQuery('(max-width: 1024px)');
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [lit, setLit] = useState(() => litFor(initialIndex, items.length));

  // 이전·다음 버튼 (Q-02): 모드마다 useWorksWheelMotion이 "N번 카드로 이동"을 채워 준다
  const goToRef = useRef<GoTo | null>(null);
  // 버튼을 눌렀을 때만 화면 읽기 프로그램에 알림 (스크롤로 바뀔 때는 조용히)
  const [announcement, setAnnouncement] = useState('');

  useWorksWheelMotion({
    scope: sectionRef,
    count: items.length,
    initialIndex,
    onIndexChange: setActiveIndex,
    onLitChange: setLit,
    goToRef,
  });

  const step = (delta: -1 | 1) => {
    const target = Math.min(Math.max(activeIndex + delta, 0), items.length - 1);
    if (target === activeIndex) return;
    const item = items[target];
    const name = item.kind === 'project' ? item.project.title : 'Coming soon';
    setAnnouncement(`${items.length}개 중 ${target + 1}번째, ${name}`);
    goToRef.current?.(target);
  };

  return (
    <section ref={sectionRef} id="works" className={styles.works} aria-label="Selected Works">
      <BlobBackground blobs={WORKS_BLOBS} />

      <div className={styles.left}>
        <WorksInfoPanel items={items} index={activeIndex} />
      </div>

      <div className={styles.divider} aria-hidden="true" />

      <div className={styles.track} data-wheel-track>
        {items.map((item, i) => (
          <WheelCard key={item.key} item={item} isFront={i === activeIndex} listMode={listMode} />
        ))}
      </div>

      <WorksProgress activeIndex={activeIndex} total={items.length} lit={lit} onStep={step} />

      <p className={styles.srOnly} role="status">
        {announcement}
      </p>

      <span className={styles.scrollHint} aria-hidden="true">
        SCROLL ↓
      </span>
    </section>
  );
}
