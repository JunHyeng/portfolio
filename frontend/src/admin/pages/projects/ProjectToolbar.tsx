import { useId } from 'react';
import type { VisibilityFilter } from './filterProjects';
import styles from './ProjectToolbar.module.css';

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  visibility: VisibilityFilter;
  onVisibilityChange: (value: VisibilityFilter) => void;
  counts: Record<VisibilityFilter, number>;
  /** 순서를 바꿀 수 있는 상태인지 — 안내 문장이 달라진다 */
  sortable: boolean;
};

const FILTERS: { value: VisibilityFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'public', label: '공개' },
  { value: 'private', label: '비공개' },
];

/** 검색칸 + 공개 상태 거르기 + 순서 변경 안내 (시안 v2-13) */
export default function ProjectToolbar({
  query,
  onQueryChange,
  visibility,
  onVisibilityChange,
  counts,
  sortable,
}: Props) {
  const searchId = useId();

  return (
    <div className={styles.toolbar}>
      <div className={styles.search}>
        <label htmlFor={searchId} className="sr-only">
          제목·기술로 찾기
        </label>
        <input
          id={searchId}
          className={styles.input}
          type="search"
          placeholder="⌕ 제목·기술로 찾기"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </div>

      <div className={styles.filters} role="group" aria-label="공개 상태로 거르기">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={styles.filter}
            aria-pressed={visibility === filter.value}
            onClick={() => onVisibilityChange(filter.value)}
          >
            {filter.label} {counts[filter.value]}
          </button>
        ))}
      </div>

      <p className={styles.hint}>
        {sortable
          ? '줄을 끌어서 순서 변경 · 키보드는 ⋮⋮에서 Space → ↑ ↓'
          : '순서를 바꾸려면 검색어 없이 [전체]에서 보세요'}
      </p>
    </div>
  );
}
