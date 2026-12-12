import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { gsap, useGSAP } from '../lib/gsap';
import { cursorState } from './cursorState';
import styles from './Cursor.module.css';

/** 마우스 기기 + 모션 축소 아님 (3-10 입력 방식 기준) */
const QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * I-08 커스텀 커서 (T7-1) — 기본 마우스 커서는 그대로 두고 보라 원이 0.4초 늦게 따라온다.
 * - 평소: 작은 점 / 링크·버튼 위: 반투명 큰 원 / [data-cursor="view"] 위: 큰 원 + VIEW (시안 05-projects)
 * - 상태는 문서 전체 pointerover 하나로 판단(위임), 바뀔 때만 data-state를 바꾸고 모양은 CSS(transform·opacity)
 * - 장식이라 aria-hidden, 클릭은 통과(pointer-events: none). 터치·모션 축소면 아무것도 안 함(숨김)
 */
export default function Cursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useGSAP(
    () => {
      const el = rootRef.current!;
      const mm = gsap.matchMedia();

      mm.add(QUERY, () => {
        const follow = { duration: 0.4, ease: 'power3.out' };
        const xTo = gsap.quickTo(el, 'x', follow);
        const yTo = gsap.quickTo(el, 'y', follow);
        let shown = false;

        const setState = (state: string) => {
          if (el.dataset.state !== state) el.dataset.state = state;
        };

        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return;
          if (!shown) {
            // 처음엔 따라오지 않고 그 자리에서 나타남
            gsap.set(el, { x: e.clientX, y: e.clientY });
            shown = true;
          }
          xTo(e.clientX);
          yTo(e.clientY);
          el.dataset.visible = 'true';
        };

        const onOver = (e: PointerEvent) => {
          if (e.pointerType !== 'mouse') return;
          setState(cursorState(e.target instanceof Element ? e.target : null));
        };

        // 창 밖으로 나가면 숨김 (relatedTarget이 없으면 문서 밖)
        const onOut = (e: PointerEvent) => {
          if (!e.relatedTarget) el.dataset.visible = 'false';
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        document.addEventListener('pointerover', onOver, { passive: true });
        document.addEventListener('pointerout', onOut, { passive: true });
        return () => {
          window.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerover', onOver);
          document.removeEventListener('pointerout', onOut);
          el.dataset.visible = 'false';
          el.dataset.state = 'default';
        };
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  // 페이지가 바뀌면 커서 아래 요소가 사라지므로 평소 모양으로 (다음 마우스 움직임에서 다시 판단)
  useEffect(() => {
    if (rootRef.current) rootRef.current.dataset.state = 'default';
  }, [pathname]);

  return (
    <div
      ref={rootRef}
      className={styles.cursor}
      data-state="default"
      data-visible="false"
      aria-hidden="true"
    >
      <span className={styles.dot} />
      <span className={styles.label}>VIEW</span>
    </div>
  );
}
