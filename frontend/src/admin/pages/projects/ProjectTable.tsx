import type { ProjectSummary } from '../../api/projects';
import SortableList from '../../components/SortableList';
import ProjectRow from './ProjectRow';
import styles from './ProjectTable.module.css';

type Props = {
  /** 보이는(걸러진) 목록 */
  rows: ProjectSummary[];
  sortable: boolean;
  togglingId: number | undefined;
  onToggle: (project: ProjectSummary, published: boolean) => void;
  onReorder: (ids: number[], movedId: number) => void;
  onMove: (id: number, delta: -1 | 1) => void;
  onDelete: (project: ProjectSummary, trigger: HTMLButtonElement) => void;
};

/**
 * 프로젝트 관리 표 (3-3 DataTable, 시안 v2-13).
 * 조회(7일) 열은 S-A 방문 통계가 생긴 뒤에 넣는다 (그 전에는 숨김).
 */
export default function ProjectTable({
  rows,
  sortable,
  togglingId,
  onToggle,
  onReorder,
  onMove,
  onDelete,
}: Props) {
  const ids = rows.map((project) => project.id);
  const titleOf = (id: number) => rows.find((project) => project.id === id)?.title ?? '';

  return (
    // 좁은 화면에서는 표만 옆으로 밀어 본다
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">순서</th>
            <th scope="col">제목</th>
            <th scope="col">기술</th>
            <th scope="col">공개</th>
            <th scope="col">수정일</th>
            <th scope="col">작업</th>
          </tr>
        </thead>
        <tbody>
          <SortableList ids={ids} getLabel={titleOf} onReorder={onReorder}>
            {rows.map((project, index) => (
              <ProjectRow
                key={project.id}
                project={project}
                sortable={sortable}
                isFirst={index === 0}
                isLast={index === rows.length - 1}
                toggling={togglingId === project.id}
                onToggle={onToggle}
                onMove={onMove}
                onDelete={onDelete}
              />
            ))}
          </SortableList>
        </tbody>
      </table>
    </div>
  );
}
