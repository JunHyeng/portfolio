import type Lenis from 'lenis';

// 지금 돌고 있는 Lenis(부드러운 스크롤) — useLenis가 등록한다. 모션 축소면 없음(null)
let lenis: Lenis | null = null;

export function setActiveLenis(instance: Lenis | null): void {
  lenis = instance;
}

/**
 * 세로 위치 y로 바로 이동. Lenis가 있으면 Lenis로(그래야 Lenis가 원래 자리로 되돌리지 않음).
 * 바로 이동해도 pin 구간의 scrub이 화면 움직임을 부드럽게 이어 준다.
 */
export function scrollToY(y: number): void {
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}
