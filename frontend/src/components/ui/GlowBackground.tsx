import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import styles from './GlowBackground.module.css';

type GlowBackgroundProps = {
  /** 마우스가 없을 때 글로우가 머무는 곳 (부모 기준 비율 0~1) */
  homeX?: number;
  homeY?: number;
};

/**
 * Hero 뒤 보라 글로우 — 마우스를 천천히 따라오고, 마우스가 나가면 제자리로 돌아간다.
 * 부모(섹션)는 position: relative 필요. 터치 기기·모션 축소면 제자리에 가만히 있는다.
 */
export default function GlowBackground({ homeX = 0.62, homeY = 0.5 }: GlowBackgroundProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current!;
      const glow = glowRef.current!;
      const area = root.parentElement!; // 글로우 자신은 마우스를 받지 않으므로 부모에서 듣는다
      gsap.set(glow, { xPercent: -50, yPercent: -50 });

      const mm = gsap.matchMedia();
      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const follow = { duration: 1.6, ease: 'power3.out' };
          const xTo = gsap.quickTo(glow, 'x', follow);
          const yTo = gsap.quickTo(glow, 'y', follow);

          // 제자리 기준으로 마우스까지의 거리만큼 이동
          const move = (event: PointerEvent) => {
            const rect = root.getBoundingClientRect();
            xTo(event.clientX - rect.left - rect.width * homeX);
            yTo(event.clientY - rect.top - rect.height * homeY);
          };
          const leave = () => {
            xTo(0);
            yTo(0);
          };

          area.addEventListener('pointermove', move);
          area.addEventListener('pointerleave', leave);
          return () => {
            area.removeEventListener('pointermove', move);
            area.removeEventListener('pointerleave', leave);
          };
        },
      );

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [homeX, homeY] },
  );

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      <span
        ref={glowRef}
        className={styles.glow}
        style={{ left: `${homeX * 100}%`, top: `${homeY * 100}%` }}
      />
    </div>
  );
}
