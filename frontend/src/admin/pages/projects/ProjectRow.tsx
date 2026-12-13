import { Link } from 'react-router';
import type { ProjectSummary } from '../../api/projects';
import useSortableItem from '../../components/useSortableItem';
import Switch from '../../components/Switch';
import { formatDate } from '../../format';
import styles from './ProjectTable.module.css';

/** 표에 보일 기술 태그 수 — 나머지는 "+2" */
const MAX_TAGS = 3;

type Props = {
  project: ProjectSummary;
  /** 순서 바꾸기 가능 (전체 보기·검색어 없음일 때만) */
  sortable: boolean;
  isFirst: boolean;
  isLast: boolean;
  toggling: boolean;
  onToggle: (project: ProjectSummary, published: boolean) => void;
  onMove: (id: number, delta: -1 | 1) => void;
  onDelete: (project: ProjectSummary, trigger: HTMLButtonElement) => void;
};

/** 프로젝트 표 한 줄 (시안 v2-13) — 순서(⋮⋮·위아래) / 커버·제목·slug / 기술 / 공개 / 수정일 / 수정·삭제 */
export default function ProjectRow({
  project,
  sortable,
  isFirst,
  isLast,
  toggling,
  onToggle,
  onMove,
  onDelete,
}: Props) {
  const { setNodeRef, style, isDragging, handleRef, handleProps } = useSortableItem(project.id);
  const extraTags = project.stack.length - MAX_TAGS;

  return (
    <tr
      ref={setNodeRef}
      style={sortable ? style : undefined}
      className={isDragging ? styles.dragging : undefined}
    >
      <td className={styles.orderCell}>
        <div className={styles.order}>
          {sortable && (
            <button
              ref={handleRef}
              type="button"
              className={styles.handle}
              aria-label={`${project.title} 순서 옮기기`}
              {...handleProps}
            >
              <span aria-hidden="true">⋮⋮</span>
            </button>
          )}
          <span className={styles.number}>{project.sortOrder}</span>
          {sortable && (
            <span className={styles.arrows}>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`${project.title} 위로`}
                aria-disabled={isFirst || undefined}
                onClick={() => onMove(project.id, -1)}
              >
                <span aria-hidden="true">▲</span>
              </button>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`${project.title} 아래로`}
                aria-disabled={isLast || undefined}
                onClick={() => onMove(project.id, 1)}
              >
                <span aria-hidden="true">▼</span>
              </button>
            </span>
          )}
        </div>
      </td>
      <th scope="row" className={styles.titleCell}>
        <div className={styles.titleWrap}>
          {project.coverUrl ? (
            <img className={styles.thumb} src={project.coverUrl} alt="" loading="lazy" />
          ) : (
            <span className={`${styles.thumb} ${styles.noThumb}`} aria-hidden="true">
              IMG
            </span>
          )}
          <span className={styles.titleText}>
            <span className={styles.name}>{project.title}</span>
            <span className={styles.slug}>/{project.slug}</span>
          </span>
        </div>
      </th>
      <td>
        {project.stack.length > 0 ? (
          <ul className={styles.tags}>
            {project.stack.slice(0, MAX_TAGS).map((tag, index) => (
              <li key={`${index}-${tag}`} className={styles.tag}>
                {tag}
              </li>
            ))}
            {extraTags > 0 && (
              <li className={styles.tag}>
                +{extraTags}
                <span className="sr-only">개 더 ({project.stack.slice(MAX_TAGS).join(', ')})</span>
              </li>
            )}
          </ul>
        ) : (
          <span className={styles.muted}>없음</span>
        )}
      </td>
      <td>
        <Switch
          checked={project.published}
          label={`${project.title} 공개`}
          busy={toggling}
          onChange={(next) => onToggle(project, next)}
        />
      </td>
      <td className={styles.date}>{formatDate(project.updatedAt)}</td>
      <td>
        <div className={styles.actions}>
          <Link className={styles.edit} to={`/admin/projects/${project.id}`}>
            수정<span className="sr-only"> {project.title}</span>
          </Link>
          <button
            type="button"
            className={styles.delete}
            onClick={(event) => onDelete(project, event.currentTarget)}
          >
            삭제<span className="sr-only"> {project.title}</span>
          </button>
        </div>
      </td>
    </tr>
  );
}
