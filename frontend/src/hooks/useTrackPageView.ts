import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { browserTrackEnv, trackPageView } from '../lib/track';

/**
 * 페이지를 볼 때마다 방문 기록 1번 (TA-4) — RootLayout(사용자 화면)에서만 쓴다.
 * 주소 이동마다(location.key) 1번: 같은 페이지 링크를 다시 눌러도 1번 더 셈, StrictMode로 효과가 두 번 돌아도 1번.
 * 응답은 기다리지 않음 — 화면 동작과 상관없음. 끄는 조건은 lib/track.ts
 */
export default function useTrackPageView(): void {
  const location = useLocation();
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    if (lastKey.current === location.key) return;
    lastKey.current = location.key;
    trackPageView(location, window.location.origin, browserTrackEnv());
  }, [location]);
}
