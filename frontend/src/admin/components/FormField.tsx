import { useId, type HTMLInputTypeAttribute } from 'react';
import styles from './FormField.module.css';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** 오류 문장 — 있으면 빨간 테두리 + aria-invalid, 글자로도 알림 */
  error?: string;
  /** 칸 아래 도움말 */
  hint?: string;
  /** 최대 글자 수 — "12 / 300" 표시 (막지는 않고, 넘으면 저장할 때 오류) */
  max?: number;
  required?: boolean;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  autoComplete?: string;
  spellCheck?: boolean;
  /** 오류 칸 포커스용 (콜백 ref) */
  inputRef?: (node: HTMLElement | null) => void;
  /** 여러 줄 입력(textarea) 줄 수 — 주면 textarea */
  rows?: number;
  /** 잠금 (예: 재직 중이면 종료 칸) — 한 줄 입력만 */
  disabled?: boolean;
};

/**
 * 라벨 + 입력(한 줄, rows를 주면 여러 줄) + 도움말·오류 (3-3 FormField).
 * 도움말·오류·글자 수는 aria-describedby로 입력칸에 이어져 화면 읽기 프로그램이 같이 읽는다.
 */
export default function FormField({
  label,
  value,
  onChange,
  error,
  hint,
  max,
  required = false,
  type = 'text',
  placeholder,
  autoComplete = 'off',
  spellCheck,
  inputRef,
  rows,
  disabled,
}: Props) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const countId = `${id}-count`;
  const over = max !== undefined && value.trim().length > max;
  const describedBy =
    [hint && hintId, max !== undefined && countId, error && errorId].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
          {required && <span className={styles.required}> (필수)</span>}
        </label>
        {max !== undefined && (
          <span id={countId} className={`${styles.count} ${over ? styles.over : ''}`}>
            {value.trim().length.toLocaleString('ko-KR')} / {max.toLocaleString('ko-KR')}자
          </span>
        )}
      </div>
      {rows ? (
        <textarea
          ref={inputRef}
          id={id}
          className={`${styles.textarea} ${styles.plainTextarea}`}
          rows={rows}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={spellCheck}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      ) : (
        <input
          ref={inputRef}
          id={id}
          className={styles.input}
          type={type}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={spellCheck}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      )}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
