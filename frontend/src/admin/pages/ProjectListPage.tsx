import { useCallback, useRef, useState } from 'react';
import GlassCard from '../../components/ui/GlassCard';
import { useProjects, type ProjectSummary } from '../api/projects';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader, { PageHeaderLink } from '../components/PageHeader';
import PublishButton from '../components/PublishButton';
import useAdminMeta from '../useAdminMeta';
import { filterProjects, type VisibilityFilter } from './projects/filterProjects';
import PendingChangesBar from './projects/PendingChangesBar';
import ProjectTable from './projects/ProjectTable';
import ProjectToolbar from './projects/ProjectToolbar';
import useProjectActions from './projects/useProjectActions';
import styles from './ProjectListPage.module.css';

/**
 * 프로젝트 목록 (T13-1, 시안 v2-13, 1-8) — 검색·거르기, 공개 토글, 드래그 순서 변경, 삭제 확인.
 * 바꾸면 바로 저장되고, 사용자 화면에는 [사이트에 반영]을 눌러야 보인다 (아래 "반영 안 된 변경").
 */
export default function ProjectListPage() {
  useAdminMeta('프로젝트');
  const projects = useProjects();
  const list = projects.data ?? [];
  const actions = useProjectActions(list);

  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState<VisibilityFilter>('all');
  const [deleteTarget, setDeleteTarget] = useState<ProjectSummary | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listHeadingRef = useRef<HTMLHeadingElement>(null);

  const rows = filterProjects(list, query, visibility);
  const sortable = visibility === 'all' && query.trim() === '';
  const publishedCount = list.filter((project) => project.published).length;
  const counts = {
    all: list.length,
    public: publishedCount,
    private: list.length - publishedCount,
  };

  const openDelete = (project: ProjectSummary, trigger: HTMLButtonElement) => {
    actions.resetDelete();
    triggerRef.current = trigger;
    setDeleteTarget(project);
  };

  // 대화상자가 닫힌 뒤 포커스 갈 곳 — 취소: 열었던 [삭제] 버튼 / 삭제됨: 그 줄이 없어지므로 목록 제목
  const focusAfterCloseRef = useRef<HTMLElement | null>(null);
  const handleClosed = useCallback(() => focusAfterCloseRef.current?.focus(), []);

  const cancelDelete = () => {
    focusAfterCloseRef.current = triggerRef.current;
    setDeleteTarget(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    actions.deleteProject(deleteTarget, () => {
      focusAfterCloseRef.current = listHeadingRef.current;
      setDeleteTarget(null);
    });
  };

  let body;
  if (projects.isPending) {
    body = <p className={styles.message}>불러오는 중…</p>;
  } else if (projects.isError) {
    body = (
      <div className={styles.message} role="alert">
        <p>{projects.error.message}</p>
        <button className={styles.button} type="button" onClick={() => projects.refetch()}>
          다시 시도
        </button>
      </div>
    );
  } else if (list.length === 0) {
    body = (
      <div className={styles.message}>
        <p>아직 프로젝트가 없어요.</p>
        <PageHeaderLink to="/admin/projects/new">+ 새 프로젝트</PageHeaderLink>
      </div>
    );
  } else if (rows.length === 0) {
    body = <p className={styles.message}>조건에 맞는 프로젝트가 없어요.</p>;
  } else {
    body = (
      <ProjectTable
        rows={rows}
        sortable={sortable}
        togglingId={actions.togglingId}
        onToggle={actions.setVisibility}
        onReorder={actions.saveOrder}
        onMove={actions.move}
        onDelete={openDelete}
      />
    );
  }

  return (
    <>
      <PageHeader title="프로젝트">
        <PublishButton />
        <PageHeaderLink to="/admin/projects/new">+ 새 프로젝트</PageHeaderLink>
      </PageHeader>

      <ProjectToolbar
        query={query}
        onQueryChange={setQuery}
        visibility={visibility}
        onVisibilityChange={setVisibility}
        counts={counts}
        sortable={sortable}
      />

      <GlassCard as="section" aria-labelledby="project-list" className={styles.panel}>
        <h2 id="project-list" ref={listHeadingRef} tabIndex={-1} className="sr-only">
          프로젝트 목록
        </h2>
        {projects.data && (
          <p className="sr-only" aria-live="polite">
            {rows.length === list.length
              ? `${list.length}개`
              : `${list.length}개 중 ${rows.length}개 보임`}
          </p>
        )}
        {body}
        {/* 공개 토글·순서·삭제 결과 — 성공은 status, 실패는 alert */}
        <p role="status" className={styles.ok}>
          {actions.message?.tone === 'ok' ? actions.message.text : ''}
        </p>
        <p role="alert" className={styles.error}>
          {actions.message?.tone === 'error' ? actions.message.text : ''}
        </p>
        <PendingChangesBar />
      </GlassCard>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`'${deleteTarget?.title ?? ''}'를 삭제할까요?`}
        description="이미지도 함께 지워지고 되돌릴 수 없어요."
        confirmLabel="삭제"
        busy={actions.deleting}
        error={actions.deleteError}
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
        onClosed={handleClosed}
      />
    </>
  );
}
