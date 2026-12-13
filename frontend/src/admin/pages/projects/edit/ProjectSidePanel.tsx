import FormField from '../../../components/FormField';
import Switch from '../../../components/Switch';
import { type FieldName, type FormErrors, type ProjectForm } from './projectForm';
import styles from './ProjectEdit.module.css';

type Props = {
  form: ProjectForm;
  errors: FormErrors;
  set: <K extends keyof ProjectForm>(name: K, value: ProjectForm[K]) => void;
  register: (name: FieldName) => (node: HTMLElement | null) => void;
  /** 수정 중인 프로젝트의 공개 상태 — 새 프로젝트면 null */
  published: boolean | null;
  toggling: boolean;
  onToggle: (published: boolean) => void;
  /** 삭제 버튼 (수정일 때만) */
  onDelete?: (trigger: HTMLButtonElement) => void;
};

/** 오른쪽 카드 — 공개 여부·이미지(T13-3 자리)·링크·삭제 (시안 v2-09) */
export default function ProjectSidePanel({
  form,
  errors,
  set,
  register,
  published,
  toggling,
  onToggle,
  onDelete,
}: Props) {
  return (
    <div className={styles.side}>
      <div className={styles.sideRow}>
        <span className={styles.sideTitle}>공개 여부</span>
        {published === null ? (
          <span className={styles.sideNote}>저장 뒤 켤 수 있어요</span>
        ) : (
          <Switch checked={published} label="공개 여부" busy={toggling} onChange={onToggle} />
        )}
      </div>
      <p className={styles.sideNote}>
        {published === null
          ? '새 프로젝트는 비공개로 저장돼요.'
          : '바꾸면 바로 저장돼요. 사이트에는 [사이트에 반영] 뒤에 보여요.'}
      </p>

      <hr className={styles.divider} />

      <section aria-labelledby="project-images">
        <h2 id="project-images" className={styles.sideTitle}>
          대표 이미지 · 갤러리
        </h2>
        <div className={styles.imagePlaceholder}>
          {form.coverUrl ? (
            <img className={styles.cover} src={form.coverUrl} alt="지금 대표 이미지" />
          ) : (
            <p>대표 이미지 없음</p>
          )}
          <p>갤러리 이미지 {form.images.length}장</p>
        </div>
        <p className={styles.sideNote}>
          이미지 올리기는 다음 작업(T13-3)에서 만들어요. 지금 있는 이미지는 그대로 저장돼요.
        </p>
        {errors.images && <p className={styles.sideError}>{errors.images}</p>}
      </section>

      <hr className={styles.divider} />

      <FormField
        label="GitHub"
        type="url"
        value={form.githubUrl}
        onChange={(value) => set('githubUrl', value)}
        error={errors.githubUrl}
        placeholder="https://github.com/…"
        spellCheck={false}
        inputRef={register('githubUrl')}
      />
      <FormField
        label="배포 주소"
        type="url"
        value={form.demoUrl}
        onChange={(value) => set('demoUrl', value)}
        error={errors.demoUrl}
        placeholder="https://…"
        spellCheck={false}
        inputRef={register('demoUrl')}
      />

      {onDelete && (
        <button
          type="button"
          className={styles.delete}
          onClick={(event) => onDelete(event.currentTarget)}
        >
          프로젝트 삭제
        </button>
      )}
    </div>
  );
}
