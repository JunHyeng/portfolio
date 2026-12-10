import { useSyncExternalStore } from 'react';

// 사용자가 OS에서 "동작 줄이기"를 켰는지 알려 주는 훅.
// 설정이 바뀌면 바로 다시 그려진다.
const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

// 빌드 시 정적 생성(서버)에서는 window가 없으므로 "줄이지 않음"으로 본다
function getServerSnapshot() {
  return false;
}

export default function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
