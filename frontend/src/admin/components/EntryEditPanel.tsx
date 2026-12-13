import type { FormEvent, ReactNode } from 'react';
import SidePanel from './SidePanel';
import styles from './EntryEditPanel.module.css';

type Props = {
  open: boolean;
  title: string;
  /** 패널 단위 오류 요약 (칸 몇 곳·서버 문구) */
  error: string;
  dirty: boolean;
  saving: boolean;
  onSubmit: (event: FormEvent) => void;
  onRequestClose: () => void;
  onOpened: () => void;
  children: ReactNode;
};

/** 옆 패널 안의 폼 (시안 v2-15) — 칸들 + 오류 요약 + [취소]·[저장] */
export default function EntryEditPanel({
  open,
  title,
  error,
  dirty,
  saving,
  onSubmit,
  onRequestClose,
  onOpened,
  children,
}: Props) {
  return (
    <SidePanel open={open} title={title} onRequestClose={onRequestClose} onOpened={onOpened}>
      <form className={styles.form} onSubmit={onSubmit} noValidate>
        {children}
        <p role="alert" className={styles.error}>
          {error}
        </p>
        <p className={styles.dirty} aria-live="polite">
          {dirty ? '저장하지 않은 변경이 있어요' : ''}
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onRequestClose}>
            취소
          </button>
          <button type="submit" className={styles.save} aria-disabled={saving || undefined}>
            {saving ? '저장 중…' : '저장'}
          </button>
        </div>
      </form>
    </SidePanel>
  );
}
