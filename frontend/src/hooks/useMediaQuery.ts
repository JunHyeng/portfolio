import { useCallback, useSyncExternalStore } from 'react';

// CSS 미디어 쿼리가 지금 맞는지 알려 주는 훅. 화면 크기가 바뀌면 바로 다시 그려진다.
// 예) useMediaQuery('(max-width: 1024px)')
export default function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    // 빌드 시 정적 생성(서버)에서는 window가 없으므로 false
    () => false,
  );
}
