import { useId, useRef, useState } from 'react';
import type { ProjectImage } from '../api/projects';
import { checkImageFile, IMAGE_ACCEPT, uploadImage } from '../api/uploads';
import FileDropZone from './FileDropZone';
import styles from './ImageGallery.module.css';

type Props = {
  images: ProjectImage[];
  /** 이전 목록을 받아 새 목록을 돌려주는 함수 — 여러 장을 차례로 올리는 동안에도 값이 섞이지 않게 */
  onChange: (update: (previous: ProjectImage[]) => ProjectImage[]) => void;
  max: number;
  /** 검사 오류 — 있으면 설명이 빈 칸을 빨갛게 */
  error?: string;
  /** 오류 때 포커스 받을 곳(설명이 빈 첫 칸, 없으면 추가 버튼)에 붙일 ref */
  focusRef?: (node: HTMLElement | null) => void;
};

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * 갤러리 이미지 여러 장 (시안 v2-09 "갤러리 이미지 (메인 활용)") — 첫 장이 사이트 메인 카드·미리보기에 쓰이고, 모든 장이 상세 페이지 GALLERY에 보임.
 * 장마다 미리보기 + 설명(대체 텍스트, 필수 — 3-10) + [앞으로]·[뒤로]·[빼기]. 끌어다 놓아 여러 장을 한 번에 올림.
 */
export default function ImageGallery({ images, onChange, max, error, focusRef }: Props) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const addRef = useRef<HTMLButtonElement | null>(null);
  const firstEmpty = images.findIndex((image) => !image.alt.trim());

  const upload = async (files: File[]) => {
    if (busy) return;
    const room = max - images.length;
    const problems: string[] = [];
    if (files.length > room)
      problems.push(`갤러리는 ${max}장까지예요. 앞의 ${Math.max(room, 0)}장만 올려요.`);
    const ok = files.slice(0, Math.max(room, 0)).filter((file) => {
      const problem = checkImageFile(file);
      if (problem) problems.push(problem);
      return !problem;
    });
    let added = 0;
    if (ok.length > 0) {
      setBusy(true);
      for (const [index, file] of ok.entries()) {
        setNotice({ tone: 'ok', text: `올리는 중 (${index + 1}/${ok.length}) '${file.name}'` });
        try {
          const url = await uploadImage(file);
          onChange((previous) => [...previous, { url, alt: '' }]);
          added += 1;
        } catch (failure) {
          problems.push(
            `'${file.name}': ${failure instanceof Error ? failure.message : '올리지 못했어요.'}`,
          );
        }
      }
      setBusy(false);
    }
    if (problems.length > 0) setNotice({ tone: 'error', text: problems.join(' ') });
    else if (added > 0)
      setNotice({
        tone: 'ok',
        text: `${added}장 올렸어요. 장마다 설명을 적고 [저장]을 눌러 주세요.`,
      });
  };

  const move = (index: number, delta: -1 | 1) => {
    const to = index + delta;
    if (to < 0 || to >= images.length) {
      setNotice({ tone: 'ok', text: `이미 ${delta < 0 ? '맨 앞' : '맨 뒤'}이에요.` });
      return;
    }
    onChange((previous) => {
      const next = [...previous];
      const [item] = next.splice(index, 1);
      next.splice(to, 0, item);
      return next;
    });
    setNotice({
      tone: 'ok',
      text: `${pad2(index + 1)}번 이미지를 ${pad2(to + 1)}번으로 옮겼어요.`,
    });
  };

  const remove = (index: number) => {
    onChange((previous) => previous.filter((_, i) => i !== index));
    setNotice({
      tone: 'ok',
      text: `${pad2(index + 1)}번 이미지를 뺐어요. [저장]을 눌러야 반영돼요.`,
    });
    // 누른 [빼기]가 사라지므로 — 다음 장의 [빼기], 없으면 추가 버튼으로
    requestAnimationFrame(() => {
      const buttons = document.querySelectorAll<HTMLButtonElement>(
        `[data-gallery="${id}"] [data-remove]`,
      );
      (buttons[Math.min(index, buttons.length - 1)] ?? addRef.current)?.focus();
    });
  };

  return (
    <div className={styles.wrap}>
      {images.length > 0 && (
        <ol className={styles.list} data-gallery={id}>
          {images.map((image, index) => {
            const invalid = Boolean(error) && !image.alt.trim();
            const altId = `${id}-alt-${index}`;
            return (
              <li key={image.url} className={styles.item}>
                <span className={styles.number} aria-hidden="true">
                  {pad2(index + 1)}
                </span>
                <img className={styles.thumb} src={image.url} alt="" />
                <div className={styles.body}>
                  <label htmlFor={altId} className={styles.altLabel}>
                    {pad2(index + 1)}번 이미지 설명 (대체 텍스트)
                  </label>
                  <input
                    ref={index === firstEmpty ? focusRef : undefined}
                    id={altId}
                    className={styles.altInput}
                    value={image.alt}
                    onChange={(event) => {
                      const alt = event.target.value;
                      onChange((previous) =>
                        previous.map((item, i) => (i === index ? { ...item, alt } : item)),
                      );
                    }}
                    placeholder="예: 메인 화면"
                    aria-invalid={invalid || undefined}
                    autoComplete="off"
                  />
                  <div className={styles.buttons}>
                    <button
                      type="button"
                      className={styles.small}
                      aria-label={`${pad2(index + 1)}번 이미지 앞으로`}
                      aria-disabled={index === 0 || undefined}
                      onClick={() => move(index, -1)}
                    >
                      <span aria-hidden="true">←</span> 앞으로
                    </button>
                    <button
                      type="button"
                      className={styles.small}
                      aria-label={`${pad2(index + 1)}번 이미지 뒤로`}
                      aria-disabled={index === images.length - 1 || undefined}
                      onClick={() => move(index, 1)}
                    >
                      뒤로 <span aria-hidden="true">→</span>
                    </button>
                    <button
                      type="button"
                      className={`${styles.small} ${styles.remove}`}
                      aria-label={`${pad2(index + 1)}번 이미지 빼기`}
                      data-remove
                      onClick={() => remove(index)}
                    >
                      빼기
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {images.length < max ? (
        <FileDropZone
          size="small"
          hint={`여러 장 끌어다 놓기 가능 · JPG · PNG · WEBP, 장당 5MB · ${images.length}/${max}장`}
          accept={IMAGE_ACCEPT}
          multiple
          busy={busy}
          onFiles={(files) => void upload(files)}
          buttonRef={(node) => {
            addRef.current = node;
            if (firstEmpty < 0) focusRef?.(node);
          }}
        >
          + 이미지 추가
        </FileDropZone>
      ) : (
        <p className={styles.note}>갤러리는 {max}장까지예요.</p>
      )}
      {error && <p className={styles.error}>{error}</p>}
      <p role="status" className={styles.note}>
        {notice?.tone === 'ok' ? notice.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {notice?.tone === 'error' ? notice.text : ''}
      </p>
    </div>
  );
}
