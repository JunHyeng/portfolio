import { useState } from 'react';
import {
  useDeleteProject,
  useReorderProjects,
  useToggleVisibility,
  type ProjectSummary,
} from '../../api/projects';
import { pendingStore } from '../../pendingChanges';
import { moveId } from './filterProjects';

export type ActionMessage = { tone: 'ok' | 'error'; text: string } | null;

/**
 * 프로젝트 목록의 동작 — 공개 토글·순서 변경·삭제.
 * 누르면 바로 서버에 저장(화면 먼저 바꾸고 실패하면 되돌림) → "반영 안 된 변경"에 추가.
 * 결과는 한 줄 안내(message)로 — 성공 status, 실패 alert.
 */
export default function useProjectActions(list: ProjectSummary[]) {
  const toggle = useToggleVisibility();
  const reorder = useReorderProjects();
  const remove = useDeleteProject();
  const [message, setMessage] = useState<ActionMessage>(null);

  const fail = (error: Error) => setMessage({ tone: 'error', text: error.message });

  const titleOf = (id: number) => list.find((project) => project.id === id)?.title ?? '';

  const setVisibility = (project: ProjectSummary, published: boolean) => {
    setMessage(null);
    toggle.mutate(
      { id: project.id, published },
      {
        onSuccess: () => {
          pendingStore.addVisibility(project.id, project.title, project.published, published);
          setMessage({
            tone: 'ok',
            text: `'${project.title}'을(를) ${published ? '공개' : '비공개'}로 저장했습니다.`,
          });
        },
        onError: fail,
      },
    );
  };

  const saveOrder = (ids: number[], movedId: number) => {
    setMessage(null);
    reorder.mutate(ids, {
      onSuccess: () => {
        pendingStore.addOrder();
        setMessage({
          tone: 'ok',
          text: `'${titleOf(movedId)}'을(를) ${ids.indexOf(movedId) + 1}번째로 옮겼습니다.`,
        });
      },
      onError: fail,
    });
  };

  /** [위로]·[아래로] 버튼 — 끝이면 안내만 */
  const move = (id: number, delta: -1 | 1) => {
    const next = moveId(
      list.map((project) => project.id),
      id,
      delta,
    );
    if (!next) {
      setMessage({
        tone: 'ok',
        text: `'${titleOf(id)}'은(는) 이미 ${delta < 0 ? '맨 위' : '맨 아래'}입니다.`,
      });
      return;
    }
    saveOrder(next, id);
  };

  /** 삭제 — 성공하면 onDone (대화상자 닫기·포커스 이동은 부르는 쪽) */
  const deleteProject = (project: ProjectSummary, onDone: () => void) => {
    remove.mutate(project.id, {
      onSuccess: () => {
        pendingStore.addDelete(project.id, project.title);
        setMessage({ tone: 'ok', text: `'${project.title}'을(를) 삭제했습니다.` });
        onDone();
      },
    });
  };

  return {
    message,
    setVisibility,
    /** 토글 저장 중인 프로젝트 id */
    togglingId: toggle.isPending ? toggle.variables?.id : undefined,
    saveOrder,
    move,
    deleteProject,
    deleting: remove.isPending,
    deleteError: remove.error?.message,
    resetDelete: remove.reset,
  };
}
