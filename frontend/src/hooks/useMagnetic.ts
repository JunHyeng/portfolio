import type { RefObject } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

/**
 * I-09 마그네틱 — scope 안의 [data-magnetic] 요소가 커서 쪽으로 살짝 끌려온다.
 * 요소 위에서 마우스가 움직이면 (커서 − 요소 중심) × strength 만큼 x, y 이동,
 * 나가면 elastic.out으로 통통 튀며 제자리로.
 * 마우스가 있는 기기 + 모션 축소가 아닐 때만. 요소 자신에 CSS transform 효과(호버 등)가 있으면
 * 부딪치므로, [data-magnetic]은 그런 효과가 없는 감싸는 상자에 붙인다.
 */
export default function useMagnetic(scopeRef: RefObject<HTMLElement | null>, strength = 0.3) {
  useGSAP(
    () => {
      const targets = [...scopeRef.current!.querySelectorAll<HTMLElement>('[data-magnetic]')];
      const mm = gsap.matchMedia();

      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const cleanups = targets.map((el) => {
            const move = (event: PointerEvent) => {
              // 이미 끌려간 만큼을 빼고 원래 자리의 중심을 기준으로 잰다
              const rect = el.getBoundingClientRect();
              const x = Number(gsap.getProperty(el, 'x'));
              const y = Number(gsap.getProperty(el, 'y'));
              const centerX = rect.left - x + rect.width / 2;
              const centerY = rect.top - y + rect.height / 2;
              gsap.to(el, {
                x: (event.clientX - centerX) * strength,
                y: (event.clientY - centerY) * strength,
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
              });
            };
            const leave = () => {
              gsap.to(el, {
                x: 0,
                y: 0,
                duration: 1,
                ease: 'elastic.out(1, 0.4)',
                overwrite: 'auto',
              });
            };

            el.addEventListener('pointermove', move);
            el.addEventListener('pointerleave', leave);
            return () => {
              el.removeEventListener('pointermove', move);
              el.removeEventListener('pointerleave', leave);
            };
          });

          return () => cleanups.forEach((cleanup) => cleanup());
        },
      );

      return () => mm.revert();
    },
    { scope: scopeRef, dependencies: [strength] },
  );
}
