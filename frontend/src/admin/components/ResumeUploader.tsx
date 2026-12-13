import { useRef, useState } from 'react';
import { checkPdfFile, PDF_ACCEPT, uploadResume } from '../api/uploads';
import FileDropZone from './FileDropZone';
import styles from './ResumeUploader.module.css';

type Props = {
  /** 지금 이력서 주소 ('' = 없음) */
  value: string;
  onChange: (url: string) => void;
};

/** 주소 끝의 파일 이름 (서버가 정한 이름 — 예: 3f2a….pdf) */
const fileName = (url: string) => decodeURIComponent(url.split('?')[0].split('/').pop() ?? url);

/**
 * 이력서 PDF 올리기 (3-3 ResumeUploader, 시안 v2-14).
 * 고르거나 끌어다 놓으면 바로 올리고, 프로필에는 [저장]을 눌러야 들어감.
 * 있으면 파일 줄(열어 보기 링크) + [바꾸기]·[빼기].
 */
export default function ResumeUploader({ value, onChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const zoneButtonRef = useRef<HTMLButtonElement>(null);

  const upload = async (files: File[]) => {
    const file = files[0];
    if (!file || busy) return;
    const problem = checkPdfFile(file);
    if (problem) {
      setNotice({ tone: 'error', text: problem });
      return;
    }
    setBusy(true);
    setNotice({ tone: 'ok', text: `'${file.name}' 올리는 중…` });
    try {
      onChange(await uploadResume(file));
      setNotice({ tone: 'ok', text: `'${file.name}'을(를) 올렸어요. [저장]을 눌러야 반영돼요.` });
    } catch (error) {
      setNotice({
        tone: 'error',
        text: `'${file.name}': ${error instanceof Error ? error.message : '올리지 못했어요.'}`,
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    onChange('');
    setNotice({ tone: 'ok', text: '이력서를 뺐어요. [저장]을 눌러야 반영돼요.' });
    requestAnimationFrame(() => zoneButtonRef.current?.focus());
  };

  return (
    <div className={styles.wrap}>
      {value ? (
        <div className={styles.file}>
          <span className={styles.badge} aria-hidden="true">
            PDF
          </span>
          <a className={styles.name} href={value} target="_blank" rel="noopener noreferrer">
            {fileName(value)}
            <span className="sr-only"> (이력서 PDF, 새 창)</span>
          </a>
          <input
            ref={replaceRef}
            className={styles.hidden}
            type="file"
            accept={PDF_ACCEPT}
            tabIndex={-1}
            aria-hidden="true"
            onChange={(event) => {
              const files = [...(event.target.files ?? [])];
              event.target.value = '';
              void upload(files);
            }}
          />
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.action}
              aria-label={busy ? undefined : '이력서 바꾸기'}
              aria-disabled={busy || undefined}
              onClick={() => {
                if (!busy) replaceRef.current?.click();
              }}
            >
              {busy ? '올리는 중…' : '바꾸기'}
            </button>
            <button
              type="button"
              className={styles.action}
              aria-label="이력서 빼기"
              onClick={remove}
              disabled={busy}
            >
              빼기
            </button>
          </div>
        </div>
      ) : (
        <FileDropZone
          hint="PDF, 최대 5MB"
          accept={PDF_ACCEPT}
          busy={busy}
          size="small"
          onFiles={(files) => void upload(files)}
          buttonRef={zoneButtonRef}
        >
          PDF를 끌어다 놓거나 클릭
        </FileDropZone>
      )}
      <p role="status" className={styles.note}>
        {notice?.tone === 'ok' ? notice.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {notice?.tone === 'error' ? notice.text : ''}
      </p>
    </div>
  );
}
