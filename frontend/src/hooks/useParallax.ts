import type { RefObject } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

/**
 * 이미지 패럴랙스 (I-12, 3-4 명세).
 * frameRef = overflow hidden 틀, 그 안 [data-parallax] 이미지가 스크롤에 맞춰 yPercent -10 → 10.
 * 이미지는 CSS로 틀보다 25% 크게(위아래 12.5%씩) 잡아 두어 움직여도 빈틈이 안 보인다.
 * 모션 축소면 만들지 않음 → 이미지는 가운데에 멈춰 있음.
 */
export default function useParallax(frameRef: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const frame = frameRef.current;
      const target = frame?.querySelector<HTMLElement>('[data-parallax]');
      if (!frame || !target) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          target,
          { yPercent: -10 },
          {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom', // 틀이 화면 아래에 들어올 때부터
              end: 'bottom top', // 위로 다 나갈 때까지
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: frameRef },
  );
}
