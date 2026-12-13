import { useId, useRef, useState, type DragEvent, type ReactNode, type Ref } from 'react';
import styles from './FileDropZone.module.css';

type Props = {
  /** 버튼 글자 (예: "이미지를 끌어다 놓거나 클릭") */
  children: ReactNode;
  /** 버튼 아래 작은 글자 (예: "JPG · PNG · WEBP, 최대 5MB") — 버튼 설명으로도 읽힘 */
  hint: string;
  accept: string;
  multiple?: boolean;
  busy?: boolean;
  /** 크게(대표 이미지) / 작게(갤러리 추가 버튼) */
  size?: 'large' | 'small';
  onFiles: (files: File[]) => void;
  buttonRef?: Ref<HTMLButtonElement>;
};

/**
 * 파일 놓는 자리 (시안 v2-09 점선 상자).
 * 누르면 파일 고르기 창 — 키보드·화면 읽기 프로그램은 이 버튼으로. 마우스는 파일을 끌어다 놓아도 됨(같은 동작).
 */
export default function FileDropZone({
  children,
  hint,
  accept,
  multiple = false,
  busy = false,
  size = 'large',
  onFiles,
  buttonRef,
}: Props) {
  const hintId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  const hasFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

  return (
    <div
      className={`${styles.zone} ${styles[size]} ${over ? styles.over : ''}`}
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault(); // 놓을 수 있다고 알림 (안 하면 브라우저가 파일을 새 탭으로 엶)
        event.dataTransfer.dropEffect = 'copy';
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setOver(false);
        if (busy) return;
        const files = [...event.dataTransfer.files];
        onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <input
        ref={inputRef}
        className={styles.input}
        type="file"
        accept={accept}
        multiple={multiple}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = ''; // 같은 파일을 다시 골라도 onChange가 오게
          if (files.length > 0) onFiles(files);
        }}
      />
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-describedby={hintId}
        aria-disabled={busy || undefined}
        onClick={() => {
          if (!busy) inputRef.current?.click();
        }}
      >
        <span className={styles.label}>{busy ? '올리는 중…' : children}</span>
        <span id={hintId} className={styles.hint}>
          {hint}
        </span>
      </button>
    </div>
  );
}
