import { useId } from 'react';
import styles from './ChoiceGroup.module.css';

type Props<T extends string> = {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  required?: boolean;
  hint?: string;
  error?: string;
  /** 첫 칸 등록 — 오류 칸 포커스용 (useEntryEditor.register) */
  inputRef?: (node: HTMLInputElement | null) => void;
};

/**
 * 둥근 라디오 고르기 (fieldset + legend) — 자격증·학력 구분(T14-2), 기술 수준(T14-3).
 * 도움말·오류는 aria-describedby로 묶음에 연결.
 */
export default function ChoiceGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  required,
  hint,
  error,
  inputRef,
}: Props<T>) {
  const groupId = useId();
  const hintId = `${groupId}-hint`;
  const errorId = `${groupId}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset className={styles.choices} aria-describedby={describedBy}>
      <legend className={styles.legend}>
        {legend} {required && <span className={styles.required}>(필수)</span>}
      </legend>
      <div className={styles.row}>
        {options.map((item, index) => (
          <label key={item.value} className={styles.choice}>
            <input
              ref={index === 0 ? inputRef : undefined}
              type="radio"
              name={groupId}
              value={item.value}
              checked={value === item.value}
              onChange={() => onChange(item.value)}
            />
            {item.label}
          </label>
        ))}
      </div>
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
    </fieldset>
  );
}
