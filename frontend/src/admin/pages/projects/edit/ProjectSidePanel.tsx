import FormField from '../../../components/FormField';
import ImageGallery from '../../../components/ImageGallery';
import ImageUploader from '../../../components/ImageUploader';
import Switch from '../../../components/Switch';
import {
  LIMITS,
  type FieldName,
  type FormErrors,
  type ProjectForm,
  type SetField,
} from './projectForm';
import styles from './ProjectEdit.module.css';

type Props = {
  form: ProjectForm;
  errors: FormErrors;
  set: SetField;
  register: (name: FieldName | 'images') => (node: HTMLElement | null) => void;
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

      <section aria-labelledby="project-cover" className={styles.imageSection}>
        <h2 id="project-cover" className={styles.sideTitle}>
          대표 이미지
        </h2>
        <p className={styles.sideNote}>상세 페이지 맨 위. 없으면 갤러리 첫 장을 써요.</p>
        <ImageUploader
          value={form.coverUrl}
          onChange={(url) => set('coverUrl', url)}
          previewAlt={`${form.title.trim() || '프로젝트'} 대표 이미지 미리보기`}
        />
      </section>

      <hr className={styles.divider} />

      <section aria-labelledby="project-gallery" className={styles.imageSection}>
        <h2 id="project-gallery" className={styles.sideTitle}>
          갤러리 이미지 (메인 활용)
        </h2>
        <p className={styles.sideNote}>
          첫 장은 메인 카드·목록 미리보기에, 모든 장은 상세 페이지 갤러리에 보여요.
        </p>
        <ImageGallery
          images={form.images}
          onChange={(update) => set('images', update)}
          max={LIMITS.images}
          error={errors.images}
          focusRef={register('images')}
        />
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
