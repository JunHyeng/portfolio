import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router';

/**
 * 페이지가 바뀌면 (Q-07)
 * 1. 새 페이지의 h1로 포커스 → 키보드는 새 페이지 처음부터, 화면 읽기 프로그램은 제목부터 읽음
 * 2. 숨은 알림 영역에 새 페이지 제목(document.title)을 넣어 "페이지가 바뀌었다"고 알림
 * 첫 방문에는 아무것도 안 함 (브라우저가 페이지를 처음부터 읽어 줌).
 * 페이지 전환 애니메이션(T7-2)을 붙일 때도 이 처리는 전환이 끝난 뒤 그대로 유지할 것.
 */
export default function useRouteFocus(announcerRef: RefObject<HTMLElement | null>): void {
  const { pathname } = useLocation();
  // 이전 주소와 비교 (StrictMode에서 효과가 두 번 돌아도 첫 방문으로 판단되게 ref 대신 주소 비교)
  const lastPath = useRef(pathname);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;

    // 자식(페이지)의 usePageMeta가 먼저 돌아서 document.title은 이미 새 제목
    const target =
      document.querySelector<HTMLElement>('main h1') ?? document.getElementById('main');
    if (target) {
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1; // 제목은 Tab으로는 안 가고 코드로만
      target.focus({ preventScroll: true });
    }
    if (announcerRef.current) announcerRef.current.textContent = document.title;
  }, [pathname, announcerRef]);
}
