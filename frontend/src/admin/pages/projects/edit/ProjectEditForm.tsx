import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import GlassCard from '../../../../components/ui/GlassCard';
import { useDeleteProject, useToggleVisibility, type ProjectDetail } from '../../../api/projects';
import ConfirmDialog from '../../../components/ConfirmDialog';
import PageHeader from '../../../components/PageHeader';
import { pendingStore } from '../../../pendingChanges';
import ProjectMainFields from './ProjectMainFields';
import ProjectSidePanel from './ProjectSidePanel';
import useProjectEditor from './useProjectEditor';
import styles from './ProjectEdit.module.css';

type Props = {
  /** 수정할 프로젝트 — 새로 만들면 null */
  detail: ProjectDetail | null;
  /** 방금 새로 만들어 이 주소로 온 경우 */
  justCreated?: boolean;
};

/** 프로젝트 작성·수정 폼 (시안 v2-09) — 왼쪽 내용, 오른쪽 공개·이미지·링크·삭제 */
export default function ProjectEditForm({ detail, justCreated = false }: Props) {
  const navigate = useNavigate();
  const editor = useProjectEditor(detail);
  const toggle = useToggleVisibility();
  const remove = useDeleteProject();
  const [published, setPublished] = useState(detail?.published ?? null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const focusAfterCloseRef = useRef<HTMLElement | null>(null);
  const handleClosed = useCallback(() => focusAfterCloseRef.current?.focus(), []);
  const formId = 'project-edit-form';

  // 페이지 이동 때 '불러오는 중' 제목에 갔던 포커스가 그 제목이 사라지며 풀렸으면 새 h1로 (useRouteFocus 이어받기)
  useEffect(() => {
    // 첫 방문(주소를 직접 열기)은 useRouteFocus처럼 건드리지 않음 — React Router가 history.state.idx에 이동 횟수를 둠
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx === 0) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    const heading = document.querySelector<HTMLElement>('main h1');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, []);

  const handleToggle = (next: boolean) => {
    if (!detail || published === null) return;
    const before = published;
    setPublished(next);
    editor.setMessage(null);
    toggle.mutate(
      { id: detail.id, published: next },
      {
        onSuccess: () => {
          pendingStore.addVisibility(
            detail.id,
            editor.form.title.trim() || detail.title,
            before,
            next,
          );
          editor.setMessage({ tone: 'ok', text: `${next ? '공개' : '비공개'}로 저장했습니다.` });
        },
        onError: (error) => {
          setPublished(before);
          editor.setMessage({ tone: 'error', text: error.message });
        },
      },
    );
  };

  const confirmDelete = () => {
    if (!detail) return;
    remove.mutate(detail.id, {
      onSuccess: () => {
        pendingStore.addDelete(detail.id, detail.title);
        setConfirmOpen(false);
        navigate('/admin/projects', { replace: true });
      },
    });
  };

  const message =
    editor.message ??
    (justCreated
      ? {
          tone: 'ok' as const,
          text: '새 프로젝트를 저장했습니다. 지금은 비공개예요 — 오른쪽 스위치로 공개할 수 있어요.',
        }
      : null);

  return (
    <>
      <div className={styles.headerWrap}>
        <PageHeader title={detail ? '프로젝트 수정' : '새 프로젝트'}>
          <button
            type="submit"
            form={formId}
            className={styles.save}
            aria-disabled={editor.saving || undefined}
          >
            {editor.saving ? '저장 중…' : '저장'}
          </button>
          {detail && published && (
            <a
              className={styles.secondary}
              href={`/projects/${detail.slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              사이트에서 보기 ↗<span className="sr-only">(새 창, 마지막 반영 기준)</span>
            </a>
          )}
        </PageHeader>
        <Link className={styles.back} to="/admin/projects">
          ← 목록으로
        </Link>
        <p className={styles.dirty} aria-live="polite">
          {editor.dirty ? '저장하지 않은 변경이 있어요' : ''}
        </p>
      </div>

      {/* 결과 안내 — 성공은 status, 실패(검사 요약·서버 오류)는 alert */}
      <p role="status" className={styles.ok}>
        {message?.tone === 'ok' ? message.text : ''}
      </p>
      <p role="alert" className={styles.error}>
        {message?.tone === 'error' ? message.text : ''}
      </p>

      <form id={formId} className={styles.layout} onSubmit={editor.handleSubmit} noValidate>
        <GlassCard className={styles.mainCard}>
          <h2 className="sr-only">내용</h2>
          <ProjectMainFields
            form={editor.form}
            errors={editor.errors}
            set={editor.set}
            register={editor.register}
            published={published === true}
          />
        </GlassCard>
        <GlassCard className={styles.sideCard}>
          <h2 className="sr-only">공개·이미지·링크</h2>
          <ProjectSidePanel
            form={editor.form}
            errors={editor.errors}
            set={editor.set}
            register={editor.register}
            published={published}
            toggling={toggle.isPending}
            onToggle={handleToggle}
            onDelete={
              detail
                ? (trigger) => {
                    remove.reset();
                    triggerRef.current = trigger;
                    setConfirmOpen(true);
                  }
                : undefined
            }
          />
        </GlassCard>
      </form>

      <ConfirmDialog
        open={confirmOpen}
        title={`'${detail?.title ?? ''}'를 삭제할까요?`}
        description="이미지도 함께 지워지고 되돌릴 수 없어요."
        confirmLabel="삭제"
        busy={remove.isPending}
        error={remove.error?.message}
        onConfirm={confirmDelete}
        onCancel={() => {
          focusAfterCloseRef.current = triggerRef.current;
          setConfirmOpen(false);
        }}
        onClosed={handleClosed}
      />
    </>
  );
}
