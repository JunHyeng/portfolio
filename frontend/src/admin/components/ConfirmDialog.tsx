import { useEffect, useId, useRef } from 'react';
import styles from './ConfirmDialog.module.css';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  /** 확인 요청 중 — 버튼 글자를 바꾸고 다시 누르지 못하게 */
  busy?: boolean;
  /** 실패 안내 (서버 문구) */
  error?: string;
  onConfirm: () => void;
  /** 취소·Esc */
  onCancel: () => void;
  /**
   * 실제로 닫힌 뒤 — 여기서 포커스를 옮긴다 (열었던 버튼 / 지워진 줄 대신 목록 제목).
   * 모달이 열려 있는 동안에는 바깥 요소에 포커스를 줄 수 없어서.
   */
  onClosed?: () => void;
};

/**
 * 삭제 확인 대화상자 (3-3 ConfirmDialog, 시안 v2-13).
 * 브라우저 기본 <dialog>의 showModal — 뒤 화면은 눌리지 않고, Esc로 닫힘.
 * 열리면 포커스는 [취소] (실수로 Enter를 눌러도 지워지지 않게).
 */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  busy = false,
  error,
  onConfirm,
  onCancel,
  onClosed,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      onClosed?.();
    }
  }, [open, onClosed]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={descId}
      // Esc: 브라우저가 닫기 전에 cancel 이벤트 → 상태도 닫힘으로
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <p id={descId} className={styles.description}>
        {description}
      </p>
      <p role="alert" className={styles.error}>
        {error ?? ''}
      </p>
      <div className={styles.actions}>
        <button
          ref={cancelRef}
          type="button"
          className={styles.cancel}
          onClick={() => {
            if (!busy) onCancel();
          }}
        >
          취소
        </button>
        <button
          type="button"
          className={styles.confirm}
          aria-disabled={busy || undefined}
          onClick={() => {
            if (!busy) onConfirm();
          }}
        >
          {busy ? '삭제 중…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
