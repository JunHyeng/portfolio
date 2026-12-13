import { Link, useLocation, useParams } from 'react-router';
import GlassCard from '../../components/ui/GlassCard';
import { ApiError } from '../api/apiError';
import { useProject } from '../api/projects';
import useAdminMeta from '../useAdminMeta';
import ProjectEditForm from './projects/edit/ProjectEditForm';
import styles from './projects/edit/ProjectEdit.module.css';

/**
 * 프로젝트 작성 /admin/projects/new · 수정 /admin/projects/:id (T13-2, 시안 v2-09, 1-8).
 * 수정은 상세를 받은 뒤 폼을 그린다 (key=id — 다른 프로젝트로 가면 폼을 새로).
 */
export default function ProjectEditPage() {
  const { id: param } = useParams();
  const location = useLocation();
  const isNew = param === 'new';
  const id = !isNew && param && /^\d+$/.test(param) ? Number(param) : null;
  const project = useProject(id);
  useAdminMeta(isNew ? '새 프로젝트' : '프로젝트 수정');

  if (isNew) return <ProjectEditForm detail={null} />;

  if (id === null || (project.error instanceof ApiError && project.error.status === 404)) {
    return (
      <>
        <h1 className={styles.title}>프로젝트 수정</h1>
        <GlassCard className={styles.notice} dashed>
          <p>프로젝트를 찾지 못했어요. 삭제됐거나 주소가 잘못됐을 수 있어요.</p>
          <Link className={styles.back} to="/admin/projects">
            ← 목록으로
          </Link>
        </GlassCard>
      </>
    );
  }

  if (project.isError) {
    return (
      <>
        <h1 className={styles.title}>프로젝트 수정</h1>
        <GlassCard className={styles.notice} role="alert">
          <p>{project.error.message}</p>
          <button className={styles.retry} type="button" onClick={() => project.refetch()}>
            다시 시도
          </button>
        </GlassCard>
      </>
    );
  }

  if (project.isPending) {
    return (
      <>
        <h1 className={styles.title}>프로젝트 수정</h1>
        <p className={styles.loading}>불러오는 중…</p>
      </>
    );
  }

  const justCreated = (location.state as { created?: boolean } | null)?.created === true;
  return <ProjectEditForm key={project.data.id} detail={project.data} justCreated={justCreated} />;
}
