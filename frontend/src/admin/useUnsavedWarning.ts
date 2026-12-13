import { useEffect } from 'react';

const MESSAGE = '저장하지 않은 변경이 있어요. 이 화면을 나갈까요?';

/**
 * 저장 안 한 변경이 있을 때 나가기 전에 묻기.
 * - 탭 닫기·새로고침·주소 직접 이동: 브라우저 기본 확인창 (beforeunload)
 * - 화면 안 링크(사이드바·목록으로 등): 확인창에서 [취소]면 이동을 막음
 *   (BrowserRouter라 useBlocker를 못 써서 링크 클릭을 먼저 가로챔. 브라우저 뒤로 가기는 못 막음 — 9-2)
 */
export default function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    // 캡처 단계 — React Router Link의 클릭 처리보다 먼저. 막으면 Link는 defaultPrevented를 보고 이동하지 않음
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; // 새 탭 열기
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank') return;
      if (link.origin !== window.location.origin) return;
      if (!window.confirm(MESSAGE)) event.preventDefault();
    };

    window.addEventListener('beforeunload', onBeforeUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [dirty]);
}
