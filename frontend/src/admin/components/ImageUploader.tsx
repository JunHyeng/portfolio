import { useRef, useState } from 'react';
import { checkImageFile, IMAGE_ACCEPT, uploadImage } from '../api/uploads';
import FileDropZone from './FileDropZone';
import styles from './ImageUploader.module.css';

type Props = {
  /** 지금 이미지 주소 ('' = 없음) */
  value: string;
  onChange: (url: string) => void;
  /** 미리보기 그림의 대체 텍스트 (예: "Akin Portfolio 대표 이미지") */
  previewAlt: string;
  /** wide: 16:10(대표 이미지) / square: 정사각(프로필 사진) */
  shape?: 'wide' | 'square';
  /** 무엇을 올리는지 — 안내 문장에 씀 (기본 "대표 이미지") */
  noun?: string;
};

/**
 * 이미지 한 장 올리기 (3-3 ImageUploader, 시안 v2-09 대표 이미지).
 * 고르거나 끌어다 놓으면 바로 서버에 올리고 주소를 돌려줌 — 프로젝트에는 [저장]을 눌러야 들어감.
 * 있으면 미리보기 + [바꾸기]·[빼기]. 결과·오류는 글자로 알림.
 */
export default function ImageUploader({
  value,
  onChange,
  previewAlt,
  shape = 'wide',
  noun = '대표 이미지',
}: Props) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const zoneButtonRef = useRef<HTMLButtonElement>(null);

  const upload = async (files: File[]) => {
    const file = files[0];
    if (!file || busy) return;
    const problem = checkImageFile(file);
    if (problem) {
      setNotice({ tone: 'error', text: problem });
      return;
    }
    setBusy(true);
    setNotice({ tone: 'ok', text: `'${file.name}' 올리는 중…` });
    try {
      onChange(await uploadImage(file));
      setNotice({
        tone: 'ok',
        text: `'${file.name}'을(를) 올렸어요. [저장]을 눌러야 반영돼요.`,
      });
    } catch (error) {
      setNotice({
        tone: 'error',
        text: error instanceof Error ? error.message : '올리지 못했어요.',
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    onChange('');
    setNotice({ tone: 'ok', text: `${noun}을(를) 뺐어요. [저장]을 눌러야 반영돼요.` });
    requestAnimationFrame(() => zoneButtonRef.current?.focus()); // 누른 [빼기]가 사라지므로
  };

  return (
    <div className={styles.wrap}>
      {value ? (
        <div className={styles.preview}>
          <img className={`${styles.image} ${styles[shape]}`} src={value} alt={previewAlt} />
          <div className={styles.actions}>
            <input
              ref={replaceRef}
              className={styles.hidden}
              type="file"
              accept={IMAGE_ACCEPT}
              tabIndex={-1}
              aria-hidden="true"
              onChange={(event) => {
                const files = [...(event.target.files ?? [])];
                event.target.value = '';
                void upload(files);
              }}
            />
            <button
              type="button"
              className={styles.action}
              aria-disabled={busy || undefined}
              onClick={() => {
                if (!busy) replaceRef.current?.click();
              }}
            >
              {busy ? '올리는 중…' : '바꾸기'}
            </button>
            <button type="button" className={styles.action} onClick={remove} disabled={busy}>
              빼기
            </button>
          </div>
        </div>
      ) : (
        <FileDropZone
          hint="JPG · PNG · WEBP, 최대 5MB"
          accept={IMAGE_ACCEPT}
          busy={busy}
          onFiles={(files) => void upload(files)}
          buttonRef={zoneButtonRef}
        >
          이미지를 끌어다 놓거나 클릭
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
