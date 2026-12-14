import { useId, useState } from 'react';
import { copyText } from '../../lib/clipboard';
import { normalizeRef } from '../../lib/track';
import { refLink } from './statsLabels';
import styles from './RefLinkMaker.module.css';

/**
 * 회사 링크 만들기 (시안 v2-12) — 회사 이름을 넣으면 ?ref=이름 주소를 만들어 복사.
 * 서버에 저장하지 않는다: 그 링크로 첫 방문이 생기면 아래 표에 나타난다(9-2).
 */
export default function RefLinkMaker() {
  const id = useId();
  const [value, setValue] = useState('');
  const [message, setMessage] = useState('');
  const ref = normalizeRef(value);
  const invalid = value.trim() !== '' && !ref;

  const copy = async () => {
    if (!ref) return;
    const link = refLink(ref);
    const ok = await copyText(link);
    setMessage(ok ? `복사했어요: ${link}` : `복사하지 못했어요. 직접 복사해 주세요: ${link}`);
  };

  return (
    <div className={styles.maker}>
      <label htmlFor={`${id}-ref`} className={styles.label}>
        회사 이름 (영문 소문자·숫자·-)
      </label>
      <div className={styles.row}>
        <input
          id={`${id}-ref`}
          className={styles.input}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setMessage('');
          }}
          placeholder="예: kakao"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={invalid}
          aria-describedby={`${id}-hint`}
        />
        <button type="button" className={styles.button} onClick={copy} disabled={!ref}>
          링크 복사
        </button>
      </div>
      <p id={`${id}-hint`} className={invalid ? styles.error : styles.hint}>
        {invalid
          ? '영문 소문자·숫자·-만 50자까지 쓸 수 있어요.'
          : ref
            ? refLink(ref)
            : '이력서 지원 때 회사마다 다른 링크를 보내면 어느 회사가 봤는지 알 수 있어요.'}
      </p>
      <p className={styles.status} role="status">
        {message}
      </p>
    </div>
  );
}
