import { useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import GlassCard from '../../../components/ui/GlassCard';
import useReducedMotion from '../../../hooks/useReducedMotion';
import { gsap, useGSAP } from '../../../lib/gsap';
import type { WheelItem } from './wheelItems';
import styles from './WorksInfoPanel.module.css';

type WorksInfoPanelProps = {
  items: WheelItem[];
  /** 정면 카드 (0부터) */
  index: number;
};

/** 한 줄 마스크: 안쪽 [data-line]이 위로 나가고 아래서 올라온다 */
function Line({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={[styles.mask, className].filter(Boolean).join(' ')}>
      <div data-line>{children}</div>
    </div>
  );
}

/**
 * 왼쪽 글래스 정보 패널.
 * index가 바뀌면 지금 줄들이 위로 사라진 뒤(shown 교체) 새 줄이 아래서 올라온다.
 * 모션 축소면 페이드만.
 */
export default function WorksInfoPanel({ items, index }: WorksInfoPanelProps) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(index);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastShown = useRef(shown);
  // 지금 돌고 있는 교체 애니메이션 (새 교체가 시작되면 멈추고 현재 위치에서 이어 간다)
  const running = useRef<gsap.core.Animation | null>(null);

  const play = (animation: gsap.core.Animation) => {
    running.current?.kill();
    running.current = animation;
  };
  const getLines = () => gsap.utils.toArray<HTMLElement>('[data-line]', panelRef.current);

  // 1) 나가기: index가 바뀌면 줄을 위로 올린 뒤 내용 교체.
  //    스와이프를 빠르게 오가면 index가 연달아 바뀌므로, 이전 애니메이션은 되돌리지 않고 멈춘 뒤 이어 간다.
  useGSAP(
    () => {
      const el = panelRef.current;
      if (!el) return;

      // 교체 전에 원래 카드로 돌아옴 → 내용은 그대로, 줄만 제자리로
      if (index === shown) {
        play(
          reduced
            ? gsap.to(el, { opacity: 1, duration: 0.2, overwrite: true })
            : gsap.to(getLines(), { yPercent: 0, duration: 0.3, overwrite: true }),
        );
        return;
      }

      const done = () => setShown(index);
      play(
        reduced
          ? gsap.to(el, {
              opacity: 0,
              duration: 0.2,
              ease: 'power1.out',
              overwrite: true,
              onComplete: done,
            })
          : gsap.to(getLines(), {
              yPercent: -120,
              duration: 0.3,
              stagger: 0.03,
              ease: 'power2.in',
              overwrite: true,
              onComplete: done,
            }),
      );
    },
    { scope: panelRef, dependencies: [index] },
  );

  // 2) 들어오기: 새 내용이 그려지면 아래서 올라옴.
  //    그사이 index가 또 바뀌었으면 1)의 나가기가 진행 중이므로 건드리지 않는다.
  useGSAP(
    () => {
      if (lastShown.current === shown) return;
      lastShown.current = shown;
      if (index !== shown) return;
      play(
        reduced
          ? gsap.fromTo(
              panelRef.current,
              { opacity: 0 },
              { opacity: 1, duration: 0.3, ease: 'power1.out', overwrite: true },
            )
          : gsap.fromTo(
              getLines(),
              { yPercent: 120 },
              { yPercent: 0, duration: 0.55, stagger: 0.05, ease: 'power3.out', overwrite: true },
            ),
      );
    },
    { scope: panelRef, dependencies: [shown] },
  );

  const item = items[shown];
  const number = String(shown + 1).padStart(2, '0');
  const project = item.kind === 'project' ? item.project : null;

  return (
    <GlassCard radius="var(--radius-card-lg)" className={styles.panel}>
      {/* aria-live 없음: 스크롤할 때마다 읽히면 시끄러움. 알림은 이전·다음 버튼을 눌렀을 때만 (WorksWheel) */}
      <div ref={panelRef} className={styles.content}>
        <Line>
          <p className={styles.meta}>
            <span className={styles.number}>({number})</span>
            <span className={styles.line} aria-hidden="true" />
            <span>{project ? project.stack.slice(0, 2).join(' · ') : 'NEXT PROJECT'}</span>
          </p>
        </Line>

        <Line className={styles.titleMask}>
          <h2 className={styles.title}>{project ? project.title : 'Coming soon'}</h2>
        </Line>

        <Line>
          <p className={styles.desc}>
            {project ? project.summary : '다음 프로젝트를 준비하고 있습니다.'}
          </p>
        </Line>

        {project && (
          <Line>
            <ul className={styles.chips}>
              {project.stack.slice(0, 3).map((name) => (
                <GlassCard as="li" key={name} radius="var(--radius-pill)" className={styles.chip}>
                  {name}
                </GlassCard>
              ))}
            </ul>
          </Line>
        )}

        {project && (
          <Line className={styles.bottom}>
            <Link to={`/projects/${project.slug}`} className={styles.button}>
              VIEW PROJECT →
            </Link>
          </Line>
        )}
      </div>
    </GlassCard>
  );
}
