import FormField from '../../../components/FormField';
import MarkdownEditor from '../../../components/MarkdownEditor';
import TagInput from '../../../components/TagInput';
import { LIMITS, type FieldName, type FormErrors, type ProjectForm } from './projectForm';
import styles from './ProjectEdit.module.css';

type Props = {
  form: ProjectForm;
  errors: FormErrors;
  set: <K extends keyof ProjectForm>(name: K, value: ProjectForm[K]) => void;
  register: (name: FieldName) => (node: HTMLElement | null) => void;
  /** 이미 공개된 프로젝트 — slug를 바꾸면 주소가 바뀐다고 알림 */
  published: boolean;
};

/** 사용자 화면 상세(T6-3)의 네 단락 — 이름은 사이트의 PROBLEM / MY ROLE / TROUBLESHOOTING / RESULTS */
const STORY = [
  {
    name: 'problem',
    label: '문제 (마크다운)',
    placeholder: '## 문제\n어떤 불편함이 있었는지 적습니다...',
  },
  {
    name: 'contributions',
    label: '내 역할·기여 (마크다운)',
    placeholder: '- 맡은 일을 목록으로 적습니다',
  },
  {
    name: 'troubleshooting',
    label: '트러블슈팅 (마크다운)',
    placeholder: '### 문제 이름\n원인과 해결을 적습니다',
    hint: '### 제목 하나마다 사이트에서 단계 카드 하나가 됩니다.',
  },
  { name: 'results', label: '결과 (마크다운)', placeholder: '- 숫자로 말할 수 있는 결과' },
] as const;

/** 왼쪽 카드 — 기본 정보·기술 스택·본문 (시안 v2-09) */
export default function ProjectMainFields({ form, errors, set, register, published }: Props) {
  return (
    <div className={styles.fields}>
      <div className={styles.row}>
        <FormField
          label="슬러그 (URL)"
          required
          value={form.slug}
          onChange={(value) => set('slug', value)}
          error={errors.slug}
          hint={
            published
              ? `주소 /projects/${form.slug.trim() || '…'} — 바꾸면 이전 주소는 사라져요.`
              : `주소 /projects/${form.slug.trim() || '…'} · 영문 소문자·숫자·하이픈`
          }
          spellCheck={false}
          inputRef={register('slug')}
        />
        <FormField
          label="제목"
          required
          value={form.title}
          onChange={(value) => set('title', value)}
          error={errors.title}
          max={LIMITS.title}
          inputRef={register('title')}
        />
      </div>
      <FormField
        label="한 줄 요약"
        value={form.summary}
        onChange={(value) => set('summary', value)}
        error={errors.summary}
        max={LIMITS.summary}
        inputRef={register('summary')}
      />
      <div className={styles.row}>
        <FormField
          label="기간"
          value={form.period}
          onChange={(value) => set('period', value)}
          error={errors.period}
          placeholder="2026.12 – 2027.01"
          inputRef={register('period')}
        />
        <FormField
          label="인원"
          value={form.team}
          onChange={(value) => set('team', value)}
          error={errors.team}
          placeholder="개인"
          inputRef={register('team')}
        />
      </div>
      <FormField
        label="맡은 부분 (한 줄)"
        value={form.role}
        onChange={(value) => set('role', value)}
        error={errors.role}
        max={LIMITS.role}
        placeholder="기획 · 프론트 · 백엔드"
        inputRef={register('role')}
      />
      <TagInput
        label="기술 스택"
        tags={form.stack}
        onChange={(tags) => set('stack', tags)}
        error={errors.stack}
        maxTags={LIMITS.tags}
        maxLength={LIMITS.tag}
        inputRef={register('stack')}
      />
      {STORY.map((item) => (
        <MarkdownEditor
          key={item.name}
          label={item.label}
          value={form[item.name]}
          onChange={(value) => set(item.name, value)}
          error={errors[item.name]}
          hint={'hint' in item ? item.hint : undefined}
          max={LIMITS.markdown}
          placeholder={item.placeholder}
          textareaRef={register(item.name)}
        />
      ))}
    </div>
  );
}
