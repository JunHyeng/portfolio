import type { UseQueryResult } from '@tanstack/react-query';
import type { ProjectSummary } from '../../api/projects';
import { formatDate } from '../../format';
import styles from './ProjectSummaryTable.module.css';

type Props = {
  query: UseQueryResult<ProjectSummary[]>;
};

/** 대시보드의 프로젝트 표 (읽기 전용) — 순서·제목·공개 상태·수정일 */
export default function ProjectSummaryTable({ query }: Props) {
  if (query.isPending) {
    return <p className={styles.message}>불러오는 중…</p>;
  }
  if (query.isError) {
    return (
      <div className={styles.message} role="alert">
        <p>{query.error.message}</p>
        <button className={styles.retry} type="button" onClick={() => query.refetch()}>
          다시 시도
        </button>
      </div>
    );
  }
  if (query.data.length === 0) {
    return <p className={styles.message}>아직 프로젝트가 없습니다.</p>;
  }

  return (
    // 좁은 화면에서는 표만 옆으로 밀어 본다 (넘칠 때 브라우저가 키보드 포커스·화살표 이동을 줌)
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">순서</th>
            <th scope="col">제목</th>
            <th scope="col">공개</th>
            <th scope="col">수정일</th>
          </tr>
        </thead>
        <tbody>
          {query.data.map((project) => (
            <tr key={project.id}>
              <td className={styles.order}>{project.sortOrder}</td>
              <th scope="row" className={styles.name}>
                {project.title}
              </th>
              <td>
                <span className={`${styles.badge} ${project.published ? styles.public : ''}`}>
                  {project.published ? '공개' : '비공개'}
                </span>
              </td>
              <td className={styles.date}>{formatDate(project.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
