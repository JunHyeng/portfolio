import { useId, useRef, useState, type KeyboardEvent } from 'react';
import fieldStyles from './FormField.module.css';
import styles from './TagInput.module.css';

type Props = {
  label: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  error?: string;
  /** 최대 개수 / 한 개 최대 글자 수 */
  maxTags: number;
  maxLength: number;
  /** 오류 칸 포커스용 (콜백 ref) */
  inputRef?: (node: HTMLInputElement | null) => void;
};

/**
 * 기술 태그 입력 (시안 v2-09 알약 + [+ 추가]).
 * 입력 후 Enter·쉼표·[추가]로 넣고, 알약의 ×로 뺀다. 넣고 뺀 결과는 화면 읽기 프로그램에 알린다.
 * 같은 이름(대소문자 무시)은 다시 넣지 않는다.
 */
export default function TagInput({
  label,
  tags,
  onChange,
  error,
  maxTags,
  maxLength,
  inputRef,
}: Props) {
  const id = useId();
  const [draft, setDraft] = useState('');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);
  const localRef = useRef<HTMLInputElement | null>(null);
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const add = () => {
    const tag = draft.trim().replace(/,+$/, '').trim();
    if (!tag) return;
    if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      setNotice({ tone: 'warn', text: `${tag}은(는) 이미 있어요.` });
      return;
    }
    if (tags.length >= maxTags) {
      setNotice({ tone: 'warn', text: `기술 태그는 ${maxTags}개까지 넣을 수 있어요.` });
      return;
    }
    if (tag.length > maxLength) {
      setNotice({ tone: 'warn', text: `기술 태그는 ${maxLength}자 이하로 입력해 주세요.` });
      return;
    }
    onChange([...tags, tag]);
    setDraft('');
    setNotice({ tone: 'ok', text: `${tag} 추가함. 모두 ${tags.length + 1}개` });
  };

  const remove = (index: number) => {
    const tag = tags[index];
    onChange(tags.filter((_, i) => i !== index));
    setNotice({ tone: 'ok', text: `${tag} 뺌. 모두 ${tags.length - 1}개` });
    localRef.current?.focus(); // 누른 × 버튼이 사라지므로 입력칸으로
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 글자 확정용 — 무시
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      add();
    }
  };

  const setRefs = (node: HTMLInputElement | null) => {
    localRef.current = node;
    inputRef?.(node);
  };

  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <div className={styles.box}>
        {tags.length > 0 && (
          <ul className={styles.tags} aria-label={`${label} ${tags.length}개`}>
            {tags.map((tag, index) => (
              <li key={`${index}-${tag}`} className={styles.tag}>
                {tag}
                <button
                  type="button"
                  className={styles.remove}
                  aria-label={`${tag} 빼기`}
                  onClick={() => remove(index)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.addRow}>
          <input
            ref={setRefs}
            id={id}
            className={styles.input}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="+ 추가"
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            aria-describedby={`${hintId}${error ? ` ${errorId}` : ''}`}
          />
          {draft.trim() && (
            <button type="button" className={styles.addButton} onClick={add}>
              추가
            </button>
          )}
        </div>
      </div>
      <p id={hintId} className={fieldStyles.hint}>
        입력하고 Enter(또는 쉼표). 최대 {maxTags}개, 표에는 앞의 3개가 보여요.
      </p>
      {/* 넣고 뺀 결과는 읽어 주기만, 막힌 이유(중복·개수·길이)는 글자로도 보여 줌 */}
      <p className={notice?.tone === 'warn' ? fieldStyles.error : 'sr-only'} role="status">
        {notice?.text ?? ''}
      </p>
      {error && (
        <p id={errorId} className={fieldStyles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
