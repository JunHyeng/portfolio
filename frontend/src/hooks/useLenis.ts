import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { setActiveLenis } from '../lib/smoothScroll';
import useReducedMotion from './useReducedMotion';

// I-01 부드러운 스크롤. RootLayout에서 한 번만 호출한다.
// - GSAP ticker 하나로 Lenis와 ScrollTrigger를 같이 돌린다
// - 모션 축소 설정이면 Lenis를 끄고 기본 스크롤을 쓴다
// - 페이지가 바뀌면 맨 위로 이동한다
export default function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);
  const reducedMotion = useReducedMotion();
  const { pathname } = useLocation();

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({ autoRaf: false });
    lenisRef.current = lenis;
    setActiveLenis(lenis); // 버튼으로 스크롤 위치를 옮길 때 쓰도록 (Works 이전·다음)

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      setActiveLenis(null);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
}
