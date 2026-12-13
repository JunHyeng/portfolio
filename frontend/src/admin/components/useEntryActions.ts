import { useState } from 'react';
import type { ListItem, ListResource } from '../api/listResource';
import { pendingStore } from '../pendingChanges';
import { moveId } from '../pages/projects/filterProjects';
import type { PendingSection } from './useEntryEditor';

export type EntryMessage = { tone: 'ok' | 'error'; text: string } | null;

/**
 * 목록 동작 — 순서 변경(끌기·위로/아래로)·삭제 (프로젝트 목록 useProjectActions와 같은 흐름).
 * 바로 서버에 저장(화면 먼저 바꾸고 실패하면 되돌림) → "반영 안 된 변경"에 한 줄.
 */
export default function useEntryActions<B extends object>(
  resource: ListResource<B>,
  list: ListItem<B>[],
  labelOf: (item: ListItem<B>) => string,
  pending: PendingSection,
  /** 화면에 보이는 항목 (수준별 탭처럼 일부만 보일 때). 없으면 전체 */
  visible: ListItem<B>[] = list,
) {
  const reorder = resource.useReorder();
  const remove = resource.useDelete();
  const [message, setMessage] = useState<EntryMessage>(null);

  const nameOf = (id: number) => {
    const item = list.find((entry) => entry.id === id);
    return item ? labelOf(item) : '';
  };

  /** 보이는 항목의 새 순서 → 전체 순서 (안 보이는 항목은 제자리, 보이는 자리에 새 순서대로) */
  const mergeOrder = (shownIds: number[]) => {
    const shown = new Set(shownIds);
    let index = 0;
    return list.map((item) => (shown.has(item.id) ? shownIds[index++] : item.id));
  };

  /** ids = 보이는 항목의 새 순서 */
  const saveOrder = (ids: number[], movedId: number) => {
    setMessage(null);
    reorder.mutate(mergeOrder(ids), {
      onSuccess: () => {
        pendingStore.addSection(pending.key, pending.label);
        setMessage({
          tone: 'ok',
          text: `'${nameOf(movedId)}'을(를) ${ids.indexOf(movedId) + 1}번째로 옮겼습니다.`,
        });
      },
      onError: (error) => setMessage({ tone: 'error', text: error.message }),
    });
  };

  /** [위로]·[아래로] — 끝이면 안내만 */
  const move = (id: number, delta: -1 | 1) => {
    const next = moveId(
      visible.map((item) => item.id),
      id,
      delta,
    );
    if (!next) {
      setMessage({
        tone: 'ok',
        text: `'${nameOf(id)}'은(는) 이미 ${delta < 0 ? '맨 위' : '맨 아래'}입니다.`,
      });
      return;
    }
    saveOrder(next, id);
  };

  /** 삭제 — 성공하면 onDone (대화상자 닫기·포커스는 부르는 쪽) */
  const deleteItem = (item: ListItem<B>, onDone: () => void) => {
    remove.mutate(item.id, {
      onSuccess: () => {
        pendingStore.addSection(pending.key, pending.label);
        setMessage({ tone: 'ok', text: `'${labelOf(item)}'을(를) 삭제했습니다.` });
        onDone();
      },
    });
  };

  return {
    message,
    setMessage,
    saveOrder,
    move,
    deleteItem,
    deleting: remove.isPending,
    deleteError: remove.error?.message,
    resetDelete: remove.reset,
  };
}
