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

  // 1) 나가기: index가 바뀌면 줄을 위로 올린 뒤 내용 교체
  useGSAP(
    () => {
      if (index === shown) return;
      const done = () => setShown(index);
      if (reduced) {
        gsap.to(panelRef.current, {
          opacity: 0,
          duration: 0.2,
          ease: 'power1.out',
          onComplete: done,
        });
      } else {
        gsap.to('[data-line]', {
          yPercent: -120,
          duration: 0.3,
          stagger: 0.03,
          ease: 'power2.in',
          onComplete: done,
        });
      }
    },
    { scope: panelRef, dependencies: [index], revertOnUpdate: true },
  );

  // 2) 들어오기: 새 내용이 그려지면 아래서 올라옴
  useGSAP(
    () => {
      if (lastShown.current === shown) return;
      lastShown.current = shown;
      if (reduced) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: 'power1.out' },
        );
      } else {
        gsap.fromTo(
          '[data-line]',
          { yPercent: 120 },
          { yPercent: 0, duration: 0.55, stagger: 0.05, ease: 'power3.out' },
        );
      }
    },
    { scope: panelRef, dependencies: [shown], revertOnUpdate: true },
  );

  const item = items[shown];
  const number = String(shown + 1).padStart(2, '0');
  const project = item.kind === 'project' ? item.project : null;

  return (
    <GlassCard radius="var(--radius-card-lg)" className={styles.panel}>
      <div ref={panelRef} className={styles.content} aria-live="polite">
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
