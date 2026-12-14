import { useEffect, useState } from 'react';

/** 이 거리(px)보다 위에서는 항상 보여 준다 */
const SHOW_ZONE = 80;
/** 이 거리(px) 이상 움직였을 때만 방향을 판단 (작은 떨림 무시) */
const DELTA = 6;

/**
 * 스크롤을 내리면 true(숨김), 올리면 false(보임) — 사용자 화면 Header와 관리자 화면 위쪽 막대 공용.
 * 숨은 막대라도 키보드 포커스가 들어오면 보이게 하는 건 CSS(:focus-within)가 맡는다.
 */
export default function useHideOnScroll(): boolean {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      if (y < SHOW_ZONE) {
        setHidden(false);
      } else if (Math.abs(y - lastY) >= DELTA) {
        setHidden(y > lastY);
      }
      if (Math.abs(y - lastY) >= DELTA || y < SHOW_ZONE) lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return hidden;
}
