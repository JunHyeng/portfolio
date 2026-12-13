import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from 'react';
import styles from './SidePanel.module.css';

/** 이 너비 이상이면 목록 옆에 붙은 패널, 아래면 전체 화면 (9-2) */
const WIDE_QUERY = '(min-width: 1280px)';

function subscribeWide(listener: () => void) {
  const query = window.matchMedia(WIDE_QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
}

function useWide(): boolean {
  return useSyncExternalStore(
    subscribeWide,
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true,
  );
}

type Props = {
  open: boolean;
  title: string;
  /** 닫기 요청 (×·Esc) — 실제로 닫을지는 부르는 쪽 (저장 안 한 변경 확인) */
  onRequestClose: () => void;
  /** 열린 직후 (첫 칸 포커스 등) */
  onOpened?: () => void;
  children: ReactNode;
};

/**
 * 옆 편집 패널 (시안 v2-15) — 브라우저 기본 <dialog>.
 * - 넓은 화면: show() — 목록 옆 칸에 붙고, 목록도 계속 쓸 수 있음. Esc로 닫기 요청
 * - 좁은 화면: showModal() — 전체 화면, 뒤 화면은 눌리지도 Tab으로 가지도 않음
 * 열려 있는 동안 너비가 바뀌면 같은 내용으로 방식만 바꿔 다시 연다.
 */
export default function SidePanel({ open, title, onRequestClose, onOpened, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const wide = useWide();
  const onOpenedRef = useRef(onOpened);
  // 아래 효과보다 먼저 돌아 늘 최신 함수를 부름
  useEffect(() => {
    onOpenedRef.current = onOpened;
  });

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!open) {
      if (dialog.open) dialog.close();
      return;
    }
    const modal = !wide;
    const wasOpen = dialog.open;
    if (wasOpen && dialog.matches(':modal') === modal) return;
    // 방식을 바꿀 때 포커스가 body로 빠지지 않게 기억해 뒀다가 되돌림
    const active = document.activeElement;
    if (wasOpen) dialog.close();
    if (modal) dialog.showModal();
    else dialog.show();
    if (wasOpen && active instanceof HTMLElement && dialog.contains(active)) active.focus();
    else onOpenedRef.current?.();
  }, [open, wide]);

  return (
    <dialog
      ref={ref}
      className={styles.panel}
      aria-labelledby={titleId}
      // 모달일 때 Esc: 브라우저가 닫기 전에 cancel → 닫을지는 부르는 쪽이 정함
      onCancel={(event) => {
        event.preventDefault();
        onRequestClose();
      }}
      // 모달 아닐 때 Esc
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.currentTarget.matches(':modal')) return;
        event.preventDefault();
        onRequestClose();
      }}
    >
      <div className={styles.head}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button type="button" className={styles.close} onClick={onRequestClose}>
          <span aria-hidden="true">×</span>
          <span className="sr-only">패널 닫기</span>
        </button>
      </div>
      {children}
    </dialog>
  );
}
