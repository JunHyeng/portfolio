import { useId, useState, type Ref } from 'react';
import Markdown from '../../components/ui/Markdown';
import fieldStyles from './FormField.module.css';
import styles from './MarkdownEditor.module.css';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  max: number;
  placeholder?: string;
  rows?: number;
  textareaRef?: Ref<HTMLTextAreaElement>;
};

/**
 * 마크다운 입력 + [작성]·[미리보기] (3-3 MarkdownEditor, 시안 v2-09).
 * 미리보기는 사용자 화면과 같은 Markdown 컴포넌트 — 원본 HTML은 그리지 않음(XSS 방지).
 * 오류가 새로 생기면 [작성]으로 돌아와 입력칸이 보이게 한다 (포커스를 받을 수 있게).
 */
export default function MarkdownEditor({
  label,
  value,
  onChange,
  error,
  hint,
  max,
  placeholder,
  rows = 8,
  textareaRef,
}: Props) {
  const id = useId();
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [lastError, setLastError] = useState(error);
  if (lastError !== error) {
    setLastError(error);
    if (error) setMode('write');
  }

  const hintId = `${id}-hint`;
  const countId = `${id}-count`;
  const errorId = `${id}-error`;
  const over = value.length > max;
  const describedBy = [hint && hintId, countId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className={fieldStyles.field}>
      <div className={styles.head}>
        <label htmlFor={id} className={fieldStyles.label}>
          {label}
        </label>
        <div className={styles.tabs} role="group" aria-label={`${label} 보기 방식`}>
          {(['write', 'preview'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={styles.tab}
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              {value === 'write' ? '작성' : '미리보기'}
            </button>
          ))}
        </div>
      </div>

      <textarea
        ref={textareaRef}
        id={id}
        className={`${fieldStyles.textarea} ${styles.textarea}`}
        hidden={mode === 'preview'}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {mode === 'preview' && (
        // 넘치면 스크롤 — 키보드로도 스크롤하게 tabIndex
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        <section className={styles.preview} aria-label={`${label} 미리보기`} tabIndex={0}>
          {value.trim() ? (
            <Markdown source={value} headingBase={3} />
          ) : (
            <p className={fieldStyles.hint}>미리 볼 내용이 없어요.</p>
          )}
        </section>
      )}

      <div className={styles.foot}>
        {hint ? (
          <p id={hintId} className={fieldStyles.hint}>
            {hint}
          </p>
        ) : (
          <span />
        )}
        <span id={countId} className={`${fieldStyles.count} ${over ? fieldStyles.over : ''}`}>
          {value.length.toLocaleString('ko-KR')} / {max.toLocaleString('ko-KR')}자
        </span>
      </div>
      {error && (
        <p id={errorId} className={fieldStyles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
